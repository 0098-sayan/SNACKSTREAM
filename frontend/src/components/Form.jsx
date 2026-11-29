import { useId, useState } from "react";
import { Icon } from "./ui";

function Label({ id, label, hint, required }) {
  return (
    <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-medium text-white/80">
      <span>
        {label}
        {required && <span className="ml-0.5 text-primary">*</span>}
      </span>
      {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
    </label>
  );
}

function ErrorText({ id, error }) {
  if (!error) return null;
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-red-300" role="alert">
      {error}
    </p>
  );
}

export function Field({ label, hint, error, type = "text", className = "", ...props }) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div className={className}>
      {label && <Label id={id} label={label} hint={hint} required={props.required} />}
      <div className="relative">
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
          className={`input ${error ? "input-error" : ""} ${isPassword ? "pr-11" : ""}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-white/40 hover:text-white"
            aria-label={show ? "Hide password" : "Show password"}
          >
            <Icon name={show ? "eyeOff" : "eye"} size={18} />
          </button>
        )}
      </div>
      <ErrorText id={`${id}-err`} error={error} />
    </div>
  );
}

export function TextArea({ label, hint, error, className = "", maxLength, value = "", ...props }) {
  const id = useId();
  return (
    <div className={className}>
      {label && <Label id={id} label={label} hint={hint} required={props.required} />}
      <textarea
        id={id}
        value={value}
        maxLength={maxLength}
        aria-invalid={Boolean(error)}
        className={`input resize-y ${error ? "input-error" : ""}`}
        {...props}
      />
      <div className="flex justify-between">
        <ErrorText error={error} />
        {maxLength && (
          <span className="ml-auto mt-1 text-xs text-muted">
            {value.length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-3 rounded-xl border border-red-500/25 bg-red-500/10 p-3.5 text-sm text-red-200" role="alert">
      <Icon name="alert" size={18} className="mt-0.5 shrink-0" />
      <p>{message}</p>
    </div>
  );
}
