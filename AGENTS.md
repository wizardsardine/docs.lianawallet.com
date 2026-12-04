# Liana docs rules

This file gives style and workflow guidance to humans and AI agents contributing to the Liana documentation. The site is built with Fumadocs on Next.js and exported as static files.

Liana is a self-custodial Bitcoin wallet by Wizardsardine. Its distinguishing feature is timelocked recovery: a primary spending path that can always spend, and recovery paths that can only spend after a period of inactivity, enforced by Bitcoin Script. The reader is protecting real money, sometimes under stress. Write for that reader.

## Project structure

- `content/<section>/*.mdx` - The documentation pages (edit these). The directory tree is the URL tree.
- `content/<section>/meta.json` - Navigation. A page missing from `pages` does not appear.
- `src/components/mdx.tsx` - The registry of components available in MDX. If it is not there, it does not belong on a page.
- `src/lib/site.ts` - The facts about the site in one place, including the current Liana release (`lianaRelease`).
- `src/lib/devices.ts` - The firmware floors and the models of each signing device, which the device components render.
- `source.config.ts` - The frontmatter schema.
- `src/app/liana.tokens.css` - The design tokens.
- `src/app/liana.fumadocs.css` - The bridge from the tokens to Fumadocs.
- `src/app/liana.chrome.css` - The styling of the chrome and of every MDX component.
- `DESIGN.md` - The design decisions. Read it before any visual change.
- `public/images/<section>/` - Images.
- `public/videos/<section>/` - Short silent clips.
- `hosting.config.mjs` - The headers, the content types and the redirect of every page that moved, which the build turns into `out/.htaccess`. A moved page keeps its old address with a 301.
- `scripts/` and `tests/e2e/` - The checks that `pnpm verify` runs, and the Playwright tests.

See [README.md](README.md) for installation and [CONTRIBUTING.md](CONTRIBUTING.md) for the contribution flow.

## Style guide

### Terminology

Use the correct form (left column) instead of common mistakes (right column). Where Liana's interface has a word for a thing, that word wins.

| Correct | Incorrect |
|---------|-----------|
| primary spending path, then primary path | main key, spending key |
| recovery path | backup path, fallback path, inheritance path |
| timelock, timelocked | time-lock, time lock, time-locked |
| descriptor | wallet file, policy (when the descriptor is meant) |
| signing device | hardware wallet |
| seed phrase | mnemonic, recovery phrase, seed words |
| cosigner | co-signer |
| coin | UTXO (on user-facing pages), output |
| feerate | fee rate |
| on-chain, off-chain | onchain, offchain |
| multisig | multi-sig |
| rescan | re-scan |
| refresh (a coin) | renew, roll over, reset the timelock |
| hot signer | hot wallet (when the key is meant) |
| watch-only coordinator | watch-only wallet |
| PSBT | psbt, Psbt |
| xpub | XPUB |
| Miniscript | miniscript, MiniScript |
| Taproot, Segwit | taproot, segwit, SegWit |
| Liana Connect | Liana Lite, the hosted backend |
| Bitcoin Core | Core, your node |
| an Electrum server | Electrum (when the server is meant) |
| Simple inheritance, Expanding multisig, Build your own | Simple Inheritance, decaying multisig, custom wallet |
| Ledger, Coldcard, BitBox02, Blockstream Jade, Specter DIY | ColdCard, Bitbox, Jade Wallet |
| Wizardsardine | Wizard Sardine, WizardSardine |

"hardware wallet" is acceptable only inside a name that uses it, such as the `async-hwi` crate. "UTXO" is acceptable on Developers and Learn pages. "mnemonic" is acceptable only in code font, such as the `mnemonics` folder or a Liana error message, in the label of another product, such as Krux's **Load Mnemonic**, and where BIP 39 itself is meant. The changelog page of an earlier release keeps the word that release used.

Segwit and Taproot are standards, P2WSH and P2TR their script types. Never set one kind against the other. Where a page names both or compares them (tabs, table headings, headings, captions, alt text, diagrams), and at the first mention of each on a page, write "Segwit (P2WSH)" and "Taproot (P2TR)". Further on, "Segwit", "P2WSH", "Taproot" or "P2TR" alone is fine. Never "Segwit v0" or "Segwit v1". Write "Segwit" with a lowercase w, as Liana's own option **Segwit** does.

