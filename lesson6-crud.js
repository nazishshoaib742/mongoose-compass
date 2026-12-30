// =====================================================
// LESSON 6: Mongoose CRUD Operations
// =====================================================
// DEFINITION: CRUD = Create, Read, Update, Delete (the 4 basic database actions)
//   Create -> POST      Read -> GET      Update -> PUT / PATCH      Delete -> DELETE
// DEFINITION: PUT   = replace the whole record (send ALL fields)
// DEFINITION: PATCH = change only some fields (send ONLY changed fields)
//
// HOW TO RUN
//   1. Start MongoDB (local MongoDB service, or use an Atlas URL in config/db.js)
//   2. npm install            (once)
//   3. npm run lesson6        (or: npm run dev6  for auto restart)
//   4. Test with Postman at http://localhost:5000
// =====================================================

const express = require("express");
const connectDB = require("./config/db");
const Student = require("./models/Student");

const app = express();
app.use(express.json()); // middleware: read JSON bodies into req.body

// A small helper: choose the right status code for an error.
// CastError = the ID in the URL is not a valid MongoDB ID -> 400 (bad request)
function sendError(res, error) {
  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid student ID" });
  }
  res.status(400).json({ message: error.message });
}

// ---------- CREATE: POST /api/students ----------
// Student.create() inserts a new document into MongoDB.
// Body example: {"name":"Ali Khan","email":"ali@gmail.com","age":21,"department":"IT","semester":4}
app.post("/api/students", async (req, res) => {
  try {
    const student = await Student.create(req.body); // await = wait for MongoDB
    res.status(201).json(student);                  // 201 = created
  } catch (error) {
    sendError(res, error);
  }
});

// ---------- READ ALL: GET /api/students ----------
// find() with no condition returns ALL documents.
app.get("/api/students", async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ---------- READ ONE: GET /api/students/:id ----------
// findById() finds one student by the MongoDB _id.
// It returns null if no student has that id.
app.get("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" }); // 404 = not found
    }
    res.json(student);
  } catch (error) {
    sendError(res, error);
  }
});

// ---------- UPDATE (replace): PUT /api/students/:id ----------
// PUT must send ALL fields. We check that before updating.
app.put("/api/students/:id", async (req, res) => {
  try {
    const { name, email, age, department, semester } = req.body;

    // If any field is missing, reject (that is what PUT means: full record)
    if (!name || !email || !age || !department || !semester) {
      return res.status(400).json({ message: "PUT needs all fields" });
    }

    // findByIdAndUpdate(id, newData, options)
    //   new: true            -> return the UPDATED student (not the old one)
    //   runValidators: true  -> check new values against the schema
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json(student);
  } catch (error) {
    sendError(res, error);
  }
});

// ---------- UPDATE (partial): PATCH /api/students/:id ----------
// PATCH sends only the fields to change, e.g. {"semester": 5}
app.patch("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json(student);
  } catch (error) {
    sendError(res, error);
  }
});

// ---------- DELETE: DELETE /api/students/:id ----------
// findByIdAndDelete() removes the student and returns it (or null if not found).
app.delete("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json({ message: "Student deleted", student: student });
  } catch (error) {
    sendError(res, error);
  }
});

// ---------- START: connect to the database first, then the server ----------
connectDB().then(() => {
  app.listen(5000, () => console.log("Lesson 6 running on http://localhost:5000"));
});

// ---------- POSTMAN TESTS ----------
//  POST   /api/students          Body (JSON): {"name":"Ali Khan","email":"ali@gmail.com","age":21,"department":"IT","semester":4}
//  GET    /api/students
//  GET    /api/students/<id>     (copy an _id from the POST result)
//  PUT    /api/students/<id>     Body: all 5 fields
//  PATCH  /api/students/<id>     Body: {"semester": 5}
//  DELETE /api/students/<id>
