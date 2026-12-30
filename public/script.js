// =====================================================
// public/script.js  -  the front end logic (runs in the browser)
// It talks to the API in server.js using fetch().
//   Add     -> POST   /api/students
//   Update  -> PATCH  /api/students/:id
//   Delete  -> DELETE /api/students/:id
//   List    -> GET    /api/students?search=...&page=...
// =====================================================

const API = "/api/students";   // base address of our API

// ---------- STATE (values the page remembers) ----------
let currentPage = 1;      // which page we are showing
let editingId = null;     // null = adding a new student, otherwise the id being edited
let searchTimer = null;   // used to wait a little while the user is typing

// ---------- GET THE HTML ELEMENTS WE NEED ----------
const form = document.getElementById("studentForm");
const messageBox = document.getElementById("message");
const tableBody = document.getElementById("tableBody");
const summary = document.getElementById("summary");
const pageInfo = document.getElementById("pageInfo");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");

// Makes text safe to put inside HTML (stops a name like <b> from breaking the page)
function esc(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ---------- SHOW A MESSAGE ----------
// type: "success" or "error".  list: optional array of error lines.
function showMessage(text, type, list) {
  let html = "<strong>" + esc(text) + "</strong>";
  if (list && list.length) {
    html += "<ul>" + list.map((item) => "<li>" + esc(item) + "</li>").join("") + "</ul>";
  }
  messageBox.innerHTML = html;
  messageBox.className = "message " + type;   // shows the box with the right color
}

function hideMessage() {
  messageBox.className = "message hidden";
}

// ---------- LOAD AND SHOW STUDENTS (search + filter + sort + pagination) ----------
async function loadStudents() {
  // Build the URL: /api/students?search=ali&department=IT&page=1&limit=5 ...
  const params = new URLSearchParams({
    page: currentPage,
    limit: document.getElementById("limit").value,
    sort: document.getElementById("sort").value,
    search: document.getElementById("search").value.trim(),
    department: document.getElementById("filterDepartment").value,
    semester: document.getElementById("filterSemester").value,
  });

  const response = await fetch(API + "?" + params.toString()); // ask the server
  const data = await response.json();                          // read the JSON answer

  // If we deleted the last student of a page, go back one page
  if (data.students.length === 0 && currentPage > 1) {
    currentPage = data.totalPages || 1;
    return loadStudents();
  }

  // Draw one table row per student
  tableBody.innerHTML = "";
  if (data.students.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="6">No students found</td></tr>';
  }
  data.students.forEach((s) => {
    tableBody.innerHTML +=
      "<tr>" +
      "<td>" + esc(s.name) + "</td>" +
      "<td>" + esc(s.email) + "</td>" +
      "<td>" + s.age + "</td>" +
      "<td>" + esc(s.department) + "</td>" +
      "<td>" + s.semester + "</td>" +
      '<td class="actions">' +
      '<button class="edit" data-id="' + s._id + '">Edit</button>' +
      '<button class="delete" data-id="' + s._id + '">Delete</button>' +
      "</td></tr>";
  });

  // Pagination information and buttons
  summary.textContent = "Total students found: " + data.totalStudents;
  pageInfo.textContent = "Page " + data.currentPage + " of " + (data.totalPages || 1);
  prevBtn.disabled = !data.hasPreviousPage;   // disable when there is no previous page
  nextBtn.disabled = !data.hasNextPage;       // disable when there is no next page
}

// ---------- ADD OR UPDATE (form submit) ----------
form.addEventListener("submit", async (event) => {
  event.preventDefault();   // stop the browser from reloading the page

  // Collect the form values. Number() turns text into numbers.
  // If a box is empty we send "" and the server's validation will complain.
  const student = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    age: document.getElementById("age").value === "" ? undefined : Number(document.getElementById("age").value),
    department: document.getElementById("department").value,
    semester: document.getElementById("semester").value === "" ? undefined : Number(document.getElementById("semester").value),
  };

  // Editing -> PATCH to /api/students/<id>.  Adding -> POST to /api/students.
  const url = editingId ? API + "/" + editingId : API;
  const method = editingId ? "PATCH" : "POST";

  const response = await fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json" },   // tell the server we send JSON
    body: JSON.stringify(student),                     // turn the object into JSON text
  });
  const data = await response.json();

  if (!response.ok) {
    // Show the validation messages from the server (Lesson 9)
    showMessage(data.message, "error", data.errors);
    return;
  }

  showMessage(data.message, "success");
  resetForm();
  currentPage = 1;
  loadStudents();
});

// ---------- BUTTONS INSIDE THE TABLE (Edit and Delete) ----------
// One listener on the table body handles all rows ("event delegation").
tableBody.addEventListener("click", async (event) => {
  const id = event.target.dataset.id;     // the student id stored on the button
  if (!id) return;                        // clicked something else

  if (event.target.classList.contains("edit")) {
    // Get this student from the server and fill the form
    const response = await fetch(API + "/" + id);
    const s = await response.json();

    document.getElementById("name").value = s.name;
    document.getElementById("email").value = s.email;
    document.getElementById("age").value = s.age;
    document.getElementById("department").value = s.department;
    document.getElementById("semester").value = s.semester;

    editingId = id;                         // remember we are editing
    formTitle.textContent = "Update Student";
    saveBtn.textContent = "Update Student";
    cancelBtn.classList.remove("hidden");
    hideMessage();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (event.target.classList.contains("delete")) {
    if (!confirm("Delete this student?")) return;   // ask first

    const response = await fetch(API + "/" + id, { method: "DELETE" });
    const data = await response.json();

    showMessage(data.message, response.ok ? "success" : "error");
    loadStudents();
  }
});

// ---------- CANCEL EDITING ----------
function resetForm() {
  form.reset();                       // clear all boxes
  editingId = null;                   // back to "add" mode
  formTitle.textContent = "Add Student";
  saveBtn.textContent = "Add Student";
  cancelBtn.classList.add("hidden");
}
cancelBtn.addEventListener("click", () => { resetForm(); hideMessage(); });

// ---------- PAGINATION BUTTONS ----------
prevBtn.addEventListener("click", () => { currentPage--; loadStudents(); });
nextBtn.addEventListener("click", () => { currentPage++; loadStudents(); });

// ---------- SEARCH, FILTER, SORT: reload from page 1 when they change ----------
function reloadFromFirstPage() { currentPage = 1; loadStudents(); }

// Wait 300 ms after typing stops, so we do not call the server on every key
document.getElementById("search").addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(reloadFromFirstPage, 300);
});
["filterDepartment", "filterSemester", "sort", "limit"].forEach((id) => {
  document.getElementById(id).addEventListener("change", reloadFromFirstPage);
});

// ---------- FIRST LOAD ----------
loadStudents();
