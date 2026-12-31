'use client';

import { useId, useState, type KeyboardEvent } from 'react';
import form from './form.module.css';
import { Star } from './Star';
import styles from './SuggestInput.module.css';

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** The person chose a suggestion. */
  onPick: (value: string) => void;
  suggestions: string[];
  placeholder?: string;
  maxLength?: number;
  required?: boolean;
};

const mostShown = 60;

/** A text field with suggestions. People can also write something that is not in the list. */
export function SuggestInput({ id, label, value, onChange, onPick, suggestions, placeholder, maxLength, required }: Props) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [typed, setTyped] = useState(false); // before typing, show everything, also if the field is filled in

  const matches = typed ? search(suggestions, value) : suggestions;
  const shown = matches.slice(0, mostShown);
  const unknown = typed && value.trim() !== '' && matches.length === 0 && suggestions.length > 0;

  function show(isTyping: boolean) {
    setOpen(true);
    setTyped(isTyping);
    setActive(-1);
  }

  function pick(suggestion: string) {
    onPick(suggestion);
    setOpen(false);
  }

  function move(step: number) {
    if (!open) show(false);
    if (shown.length === 0) return;
    const next = active === -1 && step < 0 ? shown.length - 1 : (active + step + shown.length) % shown.length;
    setActive(next);
    document.getElementById(`${listId}-${next}`)?.scrollIntoView({ block: 'nearest' });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter' && open && active >= 0) {
      event.preventDefault(); // choose, don't send the form
      pick(shown[active]);
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  }

  return (
    <div className={`${form.field} ${styles.box}`}>
      <label htmlFor={id}>{label}{required && <Star />}</label>
      <input
        id={id}
        name={id}
        role="combobox"
        aria-expanded={open && shown.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        onChange={(event) => { onChange(event.target.value); show(true); }}
        onClick={() => { if (!open) show(false); }}
        onFocus={() => show(false)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />

      {/* Keep the cursor in the field while people use the list. */}
      <div className={styles.menu} hidden={!open || (shown.length === 0 && !unknown)} onMouseDown={(event) => event.preventDefault()}>
        <ul id={listId} role="listbox" aria-label={label}>
          {open && shown.map((suggestion, index) => (
            <li key={suggestion} id={`${listId}-${index}`} role="option" aria-selected={index === active} onClick={() => pick(suggestion)}>
              {suggestion}
            </li>
          ))}
        </ul>
        {matches.length > mostShown && <p>{matches.length - mostShown} more. Keep typing to find yours.</p>}
      </div>
      <p className={styles.unknown} role="status">{open && unknown ? 'Not in our list. That’s fine, keep what you wrote.' : ''}</p>
    </div>
  );
}

/** Finds "Galaxy S24" with "s24", "galaxy 24" and "galaxys24". Names that start with the text come first. */
function search(suggestions: string[], text: string): string[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return suggestions;

  const wanted = words.join('');
  const score = (suggestion: string) => {
    const name = suggestion.toLowerCase();
    if (name.startsWith(words.join(' '))) return 0;
    if (words.every((word) => name.split(/[\s(-]+/).some((part) => part.startsWith(word)))) return 1;
    if (words.every((word) => name.includes(word)) || name.replaceAll(' ', '').includes(wanted)) return 2;
    return 3;
  };

  return suggestions
    .map((suggestion) => ({ suggestion, score: score(suggestion) }))
    .filter((found) => found.score < 3)
    .sort((a, b) => a.score - b.score || (a.score === 1 ? a.suggestion.length - b.suggestion.length : 0))
    .map((found) => found.suggestion);
}
