import mongoose from "mongoose";
import { toJSONOptions } from "./toJSON.js";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["student", "admin"], default: "student" },
  },
  { timestamps: true, toJSON: toJSONOptions }
);

// Never let the password hash leak into an API response.
userSchema.set("toJSON", {
  ...toJSONOptions,
  transform: (doc, ret, options) => {
    const out = toJSONOptions.transform(doc, ret, options);
    delete out.passwordHash;
    return out;
  },
});

export default mongoose.model("User", userSchema);
