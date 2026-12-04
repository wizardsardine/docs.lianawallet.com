import { CornerDownRight } from 'lucide-react';
import { Children, cloneElement, isValidElement, type ReactNode, useId } from 'react';

/**
 * A decision path: the reader answers one question, and the answer shows the
 * next question or where to go.
 *
 * ```mdx
 * <Decision>
 *   <Question title="Can you run Liana?">
 *     <Answer value="Yes">Follow [Recover in Liana](…).</Answer>
 *     <Answer value="No">
 *       <Question title="Is your signing device a Coldcard or a Krux?">…</Question>
 *     </Answer>
 *   </Question>
 * </Decision>
 * ```
 *
 * NO SCRIPT. An answer is a native radio button, its label, then its panel,
 * and the stylesheet shows the panel of the checked radio (liana.chrome.css,
 * section 12c). So the path works with JavaScript off, the keyboard is the
 * browser's own for a radio group (Tab to the group, arrows or Space to
 * answer), and a screen reader hears a group named by its question. With no
 * stylesheet at all, every question and every answer reads in order.
 *
 * A question nests inside the answer that leads to it. Changing an earlier
 * answer therefore hides everything under it, with no state to reset.
 *
 * The path is a polite live region: a panel that the stylesheet shows is an
 * addition to the accessibility tree, so a screen reader reads the next
 * question or the outcome once it has announced the answer.
 */
export function Decision({ children }: { children: ReactNode }) {
  return (
    <div className="liana-decision" aria-live="polite">
      {children}
    </div>
  );
}

interface AnswerProps {
  /** The label of the answer, as the reader sees it: `Yes`, `No`. */
  value: string;
  children?: ReactNode;
  /** The radio group of the question. `<Question>` sets it: never write it in a page. */
  name?: string;
}

export function Question({ title, children }: { title: string; children: ReactNode }) {
  // One radio group per question. The answers are the direct children, so the
  // name reaches them as a prop: a server component has no context to share.
  const name = useId();
  return (
    <fieldset className="liana-decision__question">
      <legend className="liana-decision__title">{title}</legend>
      <div className="liana-decision__answers">
        {Children.map(children, (child) =>
          isValidElement<AnswerProps>(child) ? cloneElement(child, { name }) : child,
        )}
      </div>
    </fieldset>
  );
}

export function Answer({ value, children, name }: AnswerProps) {
  const id = useId();
  // An answer that holds the next question is a passage, with no frame. Any
  // other answer is an outcome: where the reader goes, in a frame.
  const leadsOn = Children.toArray(children).some(
    (child) => isValidElement(child) && child.type === Question,
  );
  return (
    <>
      <input className="liana-decision__input" type="radio" id={id} name={name} value={value} />
      <label className="liana-decision__choice" htmlFor={id}>
        {value}
      </label>
      {leadsOn ? (
        <div className="liana-decision__panel" data-kind="question">
          {children}
        </div>
      ) : (
        <div className="liana-decision__panel" data-kind="outcome">
          <CornerDownRight aria-hidden="true" />
          <div className="liana-decision__outcome">{children}</div>
        </div>
      )}
    </>
  );
}
