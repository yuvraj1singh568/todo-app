import mongoose from "mongoose";

const todoSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true, // fast lookups of "all todos for this user"
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Expose `id` (not `_id`) and a `created_at` field; hide the owner id and
// internal version key from API responses.
todoSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    ret.created_at = ret.createdAt;
    delete ret._id;
    delete ret.user;
    delete ret.createdAt;
    delete ret.updatedAt;
    return ret;
  },
});

export const Todo = mongoose.model("Todo", todoSchema);
