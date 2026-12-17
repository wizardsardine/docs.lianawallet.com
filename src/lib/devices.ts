/**
 * Signing devices, and the firmware each one needs.
 *
 * WHY THIS IS A FILE AND NOT A TABLE IN MDX
 * Six vendors, fifteen models, two firmware floors each. Written by hand they
 * appear twice (once in the matrix on `/devices/` and once on the device's own
 * page), and two copies of a number that changes every few months disagree
 * within a year. On this site a wrong firmware version is not a typo: a reader
 * updates to it, the device still refuses the descriptor, and they conclude
 * their wallet is broken.
 *
 * So the numbers live here once, and `<DeviceMatrix />` and `<DeviceFirmware />`
 * render them. Prose that only makes sense for one device (Jade's QR-mode trap,
 * Coldcard's Edge branch) stays on that device's page, where it belongs.
 *
 * SOURCES, in the order they win
 * 1. `doc/SIGNING_DEVICES.md` in wizardsardine/liana, the vendor's own table.
 * 2. `async-hwi`'s README, the crate that actually talks to the device (0.0.35,
 *    the version Liana 16.0 pins). Where it states a higher floor than (1), the
 *    higher number is the one that works: it is the version the code was
 *    tested against. Recorded per device.
 * 3. The version checks in `liana-gui/src/hw.rs`, which decide what Liana
 *    accepts. They can sit below (1) and (2): Liana lets the device through,
 *    but that is not the floor we tell a reader to install.
 * 4. The changelog entry that added support, for `since`.
 * Models: the vendor's current product names, limited to the ones
 * lianawallet.com lists (it lists Krux as "Devices running Krux").
 *
 * Checked against Liana 15.0 and 16.0 (same floors).
 * Re-check when a release note mentions a device.
 */

export type Firmware = {
  /** Version, or null when no floor is published anywhere. */
  version: string | null;
  /** Shown instead of a version when support does not exist at all. */
  unsupported?: boolean;
  /** What the number is a version *of*, when it is not the device firmware. */
  of?: string;
};

/** One model of a device: its page, and the manufacturer's photo of it. */
export type DeviceModel = {
  /** The model's page, `/devices/<device>/<slug>/`, and the file name of its
   *  photo, `public/images/devices/models/<device>/<slug>.webp`. */
  slug: string;
  /** The title of that page. */
  name: string;
  /** What tells the model from its siblings, in a few words under the photo. */
  note?: string;
  /** The exported file's size, so the page reserves its room, and the words
   *  that stand for the photo on the model's own page. */
  photo: { width: number; height: number; alt: string };
};

export type Device = {
  slug: string;
  name: string;
  models: string;
  /** The models that have a page, in the order of the sidebar, each with its
   *  photo. `<DeviceModels />` shows them as a row, `<DevicePhoto />` shows
   *  one. A device has a lineup or none: its photos belong to its manufacturer
   *  (LICENSES/LicenseRef-Device-Photos.txt), and they come and go together
   *  with the pages that show them. */
  lineup?: DeviceModel[];
  /** How Liana reaches it, short enough for a matrix cell. */
  connection: string;
  /** The same fact with its caveat, for the device's own page. Falls back to
   *  `connection` when there is nothing to add. */
  connectionDetail?: string;
  /** The manufacturer's repository of the firmware, or of the Bitcoin app on
   *  a Ledger, on GitHub. */
  source: string;
  p2wsh: Firmware;
  taproot: Firmware;
  /** A way to lose bitcoin on firmware that meets the two floors above, such
   *  as a key that older firmware already weakened. The matrix shows it in red
   *  under each of them, or under the one `only` names, as a link to the page
   *  that explains it. */
  caution?: {
    /** What the cell shows: two lines, each short enough to stay whole in a
     *  firmware cell of the matrix, about 80 px wide. */
    lines: [string, string];
    /** The whole fact, for the tooltip and for assistive technology. */
    detail: string;
    href: string;
    /** Set when the risk concerns one script type only: the matrix then
     *  shows the caution under that floor alone. */
    only?: 'p2wsh' | 'taproot';
  };
  /** The Liana release that added support, for the "since" column. */
  since: string;
};

