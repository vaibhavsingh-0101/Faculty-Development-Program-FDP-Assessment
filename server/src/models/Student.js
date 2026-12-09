import mongoose from "mongoose";

const VALID_STATUSES = ["Applied", "Interview", "Offered", "Placed"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Student name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [EMAIL_PATTERN, "enter valid email"],
    },
    course: {
      type: String,
      required: [true, "Course is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: VALID_STATUSES,
        message: "Status must be one of: Applied, Interview, Offered, Placed",
      },
      default: "Applied",
      required: [true, "Placement status is required"],
    },
  },
  { timestamps: true }
);

const Student = mongoose.model("Student", studentSchema);

export default Student;