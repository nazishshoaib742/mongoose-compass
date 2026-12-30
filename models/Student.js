// =====================================================
// models/Student.js  -  Student model WITH VALIDATION (Lesson 9)
// Replace the old Student.js with this file.
// =====================================================
// DEFINITION: Validation = checking data BEFORE saving it to the database,
//             so wrong data (empty name, age -5, email "ali") is rejected.
//
// Each field below can have rules. A rule can be written two ways:
//     required: true                              (default error message)
//     required: [true, "Student name is required"] (YOUR error message)
// We use the second way so users see friendly messages.

const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    // ---------- NAME ----------
    name: {
      type: String,                                          // must be text
      required: [true, "Student name is required"],          // cannot be empty or missing
      minlength: [3, "Name must contain at least 3 characters"], // minimum text length
      maxlength: [50, "Name cannot exceed 50 characters"],       // maximum text length
      trim: true,                                            // removes spaces at start/end
    },

    // ---------- EMAIL ----------
    email: {
      type: String,
      required: [true, "Email is required"],
      // unique is NOT a normal validator. It creates a database INDEX.
      // MongoDB itself rejects a duplicate and throws error code 11000.
      unique: true,
      lowercase: true,   // saves "ALI@Gmail.com" as "ali@gmail.com"
      trim: true,
      // match = the value must fit this pattern (regular expression).
      // Pattern meaning: some text + @ + some text + . + some text
      // It checks the FORMAT only, not whether the email really exists.
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
    },

    // ---------- AGE ----------
    age: {
      type: Number,                                    // must be a number
      required: [true, "Age is required"],
      min: [16, "Age must be at least 16"],            // smallest allowed number
      max: [60, "Age cannot exceed 60"],               // biggest allowed number
    },

    // ---------- DEPARTMENT ----------
    department: {
      type: String,
      required: [true, "Department is required"],
      // enum = the value MUST be one from this list
      enum: {
        values: ["IT", "Computer Science", "Software Engineering"],
        message: "Please select a valid department",
      },
    },

    // ---------- SEMESTER ----------
    semester: {
      type: Number,
      required: [true, "Semester is required"],
      min: [1, "Semester must be at least 1"],
      max: [8, "Semester cannot exceed 8"],
    },
  },
  {
    // timestamps: true adds createdAt and updatedAt automatically
    timestamps: true,
  }
);

// ---------- CUSTOM VALIDATION (example, shown as a comment) ----------
// You can write your OWN rule with "validate":
//
//   age: {
//     type: Number,
//     validate: {
//       validator: function (value) { return value >= 16; }, // true = accept, false = reject
//       message: "Student age must be at least 16",          // shown when it returns false
//     },
//   },
//
// (We use min: 16 above because it does the same job in one line.)

module.exports = mongoose.model("Student", studentSchema);
