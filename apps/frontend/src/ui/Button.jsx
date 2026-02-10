import React from "react";

export function Button({ children, variant = "primary", className = "", ...props }) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium transition disabled:opacity-60 disabled:cursor-not-allowed";
  const variants = {
    primary: "bg-indigo-500 hover:bg-indigo-400 text-slate-950",
    ghost: "bg-transparent hover:bg-slate-800 text-slate-100 border border-slate-800",
    danger: "bg-rose-500 hover:bg-rose-400 text-slate-950",
  };
  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
