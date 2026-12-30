// =====================================================
// LESSON 9: Validation and Error Handling (complete server)
// =====================================================
// DEFINITION: Validation     = checking data before it is saved (rules live in models/Student.js)
// DEFINITION: Error handling = catching problems and sending a clear message
//             instead of letting the app crash.
//
// COMMON ERRORS
//   ValidationError -> data broke a schema rule          -> 400 Bad Request
//   code 11000      -> duplicate value in a unique field -> 409 Conflict
//   CastError       -> value cannot be converted (bad ID) -> 400 Bad Request
//   null result     -> a valid ID, but no such student   -> 404 Not Found
//   anything else   -> unexpected problem                -> 500 Server Error
//
// HOW TO RUN
//   1. Start MongoDB (or put your Atlas URL in config/db.js)
//   2. npm install                (once)
//   3. npm run lesson9            (or: npm run dev9 for auto restart)
//      Expected: "Server running at http://localhost:5000"
//   4. Test in Postman (see the tests at the bottom of this file)
//   Optional: npm run demo   shows the validation rules WITHOUT a database.
// =====================================================

const express = require("express");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Student = require("./models/Student");

const app = express();
const PORT = 5000;

// ---------- MIDDLEWARE ----------
app.use(express.json());           // read JSON bodies into req.body
app.use(express.static("public")); // serve files from a "public" folder if you have one

// ---------- ONE COMMON ERROR HANDLER ----------
// Every route calls this function inside its catch block, so we write
// the error logic only ONCE instead of in every route.
function handleError(error, res) {
  console.log(error); // show the full error in the terminal (for you, the developer)

  // 1. Duplicate email: MongoDB's unique index gives error code 11000
  if (error.code === 11000) {
    return res.status(409).json({ message: "Email already registered" }); // 409 = conflict
  }

  // 2. Validation error: a schema rule failed.
  //    error.errors is an object with one item per wrong field.
  //    Object.values(...) turns it into a list, .map(...) keeps only the messages.
  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ message: "Validation failed", errors: messages });
  }

  // 3. Cast error: a value has the wrong type (for example a bad ID)
  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid value or ID" });
  }

  // 4. Anything else is an unexpected server problem.
  //    We do not show internal details to the user.
  return res.status(500).json({ message: "Server error" });
}

// ---------- CREATE STUDENT: POST /api/students ----------
app.post("/api/students", async (req, res) => {
  try {
    // create() runs ALL the schema rules automatically before saving
    const student = await Student.create(req.body);
    res.status(201).json({ message: "Student added successfully", student });
  } catch (error) {
    handleError(error, res); // validation / duplicate errors land here
  }
});

// ---------- READ ALL: GET /api/students ----------
app.get("/api/students", async (req, res) => {
  try {
    const students = await Student.find();
    res.status(200).json({ total: students.length, students });
  } catch (error) {
    handleError(error, res);
  }
});

// ---------- READ ONE: GET /api/students/:id ----------
app.get("/api/students/:id", async (req, res) => {
  try {
    const id = req.params.id;

    // Check the ID format BEFORE asking MongoDB.
    // A real MongoDB ID looks like 507f1f77bcf86cd799439011. "12345" is not valid.
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid student ID" });
    }

    const student = await Student.findById(id);

    // A valid ID does not guarantee the student exists -> findById gives null
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.status(200).json(student);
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

    // Only these fields may be changed. Anything else in req.body is ignored.
    // (This stops a user from changing fields they should not touch.)
    const allowedFields = ["name", "email", "age", "department", "semester"];
    const updateData = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field]; // copy only the allowed values
      }
    }

    // new: true           -> return the UPDATED student
    // runValidators: true -> IMPORTANT: update operations skip validation
    //                        unless you turn this on.
    const student = await Student.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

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

    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.status(200).json({ message: "Student deleted successfully" });
  } catch (error) {
    handleError(error, res);
  }
});

// ---------- START: connect to the database, build indexes, then listen ----------
connectDB()
  .then(async () => {
    // Student.init() waits until MongoDB has created the UNIQUE email index.
    // Without it, a duplicate email could slip in right after the first start.
    await Student.init();

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.log("Database connection failed:", error.message);
  });

// =====================================================
// POSTMAN TESTS  (Body -> raw -> JSON)
// =====================================================
// Test 1  POST /api/students  valid student               -> 201 Created
//   {"name":"Ali Khan","email":"ali@gmail.com","age":21,"department":"Computer Science","semester":4}
// Test 2  empty name  {"name":"","email":"student2@gmail.com","age":21,"department":"IT","semester":3} -> 400
// Test 3  email "ahmed"                                   -> 400
// Test 4  age 12                                          -> 400
// Test 5  semester 10                                     -> 400
// Test 6  department "Business"                           -> 400
// Test 7  send Test 1 again (same email)                  -> 409 Conflict
// Test 8  GET /api/students/12345                         -> 400 Invalid student ID
// Test 9  GET /api/students/507f1f77bcf86cd799439011      -> 404 Student not found
//         (a valid-looking ID that does not exist)
// Test 10 PATCH /api/students/<id> with {"age": 5}        -> 400 (update validators work)
