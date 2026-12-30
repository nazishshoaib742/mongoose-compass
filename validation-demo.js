// =====================================================
// validation-demo.js  -  see validation working WITHOUT a database
// Run:  npm run demo      (or: node validation-demo.js)
// =====================================================
// validateSync() checks a student against the schema rules
// without saving anything, so MongoDB is not needed here.
// (The unique-email rule needs a real database, so it is not shown here.)

const mongoose = require("mongoose");
const Student = require("./models/Student");

// A list of test students. "expect" tells what should happen.
const tests = [
  { title: "Test 1: valid student", expect: "valid",
    data: { name: "Ali Khan", email: "ali@gmail.com", age: 21, department: "Computer Science", semester: 4 } },
  { title: "Test 2: empty name", expect: "rejected",
    data: { name: "", email: "student2@gmail.com", age: 21, department: "IT", semester: 3 } },
  { title: "Test 3: invalid email", expect: "rejected",
    data: { name: "Ahmed Khan", email: "ahmed", age: 22, department: "IT", semester: 4 } },
  { title: "Test 4: age 12 (too low)", expect: "rejected",
    data: { name: "Sara Khan", email: "sara@gmail.com", age: 12, department: "IT", semester: 4 } },
  { title: "Test 5: semester 10 (too high)", expect: "rejected",
    data: { name: "Ayesha Khan", email: "ayesha@gmail.com", age: 20, department: "IT", semester: 10 } },
  { title: "Test 6: department Business (not in list)", expect: "rejected",
    data: { name: "Usman Ali", email: "usman@gmail.com", age: 23, department: "Business", semester: 4 } },
  { title: "Test 7: everything wrong at once", expect: "rejected",
    data: { name: "", email: "ali", age: -5, department: "Business", semester: 15 } },
];

for (const test of tests) {
  const student = new Student(test.data);   // create (NOT save) a student
  const error = student.validateSync();     // check the rules

  console.log("\n" + test.title + "  (expected: " + test.expect + ")");
  if (!error) {
    console.log("  VALID: this student can be saved");
  } else {
    // error.errors holds one entry per wrong field
    Object.values(error.errors).forEach((item) => console.log("  - " + item.message));
  }
}

// Invalid MongoDB ID check (Test 8 in Postman)
console.log("\nTest 8: is '12345' a valid MongoDB ID?  ->", mongoose.isValidObjectId("12345"));
console.log("        is '507f1f77bcf86cd799439011' valid? ->", mongoose.isValidObjectId("507f1f77bcf86cd799439011"));
