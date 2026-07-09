import mongoose from "mongoose";
import { toJSONOptions } from "./toJSON.js";

const checkoutSchema = new mongoose.Schema(
  {
    bookId: { type: mongoose.Schema.Types.ObjectId, ref: "Book", required: true },
    memberId: { type: mongoose.Schema.Types.ObjectId, ref: "Member", required: true },
    checkoutDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    returnDate: { type: Date, default: null },
  },
  { timestamps: true, toJSON: toJSONOptions }
);

export default mongoose.model("Checkout", checkoutSchema);
