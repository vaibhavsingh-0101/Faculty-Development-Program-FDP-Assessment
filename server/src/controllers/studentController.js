import mongoose from "mongoose";
import Student from "../models/Student.js";
import { buildStudentQuery, StudentQueryError, toMongoStudentFilter } from "../utils/studentQuery.js";
import { getStudentWriteError, isStudentId, studentUpdateOptions } from "../utils/studentErrors.js";

const STUDENT_FIELDS = ["name", "email", "course", "status"];

function pickStudentFields(body = {}) {
  const payload = {};
  for (const field of STUDENT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      payload[field] = body[field];
    }
  }
  return payload;
}

function sendWriteError(error, res) {
  const result = getStudentWriteError(error, mongoose);
  const body = { success: false, message: result.message };
  if (result.errors) body.errors = result.errors;
  if (result.status === 409) body.errors = { email: result.message };
  return res.status(result.status).json(body);
}

export async function listStudents(req, res) {
  try {
    const { filter, page: requestedPage, pageSize } = buildStudentQuery(req.query);
    const mongoFilter = toMongoStudentFilter(filter);
    const [total, placed, offered, directoryTotal] = await Promise.all([
      Student.countDocuments(mongoFilter),
      Student.countDocuments({ status: "Placed" }),
      Student.countDocuments({ status: "Offered" }),
      Student.countDocuments({}),
    ]);
    const pages = Math.ceil(total / pageSize);
    const page = pages > 0 && requestedPage > pages ? pages : requestedPage;
    const students = await Student.find(mongoFilter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize);

    return res.status(200).json({
      success: true,
      data: students,
      pagination: { page, pageSize, total, pages },
      summary: { total: directoryTotal, placed, offered },
    });
  } catch (error) {
    if (error instanceof StudentQueryError) {
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: "Unable to load students" });
  }
}

export async function createStudent(req, res) {
  try {
    const student = await Student.create(pickStudentFields(req.body));
    return res.status(201).json({ success: true, data: student });
  } catch (error) {
    return sendWriteError(error, res);
  }
}

export async function updateStudent(req, res) {
  if (!isStudentId(req.params.id, mongoose)) {
    return res.status(400).json({ success: false, message: "Invalid student id" });
  }

  const changes = pickStudentFields(req.body);
  if (Object.keys(changes).length === 0) {
    return res.status(400).json({ success: false, message: "No student fields provided" });
  }

  try {
    const student = await Student.findByIdAndUpdate(req.params.id, changes, studentUpdateOptions());
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    return res.status(200).json({ success: true, data: student });
  } catch (error) {
    return sendWriteError(error, res);
  }
}