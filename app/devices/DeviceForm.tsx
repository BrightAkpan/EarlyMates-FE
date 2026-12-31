'use client';

import { useEffect, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import form from '@/components/form.module.css';
import { Star } from '@/components/Star';
import { SuggestInput } from '@/components/SuggestInput';
import type { FoundDevice } from '@/lib/detectDevice';
import { deviceTypes, nameOf, systemOf, type Device, type DeviceType } from '@/lib/devices';
import { send } from '@/lib/send';
import { DevicePicture } from './DevicePicture';
import styles from './devices.module.css';

type Props = {
  /** The device to change. Empty for a new one. */
  device: Device | null;
  /** What we already know about a new device. */
  found: FoundDevice | null;
  onSaved: (name: string) => void;
  onCancel: () => void;
};

export function DeviceForm({ device, found, onSaved, onCancel }: Props) {
  const start: Partial<Device> = device ?? found ?? {};
  const [type, setType] = useState<DeviceType>(start.type ?? 'Mobile');
  const [brand, setBrand] = useState(start.brand ?? '');
  const [model, setModel] = useState(start.model ?? '');
  const [os, setOs] = useState(start.os ?? '');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const info = deviceTypes[type];
  const brands = useDeviceList({ type });
  const models = useDeviceList({ type, brand: brand.trim() });
  const system = info.systems.find(({ name }) => name === os);

  function changeType(newType: DeviceType) {
    if (newType === type) return;
    const isApple = brand.trim().toLowerCase() === 'apple';
    setType(newType);
    setModel(''); // a phone model is never a watch
    setOs((isApple && systemOf(newType, brand)) || '');
  }

  /** Chosen from the list. An old model doesn't fit a new brand, and we often know the operating system. */
  function pickBrand(newBrand: string) {
    if (newBrand === brand) return;
    setBrand(newBrand);
    setModel('');
    if (os !== 'Other') setOs(systemOf(type, newBrand) ?? '');
  }

  function pickModel(newModel: string) {
    setModel(newModel);
    if (os !== 'Other') setOs(systemOf(type, brand) ?? os);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => (data.get(name) as string | null)?.trim() || null;
    const number = (name: string) => (text(name) ? Number(text(name)) : null);

    setSending(true);
    setError('');

    const problem = await send(device ? `/api/devices/${device.id}` : '/api/devices', {
      type,
      brand: brand.trim(),
      model: model.trim() || null,
      os,
      osVersion: text('osVersion'),
      memoryGb: number('memoryGb'),
      screenInches: number('screenInches'),
      caseMm: number('caseMm'),
      processor: text('processor'),
      graphics: text('graphics'),
    }, device ? 'PUT' : 'POST');

    if (problem) {
      setError(problem);
      setSending(false);
    } else {
      onSaved(nameOf({ brand: brand.trim(), model: model.trim() }));
    }
  }

  return (
    <form className={form.form} onSubmit={save}>
      <p className={styles.required}><Star /> Required</p>

      <fieldset className={styles.types}>
        <legend>Type</legend>
        {(Object.keys(deviceTypes) as DeviceType[]).map((name) => (
          <label key={name} className={styles.type}>
            <input type="radio" name="type" value={name} checked={type === name} onChange={() => changeType(name)} />
            <DevicePicture type={name} />
            {deviceTypes[name].name}
          </label>
        ))}
      </fieldset>

      <div className={`${form.row} ${form.wideRow}`}>
        <SuggestInput id="brand" label="Brand" value={brand} onChange={setBrand} onPick={pickBrand} suggestions={brands}
          placeholder={info.brandExample} maxLength={40} required />
        <SuggestInput id="model" label="Model" value={model} onChange={setModel} onPick={pickModel} suggestions={models}
          placeholder={info.modelExample} maxLength={60} />
      </div>

      <div>
        <div className={`${form.row} ${form.wideRow}`}>
          <div className={form.field}>
            <label htmlFor="os">Operating system<Star /></label>
            <select id="os" required value={os} onChange={(event) => setOs(event.target.value)}>
              <option value="" disabled>Choose</option>
              {info.systems.map(({ name }) => <option key={name}>{name}</option>)}
            </select>
          </div>
          <Field name="osVersion" label={os === 'Other' ? 'Name and version' : 'Version'} maxLength={30}
            placeholder={(system ?? info.systems[0]).example} defaultValue={start.osVersion ?? ''} aria-describedby="version-help" />
        </div>
        <small id="version-help" className={`${form.hint} ${styles.help}`}>
          {!system && 'Choose the operating system to see where to find the version.'}
          {system && (system.where.startsWith('Write') ? `${system.where}.` : `Find the version in: ${system.where}.`)}
        </small>
      </div>

      <fieldset className={styles.hardware}>
        <legend>Hardware <small>(optional)</small></legend>
        <div className={`${form.row} ${form.wideRow}`}>
          {type === 'Computer' && (
            <>
              <Field name="processor" label="Processor" maxLength={60} placeholder="Intel Core i7-1360P" defaultValue={start.processor ?? ''} />
              <Field name="graphics" label="Graphics card" maxLength={60} placeholder="NVIDIA RTX 4060" defaultValue={start.graphics ?? ''} />
            </>
          )}
          {type !== 'SmartWatch' && (
            <>
              <Field name="memoryGb" label="Memory (RAM), GB" type="number" min={1} max={2048} step={1}
                placeholder={type === 'Computer' ? '16' : '8'} defaultValue={start.memoryGb ?? ''} />
              <Field name="screenInches" label="Screen size, inches" type="number" min={1} max={100} step={0.1}
                placeholder={{ Mobile: '6.2', Tablet: '11', Computer: '13.4' }[type]} defaultValue={start.screenInches ?? ''} />
            </>
          )}
          {type === 'SmartWatch' && (
            <Field name="caseMm" label="Case size, mm" type="number" min={20} max={70} step={1} placeholder="44" defaultValue={start.caseMm ?? ''} />
          )}
        </div>
      </fieldset>

      <button type="submit" className={form.submit} disabled={sending}>{device ? 'Save changes' : 'Add device'}</button>
      {device && <button type="button" className={form.link} onClick={onCancel}>Cancel</button>}
      <p className={`${form.error} ${form.message}`} role="status">{error}</p>
    </form>
  );
}

/** The brands, or the models of a brand. Empty while it loads, and if something goes wrong: people can still type. */
function useDeviceList({ type, brand }: { type: DeviceType; brand?: string }): string[] {
  const [list, setList] = useState<string[]>([]);

  useEffect(() => {
    setList([]);
    if (brand === '') return;

    const stop = new AbortController();
    const wait = setTimeout(async () => {
      try {
        const query = new URLSearchParams({ type, ...(brand && { brand }) });
        const response = await fetch(`/api/device-models?${query}`, { signal: stop.signal });
        if (response.ok) setList(await response.json());
      } catch {
        // no suggestions
      }
    }, brand === undefined ? 0 : 200); // not at every letter

    return () => {
      clearTimeout(wait);
      stop.abort();
    };
  }, [type, brand]);

  return list;
}

function Field({ name, label, ...input }: { name: string; label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={form.field}>
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} autoComplete="off" {...input} />
    </div>
  );
}
