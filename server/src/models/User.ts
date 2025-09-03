import { Schema, model } from "mongoose";

const userSchema = new Schema({
  email: { type: String, unique: true, required: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export type UserDoc = {
  _id: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
};

export const User = model<UserDoc>("User", userSchema); // <-- export בשם
