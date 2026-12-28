/**
 * The deploy status against a site and a GitHub that live in memory: no request
 * leaves the machine.
 *
 *     node --test tests/deploy-status.test.mjs
 */

import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { deployStatus, githubApi, titleOf } from '../scripts/deploy-status.mjs';

const HOUR = 3_600_000;
const MERGED = Date.parse('2026-12-18T12:00:00Z');

const [HASH_A, HASH_B, HASH_C] = ['a', 'b', 'c'].map((letter) => letter.repeat(32));
const merge = (sha, hash, hours, number, title) => ({
  sha,
  hash,
  date: new Date(MERGED + hours * HOUR),
  message: `Merge pull request #${number} from wizardsardine/branch\n\n${title}`,
});
const A = merge('aaa', HASH_A, 0, 1, 'feat: first');
const B = merge('bbb', HASH_B, 1, 2, 'build: bump @playwright/test');
/** Only touches the README: same package as B. */
const README = merge('rrr', HASH_B, 2, 3, 'docs: edit the README');
const C = merge('ccc', HASH_C, 3, 4, 'docs: third');

let site;
let issues;
let deployments;
let writes;

beforeEach(() => {
  site = { status: 200, etag: `"${HASH_A}-316ff"`, requests: 0 };
  issues = [];
  deployments = [];
  writes = [];
});

const json = (value) => new Response(JSON.stringify(value));

/** The site and the few GitHub endpoints the script calls. */
async function fetch(url, { method, body }) {
  const { hostname, pathname } = new URL(url);
  if (hostname === 'docs.lianawallet.com') {
    site.requests++;
    if (site.error) throw site.error;
    return new Response(null, {
      status: site.status,
      headers: site.etag ? { etag: site.etag } : {},
    });
  }

  assert.equal(hostname, 'github.test');
  const path = pathname.replace('/repos/owner/docs', '');
  const data = body && JSON.parse(body);
  if (method !== 'GET') writes.push({ method, path, data });
  const id = Number(/\/(\d+)/.exec(path)?.[1]);

  if (method === 'GET' && path === '/issues') return json(issues.toReversed());
  if (method === 'POST' && path === '/issues') {
    issues.push({ number: issues.length + 1, state: 'open', ...data });
    return json(issues.at(-1));
  }
  if (method === 'PATCH' && path === `/issues/${id}`)
    return json(Object.assign(issues[id - 1], data));
  if (method === 'GET' && path === '/deployments') return json(deployments.slice(-1));
  if (method === 'POST' && path === '/deployments') {
    deployments.push({ id: deployments.length + 1, statuses: [], ...data });
    return json(deployments.at(-1));
  }
  if (path === `/deployments/${id}/statuses`) {
    if (method === 'POST') deployments[id - 1].statuses.push(data);
    return json(deployments[id - 1].statuses);
  }
  throw new Error(`unexpected request: ${method} ${path}`);
}

/** One run of the workflow, `hours` after the first merge. History from oldest to newest. */
function run(history, hours) {
  writes = [];
  site.requests = 0;
  return deployStatus({
    fetch,
    github: githubApi({ fetch, repository: 'owner/docs', api: 'https://github.test' }),
    commits: history.toReversed(),
    hashOf: (sha) => history.find((commit) => commit.sha === sha).hash,
    now: new Date(MERGED + hours * HOUR),
  });
}

const issueWrites = () => writes.filter(({ path }) => path.startsWith('/issues'));
const mentions = () => JSON.stringify(writes).match(/@(?!\u200b)\w+/g) ?? [];

test('up to date: one request, one deployment, no issue', async () => {
  assert.deepEqual(await run([A], 100), ['Up to date: https://docs.lianawallet.com runs aaa.']);
  assert.equal(site.requests, 1);
  assert.equal(deployments[0].ref, 'aaa');
  assert.equal(deployments[0].statuses[0].environment_url, 'https://docs.lianawallet.com');
  assert.deepEqual(issueWrites(), []);

  await run([A], 124);
  assert.deepEqual(writes, [], 'the second run writes nothing');
});

test('the weak ETag of a compressed page', async () => {
  site.etag = `W/"${HASH_A}-316ff"`;
  assert.match((await run([A], 1))[0], /^Up to date/);
});

