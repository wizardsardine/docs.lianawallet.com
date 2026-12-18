'use client';

import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';
import { buttonVariants } from 'fumadocs-ui/components/ui/button';
import { useCopyButton } from 'fumadocs-ui/utils/use-copy-button';
import { Check, Clipboard } from 'lucide-react';
import { type ComponentProps, useRef } from 'react';
import { cn } from '@/lib/cn';

/**
 * A code block: fumadocs' own frame, with our copy button in it.
 *
 * fumadocs' button renders one icon at a time, so the clipboard turns into a
 * check in one frame, and an animation on the icon would also play on every
 * button the moment a page loads. This one renders both icons on top of each
 * other and liana.chrome.css crosses them over on `data-checked`: a transition
 * only runs on a change, never on load, and reduced motion turns it off.
 *
 * The name stays "Copy Text", fumadocs' own, and a status region beside the
 * button says "Copied", so a screen reader hears the result without the
 * button's name changing under the focus. `useCopyButton` holds the check for
 * 1.5 s and restarts that delay on every click, so repeated clicks never leave
 * the button stuck.
 */
type CodeBlockProps = ComponentProps<typeof CodeBlock>;

export function CodeBlockPre({ children, allowCopy, ...props }: CodeBlockProps) {
  const copy = allowCopy !== false && allowCopy !== 'false';
  return (
    <CodeBlock
      {...props}
      allowCopy={false}
      Actions={({ className }) => (
        <div className={className}>{copy ? <CopyCodeButton /> : null}</div>
      )}
    >
      <Pre>{children}</Pre>
    </CodeBlock>
  );
}

function CopyCodeButton() {
  const ref = useRef<HTMLButtonElement>(null);
  const [checked, onClick] = useCopyButton(() => {
    const pre = ref.current?.closest('figure')?.querySelector('pre');
    if (!pre) return;
    const clone = pre.cloneNode(true) as HTMLElement;
    for (const node of clone.querySelectorAll('.nd-copy-ignore')) node.replaceWith('\n');
    return navigator.clipboard.writeText(clone.textContent ?? '');
  });

  return (
    <>
      <button
        ref={ref}
        type="button"
        data-checked={checked || undefined}
        className={cn(
          buttonVariants({
            size: 'icon-xs',
            className: 'hover:text-fd-accent-foreground data-checked:text-fd-accent-foreground',
          }),
          'liana-copy-code',
        )}
        onClick={onClick}
      >
        <span className="liana-copy-code__icons" aria-hidden="true">
          <Clipboard />
          <Check />
        </span>
        <span className="sr-only">Copy Text</span>
      </button>
      <span className="sr-only" role="status">
        {checked ? 'Copied' : ''}
      </span>
    </>
  );
}