export const devices: Device[] = [
  {
    slug: 'ledger',
    name: 'Ledger',
    // `nanos+`, `nanox`, `stax`, `flex` and `apex_p` (Nano Gen5) are the
    // targets of the Bitcoin app's `ledger_app.toml`.
    models: 'Nano S Plus, Nano X, Stax, Flex, Nano Gen5',
    lineup: [
      {
        slug: 'nano-s-plus',
        name: 'Nano S Plus',
        note: 'Two buttons',
        photo: {
          width: 93,
          height: 520,
          alt: 'A Ledger Nano S Plus seen from the front: a black stick with a small screen, two buttons on its edge and a steel cover that swivels.',
        },
      },
      {
        slug: 'nano-x',
        name: 'Nano X',
        note: 'Two buttons',
        photo: {
          width: 288,
          height: 520,
          alt: 'A Ledger Nano X with its steel cover swung open: a black stick with a small screen and two buttons on its face.',
        },
      },
      {
        slug: 'stax',
        name: 'Stax',
        note: 'Touchscreen',
        photo: {
          width: 264,
          height: 415,
          alt: 'A Ledger Stax seen from the front: a device the size of a card, with a touchscreen over its whole face.',
        },
      },
      {
        slug: 'flex',
        name: 'Flex',
        note: 'Touchscreen',
        photo: {
          width: 259,
          height: 471,
          alt: 'A Ledger Flex seen from the front: a touchscreen above a metal band at the foot of the device.',
        },
      },
      {
        slug: 'nano-gen5',
        name: 'Nano Gen5',
        note: 'Touchscreen',
        photo: {
          width: 354,
          height: 520,
          alt: 'A Ledger Nano Gen5 seen from the front: a small black device with a touchscreen above a dark band.',
        },
      },
    ],
    connection: 'USB',
    // The Bitcoin app's repository, formerly LedgerHQ/app-bitcoin-new.
    source: 'https://github.com/LedgerHQ/app-bitcoin',
    // The Bitcoin *application*, not the device firmware: the distinction
    // matters, because Ledger Wallet updates them separately.
    // `doc/SIGNING_DEVICES.md` and Liana's own check say 2.1.0; async-hwi says
    // 2.1.2, and Ledger's changelog for 2.1.2 fixes wrong Miniscript addresses
    // (policies with an `a:` fragment) in 2.1.0 and 2.1.1. The higher number.
    // From Liana, a Ledger on 2.1.0 or 2.1.1 never gets to show such an address:
    // ledger_bitcoin_client (paranoid_client, on by default) checks the address
    // the app derives right after registration, so the registration of those
    // wallets fails with "Invalid address. Please update your Bitcoin app." and
    // Liana keeps no HMAC, without which it asks the Ledger for no address and no
    // signature (the Ledger page's Fix common problems table).
    p2wsh: { version: '2.1.2', of: 'Bitcoin app' },
    // DISCREPANCY: Liana's code enforces 2.2.0 (`DEVICES_COMPATIBLE_WITH_TAPMINISCRIPT`
    // in `liana-gui/src/hw.rs`, used by the installer's Taproot check), and
    // `doc/SIGNING_DEVICES.md` says 2.2.1: the documented floor, and the
    // release that fixes a Taproot signing failure of 2.1.2 to 2.2.0 (Ledger's
    // changelog limits it to key paths not ending in `/**` or `/<0;1>/*`).
    // Liana's installer writes `/<0;1>/*` for the first use of a
    // master fingerprint in the descriptor and `/<2;3>/*`, `/<4;5>/*` for each
    // later use (`liana-gui/src/installer/step/descriptor/editor/mod.rs` and
    // `editor/key.rs`). A key reused in a recovery path is therefore in the
    // affected class on 2.2.0: replayed on Speculos, 2.2.0 returns an invalid
    // signature for that path and 2.2.1 a valid one. A recovery key on a device
    // of its own stays on `/<0;1>/*`.
    // We show 2.6.0, above both: before it, the app drew the nonce of each
    // Taproot (BIP-340) signature from a biased random value, and enough
    // signatures by one key reveal it. 2.6.0 derives the nonce as BIP-340
    // recommends (LedgerHQ/app-bitcoin#574, in the 2.6.0 tag, whose
    // `ledger_app.toml` targets nanox, nanos+, stax, flex and apex_p).
    // Ledger's technical report lists as affected "app version 2.5.1 and
    // earlier on all our products except Ledger Nano S, and version 2.2.9 on
    // Ledger Nano S"; its advisory asks for 2.6.0, and 2.2.10 on the Nano S.
    // https://www.ledger.com/blog-os-randomness-signatures-technical-report
    // https://support.ledger.com/article/Ledger-security-update-Bitcoin-Taproot
    // https://wizardsardine.com/blog/ledger-taproot-nonce-flaw/
    // Segwit uses ECDSA with RFC 6979 nonces, so the P2WSH floor stays.
    // The Business page shows this floor too (`<TaprootDevices />`).
    taproot: { version: '2.6.0', of: 'Bitcoin app' },
    // An update protects the next signatures, not a key that already signed:
    // its signatures stay on the blockchain. The Ledger page holds the detail.
    caution: {
      lines: ['Exposed keys', 'before 2.6.0'],
      detail:
        'A Ledger that signed for a Taproot wallet with a Bitcoin app older than 2.6.0 may have exposed its key. An update does not repair it.',
      href: '/devices/ledger/#taproot-signatures-before-bitcoin-app-260',
      only: 'taproot',
    },
    since: '0.1',
  },
  {
    slug: 'coldcard',
    name: 'Coldcard',
    // Mk5 and Mk4 share one Edge build (6.6.1X); the Q has its own (6.6.1QX).
    // The Mk5 needs a later Edge than the floors below: coldcard.com lists
    // 6.4.1X as "Mk4 only", and 6.5.0X is the first Edge synced with 5.5.0,
    // the release that added Mk5 hardware. The Mk5 page carries that floor.
    models: 'Mk4, Mk5, Q',
    lineup: [
      {
        slug: 'mk4',
        name: 'Mk4',
        note: 'Keypad',
        photo: {
          width: 286,
          height: 520,
          alt: 'A Coldcard Mk4 in its clear case, seen from the front: a small screen above a numeric keypad.',
        },
      },
      {
        slug: 'mk5',
        name: 'Mk5',
        note: 'Keypad',
        photo: {
          width: 309,
          height: 520,
          alt: 'A Coldcard Mk5 in its clear case, seen from the front: a screen that reads Coldcard Wallet above a numeric keypad.',
        },
      },
      {
        slug: 'q',
        name: 'Q',
        note: 'Keyboard',
        photo: {
          width: 317,
          height: 520,
          alt: 'A Coldcard Q in its clear case, seen from the front: a colour screen above a full keyboard.',
        },
      },
    ],
    connection: 'USB, SD card',
    source: 'https://github.com/Coldcard/firmware',
    connectionDetail: 'USB, or SD card from Liana 11.0',
    // Edge is Coldcard's pre-release branch. Miniscript is not in the stable
    // channel, which is why the version reads the way it does. Liana refuses
    // a Coldcard below 6.2.1 ("Edge firmware v6.2.1" in `hw.rs`).
    p2wsh: { version: '6.2.1', of: 'Edge firmware' },
    taproot: { version: '6.3.3', of: 'Edge firmware' },
    // Coinkite's advisory of July 2026: seeds generated "on Mk4 and Mk5 before
    // standard version 5.6.0 or Edge version 6.6.0X, and on Q before standard
    // version 1.5.0Q or Edge version 6.6.0QX" are affected, and "Updating the
    // firmware does not change or repair an existing seed". Coinkite's entropy
    // figure is preliminary, so the docs give none: these
    // seeds have very little entropy and can be found by brute force.
    // https://blog.coinkite.com/coldcard-mk3-seed-generation-warning/
    // Both floors above sit below that fix. The Coldcard pages hold the detail.
    // The risk lies in a seed phrase generated before the fix, whatever the
    // firmware today: the wording never says that an update is enough.
    caution: {
      lines: ['Weak seeds', 'before 6.6.0'],
      detail:
        'Seed phrases generated before Edge firmware 6.6.0 have very little entropy and can be found by brute force. An update does not repair them.',
      href: '/devices/coldcard/#what-is-specific-to-coldcard',
    },
    since: '5.0',
  },
  {
    slug: 'bitbox',
    name: 'BitBox',
    models: 'BitBox02, BitBox02 Nova',
    lineup: [
      {
        slug: 'bitbox02',
        name: 'BitBox02',
        note: 'Multi and Bitcoin-only, from Liana 3.0',
        photo: {
          width: 336,
          height: 196,
          alt: 'A BitBox02 lying at an angle: a small black device with its name on the screen and a USB-C plug at one end.',
        },
      },
      {
        slug: 'bitbox02-nova',
        name: 'BitBox02 Nova',
        note: 'Multi and Bitcoin-only, from Liana 12.0',
        photo: {
          width: 351,
          height: 520,
          alt: 'A BitBox02 Nova standing at an angle: a black glass face with its name on the screen, a white body and a USB-C plug on top.',
        },
      },
    ],
    connection: 'USB',
    source: 'https://github.com/BitBoxSwiss/bitbox02-firmware',
    // The Nova needs Liana 12.0 ("Update library dependency to support
    // Bitbox02 Nova"). The device page says so.
    p2wsh: { version: '9.15.0' },
    taproot: { version: '9.21.0' },
    since: '3.0',
  },
  {
    slug: 'jade',
    name: 'Blockstream Jade',
    // Blockstream sells the original Jade as "Jade Classic". The Jade Plus
    // needs Liana 9.0, which added its device id. Jade Core is on
    // lianawallet.com's list and builds with the same USB configuration as the
    // Jade Plus; no Liana release note names it.
    models: 'Jade Classic, Jade Plus, Jade Core',
    lineup: [
      {
        slug: 'jade',
        name: 'Jade Classic',
        note: 'Camera and battery',
        photo: {
          width: 440,
          height: 520,
          alt: 'A Blockstream Jade Classic at an angle: a translucent dark case with a small screen and a USB-C port at one end.',
        },
      },
      {
        slug: 'jade-plus',
        name: 'Jade Plus',
        note: 'Larger screen, camera and battery',
        photo: {
          width: 250,
          height: 520,
          alt: 'A Blockstream Jade Plus seen from the front: a tall screen in a grey metal frame, above one button.',
        },
      },
      {
        slug: 'jade-core',
        name: 'Jade Core',
        note: 'No camera or battery',
        photo: {
          width: 254,
          height: 520,
          alt: 'A Blockstream Jade Core seen from the front: a tall screen in a black case, above one button.',
        },
      },
    ],
    // USB only. A session opened in QR mode refuses USB, so Liana cannot reach
    // the Jade. See /devices/jade/. The trap concerns the models with a camera
    // (Jade Classic, Jade Plus); the Jade Core has no QR mode.
    connection: 'USB',
    source: 'https://github.com/Blockstream/Jade',
    p2wsh: { version: '1.0.30' },
    // `doc/SIGNING_DEVICES.md`: Taproot support "is not yet available in the
    // firmware". Liana's list of Taproot-capable devices in `hw.rs` has no Jade,
    // so Liana refuses a Jade in a Taproot wallet whatever its firmware.
    taproot: { version: null, unsupported: true },
    since: '6.0',
  },
  {
    slug: 'specter-diy',
    name: 'Specter DIY',
    models: 'Specter DIY',
    lineup: [
      {
        slug: 'build',
        name: 'Specter DIY build',
        photo: {
          width: 302,
          height: 520,
          alt: 'An assembled Specter DIY in a dark case, seen from the front: a touchscreen that shows the PIN keypad.',
        },
      },
    ],
    connection: 'USB',
    source: 'https://github.com/cryptoadvance/specter-diy',
    // `doc/SIGNING_DEVICES.md` says 1.5.0; async-hwi says 1.8.0. The higher
    // number is the tested one.
    p2wsh: { version: '1.8.0' },
    // Documented floor. Liana itself checks no version for a Specter.
    taproot: { version: '1.9.0' },
    since: '0.1',
  },
  {
    slug: 'krux',
    name: 'Krux',
    // Krux is firmware for off-the-shelf hardware; the Maix Amigo is the one
    // device with its own page here.
    models: 'Maix Amigo and other Krux devices',
    lineup: [
      {
        slug: 'maix-amigo',
        name: 'Maix Amigo',
        photo: {
          width: 215,
          height: 414,
          alt: 'A Sipeed Maix Amigo at an angle: a touchscreen in a grey case, with three buttons on its edge.',
        },
      },
    ],
    connection: 'SD card',
    source: 'https://github.com/selfcustody/krux',
    connectionDetail: 'SD card only. Liana does not detect a Krux.',
    // `doc/SIGNING_DEVICES.md`: Miniscript "was introduced in v25.03.0", for
    // P2WSH and Taproot alike. Krux's changelog agrees ("Taproot and WSH
    // Miniscript support", 25.03.0).
    p2wsh: { version: '25.03.0' },
    taproot: { version: '25.03.0' },
    since: '11.0',
  },
];

