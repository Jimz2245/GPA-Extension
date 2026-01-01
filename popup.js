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

  if (name.trim() === "" || isNaN(credits) || credits <= 0 || credits > 4) {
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
      <div id="buttonContainer">
        <button class="delete-btn" data-index="${index}" style="background-color: #f44336; color: white;">Delete</button>
        <button class="edit-btn" data-index="${index}">Edit</button>
      </div>
    `;
    courseList.appendChild(li);
  });

  // Re-attach Delete functionality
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

  // Re-attach Edit functionality
  document.querySelectorAll(".edit-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      // 1. Get the index of the course we want to edit
      const idx = e.target.getAttribute("data-index");
      const course = courses[idx];  

      // 2. Fill the "Add Course" form with the existing data
      courseNameInput.value = course.name;
      gradeSelect.value = course.grade;
      creditsInput.value = course.credits;

      // 3. Remove the old version of the course from the list
      courses.splice(idx, 1);

      // 4. Save the updated list, refresh UI, and switch to the add screen
      chrome.storage.local.set({ courses }, () => {
        renderCourses();
        calculateGpa();
        showAddView(); // Switch screens so the user can finish the edit
      });
    });
  });
}