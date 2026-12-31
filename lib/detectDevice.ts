import type { Device } from './devices';

/** What we could find out about the device that opened the page. The person checks it and fills in the rest. */
export type FoundDevice = Pick<Device, 'type'> & Partial<Device>;

type Hints = { platform: string; platformVersion?: string; model?: string };
type UserAgentData = { mobile: boolean; getHighEntropyValues(names: string[]): Promise<Hints> };

/**
 * Asks the browser which device this is. Empty if it doesn't say.
 * Chrome, Edge and Samsung Internet say the most: also the Android model and the Windows version.
 * They only do so on https and on localhost. No browser gives the model of an iPhone or a computer.
 */
export async function detectDevice(): Promise<FoundDevice | null> {
  try {
    const data = (navigator as Navigator & { userAgentData?: UserAgentData }).userAgentData;
    const hints = await data?.getHighEntropyValues(['platformVersion', 'model']);
    return hints?.platform ? await fromHints(hints, data!.mobile) : fromUserAgent(navigator.userAgent, navigator.maxTouchPoints);
  } catch {
    return null; // people can always fill it in themselves
  }
}

async function fromHints({ platform, platformVersion = '', model = '' }: Hints, isMobile: boolean): Promise<FoundDevice | null> {
  const major = Number.parseInt(platformVersion, 10) || 0;

  switch (platform) {
    case 'Android':
      return { os: 'Android', osVersion: short(platformVersion), ...await androidName(model, isMobile) };
    case 'Windows':
      // Windows gives its own numbers: 13 and higher is Windows 11, see Microsoft's "Detect Windows 11".
      return { type: 'Computer', os: 'Windows', osVersion: major >= 13 ? '11' : major > 0 ? '10' : undefined, ...graphicsCard() };
    case 'macOS':
      return { type: 'Computer', brand: 'Apple', os: 'macOS', osVersion: short(platformVersion), ...graphicsCard() };
    case 'Chrome OS':
    case 'Chromium OS':
      return { type: 'Computer', os: 'ChromeOS', osVersion: undefined };
    case 'Linux':
      return { type: 'Computer', os: 'Linux', ...graphicsCard() };
    default:
      return null;
  }
}

/** Safari and Firefox: less exact, because they hide or freeze some numbers. Leave out what we can't trust. */
function fromUserAgent(text: string, touchPoints: number): FoundDevice | null {
  if (/iPhone|iPad/.test(text) || (/Macintosh/.test(text) && touchPoints > 1)) {
    const isPhone = /iPhone/.test(text);
    return { type: isPhone ? 'Mobile' : 'Tablet', brand: 'Apple', os: isPhone ? 'iOS' : 'iPadOS', osVersion: appleVersion(text) };
  }

  if (/Android/.test(text)) {
    const version = text.match(/Android (\d+)/)?.[1];
    return { type: /Tablet/.test(text) ? 'Tablet' : 'Mobile', os: 'Android', osVersion: version === '10' ? undefined : version }; // "10" is often not true
  }

  if (/Windows NT/.test(text)) return { type: 'Computer', os: 'Windows', ...graphicsCard() };
  if (/Macintosh/.test(text)) return { type: 'Computer', brand: 'Apple', os: 'macOS', ...graphicsCard() };
  if (/Linux|X11/.test(text)) return { type: 'Computer', os: 'Linux', ...graphicsCard() };
  return null;
}

/** Since iOS 26 the system version stays at 18, but Safari's own version is the same as the system's. */
function appleVersion(text: string): string | undefined {
  const safari = text.match(/Version\/(\d+(?:\.\d+)?)/)?.[1];
  if (safari && Number.parseInt(safari, 10) >= 26) return safari;

  const system = text.match(/OS (\d+)_(\d+)/);
  const mayBeFrozen = !safari && system?.[1] === '18' && Number(system[2]) >= 6;
  return system && !mayBeFrozen ? `${system[1]}.${system[2]}` : undefined;
}

/** SM-S921B becomes a phone: Samsung Galaxy S24. Without a name, tablets are the ones that don't ask for mobile pages. */
async function androidName(code: string, isMobile: boolean): Promise<FoundDevice> {
  const type = isMobile ? 'Mobile' : 'Tablet';
  if (!code) return { type };

  const response = await fetch(`/api/device-models/by-code?code=${encodeURIComponent(code)}`);
  if (response.status !== 200) return { type, model: code.slice(0, 60) }; // we don't know this code

  const name = (await response.json()) as { type: Device['type']; brand: string; model: string };

  const isFoldable = /fold|flip/i.test(name.model); // open, it can look like a tablet
  return { ...name, type: name.type === 'Mobile' && !isFoldable ? type : name.type };
}

/** The graphics card, from the browser's 3D support. On a Mac with an Apple chip, this is the processor. */
function graphicsCard(): Partial<Device> {
  const gl = document.createElement('canvas').getContext('webgl');
  if (!gl) return {};

  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const text = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  gl.getExtension('WEBGL_lose_context')?.loseContext();

  // For example: ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 (0x00002786) Direct3D11 vs_5_0 ps_5_0, D3D11)
  const inside = text.match(/^ANGLE \([^,]+, (.+)$/)?.[1] ?? text;
  const name = inside
    .replace(/^ANGLE Metal Renderer: /, '')
    .replace(/\((R|TM)\)/g, '')
    .split(/ \(| Direct3D|, or similar|, Unspecified|, OpenGL|\/PCIe|, D3D|\)$/)[0]
    .trim();

  if (/^Apple M\d/.test(name)) return { processor: name };
  if (!/nvidia|geforce|radeon|amd|intel|arc|quadro|adreno/i.test(name) || name.length > 60) return {};
  return { graphics: name };
}

/** "15.0.0" becomes "15", and "15.2.0" becomes "15.2". */
function short(version: string): string | undefined {
  return version.replace(/(\.0)+$/, '') || undefined;
}