/** Rendered form of a firmware floor. One place, so the matrix and the per-device
 *  table can never word the same fact differently. */
export function firmwareLabel(firmware: Firmware): string {
  if (firmware.unsupported) return 'Not supported';
  if (!firmware.version) return 'Not published';
  return firmware.of ? `${firmware.of} ${firmware.version}+` : `${firmware.version}+`;
}

/** Link text of a source repository: its owner and name, as GitHub writes them. */
export function sourceLabel(device: Device): string {
  return device.source.replace('https://github.com/', '');
}

export function getDevice(slug: string): Device {
  const device = devices.find((d) => d.slug === slug);
  // A typo in an MDX page should fail the build, not render an empty table.
  if (!device)
    throw new Error(
      `Unknown device "${slug}". Known: ${devices.map((d) => d.slug).join(', ')}`,
    );
  return device;
}

/** The models of a device that has photos. A page that asks for the photos of
 *  a device with none fails the build, like a page that names an unknown one. */
export function getLineup(device: Device): DeviceModel[] {
  if (!device.lineup)
    throw new Error(
      `No model photos for "${device.slug}": it has no lineup in src/lib/devices.ts.`,
    );
  return device.lineup;
}

export function getModel(device: Device, slug: string): DeviceModel {
  const lineup = getLineup(device);
  const model = lineup.find((m) => m.slug === slug);
  if (!model)
    throw new Error(
      `Unknown ${device.name} model "${slug}". Known: ${lineup.map((m) => m.slug).join(', ')}`,
    );
  return model;
}

/** Where the exported photo of a model is served. */
export function modelPhotoSrc(device: Device, model: DeviceModel): string {
  return `/images/devices/models/${device.slug}/${model.slug}.webp`;
}
