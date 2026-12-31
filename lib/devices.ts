/** The same words and limits as in the backend, see the Devices folder there. */
export type DeviceType = 'Mobile' | 'Tablet' | 'SmartWatch' | 'Computer';

export type Device = {
  id: string;
  type: DeviceType;
  brand: string;
  model: string | null;
  os: string;
  osVersion: string | null;
  memoryGb: number | null;
  screenInches: number | null;
  caseMm: number | null;
  processor: string | null;
  graphics: string | null;
};

export const mostDevices = 20;

type TypeInfo = {
  name: string;
  brandExample: string;
  modelExample: string;
  /** The operating systems, each with an example and where to find the version. */
  systems: { name: string; example: string; where: string }[];
};

export const deviceTypes: Record<DeviceType, TypeInfo> = {
  Mobile: {
    name: 'Mobile',
    brandExample: 'Samsung',
    modelExample: 'Galaxy S24',
    systems: [
      { name: 'Android', example: '16', where: 'Settings, then About phone' },
      { name: 'iOS', example: '27.2', where: 'Settings, then General, then About' },
      { name: 'Other', example: 'HarmonyOS 4', where: 'Write the name and the version' },
    ],
  },
  Tablet: {
    name: 'Tablet',
    brandExample: 'Samsung',
    modelExample: 'Galaxy Tab S10+',
    systems: [
      { name: 'Android', example: '16', where: 'Settings, then About tablet' },
      { name: 'iPadOS', example: '27.2', where: 'Settings, then General, then About' },
      { name: 'Other', example: 'HarmonyOS 4', where: 'Write the name and the version' },
    ],
  },
  SmartWatch: {
    name: 'Smart watch',
    brandExample: 'Samsung',
    modelExample: 'Galaxy Watch7',
    systems: [
      { name: 'Wear OS', example: '6', where: 'On the watch: Settings, then About watch' },
      { name: 'watchOS', example: '27.2', where: 'On the watch: Settings, then General, then About' },
      { name: 'Other', example: 'Garmin OS 13', where: 'Write the name and the version' },
    ],
  },
  Computer: {
    name: 'Computer',
    brandExample: 'Dell',
    modelExample: 'XPS 13',
    systems: [
      { name: 'Windows', example: '11 24H2', where: 'Settings, then System, then About' },
      { name: 'macOS', example: '27.2', where: 'Apple menu, then About This Mac' },
      { name: 'Linux', example: 'Ubuntu 24.04', where: 'Write the name and the version' },
      { name: 'ChromeOS', example: '131', where: 'Settings, then About ChromeOS' },
      { name: 'Other', example: 'FreeBSD 14', where: 'Write the name and the version' },
    ],
  },
};

/** "Samsung Galaxy S24", or only "Samsung" without a model. */
export const nameOf = ({ brand, model }: Pick<Device, 'brand' | 'model'>) => (model ? `${brand} ${model}` : brand);

/** What the person knows about the hardware, e.g. "8 GB memory, 6.2-inch screen". */
export function hardwareOf(device: Device): string {
  return [
    device.processor,
    device.graphics,
    device.memoryGb && `${device.memoryGb} GB memory`,
    device.screenInches && `${device.screenInches}-inch screen`,
    device.caseMm && `${device.caseMm} mm case`,
  ].filter(Boolean).join(', ');
}

/** The operating system that a phone, tablet or Apple product always has. Empty if it can be more than one. */
export function systemOf(type: DeviceType, brand: string): string | null {
  const isMobileOrTablet = type === 'Mobile' || type === 'Tablet';
  if (brand.trim().toLowerCase() !== 'apple') return isMobileOrTablet ? 'Android' : null;
  return { Mobile: 'iOS', Tablet: 'iPadOS', SmartWatch: 'watchOS', Computer: 'macOS' }[type];
}
