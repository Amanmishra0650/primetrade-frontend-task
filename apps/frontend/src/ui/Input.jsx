import React from "react";

export const Input = React.forwardRef(function Input(
  { label, error, className = "", ...props },
  ref
) {
  return (
    <label className="block">
      {label ? <div className="mb-1 text-sm text-slate-300">{label}</div> : null}
      <input
        ref={ref}
        className={`w-full rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-slate-600 ${className}`}
        {...props}
      />
      {error ? <div className="mt-1 text-xs text-rose-400">{error}</div> : null}
    </label>
  );
});

export const Select = React.forwardRef(function Select(
  { label, error, className = "", children, ...props },
  ref
) {
  return (
    <label className="block">
      {label ? <div className="mb-1 text-sm text-slate-300">{label}</div> : null}
      <select
        ref={ref}
        className={`w-full rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-slate-100 focus:border-slate-600 ${className}`}
        {...props}
      >
        {children}
      </select>
      {error ? <div className="mt-1 text-xs text-rose-400">{error}</div> : null}
    </label>
  );
});

export const Textarea = React.forwardRef(function Textarea(
  { label, error, className = "", ...props },
  ref
) {
  return (
    <label className="block">
      {label ? <div className="mb-1 text-sm text-slate-300">{label}</div> : null}
      <textarea
        ref={ref}
        className={`w-full min-h-[92px] rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-slate-600 ${className}`}
        {...props}
      />
      {error ? <div className="mt-1 text-xs text-rose-400">{error}</div> : null}
    </label>
  );
});
