// =====================================================
// LESSON 8: Pagination and Limiting
// =====================================================
// DEFINITION: Pagination = dividing many records into small pages
//             (1000 students -> 5 or 10 per page).
// DEFINITION: limit() = maximum number of records to return.
// DEFINITION: skip()  = how many records to jump over from the start.
// DEFINITION: countDocuments() = counts the matching documents.
//
// FORMULA:  skip = (page - 1) x limit
//   page 1, limit 5 -> skip 0   (records 1-5)
//   page 2, limit 5 -> skip 5   (records 6-10)
//   page 3, limit 5 -> skip 10  (records 11-15)
//
// HOW TO RUN
//   1. Start MongoDB
//   2. npm install            (once)
//   3. npm run seed           (once: adds 15 sample students)
//   4. npm run lesson8        (or: npm run dev8)
//   5. Open http://localhost:5000/api/students/pagination/list?page=1&limit=5
// =====================================================

const express = require("express");
const connectDB = require("./config/db");
const Student = require("./models/Student");

const app = express();
app.use(express.json());

app.get("/api/students/pagination/list", async (req, res) => {
  try {
    // 1. Read the page number from the URL (?page=2).
    //    parseInt(text, 10) turns text into a number.
    //    "|| 1" means: if it is missing or invalid, use 1.
    //    Math.max(1, ...) makes sure it is never less than 1.
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);

    // 2. Read how many records per page (?limit=5). Default 5.
    //    Math.min(100, ...) stops a user from asking for more than 100.
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 5));

    // 3. The pagination formula: how many records to skip
    const skip = (page - 1) * limit;

    // 4. Count ALL students (needed to know the total pages)
    const totalStudents = await Student.countDocuments();

    // 5. Total pages = total / limit, rounded UP (Math.ceil)
    //    Example: 15 students, limit 5 -> 4 pages. 21 students -> 5 pages.
    const totalPages = Math.ceil(totalStudents / limit);

    // 6. Get only the students for this page:
    //    sort   : newest first (createdAt), _id breaks ties
    //    skip   : jump over earlier pages
    //    limit  : take only this many
    const students = await Student.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit);

    // 7. Send everything a frontend needs to draw page buttons
    res.status(200).json({
      message: "Students retrieved successfully",
      currentPage: page,
      recordsPerPage: limit,
      totalStudents: totalStudents,
      totalPages: totalPages,
      hasNextPage: page < totalPages,   // true if more pages exist after this
      hasPreviousPage: page > 1,        // true if this is not the first page
      students: students,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

connectDB().then(() => {
  app.listen(5000, () => console.log("Lesson 8 running on http://localhost:5000"));
});

// ---------- TEST URLS (GET) ----------
//  /api/students/pagination/list?page=1&limit=5
//  /api/students/pagination/list?page=2&limit=5
//  /api/students/pagination/list?page=3&limit=5
//  /api/students/pagination/list?page=1&limit=10
//  /api/students/pagination/list?page=99        (past the end: empty list, hasNextPage false)
