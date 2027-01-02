'use client';

import { createContext, useContext, type InputHTMLAttributes, type ReactNode } from 'react';
import form from '@/components/form.module.css';
import { Star } from '@/components/Star';
import styles from './campaigns.module.css';
import type { Problem } from './draft';

/** The one problem that shows now, so each field can find its own. */
export const ProblemContext = createContext<Problem | null>(null);

/** What to add to the input with this id. With a problem, screen readers read the message together with the field. */
export function useProblem(id: string, hint?: ReactNode) {
  const problem = useContext(ProblemContext);
  const message = problem?.field === id ? problem.message : null;
  const describedBy = [message && `${id}-problem`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;

  return {
    input: { 'aria-invalid': message ? true : undefined, 'aria-describedby': describedBy },
    message: message && <p id={`${id}-problem`} className={form.error}>{message}</p>,
  };
}

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  /** Shown inside the field, before the text. For example $. */
  before?: string;
};

export function Field({ id, label, value, onChange, hint, before, required, ...rest }: FieldProps) {
  const { input, message } = useProblem(id, hint);

  return (
    <div className={form.field}>
      <label htmlFor={id}>{label}{required && <Star />}</label>
      <div className={before ? styles.before : undefined}>
        {before && <span aria-hidden="true">{before}</span>}
        <input id={id} value={value} onChange={(event) => onChange(event.target.value)} autoComplete="off"
          aria-required={required} {...input} {...rest} />
      </div>
      {message}
      {hint && <small id={`${id}-hint`} className={form.hint}>{hint}</small>}
    </div>
  );
}

type ChoicesProps<T extends string> = {
  id: string;
  label: string;
  /** Each choice, and how people see it. */
  names: Record<T, string>;
  chosen: T[];
  onChange: (chosen: T[]) => void;
  /** Only one can be chosen. */
  single?: boolean;
};

/** Round buttons to choose one or more. Underneath they are normal radio buttons or checkboxes. */
export function Choices<T extends string>({ id, label, names, chosen, onChange, single }: ChoicesProps<T>) {
  const { input, message } = useProblem(id);
  const all = Object.keys(names) as T[];

  function press(name: T) {
    if (single) onChange([name]);
    else onChange(all.filter((other) => (other === name ? !chosen.includes(name) : chosen.includes(other))));
  }

  return (
    <fieldset id={id} className={styles.choices} aria-describedby={input['aria-describedby']}>
      <legend>{label}<Star /></legend>
      <div>
        {all.map((name) => (
          <label key={name}>
            <input type={single ? 'radio' : 'checkbox'} name={id} value={name} checked={chosen.includes(name)}
              aria-invalid={input['aria-invalid']} onChange={() => press(name)} />
            {names[name]}
          </label>
        ))}
      </div>
      {message}
    </fieldset>
  );
}

export function Checkbox({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className={styles.checkbox}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span>{label}<small className={form.hint}>{hint}</small></span>
    </label>
  );
}

export const Note = ({ children }: { children: ReactNode }) => <p className={styles.note}>{children}</p>;

export const Optional = () => <small className={styles.optional}>(optional)</small>;

export const Tick = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7" /></svg>;
