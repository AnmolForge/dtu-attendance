let currentMonth = 7;
let currentYear = 2026;
let workingdays = [1,2,3,4,5];
let attendance=JSON.parse(localStorage.getItem("attendance")) || {};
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
                if(attendance[datekey]){
                    dot.classList.add("present");
                }

                dateCell.appendChild(number);
                dateCell.appendChild(dot);

                td.appendChild(dateCell);

                if (workingdays.includes(col)) {
                    dateCell.addEventListener("click", function () {
                        if(attendance[datekey]){
                            delete attendance[datekey];
                            dot.classList.remove("present");
                        }
                        else{
                            attendance[datekey] =true;
                            dot.classList.add("present");
                        }
                        localStorage.setItem("attendance",JSON.stringify(attendance));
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

generateCalendar();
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