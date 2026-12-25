import { useId, type ComponentProps } from 'react';

/** Text input with a label that stays visible while the shopper types. */
export function Field({
  label,
  optional,
  className = '',
  ...input
}: { label: string; optional?: boolean } & Omit<
  ComponentProps<'input'>,
  'id'
>) {
  const id = useId();
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="field-label mb-1.5"
      >
        {label}
        {optional && (
          <span className="font-normal text-muted"> (optional)</span>
        )}
      </label>
      <input
        id={id}
        required={!optional}
        className="field w-full"
        {...input}
      />
    </div>
  );
}
