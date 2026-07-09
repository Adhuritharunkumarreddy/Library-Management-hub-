import mongoose from "mongoose";
import { toJSONOptions } from "./toJSON.js";

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    isbn: { type: String, required: true, trim: true },
    category: { type: String, default: "Uncategorized", trim: true },
    matter: { type: String, default: "", trim: true },
    copiesTotal: { type: Number, default: 1, min: 1 },
  },
  { timestamps: true, toJSON: toJSONOptions }
);

export default mongoose.model("Book", bookSchema);
