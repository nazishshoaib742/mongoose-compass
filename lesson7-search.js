// =====================================================
// LESSON 7: Search, Filter and Sort
// =====================================================
// DEFINITION: Searching = finding records that match a value (e.g. name contains "ali")
// DEFINITION: Filtering = keeping only records that match conditions (department, semester)
// DEFINITION: Sorting   = arranging records in order (1 = ascending A-Z, -1 = descending Z-A)
// DEFINITION: Operator  = a word starting with $ that MongoDB understands
//   Comparison: $gt (>)  $gte (>=)  $lt (<)  $lte (<=)  $eq (=)  $ne (!=)  $in (any of)  $nin (none of)
//   Logical:    $and (all true)  $or (at least one true)  $not  $nor
//   Pattern:    $regex (match a pattern),  $options:"i" (ignore capital/small letters)
//
// HOW TO RUN
//   1. Start MongoDB
//   2. npm install            (once)
//   3. npm run seed           (once: adds 15 sample students)
//   4. npm run lesson7        (or: npm run dev7)
//   5. Test in the browser or Postman at http://localhost:5000
// =====================================================

const express = require("express");
const connectDB = require("./config/db");
const Student = require("./models/Student");

const app = express();
app.use(express.json());

// ---------- MAIN SEARCH ROUTE ----------
// GET /api/students/search?name=ali&department=IT&semester=4&minAge=20&sort=name
// Every query value is OPTIONAL. We build a "filter" object step by step.
app.get("/api/students/search", async (req, res) => {
  try {
    // 1. Read values from the URL (req.query). They are all TEXT.
    const { name, department, semester, minAge, sort } = req.query;

    // 2. Start with an empty filter = "match everything"
    const filter = {};

    // 3. Add a condition ONLY if the user sent that value

    if (name) {
      // $regex = pattern search, so "ali" finds "Ali Khan" (contains)
      // $options "i" = ignore capital/small letters (Ali, ALI, ali all match)
      filter.name = { $regex: name, $options: "i" };
    }

    if (department) {
      filter.department = department; // exact match
    }

    if (semester) {
      filter.semester = Number(semester); // text "4" -> number 4
    }

    if (minAge) {
      filter.age = { $gt: Number(minAge) }; // $gt = greater than
    }

    // 4. Run the query. find(filter) uses all conditions together (AND).
    //    .sort(sort) accepts "name" (A-Z), "-name" (Z-A), "age", "-age"
    //    If no sort is given we sort by name A-Z.
    const students = await Student.find(filter).sort(sort || "name");

    // 5. Send the results with a count
    res.status(200).json({ total: students.length, students: students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ---------- EXAMPLE: $or  ----------
// GET /api/students/it-or-cs
// Students from IT OR Computer Science (at least one condition true)
app.get("/api/students/it-or-cs", async (req, res) => {
  try {
    const students = await Student.find({
      $or: [{ department: "IT" }, { department: "Computer Science" }],
    });
    res.json({ total: students.length, students: students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ---------- EXAMPLE: $in ----------
// GET /api/students/even-semesters
// Semester is 2, 4 or 6 ($in = matches any value in the list)
app.get("/api/students/even-semesters", async (req, res) => {
  try {
    const students = await Student.find({ semester: { $in: [2, 4, 6] } });
    res.json({ total: students.length, students: students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ---------- EXAMPLE: $and ----------
// GET /api/students/older-sem4
// Age greater than 20 AND semester 4 (both must be true)
app.get("/api/students/older-sem4", async (req, res) => {
  try {
    const students = await Student.find({
      $and: [{ age: { $gt: 20 } }, { semester: 4 }],
    });
    res.json({ total: students.length, students: students });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ---------- ROUTE ORDER WARNING ----------
// This route has ":id", which matches ANY word after /api/students/.
// If it were placed ABOVE the routes written earlier, then "search" would be
// read as an id and crash. So: specific routes first, ":id" route LAST.
app.get("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (error) {
    res.status(400).json({ message: "Invalid student ID" });
  }
});

connectDB().then(() => {
  app.listen(5000, () => console.log("Lesson 7 running on http://localhost:5000"));
});

// ---------- TEST URLS (GET) ----------
//  /api/students/search?name=Ali                        search by name
//  /api/students/search?department=IT                   filter by department
//  /api/students/search?semester=4                      filter by semester
//  /api/students/search?department=IT&semester=4        two filters together
//  /api/students/search?minAge=20                       older than 20
//  /api/students/search?sort=name                       A to Z
//  /api/students/search?sort=-name                      Z to A
//  /api/students/search?sort=age                        youngest first
//  /api/students/it-or-cs      /api/students/even-semesters      /api/students/older-sem4
