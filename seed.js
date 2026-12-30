// =====================================================
// seed.js  -  puts 15 sample students into the database
// Run:  npm run seed
// WARNING: it first deletes ALL existing students.
// After running, open Compass -> studentdb -> students -> Refresh.
// =====================================================

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Student = require("./models/Student");

// 15 sample students. Every one follows the Lesson 9 rules
// (name 3+ letters, valid email, age 16-60, semester 1-8, valid department).
const students = [
  { name: "Ali Khan",      email: "ali.khan@gmail.com",      age: 21, department: "Computer Science",     semester: 4 },
  { name: "Ahmed Raza",    email: "ahmed.raza@gmail.com",    age: 22, department: "IT",                   semester: 6 },
  { name: "Sara Malik",    email: "sara.malik@gmail.com",    age: 20, department: "Software Engineering", semester: 3 },
  { name: "Ayesha Noor",   email: "ayesha.noor@gmail.com",   age: 19, department: "IT",                   semester: 2 },
  { name: "Bilal Hussain", email: "bilal.hussain@gmail.com", age: 23, department: "Computer Science",     semester: 7 },
  { name: "Fatima Zahra",  email: "fatima.zahra@gmail.com",  age: 21, department: "Software Engineering", semester: 5 },
  { name: "Hamza Tariq",   email: "hamza.tariq@gmail.com",   age: 24, department: "IT",                   semester: 8 },
  { name: "Zainab Iqbal",  email: "zainab.iqbal@gmail.com",  age: 18, department: "Computer Science",     semester: 1 },
  { name: "Usman Ali",     email: "usman.ali@gmail.com",     age: 22, department: "Software Engineering", semester: 6 },
  { name: "Hina Saleem",   email: "hina.saleem@gmail.com",   age: 20, department: "IT",                   semester: 4 },
  { name: "Omar Farooq",   email: "omar.farooq@gmail.com",   age: 25, department: "Computer Science",     semester: 8 },
  { name: "Maryam Shah",   email: "maryam.shah@gmail.com",   age: 19, department: "Software Engineering", semester: 2 },
  { name: "Hassan Javed",  email: "hassan.javed@gmail.com",  age: 21, department: "IT",                   semester: 5 },
  { name: "Noor Fatima",   email: "noor.fatima@gmail.com",   age: 22, department: "Computer Science",     semester: 6 },
  { name: "Talha Mehmood", email: "talha.mehmood@gmail.com", age: 23, department: "Software Engineering", semester: 7 },
];

async function seed() {
  await connectDB();                 // 1. connect
  await Student.deleteMany({});      // 2. delete all old students
  await Student.insertMany(students);// 3. insert the 15 students
  console.log("Inserted " + students.length + " students");
  await mongoose.disconnect();       // 4. close the connection
}

seed();
