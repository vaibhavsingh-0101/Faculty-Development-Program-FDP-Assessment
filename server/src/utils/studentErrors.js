export function isStudentId(id, mongoose) {
  if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) return false;
  return new mongoose.Types.ObjectId(id).toString() === id;
}

export function getStudentWriteError(error, mongoose) {
  const duplicateCode = error?.code ?? error?.errorResponse?.code;
  if (duplicateCode === 11000) {
    return { status: 409, message: "A student with this email already exists" };
  }

  if (error instanceof mongoose.Error.CastError) {
    return {
      status: 400,
      message: error.path === "_id" ? "Invalid student id" : "Invalid student data",
    };
  }

  if (error instanceof mongoose.Error.ValidationError) {
    const errors = {};
    for (const [field, detail] of Object.entries(error.errors ?? {})) {
      errors[field] = detail.message;
    }
    return {
      status: 400,
      message: Object.values(errors).join(" ") || "Invalid student data",
      errors,
    };
  }

  return { status: 500, message: "Unable to save student" };
}

export function studentUpdateOptions() {
  return {
    returnDocument: "after",
    runValidators: true,
    context: "query",
  };
}
