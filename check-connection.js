// =====================================================
// check-connection.js  -  test the database connection
// Run:  npm run check
// =====================================================
// Connects to the SAME database that Compass shows and prints
// how many students it holds.

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Student = require("./models/Student");

async function check() {
  await connectDB();                              // connect (stops with a message if it fails)
  const total = await Student.countDocuments();   // count documents in the "students" collection
  console.log("Collection 'students' has " + total + " documents.");
  console.log("Open Compass -> studentdb -> students -> press Refresh to see them.");
  await mongoose.disconnect();
}

check();
