import form from './form.module.css';

/** The * next to the name of a required field. Screen readers already hear "required" from the field itself. */
export const Star = () => <span className={form.star} aria-hidden="true"> *</span>;
