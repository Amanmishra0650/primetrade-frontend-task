import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { api } from "../auth/api.js";
import { useAuth } from "../auth/AuthContext.jsx";
import { Card, CardHeader } from "../ui/Card.jsx";
import { Button } from "../ui/Button.jsx";
import { Input, Select, Textarea } from "../ui/Input.jsx";

const profileSchema = z.object({ name: z.string().min(2).max(60) });
const taskSchema = z.object({
  title: z.string().min(1, "Title is required").max(120),
  description: z.string().max(2000).optional().default(""),
  status: z.enum(["todo", "doing", "done"]).optional().default("todo"),
});

function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: async () => (await api.get("/me")).data.user,
  });
}

function useTasks(query, status) {
  return useQuery({
    queryKey: ["tasks", query, status],
    queryFn: async () => (await api.get("/tasks", { params: { query, status } })).data.tasks,
  });
}

export default function DashboardPage() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const { logout, setUser: setAuthUser } = useAuth();

  const meQ = useMe();

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const tasksQ = useTasks(query, status);

  const [editingTask, setEditingTask] = useState(null);
  const [taskError, setTaskError] = useState("");

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    values: useMemo(() => ({ name: meQ.data?.name || "" }), [meQ.data?.name]),
  });

  const taskForm = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: { title: "", description: "", status: "todo" },
  });

  async function saveProfile(values) {
    const res = await api.put("/me", values);
    qc.setQueryData(["me"], res.data.user);
    setAuthUser(res.data.user);
  }

  async function upsertTask(values) {
    setTaskError("");
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, values);
      } else {
        await api.post("/tasks", values);
      }
      taskForm.reset({ title: "", description: "", status: "todo" });
      setEditingTask(null);
      await qc.invalidateQueries({ queryKey: ["tasks"] });
    } catch (e) {
      setTaskError(e?.response?.data?.message || "Failed to save task");
    }
  }

  async function startEdit(task) {
    setEditingTask(task);
    taskForm.reset({ title: task.title, description: task.description || "", status: task.status });
    setTaskError("");
  }

  async function removeTask(id) {
    if (!confirm("Delete this task?")) return;
    await api.delete(`/tasks/${id}`);
    await qc.invalidateQueries({ queryKey: ["tasks"] });
  }

  function doLogout() {
    logout();
    nav("/login");
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900">
      <div className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-2xl font-bold">Dashboard</div>
            <div className="mt-1 text-sm text-slate-400">Profile + Tasks (CRUD) with search & filters</div>
          </div>
          <Button variant="ghost" onClick={doLogout}>Logout</Button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Profile */}
          <Card className="lg:col-span-1">
            <CardHeader
              title="Your profile"
              subtitle={meQ.isLoading ? "Loading…" : (meQ.data?.email || "")}
            />
            <div className="p-5">
              {meQ.isError ? (
                <div className="text-sm text-rose-300">Failed to load profile.</div>
              ) : (
                <form onSubmit={profileForm.handleSubmit(saveProfile)} className="space-y-4">
                  <Input
                    label="Name"
                    error={profileForm.formState.errors.name?.message}
                    {...profileForm.register("name")}
                  />
                  <Button disabled={profileForm.formState.isSubmitting} className="w-full">
                    {profileForm.formState.isSubmitting ? "Saving…" : "Save profile"}
                  </Button>
                </form>
              )}
            </div>
          </Card>

          {/* Tasks */}
          <Card className="lg:col-span-2">
            <CardHeader
              title="Tasks"
              subtitle="Create, update, delete tasks. Search by text and filter by status."
            />
            <div className="p-5">
              <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                <Input
                  label="Search"
                  placeholder="Search title/description…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <Select label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>
                  <option value="">All</option>
                  <option value="todo">Todo</option>
                  <option value="doing">Doing</option>
                  <option value="done">Done</option>
                </Select>
                <div className="flex items-end">
                  <Button
                    variant="ghost"
                    className="w-full"
                    onClick={() => { setQuery(""); setStatus(""); }}
                  >
                    Clear filters
                  </Button>
                </div>
              </div>

              {/* Task form */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="text-sm font-semibold">
                    {editingTask ? "Edit task" : "New task"}
                  </div>
                  {editingTask ? (
                    <Button
                      variant="ghost"
                      onClick={() => { setEditingTask(null); taskForm.reset({ title: "", description: "", status: "todo" }); }}
                    >
                      Cancel
                    </Button>
                  ) : null}
                </div>

                <form onSubmit={taskForm.handleSubmit(upsertTask)} className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <Input label="Title" error={taskForm.formState.errors.title?.message} {...taskForm.register("title")} />
                  <Select label="Status" {...taskForm.register("status")}>
                    <option value="todo">Todo</option>
                    <option value="doing">Doing</option>
                    <option value="done">Done</option>
                  </Select>
                  <div className="md:col-span-2">
                    <Textarea label="Description" {...taskForm.register("description")} />
                  </div>
                  {taskError ? (
                    <div className="md:col-span-2 rounded-xl border border-rose-900/50 bg-rose-950/40 p-3 text-sm text-rose-200">
                      {taskError}
                    </div>
                  ) : null}
                  <div className="md:col-span-2">
                    <Button disabled={taskForm.formState.isSubmitting} className="w-full">
                      {taskForm.formState.isSubmitting ? "Saving…" : (editingTask ? "Update task" : "Create task")}
                    </Button>
                  </div>
                </form>
              </div>

              {/* Task list */}
              <div className="mt-5">
                {tasksQ.isLoading ? (
                  <div className="text-sm text-slate-300">Loading tasks…</div>
                ) : tasksQ.isError ? (
                  <div className="text-sm text-rose-300">Failed to load tasks.</div>
                ) : tasksQ.data?.length === 0 ? (
                  <div className="text-sm text-slate-400">No tasks found.</div>
                ) : (
                  <ul className="space-y-3">
                    {tasksQ.data.map((t) => (
                      <li key={t._id} className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate font-semibold">{t.title}</span>
                              <span className="rounded-full border border-slate-700 px-2 py-0.5 text-xs text-slate-300">
                                {t.status}
                              </span>
                            </div>
                            {t.description ? <div className="mt-1 text-sm text-slate-400">{t.description}</div> : null}
                            <div className="mt-2 text-xs text-slate-500">
                              Updated {new Date(t.updatedAt).toLocaleString()}
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button variant="ghost" onClick={() => startEdit(t)}>Edit</Button>
                            <Button variant="danger" onClick={() => removeTask(t._id)}>Delete</Button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
