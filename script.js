"use strict";


/* =========================
   GLOBAL VARIABLES
========================= */

let studentData = {};

let semesters = [];


const { jsPDF } = window.jspdf;


/* =========================
   GRADE SCALE
========================= */

const gradeScale = [

  {
    min: 91,
    gp: 4.00,
    grade: "A"
  },

  {
    min: 80,
    gp: 3.66,
    grade: "A-"
  },

  {
    min: 75,
    gp: 3.33,
    grade: "B+"
  },

  {
    min: 71,
    gp: 3.00,
    grade: "B"
  },

  {
    min: 68,
    gp: 2.66,
    grade: "B-"
  },

  {
    min: 64,
    gp: 2.33,
    grade: "C+"
  },

  {
    min: 61,
    gp: 2.00,
    grade: "C"
  },

  {
    min: 58,
    gp: 1.66,
    grade: "C-"
  },

  {
    min: 54,
    gp: 1.33,
    grade: "D+"
  },

  {
    min: 50,
    gp: 1.00,
    grade: "D"
  },

  {
    min: 0,
    gp: 0.00,
    grade: "F"
  }

];


/* =========================
   DARK MODE
========================= */

function toggleTheme() {

  const html =
    document.documentElement;

  const btn =
    document.querySelector(
      ".theme-toggle"
    );


  if (
    html.getAttribute("data-theme")
    === "dark"
  ) {

    html.removeAttribute(
      "data-theme"
    );

    btn.innerText = "🌙";

    localStorage.setItem(
      "theme",
      "light"
    );

  } else {

    html.setAttribute(
      "data-theme",
      "dark"
    );

    btn.innerText = "☀️";

    localStorage.setItem(
      "theme",
      "dark"
    );

  }

}


/* Load saved theme */

if (
  localStorage.getItem("theme")
  === "dark"
) {

  document.documentElement
    .setAttribute(
      "data-theme",
      "dark"
    );

  document.querySelector(
    ".theme-toggle"
  ).innerText = "☀️";

}


/* =========================
   GRADE FUNCTION
========================= */

function getGradeData(marks) {

  const numericMarks =
    Number(marks);


  if (
    marks === "" ||
    marks === null ||
    isNaN(numericMarks)
  ) {

    return {
      gp: 0,
      grade: ""
    };

  }


  for (const grade of gradeScale) {

    if (
      numericMarks >= grade.min
    ) {

      return grade;

    }

  }


  return gradeScale[
    gradeScale.length - 1
  ];

}


/* =========================
   STEP NAVIGATION
========================= */

function goToStep(stepNum) {

  if (stepNum === 2) {

    const name =
      document.getElementById(
        "studentName"
      ).value.trim();


    const roll =
      document.getElementById(
        "rollNo"
      ).value.trim();


    if (!name || !roll) {

      alert(
        "⚠️ Please fill Student Name and Roll No."
      );

      return;

    }


    studentData = {

      name: name,

      roll: roll,

      uni:
        document.getElementById(
          "university"
        ).value.trim(),

      dept:
        document.getElementById(
          "department"
        ).value.trim()

    };

  }


  document
    .querySelectorAll(".step")
    .forEach(step => {

      step.classList.remove(
        "active"
      );

    });


  const target =
    document.getElementById(
      "step" + stepNum
    );


  if (target) {

    target.classList.add(
      "active"
    );

  }

}


/* =========================
   MODAL
========================= */

function openSemesterModal() {

  if (semesters.length >= 8) {

    alert(
      "⚠️ Maximum 8 semesters are allowed."
    );

    return;

  }


  document.getElementById(
    "semesterModal"
  ).style.display = "flex";


  document.getElementById(
    "modalSemName"
  ).value = "";


  document.getElementById(
    "modalNumSubjects"
  ).value = "";


  setTimeout(() => {

    document.getElementById(
      "modalSemName"
    ).focus();

  }, 100);

}


function closeModal() {

  document.getElementById(
    "semesterModal"
  ).style.display = "none";

}


/* Close modal outside click */

document
  .getElementById(
    "semesterModal"
  )
  .addEventListener(
    "click",
    function(event) {

      if (
        event.target === this
      ) {

        closeModal();

      }

    }
  );


/* =========================
   ADD SEMESTER
========================= */

