import mongoose from "mongoose";

const boardSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    description: { type: String, trim: true, default: "" },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    members: [
      {
        _id: false,
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        role: { type: String, enum: ["member", "viewer"], default: "member" },
      },
    ],
  },
  { timestamps: true }
);

// returns "owner", "member", "viewer", or null
boardSchema.methods.getRole = function (userId) {
  const id = String(userId);
  if (String(this.owner) === id) return "owner";
  const m = this.members.find((m) => String(m.user) === id);
  return m ? m.role : null;
};

export default mongoose.model("Board", boardSchema);