// =====================================================
// server.js  -  COMPLETE APP (Lessons 6 + 7 + 8 + 9 together)
// It serves the front end (public folder) AND the API.
// =====================================================
// You do NOT need Postman any more:
//   open http://localhost:5000 and add / edit / delete students on the page.
// The page talks to the API routes below using fetch().
//
// HOW TO RUN
//   1. Start MongoDB (Compass can connect = it is running)
//   2. npm install        (once)
//   3. npm run seed       (once: 15 sample students)
//   4. npm start          (or: npm run dev for auto restart)
//   5. Open http://localhost:5000 in the browser
// =====================================================

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const connectDB = require("./config/db");
const Student = require("./models/Student");

const app = express();

app.use(express.json());           // read JSON bodies into req.body
app.use(express.static(path.join(__dirname, "public"))); // serve the front end

// ---------- ONE COMMON ERROR HANDLER (Lesson 9) ----------
function handleError(error, res) {
  console.log(error);

  if (error.code === 11000) {                       // duplicate email
    return res.status(409).json({ message: "Email already registered" });
  }
  if (error.name === "ValidationError") {           // a schema rule failed
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ message: "Validation failed", errors: messages });
  }
  if (error.name === "CastError") {                 // wrong type / bad ID
    return res.status(400).json({ message: "Invalid value or ID" });
  }
  return res.status(500).json({ message: "Server error" });
}

let indexesReady;

async function initializeDatabase() {
  await connectDB();
  if (!indexesReady) {
    indexesReady = Student.init().catch((error) => {
      indexesReady = null;
      throw error;
    });
  }
  await indexesReady;
}

app.use("/api", (req, res, next) => {
  initializeDatabase()
    .then(() => next())
    .catch((error) => handleError(error, res));
});

// Makes text safe to use inside $regex (so "a.b" is searched as plain text)
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ---------- LIST: GET /api/students  (search + filter + sort + pagination) ----------
// Example: /api/students?search=ali&department=IT&semester=4&sort=name&page=2&limit=5
app.get("/api/students", async (req, res) => {
  try {
    const { search, department, semester, sort } = req.query;

    // Lesson 8: page and limit, with safe limits
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 5));
    const skip = (page - 1) * limit;

    // Lesson 7: build the filter step by step
    const filter = {};
    if (search) filter.name = { $regex: escapeRegex(search), $options: "i" }; // contains, any case
    if (department) filter.department = department;
    if (semester) filter.semester = Number(semester);

    // Sorting: only allow these choices
    const sortOptions = {
      newest: { createdAt: -1, _id: -1 },
      name: "name",     // A to Z
      "-name": "-name", // Z to A
      age: "age",       // youngest first
      "-age": "-age",   // oldest first
    };
    const sortBy = sortOptions[sort] || sortOptions.newest;

    // Count only the students that match the filter (needed for total pages)
    const totalStudents = await Student.countDocuments(filter);
    const totalPages = Math.ceil(totalStudents / limit);

    const students = await Student.find(filter).sort(sortBy).skip(skip).limit(limit);

    res.status(200).json({
      currentPage: page,
      recordsPerPage: limit,
      totalStudents,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
      students,
    });
  } catch (error) {
    handleError(error, res);
  }
});

// ---------- READ ONE: GET /api/students/:id ----------
app.get("/api/students/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student ID" });
    }
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.status(200).json(student);
  } catch (error) {
    handleError(error, res);
  }
});

// ---------- CREATE: POST /api/students ----------
app.post("/api/students", async (req, res) => {
  try {
    const student = await Student.create(req.body); // schema rules run here
    res.status(201).json({ message: "Student added successfully", student });
  } catch (error) {
    handleError(error, res);
  }
});

// ---------- UPDATE: PATCH /api/students/:id ----------
app.patch("/api/students/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid student ID" });
    }

    // Only these fields may be changed
    const allowedFields = ["name", "email", "age", "department", "semester"];
    const updateData = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updateData[field] = req.body[field];
    }

    const student = await Student.findByIdAndUpdate(id, updateData, {
      new: true,            // return the updated student
      runValidators: true,  // check the schema rules on update too
    });
    if (!student) return res.status(404).json({ message: "Student not found" });

    res.status(200).json({ message: "Student updated successfully", student });
  } catch (error) {
    handleError(error, res);
  }
});

// ---------- DELETE: DELETE /api/students/:id ----------
app.delete("/api/students/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid student ID" });
    }
    const student = await Student.findByIdAndDelete(id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.status(200).json({ message: "Student deleted successfully" });
  } catch (error) {
    handleError(error, res);
  }
});

// ---------- START ----------
if (require.main === module) {
  const port = process.env.PORT || 5000;
  initializeDatabase()
    .then(() => {
      app.listen(port, () => console.log(`Open http://localhost:${port} in your browser`));
    })
    .catch((error) => {
      console.error("Database connection failed:", error.message);
      process.exitCode = 1;
    });
}

module.exports = app;