function submitSemester() {

  const semName =
    document.getElementById(
      "modalSemName"
    ).value.trim();


  const numSubjects =
    parseInt(
      document.getElementById(
        "modalNumSubjects"
      ).value,
      10
    );


  if (!semName) {

    alert(
      "⚠️ Please enter semester name."
    );

    return;

  }


  if (
    isNaN(numSubjects) ||
    numSubjects < 1 ||
    numSubjects > 15
  ) {

    alert(
      "⚠️ Number of subjects must be between 1 and 15."
    );

    return;

  }


  const subjects = [];


  for (
    let i = 0;
    i < numSubjects;
    i++
  ) {

    subjects.push({

      name: "",

      marks: "",

      credits: "",

      grade: "",

      gp: ""

    });

  }


  semesters.push({

    name: semName,

    subjects: subjects

  });


  renderSemesters();

  closeModal();

}


/* =========================
   ESCAPE HTML
========================= */

function escapeHTML(value) {

  return String(
    value ?? ""
  )
    .replace(
      /&/g,
      "&amp;"
    )
    .replace(
      /</g,
      "&lt;"
    )
    .replace(
      />/g,
      "&gt;"
    )
    .replace(
      /"/g,
      "&quot;"
    )
    .replace(
      /'/g,
      "&#039;"
    );

}


/* =========================
   RENDER SEMESTERS
========================= */

function renderSemesters() {

  const container =
    document.getElementById(
      "semestersContainer"
    );


  container.innerHTML = "";


  if (semesters.length === 0) {

    container.innerHTML = `

      <div class="empty-message">

        No semesters added yet.

        <br>

        Click
        <b>+ Add New Semester</b>
        to begin.

      </div>

    `;

    return;

  }


  semesters.forEach(
    (semester, sIdx) => {

      const semGPA =
        calculateSemGPA(
          semester.subjects
        );


      let subjectCards = "";


      semester.subjects.forEach(
        (subject, subIdx) => {

          subjectCards += `

            <div class="subject-card">

              <div class="subject-card-header">

                <button
                  class="btn btn-danger"
                  onclick="
                    deleteSubject(
                      ${sIdx},
                      ${subIdx}
                    )
                  ">
                  Delete
                </button>

              </div>


              <div class="subject-grid">


                <!-- Subject Name -->

                <div class="form-group">

                  <label>
                    Subject Name
                  </label>

                  <input
                    type="text"
                    value="${escapeHTML(
                      subject.name
                    )}"
                    placeholder="e.g. Programming Fundamentals"
                    oninput="
                      updateSubject(
                        ${sIdx},
                        ${subIdx},
                        'name',
                        this.value
                      )
                    ">

                </div>


                <!-- Marks -->

                <div class="form-group">

                  <label>
                    Marks
                  </label>

                  <input
                    type="number"
                    value="${subject.marks}"
                    placeholder="e.g. 0-100"
                    min="0"
                    max="100"
                    step="0.01"
                    oninput="
                      handleMarksInput(
                        ${sIdx},
                        ${subIdx},
                        this
                      )
                    ">

                </div>


                <!-- Credits -->

                <div class="form-group">

                  <label>
                    Credits
                  </label>

                  <input
                    type="number"
                    value="${subject.credits}"
                    placeholder="e.g. 3"
                    min="0"
                    step="0.5"
                    oninput="
                      updateSubject(
                        ${sIdx},
                        ${subIdx},
                        'credits',
                        this.value
                      )
                    ">

                </div>


                <!-- Grade -->

                <div class="form-group">

                  <label>
                    Grade
                  </label>

                  <input
                    type="text"
                    id="grade_${sIdx}_${subIdx}"
                    value="${escapeHTML(
                      subject.grade
                    )}"
                    readonly
                    placeholder="-">

                </div>


                <!-- GP -->

                <div class="form-group">

                  <label>
                    GP
                  </label>

                  <input
                    type="text"
                    id="gp_${sIdx}_${subIdx}"
                    value="${escapeHTML(
                      subject.gp
                    )}"
                    readonly
                    placeholder="-">

                </div>

              </div>

            </div>

          `;

        }
      );


      container.innerHTML += `

        <div
          class="semester-box"
          id="semester_${sIdx}">


          <div class="sem-header">

            <h3>
              ${escapeHTML(
                semester.name
              )}
            </h3>


            <div class="sem-gpa">

              GPA:
              ${semGPA.gpa.toFixed(2)}

              |

              Credits:
              ${formatCredits(
                semGPA.credits
              )}

            </div>

          </div>


          ${subjectCards}


          <div class="btn-group">

            <button
              class="btn btn-primary"
              onclick="
                addSubject(${sIdx})
              ">
              + Add Subject
            </button>


            <button
              class="btn btn-danger"
              onclick="
                deleteSemester(${sIdx})
              ">
              Delete Semester
            </button>

          </div>


        </div>

      `;

    }
  );

}


