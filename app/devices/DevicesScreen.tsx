'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import form from '@/components/form.module.css';
import { detectDevice, type FoundDevice } from '@/lib/detectDevice';
import { deviceTypes, hardwareOf, mostDevices, nameOf, type Device } from '@/lib/devices';
import { send } from '@/lib/send';
import { DeviceForm } from './DeviceForm';
import { DevicePicture } from './DevicePicture';
import styles from './devices.module.css';

/** The form to add a device, and next to it the devices the person already has. */
export function DevicesScreen({ devices }: { devices: Device[] }) {
  const router = useRouter();
  const formTitle = useRef<HTMLHeadingElement>(null);
  const [editing, setEditing] = useState<Device | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [formNumber, setFormNumber] = useState(0); // a new number gives a new, empty form
  const [message, setMessage] = useState('');

  const [found, setFound] = useState<FoundDevice | null>(null);
  const [filledIn, setFilledIn] = useState(false);
  useEffect(() => { detectDevice().then(setFound); }, []);

  function fillIn() {
    setFilledIn(true);
    setFormNumber((number) => number + 1);
    setMessage('');
  }

  function edit(device: Device | null) {
    setEditing(device);
    setFilledIn(false);
    setFormNumber((number) => number + 1);
    setMessage('');
    if (device) formTitle.current?.scrollIntoView({ block: 'nearest' });
  }

  function saved(name: string) {
    const wasEditing = editing;
    edit(null);
    setMessage(wasEditing ? `${name} is saved.` : `${name} is added.`);
    router.refresh(); // reads the list again
  }

  async function remove(device: Device) {
    const problem = await send(`/api/devices/${device.id}`, undefined, 'DELETE');
    setRemoving(null);
    if (!problem && editing?.id === device.id) edit(null);
    setMessage(problem ?? `${nameOf(device)} is removed.`);
    router.refresh();
  }

  const canFillIn = found && !editing && !filledIn && !devices.some((device) => isSame(device, found));
  const full = devices.length >= mostDevices && !editing;

  return (
    <div className={styles.columns}>
      <section className={styles.card} aria-labelledby="form-title">
        <h2 id="form-title" ref={formTitle}>{editing ? `Change ${nameOf(editing)}` : 'Add a device'}</h2>
        {canFillIn && !full && (
          <div className={styles.found}>
            <p>This device: <strong>{describe(found)}</strong></p>
            <button type="button" className={form.link} onClick={fillIn}>Fill it in</button>
          </div>
        )}
        {filledIn && (
          <p className={styles.found} role="status">
            Filled in from your browser. {found?.model ? 'Check it' : found?.brand ? 'Add the model if you know it' : 'Add the brand, and the model if you know it'}, then press “Add device”.
          </p>
        )}
        {full
          ? <p>You have {mostDevices} devices, which is the most you can have. Remove one to add another.</p>
          : <DeviceForm key={formNumber} device={editing} found={filledIn ? found : null} onSaved={saved} onCancel={() => edit(null)} />}
      </section>

      <section className={styles.mine} aria-labelledby="list-title">
        <div className={styles.listTop}>
          <h2 id="list-title">Your devices</h2>
          <span>{devices.length} of {mostDevices}</span>
        </div>

        {devices.length === 0 && (
          <div className={styles.empty}>
            <div className={styles.emptyPictures} aria-hidden="true">
              <DevicePicture type="SmartWatch" />
              <DevicePicture type="Mobile" />
              <DevicePicture type="Tablet" />
              <DevicePicture type="Computer" />
            </div>
            <p>Nothing here yet. Start with the phone you use every day.</p>
          </div>
        )}

        <ul className={styles.list}>
          {devices.map((device) => (
            <li key={device.id} className={device.id === editing?.id ? `${styles.device} ${styles.editing}` : styles.device}>
              <DevicePicture type={device.type} />
              <div className={styles.about}>
                <strong>{nameOf(device)}</strong>
                <span>{systemName(device)}</span>
                <small>{hardwareOf(device)}</small>
              </div>

              {removing === device.id ? (
                <div className={styles.actions} role="group" aria-label={`Remove ${nameOf(device)}?`}>
                  <button type="button" className={`${form.link} ${styles.danger}`} autoFocus onClick={() => remove(device)}>Yes, remove</button>
                  <button type="button" className={form.link} onClick={() => setRemoving(null)}>Keep</button>
                </div>
              ) : (
                <div className={styles.actions}>
                  <button type="button" className={form.link} aria-label={`Change ${nameOf(device)}`} onClick={() => edit(device)}>Change</button>
                  <button type="button" className={form.link} aria-label={`Remove ${nameOf(device)}`} onClick={() => setRemoving(device.id)}>Remove</button>
                </div>
              )}
            </li>
          ))}
        </ul>

        <p className={styles.message} role="status">{message}</p>

        {devices.length > 0 && <Link href="/tester" className={`${form.submit} ${styles.done}`}>I&apos;m done</Link>}
      </section>
    </div>
  );
}

/** "Android 16", or only "Android" without a version. For another system, people write its name with the version. */
function systemName({ os, osVersion }: Device): string {
  if (os === 'Other') return osVersion ?? 'Other system';
  return osVersion ? `${os} ${osVersion}` : os;
}

/** "Samsung Galaxy S24, Android 16", "iPhone, iOS 27.2" or "Computer, Windows 11". */
function describe({ type, brand, model, os, osVersion }: FoundDevice): string {
  const appleNames: Record<string, string> = { iOS: 'iPhone', iPadOS: 'iPad', macOS: 'Mac' };
  const name = [brand, model].filter(Boolean).join(' ');
  const kind = appleNames[os ?? ''] ?? deviceTypes[type].name;
  return `${model ? name : kind}, ${[os, osVersion].filter(Boolean).join(' ')}`;
}

/** Is this device probably in the list already? Without a model, look at the kind of device and its system. */
function isSame(device: Device, found: FoundDevice): boolean {
  if (device.type !== found.type || device.os !== found.os) return false;
  return !found.model || device.model?.toLowerCase() === found.model.toLowerCase();
}
