export function getStudentWriteError(error, mongoose) {
  if (error?.code === 11000) {
    return { status: 409, message: "A student with this email already exists" };
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(error.errors ?? {})
      .map((item) => item?.message)
      .filter(Boolean);
    return {
      status: 400,
      message: messages.length > 0 ? messages.join(" ") : "Invalid student data",
    };
  }

  if (error instanceof mongoose.Error.CastError) {
    return { status: 400, message: "Invalid student ID format" };
  }

  return { status: 500, message: "Unable to save student" };
}