/* =========================
   UPDATE SUBJECT
========================= */

function updateSubject(
  sIdx,
  subIdx,
  field,
  value
) {

  if (
    !semesters[sIdx] ||
    !semesters[sIdx].subjects[subIdx]
  ) {

    return;

  }


  if (field === "name") {

    semesters[sIdx]
      .subjects[subIdx]
      .name = value;

    return;

  }


  if (field === "credits") {

    if (value === "") {

      semesters[sIdx]
        .subjects[subIdx]
        .credits = "";

    } else {

      const credits =
        parseFloat(value);


      semesters[sIdx]
        .subjects[subIdx]
        .credits =
        isNaN(credits)
          ? ""
          : credits;

    }


    updateSemesterGPA(
      sIdx
    );

  }

}


/* =========================
   MARKS INPUT
========================= */

function handleMarksInput(
  sIdx,
  subIdx,
  inputEl
) {

  if (
    !semesters[sIdx] ||
    !semesters[sIdx].subjects[subIdx]
  ) {

    return;

  }


  let value =
    inputEl.value;


  /* Empty */

  if (value === "") {

    semesters[sIdx]
      .subjects[subIdx]
      .marks = "";


    semesters[sIdx]
      .subjects[subIdx]
      .grade = "";


    semesters[sIdx]
      .subjects[subIdx]
      .gp = "";

  } else {

    let marks =
      parseFloat(value);


    if (isNaN(marks)) {

      return;

    }


    /* Limit 0-100 */

    marks = Math.max(
      0,
      Math.min(
        100,
        marks
      )
    );


    semesters[sIdx]
      .subjects[subIdx]
      .marks =
      marks;


    const gradeData =
      getGradeData(
        marks
      );


    semesters[sIdx]
      .subjects[subIdx]
      .grade =
      gradeData.grade;


    semesters[sIdx]
      .subjects[subIdx]
      .gp =
      gradeData.gp.toFixed(2);

  }


  /* Update grade */

  const gradeInput =
    document.getElementById(
      `grade_${sIdx}_${subIdx}`
    );


  if (gradeInput) {

    gradeInput.value =
      semesters[sIdx]
        .subjects[subIdx]
        .grade;

  }


  /* Update GP */

  const gpInput =
    document.getElementById(
      `gp_${sIdx}_${subIdx}`
    );


  if (gpInput) {

    gpInput.value =
      semesters[sIdx]
        .subjects[subIdx]
        .gp;

  }


  updateSemesterGPA(
    sIdx
  );

}


/* =========================
   UPDATE SEMESTER GPA
========================= */

function updateSemesterGPA(
  sIdx
) {

  const semesterBox =
    document.getElementById(
      `semester_${sIdx}`
    );


  if (!semesterBox) {
    return;
  }


  const gpaElement =
    semesterBox.querySelector(
      ".sem-gpa"
    );


  if (!gpaElement) {
    return;
  }


  const result =
    calculateSemGPA(
      semesters[sIdx]
        .subjects
    );


  gpaElement.innerText =
    `GPA: ${result.gpa.toFixed(2)} | Credits: ${formatCredits(result.credits)}`;

}


/* =========================
   ADD SUBJECT
========================= */

function addSubject(sIdx) {

  if (
    !semesters[sIdx]
  ) {

    return;

  }


  if (
    semesters[sIdx]
      .subjects.length >= 15
  ) {

    alert(
      "⚠️ Maximum 15 subjects per semester."
    );

    return;

  }


  semesters[sIdx]
    .subjects
    .push({

      name: "",

      marks: "",

      credits: "",

      grade: "",

      gp: ""

    });


  renderSemesters();

}


/* =========================
   DELETE SUBJECT
========================= */

