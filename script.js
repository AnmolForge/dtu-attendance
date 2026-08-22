const dates = document.querySelectorAll(".date-cell");

dates.forEach(date => {
    date.addEventListener("click", function () {
        const dot = this.querySelector(".status-dot");
        dot.classList.toggle("present");
    });
});