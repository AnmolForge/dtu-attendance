let currentMonth = 7;
let currentYear = 2026;

const universityData = {

    ENE: {

        "3": {

            A: {

                subjects: {

                    EN201: {
                        name: "Strength of Materials",
                        days: [1, 2, 3]
                    },

                    EN203: {
                        name: "Surveying",
                        days: [1, 4, 5]
                    },

                    EN205: {
                        name: "Water",
                        days: [2, 3, 5]
                    },

                    EN207: {
                        name: "Instrumentation",
                        days: [1, 4, 5]
                    },

                    EN209: {
                        name: "Environmental Chemistry",
                        days: [1, 2, 3]
                    }

                }

            }

        }

    }

};

let currentBranch = "ENE";
let currentSemester = "3";
let currentSection = "A";
let currentSubject = "EN201";
const subjectCodes = Object.keys(
    universityData[currentBranch][currentSemester][currentSection].subjects
);

const subjectName = document.getElementById("subject-name");

function getCurrentSubject() {

    return universityData[currentBranch]
        [currentSemester]
        [currentSection]
        .subjects[currentSubject];

}
function changeSubject(direction) {

    let currentIndex = subjectCodes.indexOf(currentSubject);

    currentIndex += direction;

    if (currentIndex < 0) {
        currentIndex = subjectCodes.length - 1;
    }

    if (currentIndex >= subjectCodes.length) {
        currentIndex = 0;
    }

    currentSubject = subjectCodes[currentIndex];

    subjectName.textContent = currentSubject;

    generateCalendar();
    updateStats();
}
let attendance=JSON.parse(localStorage.getItem("attendance")) || {};
let extraClasses = JSON.parse(localStorage.getItem("extraClasses")) || {};

function getCurrentExtraClasses() {

    if (!extraClasses[currentSubject]) {
        extraClasses[currentSubject] = {};
    }

    return extraClasses[currentSubject];

}
function getCurrentAttendance() {

    if (!attendance[currentSubject]) {
        attendance[currentSubject] = {};
    }

    return attendance[currentSubject];

}
const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December"
];
const monthName = document.getElementById("month-name");
const calendarBody = document.getElementById("calendar-body");

