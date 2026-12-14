import { Router } from "express";
import mongoose from "mongoose";
import Employee from "../models/Employee.js";

const router = Router();

function validateEmployee(body) {
  const required = ["name", "email", "department", "position"];
  for (const field of required) {
    if (!String(body[field] ?? "").trim()) return `${field} is required`;
  }
  const email = String(body.email).trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email address";
  return null;
}

router.get("/", async (req, res, next) => {
  try {
    const search = String(req.query.search ?? "").trim();
    const filter = search
      ? { $or: ["name", "email", "department", "position"].map((field) => ({ [field]: { $regex: search, $options: "i" } })) }
      : {};
    const employees = await Employee.find(filter).sort({ createdAt: -1 }).lean();
    res.json(employees);
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid employee ID" });
    const employee = await Employee.findById(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.json(employee);
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const issue = validateEmployee(req.body);
    if (issue) return res.status(400).json({ message: issue });
    const employee = await Employee.create({
      name: req.body.name, email: req.body.email, department: req.body.department,
      position: req.body.position, phone: req.body.phone ?? "",
      startDate: req.body.startDate || null
    });
    res.status(201).json(employee);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An employee with this email already exists" });
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid employee ID" });
    const issue = validateEmployee(req.body);
    if (issue) return res.status(400).json({ message: issue });
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { name: req.body.name, email: req.body.email, department: req.body.department,
        position: req.body.position, phone: req.body.phone ?? "", startDate: req.body.startDate || null },
      { new: true, runValidators: true }
    );
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.json(employee);
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "An employee with this email already exists" });
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid employee ID" });
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.json({ message: "Employee deleted" });
  } catch (error) { next(error); }
});

export default router;
