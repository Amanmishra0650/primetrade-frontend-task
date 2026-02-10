import mongoose from "mongoose";

const TaskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "", trim: true },
  status: { type: String, enum: ["todo", "doing", "done"], default: "todo", index: true },
  dueDate: { type: Date, default: null },
}, { timestamps: true });

TaskSchema.index({ title: "text", description: "text" });

export const Task = mongoose.model("Task", TaskSchema);