function generateCalendar() {
    const subject = getCurrentSubject();
    const subjectAttendance = getCurrentAttendance();
    const subjectExtraClasses = getCurrentExtraClasses();
    monthName.textContent = monthNames[currentMonth] + " " + currentYear;
    calendarBody.innerHTML = "";
    const firstDay = new Date(currentYear, currentMonth, 1);
    const lastDay = new Date(currentYear, currentMonth + 1, 0);

    let startDay = firstDay.getDay();

    if (startDay === 0) {
        startDay = 7;
    }

    let date = 1;
    for (let row = 0; row < 6; row++) {

        const tr = document.createElement("tr");

        for (let col = 1; col <= 7; col++) {

            const td = document.createElement("td");

            if (row === 0 && col < startDay) {
                td.textContent = "";
            }
            else if (date > lastDay.getDate()) {
                td.textContent = "";
            }
            else {

                const dateCell = document.createElement("div");
                dateCell.classList.add("date-cell");

                const number = document.createElement("span");
                number.textContent = date;
                const datekey =currentYear+"-"+(currentMonth+1)+"-"+date;

                const dot = document.createElement("span");
                dot.classList.add("status-dot");
                if(subjectAttendance[datekey]){
                    dot.classList.add("present");
                }

                dateCell.appendChild(number);
                dateCell.appendChild(dot);

                td.appendChild(dateCell);

                if(subject.days.includes(col)){
                    dateCell.addEventListener("click", function(){
                        if(subjectAttendance[datekey]){
                            delete subjectAttendance[datekey];
                            dot.classList.remove("present");

                        }
                        else{
                            subjectAttendance[datekey]=true;
                            dot.classList.add("present");
                        }
                        localStorage.setItem("attendance",JSON.stringify(attendance));
                        updateStats();
                    
                    });
                }
                else {

                    dateCell.addEventListener("click", function () {

                        // Already an extra class
                        if (subjectExtraClasses[datekey]) {

                            if (subjectAttendance[datekey]) {

                                delete subjectAttendance[datekey];
                                dot.classList.remove("present");

                            }
                            else {

                                subjectAttendance[datekey] = true;
                                dot.classList.add("present");

                            }

                            localStorage.setItem(
                                "attendance",
                                JSON.stringify(attendance)
                            );

                            updateStats();

                        }

                        // Not an extra class yet
                        else {

                            const extraClass = confirm("Extra class?");

                            if (extraClass) {

                                subjectExtraClasses[datekey] = true;
                                subjectAttendance[datekey] = true;

                                dot.classList.add("present");

                                localStorage.setItem(
                                    "extraClasses",
                                    JSON.stringify(extraClasses)
                                );

                                localStorage.setItem(
                                    "attendance",
                                    JSON.stringify(attendance)
                                );

                                updateStats();

                            }

                        }

                    });

                }

                date++;
            }

            tr.appendChild(td);
        }

        calendarBody.appendChild(tr);

        if (date > lastDay.getDate()) {
            break;
        }
    }
}
function updateStats() {
    let overallTotal = 0;
    let overallPresent = 0;
    let monthTotal = 0;
    let monthPresent = 0;

    // Start of semester
    const startDate = new Date(2026, 7, 3);

    // Today
    const today = new Date();

    // Calculate overall working days
    for (
        let d = new Date(startDate);
        d <= today;
        d.setDate(d.getDate() + 1)
    ) {
        const day = d.getDay();

        if (day !== 0 && day !== 6) {
            overallTotal++;
        }
    }

    // Calculate overall present
    for (let key in attendance) {
        const parts = key.split("-");

        const year = Number(parts[0]);
        const month = Number(parts[1]) - 1;
        const date = Number(parts[2]);

        const attendanceDate = new Date(year, month, date);

        if (attendanceDate >= startDate && attendanceDate <= today) {
            overallPresent++;
        }
    }

    // Calculate current month's working days
    const lastDay = new Date(currentYear, currentMonth + 1, 0);

    for (let d = 1; d <= lastDay.getDate(); d++) {

        const date = new Date(currentYear, currentMonth, d);
        const day = date.getDay();

        if (day !== 0 && day !== 6) {
            monthTotal++;
        }
    }

    // Calculate current month's present
    for (let key in attendance) {

        const parts = key.split("-");

        const year = Number(parts[0]);
        const month = Number(parts[1]) - 1;

        if (year === currentYear && month === currentMonth) {
            monthPresent++;
        }
    }

    // Calculate absent
    const overallAbsent = overallTotal - overallPresent;
    const monthAbsent = monthTotal - monthPresent;

    // Calculate percentages
    const overallPercentage =
        overallTotal === 0
            ? 0
            : (overallPresent / overallTotal) * 100;

    const monthPercentage =
        monthTotal === 0
            ? 0
            : (monthPresent / monthTotal) * 100;

    // Update HTML
    document.getElementById("overall-present").textContent = overallPresent;
    document.getElementById("overall-total").textContent = overallTotal;
    document.getElementById("overall-absent").textContent = overallAbsent;

    document.getElementById("month-present").textContent = monthPresent;
    document.getElementById("month-total").textContent = monthTotal;
    document.getElementById("month-absent").textContent = monthAbsent;

    document.getElementById("stats-month").textContent =
        monthNames[currentMonth] + " " + currentYear;

    document.querySelector(".progress-value").textContent =
        overallPercentage.toFixed(1) + "%";
    const ring = document.querySelector(".progress-ring");

    ring.style.background =
        `conic-gradient(#4caf50 ${overallPercentage * 3.6}deg, #ddd 0deg)`;
}
generateCalendar();
updateStats();
function changeMonth(direction) {

    const calendar = document.querySelector(".calendar-container");

    calendar.style.opacity = "0";
    calendar.style.transform = "translateX(" + (direction * 20) + "px)";

    setTimeout(() => {

        currentMonth += direction;

        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }

        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }

        generateCalendar();
        updateStats();
        calendar.style.transform = "translateX(" + (direction * -20) + "px)";

        setTimeout(() => {
            calendar.style.opacity = "1";
            calendar.style.transform = "translateX(0)";
        }, 20);

    }, 500);
}
document.getElementById("prev-month").addEventListener("click", function () {
    changeMonth(-1);
});

document.getElementById("next-month").addEventListener("click", function () {
    changeMonth(1);
});
document.getElementById("prev-subject").addEventListener("click", function () {
    changeSubject(-1);
});

document.getElementById("next-subject").addEventListener("click", function () {
    changeSubject(1);
});