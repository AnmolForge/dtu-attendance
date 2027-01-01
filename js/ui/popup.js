export function showExtraClassPopup(onChoice) {

    // Overlay
    const overlay = document.createElement("div");
    overlay.classList.add("extra-class-overlay");

    // Popup
    const popup = document.createElement("div");
    popup.classList.add("extra-class-popup");

    // -------------------------
    // Row 1: Title
    // -------------------------

    const title = document.createElement("div");
    title.classList.add(
        "extra-class-row",
        "extra-class-title"
    );

    title.textContent = "Extra Class ?";

    // -------------------------
    // Row 2: Yes, Present
    // -------------------------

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

    // -------------------------
    // Row 3: Yes, Absent
    // -------------------------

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

    // -------------------------
    // Row 4: Cancel
    // -------------------------

    const cancel = document.createElement("div");
    cancel.classList.add(
        "extra-class-row",
        "extra-class-cancel"
    );

    cancel.textContent = "Cancel";

    cancel.addEventListener("click", function () {

        overlay.remove();
    });

    // -------------------------
    // Build popup
    // -------------------------

    popup.appendChild(title);
    popup.appendChild(present);
    popup.appendChild(absent);
    popup.appendChild(cancel);

    overlay.appendChild(popup);

    document.body.appendChild(overlay);

    // Clicking outside the popup = cancel
    overlay.addEventListener("click", function (event) {

        if (event.target === overlay) {
            overlay.remove();
        }

    });
}
