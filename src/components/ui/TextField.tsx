"use client";

import { useId, useState } from "react";
import { Icon } from "./Icon";

/** Decorative icons inside fields: a clear mid-dark brown, readable but quieter than the text. */
export const FIELD_ICON = "#463a32";

// Figma "Text inputs" (Components page): 64px field, 0.8px #827367 border, 12px radius, 20px padding.
// States: Default, Hover, Focus (1.4px dark border + 4px soft ring), Filled (clear x-circle),
// Error / Warning / Info / Success (coloured border, tinted left icon, state icon on the right,
// 12px message below, coloured ring on focus), Disabled, plus an optional label and a hint line.
// Thicker borders are drawn with an inset shadow so the field never shifts when it gains focus.

export type InputTone = "error" | "warning" | "info" | "success";
export type InputStatus = { tone: InputTone; message?: string } | null;

export const toneStyle: Record<InputTone, { color: string; text: string; border: string; focus: string; icon: string }> = {
  error: {
    color: "#df3c3c",
    text: "text-[#df3c3c]",
    border: "border-[#df3c3c]",
    focus: "focus-within:shadow-[inset_0_0_0_1.2px_#df3c3c,0_0_0_4px_rgb(255_217_217/0.78)]",
    icon: "x-circle-error",
  },
  warning: {
    color: "#935031",
    text: "text-[#935031]",
    border: "border-[#c68c6d]",
    focus: "focus-within:shadow-[inset_0_0_0_0.6px_#c68c6d,0_0_0_4px_rgb(255_231_163/0.6)]",
    icon: "ac-warning",
  },
  info: {
    color: "#298edc",
    text: "text-[#298edc]",
    border: "border-[#4890d4]",
    focus: "focus-within:shadow-[inset_0_0_0_0.6px_#4890d4,0_0_0_4px_rgb(218_233_244/0.65)]",
    icon: "ac-info",
  },
  success: {
    color: "#10654d",
    text: "text-[#10654d]",
    border: "border-[#5aa17d]",
    focus: "focus-within:shadow-[inset_0_0_0_0.6px_#5aa17d,0_0_0_4px_rgb(159_224_110/0.23)]",
    icon: "check-input",
  },
};

export type FieldSize = "sm" | "md" | "lg";
/** The three field heights used across the site: 40 / 48 / 56px. */
export const fieldSize: Record<FieldSize, string> = {
  sm: "h-10 rounded-[10px] px-3 text-sm",
  md: "h-12 rounded-xl px-4",
  lg: "h-14 rounded-xl px-4",
};

export const DEFAULT_FOCUS =
  "focus-within:border-text-accent focus-within:shadow-[inset_0_0_0_0.6px_#99743d,0_0_0_4px_rgb(237_209_170/0.55)]";
export const DISABLED_TEXT = "text-[rgb(166_162_158/0.82)]";

export function FieldLabel({
  htmlFor,
  label,
  required,
  optional,
  disabled,
  hidden,
}: {
  htmlFor?: string;
  label: string;
  required?: boolean;
  optional?: boolean;
  disabled?: boolean;
  hidden?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className={`flex items-center gap-1 font-heading text-sm leading-5 tracking-[0.4px] ${disabled ? DISABLED_TEXT : "text-text-secondary"} ${hidden ? "sr-only" : ""}`}
    >
      {label}
      {required && (
        <span aria-hidden="true" className={`font-body text-sm leading-none ${disabled ? DISABLED_TEXT : "text-[#693f22]"}`}>
          *
        </span>
      )}
      {optional && <span className="font-body text-[10px] leading-4 tracking-normal text-[#6d6561]">(optional)</span>}
    </label>
  );
}

