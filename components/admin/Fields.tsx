"use client";

import { useId } from "react";
import { useFieldError } from "./Form";

type Common = { name: string; label: string; hint?: string; required?: boolean };

export function Field({ name, label, hint, required, children }: Common & { children: (id: string, invalid: boolean) => React.ReactNode }) {
  const id = useId();
  const error = useFieldError(name);
  return (
    <div className={`field${error ? " field-invalid" : ""}`}>
      <label htmlFor={id}>
        {label}
        {required && <span className="required" aria-hidden="true"> *</span>}
      </label>
      {children(id, Boolean(error))}
      {error ? <p className="field-error">{error}</p> : hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
}

export function TextField(props: Common & { defaultValue?: string | number | null; type?: string; placeholder?: string; autoComplete?: string }) {
  const { name, defaultValue, type = "text", placeholder, autoComplete, required } = props;
  return (
    <Field {...props}>
      {(id, invalid) => (
        <input
          id={id} name={name} type={type} defaultValue={defaultValue ?? ""} placeholder={placeholder}
          autoComplete={autoComplete} aria-invalid={invalid} required={required}
        />
      )}
    </Field>
  );
}

export function TextArea(props: Common & { defaultValue?: string | null; rows?: number }) {
  return (
    <Field {...props}>
      {(id, invalid) => <textarea id={id} name={props.name} rows={props.rows ?? 3} defaultValue={props.defaultValue ?? ""} aria-invalid={invalid} />}
    </Field>
  );
}

export function SelectField(props: Common & { defaultValue?: string | number | null; options: { value: string | number; label: string }[]; emptyLabel?: string }) {
  return (
    <Field {...props}>
      {(id, invalid) => (
        <select id={id} name={props.name} defaultValue={props.defaultValue ?? ""} aria-invalid={invalid}>
          {props.emptyLabel !== undefined && <option value="">{props.emptyLabel}</option>}
          {props.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      )}
    </Field>
  );
}

export function Checkbox({ name, label, defaultChecked, hint }: { name: string; label: string; defaultChecked?: boolean; hint?: string }) {
  const id = useId();
  return (
    <div className="field field-checkbox">
      <input id={id} name={name} type="checkbox" defaultChecked={defaultChecked} />
      <label htmlFor={id}>{label}</label>
      {hint && <p className="field-hint">{hint}</p>}
    </div>
  );
}
