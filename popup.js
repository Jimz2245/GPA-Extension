// View Elements
const mainView = document.getElementById("mainView");
const addView = document.getElementById("addView");
const showAddBtn = document.getElementById("showAddScreen");
const cancelAddBtn = document.getElementById("cancelAdd");

// Input Elements
const courseNameInput = document.getElementById("courseName");
const gradeSelect = document.getElementById("grade");
const creditsInput = document.getElementById("credits");
const addCourseBtn = document.getElementById("addCourse");
const courseList = document.getElementById("courseList");
const gpaSpan = document.getElementById("gpa");

let courses = [];

// Load data on startup
chrome.storage.local.get(["courses"], (result) => {
  if (result.courses) {
    courses = result.courses;
    renderCourses();
    calculateGpa();
  }
});

// --- Navigation Functions ---

function showAddView() {
  mainView.style.display = "none";
  addView.style.display = "block";
}

function showMainView() {
  mainView.style.display = "block";
  addView.style.display = "none";
}

showAddBtn.addEventListener("click", showAddView);
cancelAddBtn.addEventListener("click", showMainView);

// --- Core Logic ---

addCourseBtn.addEventListener("click", () => {
  const name = courseNameInput.value;
  const grade = parseFloat(gradeSelect.value);
  const credits = parseFloat(creditsInput.value);

  if (name.trim() === "" || isNaN(credits) || credits <= 0) {
    alert("Please enter a course name and valid credits.");
    return;
  }

  // Add to array and save to storage
  courses.push({ name, grade, credits });
  chrome.storage.local.set({ courses }, () => {
    // These run AFTER the data is saved
    renderCourses();
    calculateGpa();
    
    // Reset inputs
    courseNameInput.value = "";
    creditsInput.value = "";
    
    // GO BACK TO MAIN SCREEN
    showMainView(); 
  });
});

function calculateGpa() {
  let totalPoints = 0;
  let totalCredits = 0;

  courses.forEach(course => {
    totalPoints += course.grade * course.credits;
    totalCredits += course.credits;
  });

  const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : "0.00";
  gpaSpan.textContent = gpa;
}

function renderCourses() {
  courseList.innerHTML = "";
  courses.forEach((course, index) => {
    const li = document.createElement("li");
    li.className = "course";
    li.innerHTML = `
      <strong>${course.name}</strong>
      <span>Grade: ${course.grade} | Credits: ${course.credits}</span>
      <button class="delete-btn" data-index="${index}">Delete</button>
    `;
    courseList.appendChild(li);
  });

  // Add delete functionality
  document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const idx = e.target.getAttribute("data-index");
      courses.splice(idx, 1);
      chrome.storage.local.set({ courses }, () => {
        renderCourses();
        calculateGpa();
      });
    });
  });
}