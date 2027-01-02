import form from '@/components/form.module.css';
import { Star } from '@/components/Star';
import { systems, type Product } from '@/lib/campaigns';
import type { StepProps } from './CampaignForm';
import { fullLink } from './draft';
import { Choices, Field, Note, Optional, useProblem } from './fields';

const products: Record<Product, string> = { App: 'App', Website: 'Website' };

export function ProductStep({ draft, change }: StepProps) {
  const description = useProblem('description');

  return (
    <>
      <Choices id="product" label="What is it?" names={products} single
        chosen={draft.product ? [draft.product] : []} onChange={([product]) => change({ product })} />
      <Choices id="worksOn" label="It works on" names={systems} chosen={draft.worksOn} onChange={(worksOn) => change({ worksOn })} />

      <Field id="name" label="Name" required maxLength={60} value={draft.name} onChange={(name) => change({ name })} />
      <Field id="link" label="Link to your product" required maxLength={490} inputMode="url" placeholder="https://"
        hint="Where testers can open or install it." value={draft.link} onChange={(link) => change({ link })}
        onBlur={() => change({ link: fullLink(draft.link) })} />
      {draft.worksOn.includes('iOS') && (
        <Note><strong>iPhone and iPad:</strong> Apple doesn&apos;t allow paid tests with TestFlight. If you use a TestFlight link, Apple could take action against your app.</Note>
      )}

      <div className={form.field}>
        <label htmlFor="description">Short description<Star /></label>
        <textarea id="description" rows={3} maxLength={300} aria-required value={draft.description}
          onChange={(event) => change({ description: event.target.value })} {...description.input} />
        {description.message}
      </div>

      <h3>Test login <Optional /></h3>
      <div className={`${form.row} ${form.wideRow}`}>
        <Field id="testUsername" label="Email or username" maxLength={100} value={draft.testUsername} onChange={(testUsername) => change({ testUsername })} />
        <Field id="testPassword" label="Password" maxLength={100} value={draft.testPassword} onChange={(testPassword) => change({ testPassword })} />
      </div>
      <Note><strong>Careful:</strong> The testers you approve will see this. Make an account only for testing, and never write your own password.</Note>
    </>
  );
}
