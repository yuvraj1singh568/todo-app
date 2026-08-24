import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true, // creates a unique index → enforces one account per email
      lowercase: true, // normalize before saving (case-insensitive uniqueness)
      trim: true,
    },
    password: {
      type: String,
      required: true, // stores the bcrypt hash, never the plain password
    },
  },
  { timestamps: true }
);

// Control what gets sent to the client: expose `id`, hide `_id`, `__v`, and
// crucially the password hash.
userSchema.set("toJSON", {
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    ret.created_at = ret.createdAt;
    delete ret._id;
    delete ret.password;
    delete ret.createdAt;
    delete ret.updatedAt;
    return ret;
  },
});

export const User = mongoose.model("User", userSchema);
