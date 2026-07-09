import mongoose from "mongoose";
import { toJSONOptions } from "./toJSON.js";

const memberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true },
    memberSince: { type: Date, default: Date.now },
    // Set only for members who also have a login account (students).
    // Walk-in / guest members added by an admin can leave this null.
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true, toJSON: toJSONOptions }
);

export default mongoose.model("Member", memberSchema);