- Correct: tabs `Segwit (P2WSH)` and `Taproot (P2TR)`.
- Incorrect: tabs `P2WSH` and `Taproot`.

If a term is obscure, link it to the [glossary](content/learn/glossary.mdx) on first use. Never replace it with something friendlier.

### Bitcoin and bitcoin

- Use "Bitcoin" (capitalized) for the system, the network, the protocol, the script language, and software: "the Bitcoin network", "Bitcoin Script", "Bitcoin Core", "a Bitcoin wallet".
- Use "bitcoin" (lowercase) for the currency and for amounts: "send bitcoin", "0.5 bitcoin", "your bitcoin".

### Bitcoin vs funds

Never use the noun "funds" for a user's money or balance. Write "bitcoin", "sats", or "coins" (Liana's own word for the outputs of a wallet): "loss of bitcoin", not "loss of funds". The verb "to fund" is fine ("fund your wallet").

### One fact, one place

A fact lives in one section of one page. Another page that needs it gives at most the short sentence its reader needs there, with a link to that section, never a second explanation: not in a paragraph, a callout, a list item or a table row.

- Before you write a fact, search `content/` for two or three of its distinctive words. If a page already states it, link to that section.
- If the page you are writing is the better home, move the fact there and turn every other copy into a link.
- [Descriptor backups](#descriptor-backups) and [Hot key](#hot-key) name the home of their facts.

### Descriptor backups

- Two forms, two terms: the "encrypted descriptor backup", the `liana.bip138` file, and the "plain-text descriptor". Use these terms on every page.
- Back up the descriptor only as the encrypted descriptor backup. Keeping the plain-text descriptor as a backup is advice against, never a ban: a page that shows or exports it says what it is for, then "Wizardsardine does not recommend keeping it as a backup, for privacy.", with the reason (whoever reads it sees the balance, the history and the timelocks) and a link to [The descriptor is private, not secret](content/learn/descriptors.mdx) unless the page explains it itself.
- Keep the encrypted file in as many private places as the reader likes, chosen knowing what the file reveals: cloud storage, an email to yourself, a USB drive, a relative they trust. Losing the descriptor is the main risk, so redundancy comes first. Never give a number of copies or places: no "two places", "at least two copies", or "one copy".
- Never recommend publishing the file, even encrypted. Wizardsardine does not recommend publishing it on purpose, least of all where it can be tied to the reader's identity, such as a social network: its readable header says that its owner holds a Bitcoin wallet. Never "anywhere", never "public is fine".
- A leaked copy is not an emergency and does not by itself call for moving to a new wallet: that is what the encryption is for.
- Never present a hidden descriptor as protecting the coins. The keys and the timelocks do. Never call the encryption weak.
- Paper, such as a QR code of the file, is a complement only, never the only copy. Liana has no QR code or text export of the file, so a page never says that Liana makes one.
- [Descriptors](content/learn/descriptors.mdx) holds the reasons, in "Keep only the encrypted backup", what a copy reveals and what to do after a leak. Other pages give the short advice and link to it.
- [Store the descriptor](content/guides/descriptor-backup.mdx) holds the examples. Other pages link to it instead of listing places again. Only [Back up your wallet](content/get-started/back-up.mdx) names four of them (your cloud storage, an email to yourself, a USB drive, a relative you trust) before its link, and [Descriptors](content/learn/descriptors.mdx) names the kinds of places to say who learns what.

### Hot key

- Wherever a page lets the reader create a hot key or sign with one, add right after it, word for word: `([not recommended for a wallet that holds real bitcoin](/devices/hot-key/#before-you-start))`.
- Once per passage: not twice in a paragraph, not on every line of a list. A key that already exists (an heir's, a wallet moved to another backend) and a definition get no parenthesis.
- The reasons live on [Hot key](content/devices/hot-key.mdx) only.

### Comparing two values

When a page has the reader compare two values (an address, an xpub, a fingerprint, a descriptor, a hash shown on a device), it only asks to check that they match or are identical: "Check that the address matches the one in Liana." It never prescribes how to compare: no "whole", no "character by character", no "last eight characters", no "first and last characters", no checksum.

### The example in Get started

- Get started walks through one setup: Simple inheritance, the primary key on a Ledger, the inheritance key on the heir's Specter DIY, the default timelock, Bitcoin Core installed by Liana, and the names `My Ledger`, `Heir key`, `Family savings` and `Exchange withdrawal`.
- Each passage first gives the instruction for any setup, with no brand and no value: "Connect and unlock your signing device", "Decide how long a coin must stay inactive before your heir can spend it."
- The example is announced with "In this example,": in captions, and in running text only where the reader needs it to act or to recognize the next screens ("In this example, they are in `~/Downloads`." before `cd ~/Downloads`), not at each choice. A sentence that only reports a value of the walkthrough, such as an amount, a label or a displayed duration, is cut.
- Never a general instruction followed by a bare choice, such as "Keep the default" or "Select **Simple inheritance**". It reads as advice that the next line takes back. Tell the choice of the walkthrough as an example: "In this example, I select Simple inheritance." [Examples in the first person](#examples-in-the-first-person) gives the form.
- The gestures of one device model (its app, its buttons, its screens) live on that device's page in `content/devices/`, never in Get started, not even after "In this example,". A device step in Get started gives only the steps that work on every signing device, then links to the device pages. Before you remove a model's gesture from Get started, check that its device page has it.
- What only some devices need is said in general terms with no model name: "Some signing devices appear under **Detected devices** only after a step of their own". What one model cannot do, such as display an address, lives on its device page and its card only.
- A device passage ends with a sentence that sends every reader to their device's page, such as "Your device's page below shows its screens and how to approve.", then one card per device. Never "For another device, follow its page below.": the example's device has its steps on its page too.
- The same holds on every other page: a general instruction says "signing device", never a model. A model name stays where the sentence holds for that model only, and a caption that shows one model under a general step names it after "In this example,".

### Examples in the first person

An example shows the author's own setup. It tells what I do there. An instruction tells the reader what to do. A sentence is one or the other, never both.

- After "In this example,", or any other words that announce an example ("For example,", "For instance,", "Here,"), tell the example in the first person singular. What Liana and the signing device do stays in the third person. An imperative never follows.
  - Correct: "In this example, I select My Ledger in the signing window. Liana shows Processing until I sign on the Ledger."
  - Incorrect: "In this example, select My Ledger in the signing window. Liana shows Processing until you sign on the Ledger."
- An instruction is an imperative with no "In this example,": "Select your signing device in the signing window."
- A caption or a paragraph that holds both gives the instruction first and the example last: "Check the name and the delay of each key, then tick the box and select Next. In this example, My Ledger spends on the primary path."
- An example with no action of mine stays a plain description: "In this example, they are in `~/Downloads`."
- A value given after an instruction is part of the instruction: "Enter a label in **Payment label**, for example `Roof repair`."
- The changelog page of an earlier release keeps its text.

### Liana references

- Use "Liana" (capitalized) in prose. Liana speaks of itself in the third person: "Liana lets you…".
- Use `lianad`, `liana-gui`, and `liana-cli` (lowercase, code font) for binaries, crates, commands, paths, and configuration keys.
- "Liana" is the software. A "wallet" is what a descriptor defines. A "signing device" holds a key and signs. Never call the software "the app", and never call a signing device "the wallet".

### Commands

- A command the reader runs goes in a code block with its language, where it copies in one click. This holds for the shortest command, and inside a list item, a callout or an accordion, where the block is indented to stay inside.
  - Correct: "Check that this command prints a version:", then a `bash` block with `guix --version`.
  - Incorrect: "Check that `guix --version` prints a version."
- Inline code is for names and values: a program, an option, a field, a file, a key, a value to enter, and a command the sentence only talks about.

### Interface labels

- Reproduce every interface label exactly, in bold, including its capitalization: **Coins/UTXOs**, **Generate address**, **Show QR Code**.
- A window or screen title is an interface label, so it is bold too: the **Verify address** window, the **Choose backend** screen.
- Click paths use `**Menu** > **Item**`.
- The verb for an on-screen element is "select". Use "tick" for a checkbox, "enter" for a field, "press" for a physical button on a signing device, and "tap" for an element on the touchscreen or touch sensor of a signing device (Ledger Stax, Flex and Nano Gen5, BitBox02, Specter DIY, Krux on the Maix Amigo). In Liana, never "click", "tap", or "choose".
- Exception: when a label starts with the verb that would introduce it, change the verb, never the label. Liana's **Select** button takes "click": "click **Select** under **Use your own node**", never "select **Select**". "click" appears nowhere else. On a device, "keep your finger on **Hold to sign**", never "hold **Hold to sign**".
- A product that is not Liana keeps its own vocabulary and spelling (Ledger Live, Sparrow, Bitcoin Core).

### Numbers

- Spell out one to ten in prose. Use digits from 11 up, and everywhere in technical content.
- Every amount, block count, and version is in digits with its unit: "0.5 BTC", "52,596 blocks", "Liana 15.0".
- A Liana version always carries its minor number, as Liana's own CHANGELOG and release tags write it: "Liana 16.0", "v16.0". A series names its releases: "Liana 1.0 and 1.1". `pnpm verify` fails on "Liana 16", "v16" or "Liana 1.x" in the text of a page: prose, headings, frontmatter, alt text and captions.
- Group thousands with a comma: `65,535`.
- Give a duration in human units alongside the block count, never instead of it: "65,535 blocks (about 1 year and 3 months)".

### Headings

- Use sentence case: capitalize only the first word and proper nouns.
  - Correct: "How timelocks work"
  - Incorrect: "How Timelocks Work"
- A heading that names an interface element reproduces the label exactly, even when that breaks sentence case.
- Write descriptive headings. A reader should learn something from the headings alone. Never "Introduction", "Overview", "Benefits", or "Conclusion".
- In a guide, every heading names a task: "Register the descriptor on the Coldcard".
- What the reader must have before a procedure comes first, under `## You will need`: a plain heading, never a callout or a checklist, then a bullet list whose items each name a thing to have (`- **A signing device:** …`). It is the one heading of a page that does not name a task. Link to it with `#you-will-need`.
- Use proper Markdown heading syntax (`##`, `###`). Never standalone bold text as a heading.

### Lists

Always precede a bullet or numbered list with an empty line. Always use explicit list markers. Never use consecutive bold paragraphs as a substitute for a list.

In a list item with a bold label, the text after the colon starts with a capital letter:

```markdown
- **Primary path:** Any of your keys can spend at any time.
```

### Opening paragraph

The frontmatter `description` shows under the page title. The first paragraph of the page never says it again, not even in other words. Cut that paragraph, or make it say something else the reader needs before the first heading. A page can open straight on a heading.

The opening, up to the end of the first section, leads into the page's own task or subject. It never opens on a neighbouring task, a "looking for something else?" callout, or a pointer to another page, except a prerequisite the task needs: move that to the section where it matters or to **Next steps**, or cut it.

### Bold text

Bold with a colon (`**Label:**`) appears only inside list items, never as a standalone paragraph. Bold otherwise marks interface labels and click paths. Do not use bold for emphasis in prose: integrate the emphasis into the sentence.

## Callouts

`<Callout>` takes a `type`, and the type is a promise to the reader about what is at stake. Use it consistently across the whole site.

| Type | Color | Use it for |
|---|---|---|
| `error` | Red | **Only** where the reader can lose bitcoin. |
| `warn` | Amber | Any other risk to the reader, one that does not cost bitcoin directly: a loss of privacy, an irreversible upgrade, a device that will refuse to sign, a fee paid for nothing. |
| `tip` | Green | Useful advice, often optional: a shortcut, a habit, a better way to do the step. |
| `info` (default) | Grey | Important information that is neither a risk nor a piece of advice: a default, a scope limit, a firmware floor, a discrepancy between two sources, context worth pausing on. Everything that fits none of the three above. |

```mdx
<Callout type="error" title="Back up the descriptor before you continue">
Without the descriptor, the seed phrases alone cannot restore this wallet.
</Callout>
```

- A piece of advice or another route, such as "You only want to…?" or "Looking for…?", is always a green `tip`, never a `<Callout>` without a type. The grey `info` is only for information that is neither a risk nor a piece of advice.
- Red is the only signal this site has for "you can lose money here". Using it for anything else spends it. A plain fee fact or a scope limit is `info`.
- A link inside a callout takes the callout's own color, bold and underlined like a body link; on hover only its underline thickens, and it never turns the accent green. The callout title is bold.
- A warning or a piece of advice about an action sits right under that action, in the same step, never between the step heading and the action. It goes right before the action only when the action is irreversible and the reader must know it before acting. It never waits in a subsection or a paragraph further down the page: a reader who follows the page in order reaches it after acting.
  - Correct: the step says "Tick **MAX**.", and the callout "Moving every coin in one transaction?" comes right under that sentence.
  - Incorrect: the same advice under a heading "Move the coins in several transactions", after the step that broadcasts the transaction.
- Never more than two consecutive callouts. Three means the running text has failed.
- No heading inside a callout.
- A callout or accordion title that names a situation the reader may be in reads as a question and ends with a question mark: "You only want to try Liana?", "The wallet is not on this computer yet?". Never "If you only want to try Liana".
- Warn about plausible mistakes only.

## Components

Everything below is available in any `.mdx` file with no import. Use these instead of raw HTML.

- `<Callout>` - See above.
- `<Steps>` and `<Step>` - Any procedure. One step is one action. Each step opens with a `##` or `###` heading that names the action. Step headings are kept out of the "On this page" outline automatically.
- `<Cards>` and `<Card href title>` - A grid of links. The card title matches the destination page title, and every description ends with a period. A card links to a page of the same section, except in Get started, where a step ends with cards to the pages of other sections that cover it in depth. Elsewhere, a reference to another section is an inline link in the text.
- `<Tabs items={[…]}>` and `<Tab value>` - Variants of the same information (Linux, macOS, Windows). Not for sequential content. Operating systems always come in that order, Linux first and Windows last, so Linux is the default tab. The order holds everywhere: tabs, lists, tables, sentences that name several systems, and download links. Only a reproduced interface element that lists them in another order keeps its own order. A distinction that comes back on a page keeps one form: see [One distinction, one form](#one-distinction-one-form).
- `<Accordions>` and `<Accordion title>` - Secondary detail.
- `<Decision>`, `<Question title>` and `<Answer value>` - A path of questions that routes the reader to the page for their situation. An `<Answer>` holds either the next `<Question>` or the outcome: one to three sentences with the link to follow. Every branch ends on an outcome. Not for a procedure, and not for a choice the page can state in one sentence.
- `<Files>`, `<Folder>`, `<File>` - A directory tree.
- `<TypeTable type={{…}}>` - Field-by-field reference.
- `<Figure src alt width height caption>` - An image. `width` and `height` are required. The frame shows the `caption` under the image, or the `alt` text when there is no caption, so write both as sentences a reader can use.
- `<Video src caption>` - A short silent clip of one action in Liana, in the same frame as `<Figure>`. It loops with no sound, and the `caption` says what to watch for. Use a clip for an action, and a `<Figure>` for something static. Name the file after the action shown: `set-primary-key.mp4`. Add `width` and `height` when the clip is not 1920 by 1080.
- `<MinVersion v="15.0" />` - An inline tag that reads "Liana 15.0+".
- `<DeviceMatrix />`, `<TaprootDevices devices={['ledger', 'coldcard']} />`, `<DeviceFirmware device="ledger" />`, `<DeviceModels device="ledger" />` and `<DevicePhoto device="ledger" model="stax" />` - The firmware floors and the models of a signing device, rendered from `src/lib/devices.ts`. Never retype them on a page.
- `<LatestRelease />` and `<EarlierReleases />` - The release cards of the changelog index, built from the frontmatter of the release pages.
- `<Tag>` and `<Pill>` - A neutral tag for metadata, and an accented pill.

MDX traps:

- MDX has no HTML comments. `<!-- … -->` is a parse error. Use `{/* … */}`.
- A bare `<word>` in prose is read as a JSX tag. Write it in code font.
- Always add a blank line after a closing component tag.

### One distinction, one form

A page that tells the same variants apart in several passages gives that distinction one form from the first passage to the last. The variants are what the reader picks once for the page: a signing device, an operating system, a backend, a version. A passage tells them apart when one of its clauses holds for one variant only, as in "On a Krux, …". A sentence that names them together, as in "a Coldcard or a Krux", or that only links to their pages, does not.

- Once a passage puts the variants in `<Tabs>`, every passage of the page that tells them apart is in `<Tabs>`, with the same items in the same order. A variant that takes one line goes in a tab too.
  - Correct: the steps "Restore the seed phrase" and "Load the descriptor on the device" of one page each hold Coldcard and Krux tabs.
  - Incorrect: Coldcard and Krux tabs in the first step, then in the next a list with a **Coldcard:** item and a **Krux:** item, or a sentence such as "A Krux forgets the seed phrase. A Coldcard forgets a temporary seed phrase."
- Those tabs share a `groupId` and carry `persist`, as in `<Tabs groupId="device" persist items={['Coldcard', 'Krux']}>`. The reader picks a tab once, and the choice holds from one step to the next.
- A kind of distinction has one group name on every page, so the choice also holds from one page to the next: `os`, `backend`, `device` and `connection`. A page with one set of those tabs carries the group too.
- What holds for every variant stays outside the tabs. A sentence that needs a variant's own name, reason or value goes whole into each tab. A remark for one variant goes into that variant's tab in the nearest passage that has tabs.
- A sentence about two variants at once, such as a file that goes from one device to the other, stays outside, after the tabs.

## Pages

Every page starts with this frontmatter:

```yaml
---
title: Timelocks                 # sentence case, the h1 and the sidebar label
description: Relative, measured in blocks, and restarted for each coin the moment it moves.
icon: Timer                      # a Lucide name, or a Brand… or Device… mark of src/components/
---
```

Add the file name to the `pages` array of the folder's `meta.json`, in reading order.

An optional `status` (`new`, `beta`, `deprecated` or `advanced`) shows as a tag above the title.

### Page titles

- Four words at most. Aim for two or three.
- In **Get started**, **Guides**, and **Developers**, a title is an action: a verb, then its object. "Send bitcoin", "Refresh coins", "Configure lianad".
- In **Learn**, a title is a noun phrase with no verb: "Timelocks", "Spending paths", "Threat model".
- In **Signing devices**, a title is the name of the device and nothing else: "Ledger", "Coldcard", "Hot key".
- In **Services**, a title is the name of the service and nothing else: "Liana Connect".
- The index page of a section keeps the section's name as its `title`, and adds `sidebarTitle: Overview`. The sidebar then reads "Overview" under a tab that already carries the name, while the h1 and the link preview keep it.
- No two entries of a sidebar share a name. The first page of a group is never called like the group.

Where a page goes:

- **Get started** walks through the steps of Liana with one example wallet. Each step says what to do, lists the options in one line each, shows the example, and ends with cards to the pages that cover the other options in depth. It never branches into two procedures, and it shows Liana only, never the screen of a signing device.
- **Guides** serve a reader who has Liana open and knows what they want.
- **Learn** is worth reading on a train with no computer.
- **Signing devices** has one page per device, and they all share one skeleton.
- **Services** has one page per service that works with Liana, from Wizardsardine or from a third party: what the service does, what it learns about the wallet, and what the reader still holds. Procedures stay in Guides, and the page links to them. Liana Business is the one service with a group of pages: see below.
- **Developers** holds everything about building, running, and driving `lianad`. No build, RPC, or configuration-file instructions anywhere else.
- **Changelog** has one page per stable release.
- **Liana Business**, a group of Services (`content/services/liana-business/`), covers the Business application, a service Wizardsardine sets up with each organization: what it is and who does what, the walkthrough of a participant adding a key, and common questions. It holds its own procedures, since they happen in the Business application. Everyday use (send, receive, recover) links to the Liana pages instead of repeating them. It wears the palette of every other page, with the Liana Business blue as its accent.

lianawallet.com owns the pitch, pricing, the security disclosure process, and the download buttons. Link to them, never restate them.

## Liana version

The current Liana release is set in one place: `lianaRelease.version` in `src/lib/site.ts`. A page never types the current release by hand. It writes `{{LIANA_VERSION}}`, and the build puts the number in its place: in prose, inline code, code blocks, links, component attributes, and the frontmatter `title` and `description`. The copy button, the search index, and "Copy page" all get the number.

- Write `{{LIANA_VERSION}}` for anything that follows the current release: a release file name, a download URL, a command, an example output. A release tag is `v{{LIANA_VERSION}}`.
- Write the number out when it belongs to one release: "From Liana 16.0", `<MinVersion v="16.0" />`, "Liana 15.0 and earlier", a changelog page, the alt text of a screenshot taken in that release, a measurement made on one release.
- An example output next to the placeholder shows nothing that only one release prints, such as the hash of a release file. Write `<hash>` instead.
- Never ask the reader to change the number: no "for another release, replace 16.0 with the number you downloaded", no "if your file carries another version number, use its name". The page follows the current release through the placeholder.
- Keep the placeholder out of `##` and `###` headings: their anchor would change with every release.
- A placeholder the build cannot fill, such as a misspelled one, fails the build and names the page.

### When a Liana release ships

1. Set `lianaRelease.version` in `src/lib/site.ts` to the new number.
2. Check every page that uses the placeholder against the new release: `grep -rl '{{LIANA_VERSION}}' content`. The placeholder changes numbers, not facts. A release can rename a file or change a step, as Liana 16.0 replaced the macOS `.zip` with a `.dmg`.
3. Redraw the two build diagrams of `content/learn/reproducible-builds.mdx`, then update their alt text. `independent-builders-compare.webp` shows the release tag and the SHA-256 of `liana-<version>-noncodesigned.exe` from the signed hash list. `liana-release-build-paths.webp` shows the release file names, the Rust and Xcode versions of the build, and who signs the macOS and Windows files.
4. Add the release to the changelog, and list its page in `content/changelog/meta.json` under its year. Its page opens with one sardine illustration of the headline feature, drawn like those of the other release pages. Its frontmatter carries `version`, `date`, `release` and a `summary` of a few words: the changelog index builds its cards from them and from that illustration. Run `pnpm thumbs` to write the small copy of the illustration that its card shows.
5. Run `pnpm verify` and `pnpm test:e2e`.

## Styling

[DESIGN.md](DESIGN.md) holds the full rules. In short:

- Consume the semantic tokens (`--l-*`, `--l-doc-*`), never a hard-coded value.
- One accent: the Liana green, except the Liana Business blue for what belongs to Liana Business (`data-accent="business"`). One theme: dark.
- The petal radius is for brand surfaces (cards, buttons). Callouts, code blocks, figures, inline code, fields, and tables take a plain radius or none.
- No soft shadows, decorative gradients, background blur, or scroll animations.
- The focus ring is always visible: never `outline: none` without a replacement.
- Any new color gets its row in `scripts/contrast-check.mjs`.

## Branching

Never commit to `main`. Every change goes through a branch and a pull request. Create the branch from an up-to-date `main`, named `type/short-description` in kebab-case, with the same type as the commit:

- `docs/` - Content additions or edits
- `fix/` - Correcting errors
- `feat/` - A new capability of the site
- `style/` - Appearance only
- `chore/` - Configuration, tooling, maintenance

Examples: `docs/ledger-setup`, `fix/glossary-links`, `style/callouts`.

## Commits

A commit is one title and nothing else: no body, no trailer, no attribution line of any tool. Use Conventional Commits:

```
type(scope): subject
```

- 60 characters at most, in English, imperative present, lowercase after the colon, no final period.
- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `build`, `ci`, `chore`, `test`.
- Scopes: `content`, `nav`, `layout`, `theme`, `search`, `mdx`, `deploy`, `tokens`, `seo`, `a11y`, or the content section (`get-started`, `guides`, `devices`, `services`, `developers`, `changelog`, `learn`). Leave the scope out when none fits, as for tooling: `ci: run the contrast check`.
- One change per commit. If the title needs an "and", it is two commits.

Examples: `docs(devices): write the hot key page`, `fix(a11y): restore focus ring on sidebar links`, `style(theme): give callouts a plain radius`.

## Licensing

The content (`content/**`, `public/images/**`, `public/videos/**`) is CC BY-SA 4.0. The site is BSD-3-Clause. Fonts, logos and the manufacturers' photos of the signing devices (`public/images/devices/models/`) belong to their owners. `REUSE.toml` gives the license of every file: BSD-3-Clause unless one of its later entries says otherwise. A new file under another license needs an entry there.