export function TextField({
  label,
  required,
  optional,
  type = "text",
  value,
  onChange,
  placeholder,
  icon,
  error,
  status: statusProp,
  autoComplete,
  hideLabel,
  inputClassName = "",
  autoFocus,
  onClear,
  id: idProp,
  leftIcon,
  leftSlot,
  rightSlot,
  success,
  hint,
  readOnly,
  disabled,
  inputMode,
  onBlur,
  size = "md",
  matched,
}: {
  label: string;
  /** Field heights: "md" 48px (standard), "lg" 56px (key fields like checkout and sign-in), "sm" 40px (compact filters). */
  size?: FieldSize;
  /** Shows a quiet check on the right once the value is valid (no message). */
  matched?: boolean;
  required?: boolean;
  /** Adds the Figma "(optional)" note after the label. */
  optional?: boolean;
  type?: "text" | "email" | "password" | "tel";
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  icon?: string;
  /** Shorthand for an error status. */
  error?: string;
  /** Error, warning, info or success, with an optional message below the field. */
  status?: InputStatus;
  autoComplete?: string;
  hideLabel?: boolean;
  inputClassName?: string;
  autoFocus?: boolean;
  /** Shows the Figma x-circle clear button while the field has a value. */
  onClear?: () => void;
  id?: string;
  leftIcon?: string;
  leftSlot?: React.ReactNode;
  /** Shown on the right when the field has no status icon or clear button (e.g. a card logo). */
  rightSlot?: React.ReactNode;
  /** Shorthand for a success status ("All set." is shown below unless a status message is given). */
  success?: boolean | string;
  hint?: string;
  readOnly?: boolean;
  disabled?: boolean;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  onBlur?: () => void;
}) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  const status: InputStatus = error
    ? { tone: "error", message: error }
    : (statusProp ?? (success ? { tone: "success", message: typeof success === "string" ? success : "All set." } : null));
  const tone = status && !disabled ? toneStyle[status.tone] : null;
  const message = status?.message && !disabled ? status.message : undefined;

  const box = disabled
    ? "border-[rgb(181_170_159/0.65)] cursor-not-allowed"
    : tone
      ? `${tone.border} ${tone.focus}`
      : `border-border-input hover:border-text-secondary ${DEFAULT_FOCUS}`;

  const clearBtn = (iconName: string) => (
    <button type="button" onClick={onClear} aria-label={`Clear ${label.toLowerCase()}`} className="shrink-0 rounded-full opacity-90 hover:opacity-100">
      <Icon name={iconName} size={24} />
    </button>
  );

  const right = isPassword ? (
    <button
      type="button"
      onClick={() => setShow((s) => !s)}
      aria-label={show ? "Hide password" : "Show password"}
      className="shrink-0 rounded opacity-90 hover:opacity-100"
      disabled={disabled}
    >
      <Icon name={show ? "eye-input" : "eye-closed"} size={24} tint={FIELD_ICON} />
    </button>
  ) : disabled ? (
    icon && <Icon name={icon} size={24} tint="rgb(166 162 158 / 0.82)" />
  ) : status?.tone === "error" ? (
    onClear && value ? clearBtn("x-circle-error") : <Icon name="x-circle-error" size={24} />
  ) : tone ? (
    <Icon name={tone.icon} size={24} alt={status!.tone === "success" ? "Looks good" : ""} />
  ) : matched ? (
    <Icon name="check-input" size={24} alt="Looks good" />
  ) : onClear && value && !readOnly ? (
    clearBtn("x-circle")
  ) : (
    (rightSlot ?? (icon && <Icon name={icon} size={24} tint={FIELD_ICON} />))
  );

  const left =
    leftSlot ??
    (leftIcon && <Icon name={leftIcon} size={24} tint={disabled ? "rgb(166 162 158 / 0.82)" : tone ? tone.color : FIELD_ICON} />);

  const describedBy = message ? `${id}-msg` : hint ? `${id}-hint` : undefined;

  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5">
      <FieldLabel htmlFor={id} label={label} required={required} optional={optional} disabled={disabled} hidden={hideLabel} />
      <div
        className={`flex items-center gap-2 border-[0.8px] bg-white transition-[border-color,box-shadow] duration-200 ease-out ${fieldSize[size]} ${box}`}
      >
        {left}
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          readOnly={readOnly}
          disabled={disabled}
          inputMode={inputMode}
          onBlur={onBlur}
          aria-invalid={status?.tone === "error"}
          aria-describedby={describedBy}
          className={`min-w-0 flex-1 bg-transparent font-body text-base leading-6 text-text-primary outline-none placeholder:text-[#6d6561] disabled:cursor-not-allowed disabled:text-[rgb(166_162_158/0.82)] disabled:placeholder:text-[rgb(166_162_158/0.82)] ${inputClassName}`}
        />
        {right}
      </div>
      <FieldMessage id={id} tone={message ? status!.tone : undefined} message={message} hint={hint} disabled={disabled} />
    </div>
  );
}

/** The line under a field: a status message (with a small tone icon) or a quiet hint. */
export function FieldMessage({
  id,
  tone,
  message,
  hint,
  disabled,
  aside,
}: {
  id: string;
  tone?: InputTone;
  message?: string;
  hint?: string;
  disabled?: boolean;
  aside?: React.ReactNode;
}) {
  if (!message && !hint && !aside) return null;
  return (
    <div className="flex items-start justify-between gap-3">
      {message && tone ? (
        <p
          id={`${id}-msg`}
          role={tone === "error" ? "alert" : undefined}
          className={`flex animate-[fade-in_180ms_ease-out] items-start gap-1 font-body text-[13px] leading-[18px] ${toneStyle[tone].text}`}
        >
          {tone === "error" && <Icon name="x-circle-error" size={14} className="mt-0.5 shrink-0" />}
          {message}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={`font-body text-[13px] leading-[18px] ${disabled ? DISABLED_TEXT : "text-text-secondary"}`}>
          {hint}
        </p>
      ) : (
        <span />
      )}
      {aside}
    </div>
  );
}