test('behind for less than 48 hours: no issue', async () => {
  const report = await run([A, B], 48.9);
  assert.match(report[0], /^Behind: .* runs aaa/);
  assert.deepEqual(issueWrites(), []);
});

test('behind for more than 48 hours: opened, updated without a mention, closed', async () => {
  await run([A, B], 49.1);
  assert.equal(issues.length, 1);
  assert.deepEqual(mentions(), ['@pythcoiner'], 'the package in the title mentions nobody');

  await run([A, B], 73);
  assert.deepEqual(issueWrites(), [], 'nothing new to say');

  await run([A, B, README, C], 97);
  assert.equal(issues.length, 1);
  assert.deepEqual(mentions(), []);
  assert.match(issues[0].body, /\(#2\)[\s\S]*\(#4\)/);
  assert.doesNotMatch(issues[0].body, /#3/, 'the README commit is not a change of the site');

  site.etag = `"${HASH_C}-316ff"`;
  await run([A, B, README, C], 98);
  assert.equal(issues[0].state, 'closed');
  assert.deepEqual(mentions(), []);
  assert.deepEqual(
    deployments.map(({ ref }) => ref),
    ['aaa', 'ccc'],
  );
});

test('a new delay after a deploy opens a new issue', async () => {
  const later = { ...C, date: new Date(MERGED + 55 * HOUR) };
  await run([A, B], 50);
  site.etag = `"${HASH_B}-316ff"`;
  await run([A, B, later], 60);
  assert.equal(issues[0].state, 'closed');
  assert.deepEqual(mentions(), []);

  await run([A, B, later], 104);
  assert.equal(issues.length, 2);
  assert.equal(issues[1].state, 'open');
  assert.deepEqual(mentions(), ['@pythcoiner']);
});

test('an issue closed by hand stays closed until the next deploy', async () => {
  await run([A, B], 60);
  issues[0].state = 'closed';
  await run([A, B, C], 84);
  assert.deepEqual(issueWrites(), []);

  site.etag = `"${HASH_B}-316ff"`;
  await run([A, B, C], 108);
  assert.equal(issues.length, 2);
});

test('a commit that does not change the site never makes it late', async () => {
  site.etag = `"${HASH_B}-316ff"`;
  assert.deepEqual(await run([A, B, README], 1000), [
    'Up to date: https://docs.lianawallet.com runs rrr.',
  ]);
  assert.deepEqual(issueWrites(), []);
});

test('the delay counts from the first change of the site, not from a README commit', async () => {
  site.etag = `"${HASH_B}-316ff"`;
  await run([B, README, C], 50.5);
  assert.deepEqual(issueWrites(), []);
  await run([B, README, C], 51.5);
  assert.equal(issues.length, 1);
});

test('a deployment left without a status gets one', async () => {
  deployments.push({ id: 1, statuses: [], payload: { hash: HASH_A } });
  await run([A], 1);
  assert.equal(deployments.length, 1);
  assert.equal(deployments[0].statuses.length, 1);
});

const unknown = {
  'site unreachable': [{ error: new TypeError('fetch failed') }, /does not answer/],
  'site in error': [{ status: 503 }, /answers 503/],
  'rate limited': [{ status: 429 }, /answers 429/],
  'ETag of another form': [{ etag: '"676a1b2c-316ff"' }, /holds no Nix hash/],
  'no ETag': [{ etag: null }, /holds no Nix hash: none/],
  'unknown build': [
    { etag: `"${'z'.repeat(32)}-316ff"` },
    /matches none of the last 2 commits/,
  ],
};
for (const [name, [answer, message]] of Object.entries(unknown)) {
  test(`${name}: says so, writes nothing`, async () => {
    Object.assign(site, answer);
    await assert.rejects(run([A, B], 1000), message);
    assert.deepEqual(writes, []);
    assert.equal(site.requests, 1);
  });
}

test('titles of merges, squashes and direct commits', () => {
  assert.equal(titleOf(A), 'feat: first (#1)');
  assert.equal(
    titleOf({ sha: 'abc', message: 'fix: squashed (#9)\n\nBody' }),
    'fix: squashed (#9)',
  );
  assert.equal(titleOf({ sha: 'abc', message: 'fix: direct' }), 'fix: direct (abc)');
});
