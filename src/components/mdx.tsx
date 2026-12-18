import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';
import { File, Files, Folder } from 'fumadocs-ui/components/files';
import { Step, Steps } from 'fumadocs-ui/components/steps';
import * as TabsComponents from 'fumadocs-ui/components/tabs';
import { TypeTable } from 'fumadocs-ui/components/type-table';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { MinVersion, Pill, Tag } from '@/components/mdx/badges';
import { Callout } from '@/components/mdx/callout';
import { Card, Cards } from '@/components/mdx/card';
import { CodeBlockPre } from '@/components/mdx/code-block';
import { Answer, Decision, Question } from '@/components/mdx/decision';
import {
  DeviceFirmware,
  DeviceMatrix,
  DeviceModels,
  DevicePhoto,
  TaprootDevices,
} from '@/components/mdx/devices';
import { Figure } from '@/components/mdx/figure';
import { EarlierReleases, LatestRelease } from '@/components/mdx/releases';
import { Video } from '@/components/mdx/video';

/**
 * Everything an MDX page can use without importing it.
 *
 * Registered globally rather than per file so a writer never has to think about
 * imports, and so the set of allowed components is reviewable in one place. If
 * it is not here, it should not be in a page.
 *
 * WHAT IS DELIBERATELY ABSENT
 * · Mermaid: renders client-side from a ~500 KB library, and its output cannot
 *   be driven by our tokens. Diagrams are hand-authored SVG using `currentColor`
 *   instead (DESIGN.md).
 * · Any decorative animation or carousel component. DESIGN.md lists what a
 *   documentation site does not get, and the reasons still hold.
 */
export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,

    // CodeBlockTabs and anchored headings arrive with `defaultMdxComponents`.
    // Callout, Card and Cards are ours: see the comments in
    // components/mdx/callout.tsx and card.tsx for why each default is replaced
    // rather than restyled. They must come AFTER the spread to shadow it.
    Callout,
    Card,
    Cards,

    // fumadocs' frame with our copy button: see components/mdx/code-block.tsx.
    pre: CodeBlockPre,

    // Platform variants (Linux / macOS / Windows) and command alternatives.
    // Not for sequential content: that is what Steps is for.
    ...TabsComponents,

    // Secondary detail: FAQ answers, advanced notes. Not a substitute for a
    // page outline, since collapsed content is harder to scan and to index.
    Accordion,
    Accordions,

    // Directory trees: data directory layout, where a descriptor backup lives.
    File,
    Files,
    Folder,

    // One step = one action. Numbering is generated, never written by hand.
    Step,
    Steps,

    // Field-by-field reference: `daemon.toml` keys, JSON-RPC parameters.
    TypeTable,

    // Liana's own additions.
    // A path of questions that leads each reader to their page. No script:
    // see the comment in components/mdx/decision.tsx.
    Answer,
    Decision,
    Question,
    // The firmware floors, rendered from src/lib/devices.ts rather than typed
    // into a table twice. See the comment at the top of that file.
    DeviceFirmware,
    DeviceMatrix,
    TaprootDevices,
    // The models of a device as a row of photos, and one photo on the model's
    // page. Same data file, so a model's name and page are typed once.
    DeviceModels,
    DevicePhoto,
    // The changelog index: the release pages as cards, read from their own
    // frontmatter and illustration. See the comment in components/mdx/releases.tsx.
    EarlierReleases,
    Figure,
    LatestRelease,
    MinVersion,
    Pill,
    Tag,
    // A short silent clip of one action, in the same frame as Figure.
    Video,

    ...components,
  };
}

/*
 * No `useMDXComponents` export here.
 *
 * Next's MDX-components convention only reads a file named `mdx-components.tsx`
 * at the project root or in `src/`, and this project does not route `.mdx` files
 * as pages anyway: `createMDX()` compiles `content/` and nothing else. Exporting
 * it from this path looks like wiring and is dead code.
 */
