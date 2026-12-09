export function getStudentWriteError(error, mongoose) {
  if (error.code === 11000) {
    return { status: 409, message: "A student with this email already exists" };
  }

  if (error instanceof mongoose.Error.CastError) {
    return { status: 400, message: "Student data contains an invalid value" };
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const fields = Object.keys(error.errors);
    return { status: 400, message: `Invalid student data: ${fields.join(", ")}` };
  }

  return { status: 500, message: "Unable to save student" };
}