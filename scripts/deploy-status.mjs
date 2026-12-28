#!/usr/bin/env node
/**
 * deploy-status: which commit of `master` the live site runs, and a reminder
 * when it falls behind. `.github/workflows/deploy-status.yml` runs it.
 *
 * HOW IT KNOWS
 * The server serves the Nix package `ws-docs` from the Nix store, and its nginx
 * starts every `ETag` with the hash of the store path. `nix eval` gives that
 * hash for any commit without building the site, so one request to the site is
 * enough to find the commit it runs. The hash only depends on the files that
 * `flake.nix` lists: a commit that only touches the README keeps the hash of
 * the commit before it, and never makes the site late.
 *
 * WHAT IT WRITES ON GITHUB
 * - A deployment, each time the live site changes, on the commit it runs.
 * - One issue, once a change has waited more than 48 hours. It mentions the
 *   person who deploys when it opens, never when it is updated, and it closes
 *   after the deploy. Closed by hand, it stays closed until the next deploy.
 *
 * When the live commit cannot be told, it says why and writes nothing on
 * GitHub. The run then fails, except after a push, where it would put a red
 * cross on a commit that has nothing wrong.
 *
 *     GITHUB_TOKEN=$(gh auth token) node scripts/deploy-status.mjs --dry-run
 *
 * `--dry-run` prints what it would write on GitHub. It needs Nix.
 */

import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://docs.lianawallet.com';
const ENVIRONMENT = new URL(SITE).hostname;
const DEPLOYER = 'pythcoiner';
const BOT = 'github-actions[bot]';
const GRACE_HOURS = 48;
/** How many commits of `master` to look through for the live one. */
const HISTORY = 50;

/** The hash of a Nix store path, at the start of the ETag. Weak when nginx compresses. */
const ETAG = /^(?:W\/)?"([0-9a-df-np-sv-z]{32})-/;
const STORE_PATH = /^\/nix\/store\/([0-9a-df-np-sv-z]{32})-/;

/** The live commit cannot be told. Not a bug of this script. */
class Unknown extends Error {}

const day = (date) => date.toISOString().slice(0, 10);

/** The hash the live site was built with, from a single request. */
async function liveHash(fetch) {
  let response;
  try {
    response = await fetch(`${SITE}/`, {
      method: 'HEAD',
      redirect: 'manual',
      signal: AbortSignal.timeout(30_000),
    });
  } catch (error) {
    throw new Unknown(`${SITE} does not answer (${error.cause?.code ?? error.message}).`);
  }
  if (response.status !== 200) throw new Unknown(`${SITE} answers ${response.status}.`);
  const etag = response.headers.get('etag');
  const hash = ETAG.exec(etag ?? '')?.[1];
  if (!hash) throw new Unknown(`The ETag of ${SITE} holds no Nix hash: ${etag ?? 'none'}.`);
  return hash;
}

/** The title of a change: that of its pull request, when it has one. */
export function titleOf({ sha, message }) {
  const [subject, ...body] = message.trim().split('\n');
  const merge = /^Merge pull request #(\d+) /.exec(subject);
  const title = merge
    ? `${body.find((line) => line.trim()) ?? subject} (#${merge[1]})`
    : subject;
  // A zero-width space: "bump @playwright/test" must not mention anyone.
  const quiet = title.replaceAll('@', '@\u200b');
  return / \(#\d+\)$/.test(title) ? quiet : `${quiet} (${sha})`;
}

/**
 * The newest commit with the live hash, and the changes merged after it that
 * change the site, oldest first. `commits` goes from the newest to the oldest.
 */
export function compare(live, commits, hashOf) {
  const newer = [];
  for (const commit of commits) {
    const hash = hashOf(commit.sha);
    if (hash === live) {
      const since = newer.toReversed();
      const waiting = since.filter(({ hash }, i) => hash !== (since[i - 1]?.hash ?? live));
      return { commit, waiting };
    }
    newer.push({ ...commit, hash });
  }
  throw new Unknown(
    `${SITE} runs a build (${live}) that matches none of the last ${commits.length} commits of master that have the Nix package.`,
  );
}

const marker = (hash) => `<!-- deploy-status: ${hash} -->`;

export function issueBody({ commit, waiting }, live) {
  return `@${DEPLOYER}, could you please deploy \`master\`? ${SITE} runs ${commit.sha}, and these changes are not live yet:

${waiting.map((change) => `- ${titleOf(change)}, merged on ${day(change.date)}`).join('\n')}

This issue updates itself every day and closes after the deploy. Thanks!

${marker(live)}`;
}

/** Records the live commit under Deployments, once per build that goes live. */
async function recordDeployment(github, { commit }, live) {
  const [latest] = await github(
    'GET',
    `/deployments?environment=${encodeURIComponent(ENVIRONMENT)}&per_page=1`,
  );
  let deployment = latest;
  if (!latest || !JSON.stringify(latest.payload).includes(live)) {
    deployment = await github('POST', '/deployments', {
      ref: commit.sha,
      environment: ENVIRONMENT,
      description: 'Found live by the deploy status workflow',
      payload: { hash: live },
      auto_merge: false,
      required_contexts: [],
    });
  } else if (
    (await github('GET', `/deployments/${latest.id}/statuses?per_page=1`)).length > 0
  ) {
    return;
  }
  await github('POST', `/deployments/${deployment.id}/statuses`, {
    state: 'success',
    environment_url: SITE,
  });
}

/** Opens, updates or closes the one issue that asks for a deploy. */
async function remind(github, state, live, now) {
  const issues = await github(
    'GET',
    `/issues?state=all&creator=${encodeURIComponent(BOT)}&per_page=100`,
  );
  const reminders = issues.filter(({ body }) => body?.includes('<!-- deploy-status: '));
  const open = reminders.find((issue) => issue.state === 'open');

  const [oldest] = state.waiting;
  const late = oldest && now - oldest.date > GRACE_HOURS * 3_600_000;
  if (!late) {
    if (!open) return;
    await github('PATCH', `/issues/${open.number}`, {
      state: 'closed',
      state_reason: 'completed',
      body: `${SITE} now runs ${state.commit.sha}. Thanks!\n\n${marker('done')}`,
    });
    return;
  }

  const body = issueBody(state, live);
  if (open) {
    const quiet = body.replace(`@${DEPLOYER}`, DEPLOYER);
    if (open.body.replace(`@${DEPLOYER}`, DEPLOYER) === quiet) return;
    await github('PATCH', `/issues/${open.number}`, { body: quiet });
  } else if (!reminders.some((issue) => issue.body.includes(marker(live)))) {
    await github('POST', '/issues', { title: 'Deploy the latest documentation changes', body });
  }
}

/** Returns the lines of the report. Throws `Unknown` before it writes anything. */
export async function deployStatus({ fetch, github, commits, hashOf, now }) {
  const live = await liveHash(fetch);
  const state = compare(live, commits, hashOf);
  await recordDeployment(github, state, live);
  await remind(github, state, live, now);

  const { commit, waiting } = state;
  if (waiting.length === 0) return [`Up to date: ${SITE} runs ${commit.sha}.`];
  return [
    `Behind: ${SITE} runs ${commit.sha}. Not live yet:`,
    '',
    ...waiting.map((change) => `- ${titleOf(change)}, merged on ${day(change.date)}`),
  ];
}

const root = join(import.meta.dirname, '..');
const run = (command, ...args) =>
  execFileSync(command, args, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });

