const targetGpaInput = document.getElementById("targetGpa");
const courseNameInput = document.getElementById("courseName");
const gradeSelect = document.getElementById("grade");
const creditsInput = document.getElementById("credits");
const addCourseBtn = document.getElementById("addCourse");
const courseList = document.getElementById("courseList");
const gpaSpan = document.getElementById("gpa");

let courses = [];

//functions

function editCourse(index) {
  const course = courses[index];

  // Show the edit form
  document.getElementById("editForm").style.display = "block";
  document.getElementById("editName").value = course.name;
  document.getElementById("editGrade").value = course.grade;
  document.getElementById("editCredits").value = course.credits;

  // Save button
  document.getElementById("saveEditBtn").onclick = () => {
    const newName = document.getElementById("editName").value.trim();
    const newGrade = parseFloat(document.getElementById("editGrade").value);
    const newCredits = parseFloat(document.getElementById("editCredits").value);

    if (newName && !isNaN(newGrade) && !isNaN(newCredits) && newCredits > 0) {
      courses[index] = { name: newName, grade: newGrade, credits: newCredits };
      chrome.storage.local.set({ courses });
      renderCourses();
      calculateGpa();
      document.getElementById("editForm").style.display = "none";
    } else {
      alert("Invalid input");
    }
  };

  // Cancel button
  document.getElementById("cancelEditBtn").onclick = () => {
    document.getElementById("editForm").style.display = "none";
  };
}


function calculateGpa() {
  let totalPoints = 0;
  let totalCredits = 0;

  courses.forEach(course => {
    totalPoints += course.grade * course.credits;
    totalCredits += course.credits;
  });

  const gpa = totalCredits === 0 ? 0 : totalPoints / totalCredits;
  gpaSpan.textContent = gpa.toFixed(2);
}

function deleteCourse(index) {
  // Remove the course from the array
  courses.splice(index, 1);

  // Update storage if you’re using Chrome storage
  chrome.storage.local.set({ courses });

  // Re-render the courses so the UI updates
  renderCourses();
}

// Load saved data
chrome.storage.local.get(["courses", "targetGpa"], (data) => {
  if (data.courses) courses = data.courses;
  if (data.targetGpa) targetGpaInput.value = data.targetGpa;
  renderCourses();
  calculateGpa();
});

// Save target GPA
targetGpaInput.addEventListener("input", () => {
  chrome.storage.local.set({ targetGpa: targetGpaInput.value });
});

// Add course
addCourseBtn.addEventListener("click", () => {
  console.log("Add course clicked");

  const name = courseNameInput.value;
  const grade = parseFloat(gradeSelect.value);
  const credits = parseFloat(creditsInput.value);

  console.log(name, grade, credits);

  if (name.trim() === "" || isNaN(credits) || credits <= 0) {
    alert("Please enter a course name and valid credits.");
    return;
  }

  courses.push({ name, grade, credits });
  chrome.storage.local.set({ courses });

  courseNameInput.value = "";
  creditsInput.value = "";

  renderCourses();
  calculateGpa();
});


function renderCourses() {
  courseList.innerHTML = "";

  courses.forEach((course, index) => {
    // Create container div
    const courseDiv = document.createElement("div");
    courseDiv.className = "course"; // can style in CSS
    courseDiv.style.border = "1px solid #ccc";
    courseDiv.style.padding = "8px";
    courseDiv.style.marginBottom = "5px";
    courseDiv.style.borderRadius = "4px";
    courseDiv.style.backgroundColor = "#f9f9f9";

    // Course info
    const courseInfo = document.createElement("div");
    courseInfo.textContent = `${course.name} (${course.credits} cr)`;
    courseDiv.appendChild(courseInfo);

    // Add Edit button
    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.style.marginRight = "5px";
    editBtn.addEventListener("click", () => editCourse(index));
    courseDiv.appendChild(editBtn);

    // Add Delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteCourse(index));
    courseDiv.appendChild(deleteBtn);

    // Append to courseList
    courseList.appendChild(courseDiv);
  });
}