export function getStudentWriteError(error, mongoose) {
  if (error.code === 11000) {
    return { status: 409, message: "A student with this email already exists" };
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return {
      status: 400,
      message: "Student data is invalid",
      errors: Object.fromEntries(
        Object.entries(error.errors).map(([field, detail]) => [field, detail.message])
      ),
    };
  }

  if (error instanceof mongoose.Error.CastError) {
    return { status: 400, message: "Student data contains an invalid value" };
  }

  return { status: 500, message: "Unable to save student" };
}