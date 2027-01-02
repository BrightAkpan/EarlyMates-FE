import { useEffect, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import form from '@/components/form.module.css';
import type { CampaignType } from '@/lib/campaigns';
import type { StepProps } from './CampaignForm';
import styles from './campaigns.module.css';
import { canAddQuestion, canAddTask, nextKey, type Task } from './draft';
import { Checkbox, Field, Note, Optional, useProblem } from './fields';

/** Ready questions, for publishers who don't know what to ask. */
const ideas: Record<CampaignType, string[]> = {
  OneTime: [
    'What was confusing?',
    'Did anything not work? What happened?',
    'What did you expect to find, but didn’t?',
    'Would you use it again? Why, or why not?',
  ],
  MultiDay: [
    'What made you come back, or stop coming back?',
    'Which part did you use most?',
    'What would you change first?',
    'Would you pay for it? How much?',
  ],
};

export function TestStep({ draft, change }: StepProps) {
  const isMultiDay = draft.type === 'MultiDay';
  const word = isMultiDay ? 'task' : 'step';

  // After "Add", go to the new row.
  const added = useRef<string | null>(null);
  useEffect(() => {
    if (added.current) document.getElementById(added.current)?.focus();
    added.current = null;
  });

  function addTask() {
    const task = { key: nextKey(draft.tasks), day: isMultiDay ? '' : '1', text: '' };
    added.current = isMultiDay ? `day-${task.key}` : `task-${task.key}`;
    change({ tasks: [...draft.tasks, task] });
  }

  function addQuestion() {
    const question = { key: nextKey(draft.questions), text: '' };
    added.current = `question-${question.key}`;
    change({ questions: [...draft.questions, question] });
  }

  /** Goes into an empty row if there is one. Then the focus goes to "Add a question", because the pressed button is gone. */
  function addIdea(text: string) {
    const empty = draft.questions.find((question) => !question.text.trim());
    added.current = 'add-question';
    change({
      questions: empty
        ? draft.questions.map((question) => (question === empty ? { ...question, text } : question))
        : [...draft.questions, { key: nextKey(draft.questions), text }],
    });
  }

  const roomForQuestion = canAddQuestion(draft) || draft.questions.some(({ text }) => !text.trim());
  const ideasLeft = ideas[draft.type].filter((idea) => !draft.questions.some(({ text }) => text.trim() === idea));

  const changeTask = (key: number, some: Partial<Task>) =>
    change({ tasks: draft.tasks.map((task) => (task.key === key ? { ...task, ...some } : task)) });

  return (
    <>
      <p className={styles.intro}>
        {isMultiDay
          ? 'Give testers something small to do every few days, so they keep using your product.'
          : 'Write small steps. Testers do them one by one.'}
      </p>

      {isMultiDay && (
        <div className={styles.short}>
          <Field id="testDays" label="How many days?" required inputMode="numeric" maxLength={2}
            hint="Testers must stay for all the days, in a row." value={draft.testDays} onChange={(testDays) => change({ testDays })} />
        </div>
      )}

      <h3>{isMultiDay ? 'Tasks' : 'Steps'}</h3>
      <ol className={styles.rows}>
        {draft.tasks.map((task, index) => (
          <Row key={task.key} number={isMultiDay ? null : index + 1}
            day={isMultiDay && (
              <RowInput id={`day-${task.key}`} label={`Day of task ${index + 1}`} className={styles.day} inputMode="numeric" maxLength={2}
                value={task.day} onChange={(event) => changeTask(task.key, { day: event.target.value })} />
            )}
            removeLabel={`Remove ${word} ${index + 1}`}
            onRemove={draft.tasks.length > 1 ? () => change({ tasks: draft.tasks.filter((other) => other !== task) }) : null}>
            <RowInput id={`task-${task.key}`} label={`${isMultiDay ? 'Task' : 'Step'} ${index + 1}`} maxLength={300}
              placeholder={index === 0 ? 'Create an account' : undefined}
              value={task.text} onChange={(event) => changeTask(task.key, { text: event.target.value })} />
          </Row>
        ))}
      </ol>
      {canAddTask(draft) && <AddButton onClick={addTask}>Add a {word}</AddButton>}

      <h3>{isMultiDay ? 'Questions on the last day' : 'Questions for testers'} <Optional /></h3>
      {draft.questions.length > 0 && (
        <ol className={styles.rows}>
          {draft.questions.map((question, index) => (
            <Row key={question.key} number={index + 1} removeLabel={`Remove question ${index + 1}`}
              onRemove={() => change({ questions: draft.questions.filter((other) => other !== question) })}>
              <RowInput id={`question-${question.key}`} label={`Question ${index + 1}`} maxLength={300}
                value={question.text}
                onChange={(event) => change({
                  questions: draft.questions.map((other) => (other === question ? { ...other, text: event.target.value } : other)),
                })} />
            </Row>
          ))}
        </ol>
      )}
      {canAddQuestion(draft) && <AddButton id="add-question" onClick={addQuestion}>Add a question</AddButton>}
      {roomForQuestion && ideasLeft.length > 0 && (
        <div className={styles.ideas} role="group" aria-labelledby="ideas">
          <p id="ideas">Ideas. Press one to add it, then change it if you want:</p>
          {ideasLeft.map((idea) => (
            <button key={idea} type="button" aria-label={`Add: ${idea}`} onClick={() => addIdea(idea)}>
              <Plus />{idea}
            </button>
          ))}
        </div>
      )}

      <Checkbox label="Ask for a screen recording" hint="10 minutes at most. We delete it a few days after you approve the test."
        checked={draft.screenRecording} onChange={(screenRecording) => change({ screenRecording })} />
      <Note>Never ask for a rating or a review in a store. The stores don&apos;t allow paying for them.</Note>
    </>
  );
}

type RowProps = {
  number: number | null;
  day?: ReactNode;
  children: ReactNode;
  removeLabel: string;
  /** Empty for the only task, because a test needs at least one. */
  onRemove: (() => void) | null;
};

function Row({ number, day, children, removeLabel, onRemove }: RowProps) {
  return (
    <li>
      {number !== null && <span className={styles.number} aria-hidden="true">{number}</span>}
      {day && <><span className={styles.dayLabel} aria-hidden="true">Day</span>{day}</>}
      {children}
      {onRemove && (
        <button type="button" aria-label={removeLabel} onClick={onRemove}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      )}
    </li>
  );
}

function RowInput({ id, label, className = '', ...rest }: { id: string; label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const { input, message } = useProblem(id);

  return (
    <div className={`${form.field} ${styles.rowField} ${className}`}>
      <input id={id} aria-label={label} autoComplete="off" {...input} {...rest} />
      {message}
    </div>
  );
}

function AddButton({ id, onClick, children }: { id?: string; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" id={id} className={styles.add} onClick={onClick}>
      <Plus />
      {children}
    </button>
  );
}

const Plus = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>;
