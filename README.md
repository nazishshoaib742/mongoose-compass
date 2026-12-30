# Student Management System (Express + Mongoose + MongoDB Compass)

## Quick start
    Copy .env.example to .env and set MONGODB_URI to your local MongoDB URI.
    npm install        (once)
    npm run check      (tests the database connection)
    npm start          (or: npm run dev for auto restart)
Then open http://localhost:5000 in the browser.

On the page you can add, edit, delete, search, filter, sort and page through
students. No Postman needed.

`npm run seed` deletes all existing students before adding sample records. Do
not run it against a database whose data you want to keep.

## Vercel
The Express app is exposed from the root `index.js` entrypoint and serves the
frontend and API from the same origin. Set `MONGODB_URI` in the Vercel project
environment settings to the MongoDB Atlas connection string; do not commit it.
For local development, use `.env` (ignored by Git) with the appropriate URI.

## Files
    server.js                  complete app: API + serves the front end (Lessons 6-9 together)
    index.js                   Vercel Express entrypoint
    public/index.html          the page
    public/style.css           the look
    public/script.js           front end code (fetch to the API)
    models/Student.js          schema with validation rules
    config/db.js               cached MongoDB connection from MONGODB_URI
    seed.js                    15 sample students
    check-connection.js        connection test
    lesson6 ... lesson9 files  the separate lessons (run with npm run lesson6 etc.)
    COMPASS-GUIDE.md           how to see and query the data in Compass

Only run ONE server at a time (all use port 5000). Press Ctrl + C to stop.