function deleteSubject(
  sIdx,
  subIdx
) {

  if (
    !semesters[sIdx] ||
    !semesters[sIdx]
      .subjects[subIdx]
  ) {

    return;

  }


  if (
    semesters[sIdx]
      .subjects.length <= 1
  ) {

    alert(
      "⚠️ A semester must contain at least one subject."
    );

    return;

  }


  const confirmed =
    confirm(
      "Are you sure you want to delete this subject?"
    );


  if (!confirmed) {
    return;
  }


  semesters[sIdx]
    .subjects
    .splice(
      subIdx,
      1
    );


  renderSemesters();

}


/* =========================
   DELETE SEMESTER
========================= */

function deleteSemester(
  sIdx
) {

  if (!semesters[sIdx]) {
    return;
  }


  const confirmed =
    confirm(
      `Delete semester "${semesters[sIdx].name}"?`
    );


  if (!confirmed) {
    return;
  }


  semesters.splice(
    sIdx,
    1
  );


  renderSemesters();

}


/* =========================
   CALCULATE SEMESTER GPA
========================= */

function calculateSemGPA(
  subjects
) {

  let totalPoints = 0;

  let totalCredits = 0;


  subjects.forEach(
    subject => {

      const credits =
        parseFloat(
          subject.credits
        );


      const marks =
        parseFloat(
          subject.marks
        );


      if (
        isNaN(credits) ||
        credits <= 0 ||
        isNaN(marks)
      ) {

        return;

      }


      const gradeData =
        getGradeData(
          marks
        );


      totalPoints +=
        gradeData.gp *
        credits;


      totalCredits +=
        credits;

    }
  );


  return {

    gpa:
      totalCredits > 0
        ? totalPoints /
          totalCredits
        : 0,

    credits:
      totalCredits

  };

}


/* =========================
   FORMAT CREDITS
========================= */

function formatCredits(
  value
) {

  const number =
    Number(value);


  if (isNaN(number)) {
    return "0";
  }


  return Number.isInteger(
    number
  )
    ? String(number)
    : number.toFixed(1);

}


/* =========================
   CALCULATE CGPA
========================= */

function calculateCGPA() {

  if (
    semesters.length === 0
  ) {

    alert(
      "⚠️ Please add at least one semester."
    );

    return;

  }


  let totalPoints = 0;

  let totalCredits = 0;


  semesters.forEach(
    semester => {

      const result =
        calculateSemGPA(
          semester.subjects
        );


      totalPoints +=
        result.gpa *
        result.credits;


      totalCredits +=
        result.credits;

    }
  );


  if (
    totalCredits <= 0
  ) {

    alert(
      "⚠️ Please enter valid marks and credit hours for at least one subject."
    );

    return;

  }


  const cgpa =
    totalPoints /
    totalCredits;


  document.getElementById(
    "resName"
  ).innerText =
    studentData.name || "-";


  document.getElementById(
    "resRoll"
  ).innerText =
    studentData.roll || "-";


  document.getElementById(
    "resUni"
  ).innerText =
    studentData.uni || "-";


  document.getElementById(
    "resDept"
  ).innerText =
    studentData.dept || "-";


  document.getElementById(
    "resTotalCredits"
  ).innerText =
    formatCredits(
      totalCredits
    );


  document.getElementById(
    "resCGPA"
  ).innerText =
    cgpa.toFixed(2);


  let summaryHTML = "";


  semesters.forEach(
    semester => {

      const result =
        calculateSemGPA(
          semester.subjects
        );


      summaryHTML += `

        <div class="summary-item">

          <b>
            ${escapeHTML(
              semester.name
            )}
          </b>

          <br>

          GPA:
          ${result.gpa.toFixed(2)}

          <br>

          Credits:
          ${formatCredits(
            result.credits
          )}

        </div>

      `;

    }
  );


  document.getElementById(
    "semesterSummary"
  ).innerHTML =
    summaryHTML;


  goToStep(3);

}


/* =========================
   PDF
========================= */

