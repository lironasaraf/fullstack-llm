import { Schema, model, Types } from "mongoose";

const todoSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  text: { type: String, required: true },
  done: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

export type TodoDoc = {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  text: string;
  done: boolean;
  createdAt: Date;
};

export const Todo = model<TodoDoc>("Todo", todoSchema);
