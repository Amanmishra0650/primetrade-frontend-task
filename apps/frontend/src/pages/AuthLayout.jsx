import React from "react";
import { Link } from "react-router-dom";
import { Card } from "../ui/Card.jsx";

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900">
      <div className="mx-auto flex min-h-screen max-w-5xl items-center justify-center px-5 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center">
            <div className="text-2xl font-bold">PrimeTrade Task</div>
            <div className="mt-2 text-sm text-slate-400">{subtitle}</div>
          </div>
          <Card className="p-6">
            <div className="mb-5">
              <div className="text-lg font-semibold">{title}</div>
            </div>
            {children}
          </Card>
          <div className="mt-5 text-center text-xs text-slate-500">
            Built with React + Tailwind + JWT + Express
          </div>
        </div>
      </div>
    </div>
  );
}