/** Border, hover and focus classes for a custom field box, so every input in the app reads the same. */
export function fieldBoxState({ error, disabled }: { error?: boolean; disabled?: boolean } = {}) {
  if (disabled) return "border-[rgb(181_170_159/0.65)] cursor-not-allowed";
  return error ? `${toneStyle.error.border} ${toneStyle.error.focus}` : `border-border-input hover:border-text-secondary ${DEFAULT_FOCUS}`;
}

/** After a failed submit, move focus to the first invalid field in the form. */
export function focusFirstInvalid(form: HTMLElement | null) {
  requestAnimationFrame(() => {
    const el = form?.querySelector<HTMLElement>('[aria-invalid="true"]');
    el?.focus();
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
  });
}

/**
 * Multi-line field with the same states as TextField. It grows with its text
 * (up to maxRows, then scrolls), has no drag handle, and can show a live count.
 */
export function TextArea({
  label,
  required,
  optional,
  value,
  onChange,
  placeholder,
  error,
  hint,
  rows = 4,
  maxRows = 10,
  min,
  max,
  hideLabel,
  autoFocus,
  id: idProp,
  onKeyDown,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  rows?: number;
  maxRows?: number;
  /** Minimum characters: the counter reads "12 / 20 min" until it is met. */
  min?: number;
  /** Maximum characters: typing stops there and the counter reads "120 / 500". */
  max?: number;
  hideLabel?: boolean;
  autoFocus?: boolean;
  id?: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLTextAreaElement>;
}) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const len = value.trim().length;
  const counter =
    min || max ? (
      <span
        aria-live="polite"
        className={`shrink-0 font-body text-[13px] leading-[18px] tabular-nums transition-colors ${
          min && len < min ? "text-text-secondary" : max && value.length > max * 0.9 ? "text-[#935031]" : "text-[#10654d]"
        }`}
      >
        {min && len < min ? `${len} / ${min} min` : max ? `${value.length} / ${max}` : `${len} ✓`}
      </span>
    ) : undefined;
  return (
    <div className="flex w-full min-w-0 flex-col gap-1.5">
      <FieldLabel htmlFor={id} label={label} required={required} optional={optional} hidden={hideLabel} />
      <textarea
        id={id}
        value={value}
        rows={rows}
        maxLength={max}
        autoFocus={autoFocus}
        placeholder={placeholder}
        onKeyDown={onKeyDown}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-msg` : hint ? `${id}-hint` : undefined}
        style={{ minHeight: `${rows * 24 + 26}px`, maxHeight: `${maxRows * 24 + 26}px` }}
        className={`w-full resize-none rounded-xl border-[0.8px] bg-white px-4 py-3 font-body text-base leading-6 text-text-primary outline-none transition-[border-color,box-shadow] duration-200 ease-out [field-sizing:content] placeholder:text-[#6d6561] ${fieldBoxState({ error: !!error })}`}
      />
      <FieldMessage id={id} tone={error ? "error" : undefined} message={error} hint={hint} aside={counter} />
    </div>
  );
}

/**
 * One-line message box with a send button (chat, ticket replies). Grows to a few
 * lines; Enter sends and Shift+Enter starts a new line.
 */
export function Composer({
  id,
  label,
  value,
  onChange,
  onSend,
  placeholder,
  autoFocus,
  sendLabel = "Send",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  sendLabel?: string;
}) {
  const ready = !!value.trim();
  return (
    <form
      className={`flex items-end gap-2 rounded-2xl border-[0.8px] bg-white p-1.5 pl-4 transition-[border-color,box-shadow] duration-200 ease-out ${fieldBoxState()}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) onSend();
      }}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <textarea
        id={id}
        rows={1}
        value={value}
        autoFocus={autoFocus}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            if (ready) onSend();
          }
        }}
        className="max-h-[120px] min-h-9 min-w-0 flex-1 resize-none self-center bg-transparent py-1.5 font-body text-base leading-6 text-text-primary outline-none [field-sizing:content] placeholder:text-[#6d6561]"
      />
      <button
        type="submit"
        disabled={!ready}
        aria-label={sendLabel}
        className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-btn-primary px-4 font-heading text-base text-text-inverse transition-[background-color,color,transform] duration-200 active:scale-95 disabled:bg-[rgb(216_212_203/0.7)] disabled:text-[rgb(109_101_97/0.7)]"
      >
        {sendLabel}
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" className="transition-transform duration-200">
          <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </form>
  );
}
