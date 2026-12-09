import mongoose from "mongoose";

const PLACEMENT_STATUSES = ["Applied", "Interview", "Offered", "Placed"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Student name is required."],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_PATTERN, "Enter a valid email address."],
    },
    course: {
      type: String,
      required: [true, "Course is required."],
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: PLACEMENT_STATUSES,
        message: "Placement status must be Applied, Interview, Offered, or Placed.",
      },
      default: "Applied",
      required: [true, "Placement status is required."],
    },
  },
  { timestamps: true }
);

function normalizeUpdate(target) {
  if (!target || typeof target !== "object") return;
  if (typeof target.name === "string") target.name = target.name.trim();
  if (typeof target.course === "string") target.course = target.course.trim();
  if (typeof target.email === "string") target.email = target.email.trim().toLowerCase();
}

studentSchema.pre("findOneAndUpdate", function () {
  const update = this.getUpdate();
  normalizeUpdate(update);
  normalizeUpdate(update?.$set);
});

const Student = mongoose.model("Student", studentSchema);

export default Student;