/** The last commits of the branch that have the Nix package, newest first, merges as one change. */
function readCommits() {
  // The commit that added flake.nix: no package before it.
  const [first] = run(
    'git',
    'log',
    '--first-parent',
    '--diff-filter=A',
    '--format=%H',
    '--',
    'flake.nix',
  ).split('\n');
  const log = run('git', 'log', '--first-parent', `-${HISTORY}`, '--format=%H%n%cI%n%B%x00');
  const commits = log
    .split('\0')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [sha, date, ...message] = entry.split('\n');
      return { sha, date: new Date(date), message: message.join('\n') };
    });
  const end = commits.findIndex(({ sha }) => sha === first);
  return end === -1 ? commits : commits.slice(0, end + 1);
}

/** The hash of the package at a commit. Evaluates it, builds nothing. */
function hashAt(sha) {
  const path = run(
    'nix',
    '--extra-experimental-features',
    'nix-command flakes',
    'eval',
    '--raw',
    `git+file://${root}?rev=${sha}#packages.x86_64-linux.ws-docs.outPath`,
  );
  const hash = STORE_PATH.exec(path)?.[1];
  if (!hash) throw new Error(`nix eval gave no store path for ${sha}: ${path}`);
  return hash;
}

/** The GitHub REST API of the repository. A dry run prints the writes and sends none. */
export function githubApi({ fetch, token, repository, api, dryRun }) {
  return async (method, path, body) => {
    if (dryRun && method !== 'GET') {
      console.log(`[dry run] ${method} ${path}\n${JSON.stringify(body, null, 2)}\n`);
      return { id: 0 };
    }
    const response = await fetch(`${api}/repos/${repository}${path}`, {
      method,
      headers: {
        accept: 'application/vnd.github+json',
        authorization: `Bearer ${token}`,
        'x-github-api-version': '2022-11-28',
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok)
      throw new Error(`${method} ${path}: ${response.status} ${await response.text()}`);
    return response.json();
  };
}

async function main() {
  const { env } = process;
  let report;
  try {
    report = await deployStatus({
      fetch,
      github: githubApi({
        fetch,
        token: env.GITHUB_TOKEN,
        repository: env.GITHUB_REPOSITORY ?? 'wizardsardine/docs.lianawallet.com',
        api: env.GITHUB_API_URL ?? 'https://api.github.com',
        dryRun: process.argv.includes('--dry-run'),
      }),
      commits: readCommits(),
      hashOf: hashAt,
      now: new Date(),
    });
  } catch (error) {
    if (!(error instanceof Unknown)) throw error;
    report = [`Unknown: ${error.message} Nobody was notified.`];
    console.log(`::warning title=Deploy status unknown::${error.message}`);
    if (env.GITHUB_EVENT_NAME !== 'push') process.exitCode = 1;
  }
  console.log(report.join('\n'));
  if (env.GITHUB_STEP_SUMMARY)
    appendFileSync(env.GITHUB_STEP_SUMMARY, `${report.join('\n')}\n`);
}

if (process.argv[1] === import.meta.filename) await main();