function generatePDF() {

  if (
    semesters.length === 0
  ) {

    alert(
      "⚠️ Please calculate CGPA first."
    );

    return;

  }


  const doc =
    new jsPDF();


  /* Title */

  doc.setFontSize(
    18
  );


  doc.setTextColor(
    0,
    0,
    0
  );
  doc.setFont(
  "helvetica","bold"
  );

  doc.text(
    "Academic Grade Transcript",
    105,
    15,
    {
      align: "center"
    }
  );


  /* Student Details */

  doc.setTextColor(
    0,
    0,
    0
  );


  doc.setFontSize(
    11
  );


  doc.text(
    `Name: ${studentData.name || "-"}`,
    14,
    30
  );


  doc.text(
    `Roll No: ${studentData.roll || "-"}`,
    14,
    37
  );


  doc.text(
    `University: ${studentData.uni || "-"}`,
    14,
    44
  );


  doc.text(
    `Department: ${studentData.dept || "-"}`,
    14,
    51
  );


  let startY = 62;


  /* Semester Tables */

  semesters.forEach(
    semester => {

      const result =
        calculateSemGPA(
          semester.subjects
        );


      if (
        startY > 245
      ) {

        doc.addPage();

        startY = 20;

      }


      doc.setFontSize(
        13
      );


      doc.setTextColor(
        79,
        70,
        229
      );


      doc.text(
        `${semester.name} - GPA: ${result.gpa.toFixed(2)}`,
        14,
        startY
      );


      startY += 7;


      const body =
        semester.subjects.map(
          subject => {

            const marks =
              parseFloat(
                subject.marks
              );


            const credits =
              parseFloat(
                subject.credits
              );


            const gradeData =
              getGradeData(
                marks
              );


            return [

              subject.name || "-",

              isNaN(marks)
                ? "-"
                : marks.toFixed(2),

              isNaN(credits)
                ? "-"
                : formatCredits(
                    credits
                  ),

              gradeData.grade || "-",

              isNaN(marks)
                ? "-"
                : gradeData.gp.toFixed(2)

            ];

          }
        );


      doc.autoTable({

        startY: startY,

        head: [[
          "Subject",
          "Marks",
          "Credits",
          "Grade",
          "GP"
        ]],

        body: body,

        theme: "grid",

        headStyles: {
          fillColor: [
            79,
            70,
            229
          ]
        },

        styles: {
          halign: "center",
          fontSize: 9
        },

        columnStyles: {

          0: {
            halign: "left"
          }

        }

      });


      startY =
        doc.lastAutoTable.finalY
        + 12;

    }
  );


  /* Final CGPA */

  let totalPoints = 0;

  let totalCredits = 0;


  semesters.forEach(
    semester => {

      const result =
        calculateSemGPA(
          semester.subjects
        );


      totalPoints +=
        result.gpa *
        result.credits;


      totalCredits +=
        result.credits;

    }
  );


  const finalCGPA =
    totalCredits > 0
      ? totalPoints /
        totalCredits
      : 0;


  if (
    startY > 250
  ) {

    doc.addPage();

    startY = 20;

  }


  doc.setTextColor(
    0,
    0,
    0
  );


  doc.setFontSize(
    14
  );


  doc.text(
    `Total Credit Hours: ${formatCredits(totalCredits)}`,
    14,
    startY
  );


  doc.text(
    `Final CGPA: ${finalCGPA.toFixed(2)} / 4.00`,
    14,
    startY + 9
  );


  const date =
    new Date()
      .toLocaleDateString();


  doc.setFontSize(
    9
  );


  doc.setTextColor(
    100,
    116,
    139
  );


  doc.text(
    `Generated on: ${date}`,
    14,
    startY + 20
  );


  /* File name */

  const safeName =
    (
      studentData.name ||
      "Student"
    )
      .replace(
        /[^a-z0-9_-]/gi,
        "_"
      );


  doc.save(
    `${safeName}_CGPA_Transcript.pdf`
  );

}


/* =========================
   RESET
========================= */

function resetAll() {

  const confirmed =
    confirm(
      "Start a new calculation? All current data will be cleared."
    );


  if (!confirmed) {
    return;
  }


  semesters = [];

  studentData = {};


  document.getElementById(
    "studentName"
  ).value = "";


  document.getElementById(
    "rollNo"
  ).value = "";


  document.getElementById(
    "university"
  ).value = "";


  document.getElementById(
    "department"
  ).value = "";


  document.getElementById(
    "semestersContainer"
  ).innerHTML = `

    <div class="empty-message">

      No semesters added yet.

      <br>

      Click
      <b>+ Add New Semester</b>
      to begin.

    </div>

  `;


  goToStep(1);

}
