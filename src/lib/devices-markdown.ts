import {
  type Device,
  devices,
  type Firmware,
  getDevice,
  getLineup,
  getModel,
  modelPhotoSrc,
  sourceLabel,
} from '@/lib/devices';

/**
 * The Markdown twin of the device components of `src/components/mdx/devices.tsx`.
 *
 * The processed Markdown of a page keeps its JSX as written, so without this
 * the `/md/` export of a device page would show `<DeviceFirmware device="ledger" />`
 * where the page shows a table. Each tag is replaced here by the same rows,
 * read from the same data file, so the export never needs a number of its own.
 *
 * Keep each rendering in step with its component: same columns, same rows,
 * same words for a missing floor.
 */

function firmwareText(value: Firmware): string {
  if (value.unsupported) return 'Not supported';
  if (!value.version) return 'Not published';
  return `${value.of ? `${value.of} ` : ''}${value.version} or later`;
}

function cautionText(device: Device, floor: 'p2wsh' | 'taproot'): string {
  const caution = device.caution;
  if (!caution || (caution.only && caution.only !== floor)) return '';
  return ` ([${caution.lines.join(' ')}](${caution.href}))`;
}

function deviceLink(device: Device): string {
  return `[${device.name}](/devices/${device.slug}/)`;
}

function table(header: string[], rows: string[][]): string {
  const line = (cells: string[]) => `| ${cells.join(' | ')} |`;
  return [line(header), line(header.map(() => '---')), ...rows.map(line)].join('\n');
}

function deviceMatrix(): string {
  return table(
    ['Device', 'Models', 'Segwit (P2WSH)', 'Taproot (P2TR)', 'Connection', 'Liana'],
    devices.map((device) => [
      deviceLink(device),
      device.models,
      firmwareText(device.p2wsh) + cautionText(device, 'p2wsh'),
      firmwareText(device.taproot) + cautionText(device, 'taproot'),
      device.connection,
      `[${device.since}](/changelog/${device.since}/)`,
    ]),
  );
}

function taprootDevices(slugs: string[]): string {
  return table(
    ['Signing device', 'Firmware'],
    slugs
      .map(getDevice)
      .map((device) => [
        deviceLink(device) + (device.models !== device.name ? ` (${device.models})` : ''),
        firmwareText(device.taproot),
      ]),
  );
}

function deviceFirmware(slug: string): string {
  const device = getDevice(slug);
  return table(
    ['', device.name],
    [
      ['**Models**', device.models],
      ['**Connection**', device.connectionDetail ?? device.connection],
      ['**For a Segwit (P2WSH) wallet**', firmwareText(device.p2wsh)],
      ['**For a Taproot (P2TR) wallet**', firmwareText(device.taproot)],
      ['**Supported since**', `[Liana ${device.since}](/changelog/${device.since}/)`],
      ['**Source code**', `[${sourceLabel(device)}](${device.source})`],
    ],
  );
}

function deviceModels(slug: string): string {
  const device = getDevice(slug);
  return getLineup(device)
    .map(
      (model) =>
        `- [${model.name}](/devices/${device.slug}/${model.slug}/)${model.note ? `: ${model.note}` : ''}`,
    )
    .join('\n');
}

function devicePhoto(slug: string, modelSlug: string): string {
  const device = getDevice(slug);
  const model = getModel(device, modelSlug);
  return `![${model.photo.alt}](${modelPhotoSrc(device, model)})`;
}

/** The value of `name="…"`, or of `name={…}` as written in the source. */
function attribute(attributes: string, name: string): string {
  const match = attributes.match(new RegExp(`\\b${name}=(?:"([^"]*)"|\\{([^}]*)\\})`));
  const value = match?.[1] ?? match?.[2];
  if (value === undefined) throw new Error(`Device component without ${name}: ${attributes}`);
  return value;
}

const TAG =
  /<(DeviceMatrix|DeviceFirmware|DeviceModels|DevicePhoto|TaprootDevices)\b([^>]*?)\/>/g;

/** Replaces every device component of a page's processed Markdown. */
export function renderDeviceComponents(markdown: string): string {
  return markdown.replace(TAG, (_tag, name: string, attributes: string) => {
    switch (name) {
      case 'DeviceMatrix':
        return deviceMatrix();
      case 'DeviceFirmware':
        return deviceFirmware(attribute(attributes, 'device'));
      case 'DeviceModels':
        return deviceModels(attribute(attributes, 'device'));
      case 'DevicePhoto':
        return devicePhoto(attribute(attributes, 'device'), attribute(attributes, 'model'));
      default:
        return taprootDevices(
          [...attribute(attributes, 'devices').matchAll(/'([^']+)'/g)].map((m) => m[1] ?? ''),
        );
    }
  });
}
