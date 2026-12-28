import Link from 'fumadocs-core/link';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import {
  type Device,
  devices,
  firmwareLabel,
  getDevice,
  getLineup,
  getModel,
  modelPhotoSrc,
  sourceLabel,
} from '@/lib/devices';

/**
 * The five renderings of `src/lib/devices.ts`.
 *
 * `<DeviceMatrix />`: every device, on `/devices/`.
 * `<TaprootDevices devices={['ledger']} />`: some devices and their Taproot
 * floor, on a page whose wallets are always Taproot.
 * `<DeviceFirmware device="ledger" />`: one device, on its own page.
 * `<DeviceModels device="ledger" />`: the models of a device as a row of
 * photos, each a link to the model's page.
 * `<DevicePhoto device="ledger" model="nano-x" />`: one of those photos, at
 * the top of the model's page.
 *
 * The tables inherit the table styling in liana.chrome.css. The matrix has six
 * columns, so it also takes the frame that a Markdown table gets, and scrolls
 * inside it on a narrow screen. A bare `<table>` has no frame: its last columns
 * were cut off below the full 640 px column, with no way to reach them.
 */
const ScrollingTable = defaultMdxComponents.table;

function FirmwareCell({ value }: { value: Device['p2wsh'] }) {
  if (value.unsupported) {
    return <span className="liana-device-no">Not supported</span>;
  }
  if (!value.version) {
    return <span className="liana-device-unknown">Not published</span>;
  }
  return (
    <>
      {value.of ? <span className="liana-device-of">{value.of} </span> : null}
      {value.version} or later
    </>
  );
}

/**
 * The caution of a device, under each of its two firmware floors in the
 * matrix, or under the one its `only` names. Its two lines stay whole, so the
 * cell shows two lines of it and no more. The `title` holds the whole fact: a
 * tooltip for the pointer, and the description a screen reader gives after
 * the link's own words.
 */
function Caution({ value, floor }: { value: Device['caution']; floor: 'p2wsh' | 'taproot' }) {
  if (!value || (value.only && value.only !== floor)) return null;
  return (
    <Link href={value.href} className="liana-device-caution" title={value.detail}>
      <span>{value.lines[0]} </span>
      <span>{value.lines[1]}</span>
    </Link>
  );
}

/**
 * The models of a device, each name kept on one line by no-break spaces. In a
 * narrow cell "Nano S" over "Plus" reads as two devices.
 */
function modelNames(device: Device) {
  return getLineup(device).reduce(
    (text, { name }) => text.replace(name, name.replaceAll(' ', '\u00a0')),
    device.models,
  );
}

export function DeviceMatrix() {
  return (
    <ScrollingTable className="liana-device-matrix">
      <thead>
        <tr>
          <th>Device</th>
          <th>Models</th>
          <th>Segwit (P2WSH)</th>
          <th>Taproot (P2TR)</th>
          <th>Connection</th>
          <th>Liana</th>
        </tr>
      </thead>
      <tbody>
        {devices.map((device) => (
          <tr key={device.slug}>
            <td>
              <Link href={`/devices/${device.slug}/`}>{device.name}</Link>
            </td>
            <td>{modelNames(device)}</td>
            <td>
              <FirmwareCell value={device.p2wsh} />
              <Caution value={device.caution} floor="p2wsh" />
            </td>
            <td>
              <FirmwareCell value={device.taproot} />
              <Caution value={device.caution} floor="taproot" />
            </td>
            <td>{device.connection}</td>
            <td>
              <Link href={`/changelog/${device.since}/`}>{device.since}</Link>
            </td>
          </tr>
        ))}
      </tbody>
    </ScrollingTable>
  );
}

/**
 * The models of a device, each a photo above its name, each a link to its page.
 *
 * A list, so a screen reader announces how many models there are. The photo
 * has an empty `alt`: the name right under it is the link's text, and a
 * description of the picture between the two would only delay it. The model's
 * own page carries the description (`<DevicePhoto />`).
 *
 * A plain <img>, like `<Figure>`: the export has no image server. The width and
 * height attributes give the browser the ratio before the file arrives.
 */
export function DeviceModels({ device: slug }: { device: string }) {
  const device = getDevice(slug);

  return (
    <ul className="liana-models not-prose" aria-label={`${device.name} models`}>
      {getLineup(device).map((model) => (
        <li key={model.slug}>
          <Link
            href={`/devices/${device.slug}/${model.slug}/`}
            data-card
            className="liana-model"
          >
            {/* biome-ignore lint/performance/noImgElement: static export, no image server */}
            <img
              src={modelPhotoSrc(device, model)}
              alt=""
              width={model.photo.width}
              height={model.photo.height}
              loading="lazy"
              decoding="async"
            />
            {/* The space parts the two in the link's name: "Nano X Two buttons". */}
            <span className="liana-model__name">{model.name}</span>{' '}
            {model.note ? <span className="liana-model__note">{model.note}</span> : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The photo of one model, at the top of its page. It is the first thing under
 * the title, so it loads at once and its room is reserved.
 */
export function DevicePhoto({
  device: slug,
  model: modelSlug,
}: {
  device: string;
  model: string;
}) {
  const device = getDevice(slug);
  const model = getModel(device, modelSlug);

  return (
    <div className="liana-model-photo not-prose">
      {/* biome-ignore lint/performance/noImgElement: static export, no image server */}
      <img
        src={modelPhotoSrc(device, model)}
        alt={model.photo.alt}
        width={model.photo.width}
        height={model.photo.height}
        loading="eager"
        decoding="async"
      />
    </div>
  );
}

/**
 * Some devices and their Taproot (P2TR) floor, for a page whose wallets are
 * always Taproot, such as Liana Business. Two columns: the device with its
 * models, and the firmware it needs.
 */
export function TaprootDevices({ devices: slugs }: { devices: string[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Signing device</th>
          <th>Firmware</th>
        </tr>
      </thead>
      <tbody>
        {slugs.map(getDevice).map((device) => (
          <tr key={device.slug}>
            <td>
              <Link href={`/devices/${device.slug}/`}>{device.name}</Link>
              {device.models !== device.name ? ` (${device.models})` : null}
            </td>
            <td>
              <FirmwareCell value={device.taproot} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function DeviceFirmware({ device: slug }: { device: string }) {
  const device = getDevice(slug);

  return (
    <table>
      <tbody>
        <tr>
          <td>
            <strong>Models</strong>
          </td>
          <td>{device.models}</td>
        </tr>
        <tr>
          <td>
            <strong>Connection</strong>
          </td>
          <td>{device.connectionDetail ?? device.connection}</td>
        </tr>
        <tr>
          <td>
            <strong>For a Segwit (P2WSH) wallet</strong>
          </td>
          <td>{firmwareLabel(device.p2wsh)}</td>
        </tr>
        <tr>
          <td>
            <strong>For a Taproot (P2TR) wallet</strong>
          </td>
          <td>{firmwareLabel(device.taproot)}</td>
        </tr>
        <tr>
          <td>
            <strong>Supported since</strong>
          </td>
          <td>
            <Link href={`/changelog/${device.since}/`}>Liana {device.since}</Link>
          </td>
        </tr>
        <tr>
          <td>
            <strong>Source code</strong>
          </td>
          <td>
            <Link href={device.source}>{sourceLabel(device)}</Link>
          </td>
        </tr>
      </tbody>
    </table>
  );
}
