
import {
    signInWithGoogle,
    logOut,
    watchAuthState
} from "./auth.js";
import {
    loadUserAttendance,
    saveUserAttendance
} from "./firebase/attendance.js";


// ==========================================
// ATTENDANCE APPLICATION
// ==========================================

async function initializeAttendanceApp(uid) {

    // Load this account's records before rendering or accepting edits.
    const initialData = await loadUserAttendance(uid);
    let attendance = initialData.attendance;
    let extraClasses = initialData.extraClasses;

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

    subjectName.textContent = getCurrentSubject().name;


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

        subjectName.textContent = getCurrentSubject().name;

        generateCalendar();
        updateStats();
    }


    // ==========================================
    // FIRESTORE PERSISTENCE
    // ==========================================

    const syncStatus = document.getElementById("sync-status");

    function persistAttendance() {
        syncStatus.textContent = "Saving...";

        saveUserAttendance(uid, attendance, extraClasses)
            .then(() => {
                syncStatus.textContent = "Synced";
            })
            .catch((error) => {
                console.error("Attendance sync failed:", error);
                syncStatus.textContent = "Sync failed";
            });
    }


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


    // ==========================================
    // MONTH NAMES
    // ==========================================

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


    // ==========================================
    // EXTRA CLASS POPUP
    // ==========================================

    function showExtraClassPopup(onChoice) {

        const overlay = document.createElement("div");
        overlay.classList.add("extra-class-overlay");

        const popup = document.createElement("div");
        popup.classList.add("extra-class-popup");


        const title = document.createElement("div");

        title.classList.add(
            "extra-class-row",
            "extra-class-title"
        );

        title.textContent = "Extra Class ?";


        const present = document.createElement("div");

        present.classList.add(
            "extra-class-row",
            "extra-class-present"
        );

        present.textContent = "Yes, Present";

        present.addEventListener("click", function () {

            onChoice("present");

            overlay.remove();

        });


        const absent = document.createElement("div");

        absent.classList.add(
            "extra-class-row",
            "extra-class-absent"
        );

        absent.textContent = "Yes, Absent";

        absent.addEventListener("click", function () {

            onChoice("absent");

            overlay.remove();

        });


        const cancel = document.createElement("div");

        cancel.classList.add(
            "extra-class-row",
            "extra-class-cancel"
        );

        cancel.textContent = "Cancel";

        cancel.addEventListener("click", function () {

            overlay.remove();

        });


        popup.appendChild(title);
        popup.appendChild(present);
        popup.appendChild(absent);
        popup.appendChild(cancel);

        overlay.appendChild(popup);

        document.body.appendChild(overlay);


        overlay.addEventListener("click", function (event) {

            if (event.target === overlay) {
                overlay.remove();
            }

        });

    }


    // ==========================================
    // GENERATE CALENDAR
    // ==========================================

    function generateCalendar() {

        const subject = getCurrentSubject();
        const subjectAttendance = getCurrentAttendance();
        const subjectExtraClasses = getCurrentExtraClasses();

        monthName.textContent =
            monthNames[currentMonth] + " " + currentYear;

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

                    const datekey =
                        currentYear + "-" + (currentMonth + 1) + "-" + date;

                    const dot = document.createElement("span");
                    dot.classList.add("status-dot");


                    if (subjectAttendance[datekey] === "present") {

                        dot.classList.add("present");

                    }

                    else if (subjectAttendance[datekey] === "absent") {

                        dot.classList.add("absent");

                    }


                    dateCell.appendChild(number);
                    dateCell.appendChild(dot);

                    td.appendChild(dateCell);


                    // ==================================
                    // REGULAR CLASS
                    // ==================================

                    if (subject.days.includes(col)) {

                        dateCell.addEventListener("click", function () {

                            // No attendance yet → Present

                            if (!subjectAttendance[datekey]) {

                                subjectAttendance[datekey] = "present";

                                dot.classList.remove("absent");
                                dot.classList.add("present");

                            }

                            // Present → Absent

                            else if (subjectAttendance[datekey] === "present") {

                                subjectAttendance[datekey] = "absent";

                                dot.classList.remove("present");
                                dot.classList.add("absent");

                            }

                            // Absent → Cancelled

                            else if (subjectAttendance[datekey] === "absent") {

                                delete subjectAttendance[datekey];

                                dot.classList.remove("absent");

                            }


                            persistAttendance();

                            updateStats();

                        });

                    }


                    // ==================================
                    // EXTRA CLASS
                    // ==================================

                    else {

                        dateCell.addEventListener("click", function () {


                            // Already an extra class

                            if (subjectExtraClasses[datekey]) {

                                delete subjectExtraClasses[datekey];

                                delete subjectAttendance[datekey];

                                dot.classList.remove("present");
                                dot.classList.remove("absent");


                                persistAttendance();

                                updateStats();

                                return;

                            }


                            // Not an extra class yet

                            showExtraClassPopup(function (choice) {


                                if (choice === "present") {

                                    subjectExtraClasses[datekey] = true;
                                    subjectAttendance[datekey] = "present";

                                    dot.classList.remove("absent");
                                    dot.classList.add("present");

                                }


                                else if (choice === "absent") {

                                    subjectExtraClasses[datekey] = true;
                                    subjectAttendance[datekey] = "absent";

                                    dot.classList.remove("present");
                                    dot.classList.add("absent");

                                }


                                localStorage.setItem(
                                    "extraClasses",
                                    JSON.stringify(extraClasses)
                                );

                                localStorage.setItem(
                                    "attendance",
                                    JSON.stringify(attendance)
                                );

                                updateStats();

                            });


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


    // ==========================================
    // UPDATE ATTENDANCE STATISTICS
    // ==========================================

    function updateStats() {

        const subject = getCurrentSubject();
        const subjectAttendance = getCurrentAttendance();
        const subjectExtraClasses = getCurrentExtraClasses();

        let overallTotal = 0;
        let overallPresent = 0;

        let monthTotal = 0;
        let monthPresent = 0;

        const startDate = new Date(2026, 7, 3);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let latestDate = new Date(today);


        // Find furthest interacted date

        for (const key in subjectAttendance) {

            const [year, month, date] = key.split("-").map(Number);

            const d = new Date(year, month - 1, date);
            d.setHours(0, 0, 0, 0);

            if (d > latestDate) {
                latestDate = d;
            }

        }


        for (const key in subjectExtraClasses) {

            const [year, month, date] = key.split("-").map(Number);

            const d = new Date(year, month - 1, date);
            d.setHours(0, 0, 0, 0);

            if (d > latestDate) {
                latestDate = d;
            }

        }


        // ==================================
        // OVERALL ATTENDANCE
        // ==================================

        for (
            let d = new Date(startDate);
            d <= latestDate;
            d.setDate(d.getDate() + 1)
        ) {

            const jsDay = d.getDay();

            const timetableDay = jsDay === 0 ? 7 : jsDay;

            const datekey =
                d.getFullYear() +
                "-" +
                (d.getMonth() + 1) +
                "-" +
                d.getDate();

            const status = subjectAttendance[datekey];

            const isScheduled = subject.days.includes(timetableDay);

            const isExtra = subjectExtraClasses[datekey] === true;


            if (isScheduled || isExtra) {

                if (status === "present") {

                    overallTotal++;
                    overallPresent++;

                }

                else if (status === "absent") {

                    overallTotal++;

                }

            }

        }


        // ==================================
        // CURRENT MONTH
        // ==================================

        const monthStart = new Date(currentYear, currentMonth, 1);

        const monthEnd = new Date(currentYear, currentMonth + 1, 0);

        for (
            let d = new Date(monthStart);
            d <= monthEnd;
            d.setDate(d.getDate() + 1)
        ) {

            const jsDay = d.getDay();

            const timetableDay = jsDay === 0 ? 7 : jsDay;

            const datekey =
                d.getFullYear() +
                "-" +
                (d.getMonth() + 1) +
                "-" +
                d.getDate();

            const status = subjectAttendance[datekey];

            const isScheduled = subject.days.includes(timetableDay);

            const isExtra = subjectExtraClasses[datekey] === true;


            if (isScheduled || isExtra) {

                if (status === "present") {

                    monthTotal++;
                    monthPresent++;

                }

                else if (status === "absent") {

                    monthTotal++;

                }

            }

        }


        // ==================================
        // ABSENT
        // ==================================

        const overallAbsent = overallTotal - overallPresent;

        const monthAbsent = monthTotal - monthPresent;


        // ==================================
        // PERCENTAGE
        // ==================================

        const overallPercentage =
            overallTotal === 0
                ? 0
                : (overallPresent / overallTotal) * 100;


        // ==================================
        // UPDATE HTML
        // ==================================

        document.getElementById("overall-present").textContent =
            overallPresent;

        document.getElementById("overall-total").textContent =
            overallTotal;

        document.getElementById("overall-absent").textContent =
            overallAbsent;


        document.getElementById("month-present").textContent =
            monthPresent;

        document.getElementById("month-total").textContent =
            monthTotal;

        document.getElementById("month-absent").textContent =
            monthAbsent;


        document.getElementById("stats-month").textContent =
            monthNames[currentMonth] + " " + currentYear;


        document.querySelector(".progress-value").textContent =
            overallPercentage.toFixed(1) + "%";


        const ring = document.querySelector(".progress-ring");

        ring.style.background =
            `conic-gradient(#4caf50 ${overallPercentage * 3.6}deg, #ddd 0deg)`;

    }


    // ==========================================
    // INITIAL RENDER
    // ==========================================

    generateCalendar();
    updateStats();


    // ==========================================
    // CHANGE MONTH
    // ==========================================

    function changeMonth(direction) {

        const calendar = document.querySelector(".calendar-container");

        calendar.style.opacity = "0";

        calendar.style.transform =
            "translateX(" + (direction * 20) + "px)";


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


            calendar.style.transform =
                "translateX(" + (direction * -20) + "px)";


            setTimeout(() => {

                calendar.style.opacity = "1";
                calendar.style.transform = "translateX(0)";

            }, 20);

        }, 500);

    }


    // ==========================================
    // BUTTON EVENT LISTENERS
    // ==========================================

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


    // ==========================================
    // THEME TOGGLE
    // ==========================================

    const themeToggle = document.getElementById("theme-toggle");

    const savedTheme = localStorage.getItem("theme");


    if (savedTheme === "dark") {

        document.body.classList.add("dark-mode");

        themeToggle.textContent = "☀";

    }

    else {

        themeToggle.textContent = "☾";

    }


    themeToggle.addEventListener("click", function () {

        document.body.classList.toggle("dark-mode");


        if (document.body.classList.contains("dark-mode")) {

            localStorage.setItem("theme", "dark");

            themeToggle.textContent = "☀";

        }

        else {

            localStorage.setItem("theme", "light");

            themeToggle.textContent = "☾";

        }

    });

}


// ==========================================
// FIREBASE AUTHENTICATION
// ==========================================

const loginScreen = document.getElementById("login-screen");

const app = document.getElementById("app");

const loginButton = document.getElementById("google-login");

const logoutButton = document.getElementById("logout-button");

const loginError = document.getElementById("login-error");

const userName = document.getElementById("user-name");

const userEmail = document.getElementById("user-email");

let appInitialized = false;


// ==========================================
// GOOGLE SIGN-IN
// ==========================================

loginButton.addEventListener("click", async () => {

    loginError.textContent = "";

    loginButton.disabled = true;

    loginButton.textContent = "Signing in...";


    try {

        await signInWithGoogle();

    }

    catch (error) {

        console.error("Login error:", error);

        loginError.textContent =
            error.message || "Google sign-in failed.";

    }

    finally {

        loginButton.disabled = false;

        loginButton.textContent = "Continue with Google";

    }

});


// ==========================================
// GOOGLE SIGN-OUT
// ==========================================

logoutButton.addEventListener("click", async () => {

    try {

        await logOut();

    }

    catch (error) {

        console.error("Logout error:", error);

    }

});


// ==========================================
// AUTH STATE LISTENER
// ==========================================

watchAuthState(async (user) => {

    if (user) {

        // User is authenticated

        loginScreen.hidden = true;

        app.hidden = false;


        userName.textContent = user.displayName || "Student";

        userEmail.textContent = user.email || "";


        // Load the signed-in user's cloud data before initializing the dashboard.
        if (!appInitialized) {
            try {
                await initializeAttendanceApp(user.uid);
                appInitialized = true;
                document.getElementById("sync-status").textContent = "Synced";
            } catch (error) {
                console.error("Could not load attendance from Firestore:", error);
                app.hidden = true;
                loginScreen.hidden = false;
                loginError.textContent =
                    "Could not load your attendance data. Please refresh and try again.";
            }
        }

    }

    else {

        // Reload after sign-out so a later account cannot reuse the previous
        // account's in-memory attendance data or event-handler closures.
        if (appInitialized) {
            window.location.reload();
            return;
        }

        app.hidden = true;
        loginScreen.hidden = false;

    }

});
