import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import AuthLayout from "./AuthLayout.jsx";
import { Input } from "../ui/Input.jsx";
import { Button } from "../ui/Button.jsx";
import { useAuth } from "../auth/AuthContext.jsx";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export default function RegisterPage() {
  const { signup } = useAuth();
  const nav = useNavigate();
  const [serverError, setServerError] = useState("");

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = async (values) => {
    setServerError("");
    try {
      await signup(values.name, values.email, values.password);
      nav("/dashboard");
    } catch (e) {
      setServerError(e?.response?.data?.message || "Signup failed");
    }
  };

  return (
    <AuthLayout title="Create account" subtitle="Register, then you’ll be logged in automatically.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Full name" placeholder="Your name" error={errors.name?.message} {...register("name")} />
        <Input label="Email" type="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
        <Input label="Password" type="password" placeholder="Min 8 characters" error={errors.password?.message} {...register("password")} />
        {serverError ? <div className="rounded-xl border border-rose-900/50 bg-rose-950/40 p-3 text-sm text-rose-200">{serverError}</div> : null}
        <Button disabled={isSubmitting} className="w-full">{isSubmitting ? "Creating…" : "Create account"}</Button>
        <div className="text-sm text-slate-400">
          Have an account? <Link className="text-indigo-300 hover:underline" to="/login">Login</Link>
        </div>
      </form>
    </AuthLayout>
  );
}
