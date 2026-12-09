export function getStudentWriteError(error, mongoose) {
  if (error.code === 11000) {
    return { status: 409, message: "A student with this email already exists" };
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(error.errors).map((fieldError) => {
      if (fieldError.kind === "required") return `${fieldError.path} is required`;
      if (fieldError.path === "email") return "Email address must be valid";
      if (fieldError.path === "status") return "Placement status is not valid";
      return `${fieldError.path} is not valid`;
    });

    return { status: 400, message: messages.join(". ") };
  }

  if (error.name === "CastError" && error.kind === "ObjectId") {
    return { status: 400, message: "Student ID is not valid" };
  }

  return { status: 500, message: "Unable to save student" };
}