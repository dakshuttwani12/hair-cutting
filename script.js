const bookingForm = document.getElementById("bookingForm");
const dateInput = document.getElementById("date");
const timeSlots = document.getElementById("timeSlots");
const message = document.getElementById("message");

let selectedTime = "";

let appointments = JSON.parse(
    localStorage.getItem("appointments") || "[]"
);

// Today's date
const today = new Date();
const localDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

dateInput.min = localDate;

// Save appointments
function saveAppointments() {
    localStorage.setItem(
        "appointments",
        JSON.stringify(appointments)
    );
}

// Generate available time slots
function showTimeSlots() {
    selectedTime = "";
    timeSlots.innerHTML = "";

    const selectedDate = dateInput.value;

    if (!selectedDate) {
        timeSlots.textContent = "Select a date first.";
        return;
    }

    if (selectedDate < localDate) {
        timeSlots.textContent = "Please select a valid date.";
        return;
    }

    for (let hour = 10; hour < 20; hour++) {
        for (let minute of [0, 30]) {

            let time =
                String(hour).padStart(2, "0") + ":" +
                String(minute).padStart(2, "0");

            const booked = appointments.some(a =>
                a.date === selectedDate &&
                a.time === time
            );

            const isPast =
                selectedDate === localDate &&
                time <=
                String(today.getHours()).padStart(2, "0")
                + ":" +
                String(today.getMinutes()).padStart(2, "0");

            const button = document.createElement("button");

            button.type = "button";
            button.className = "time-slot";
            button.textContent = time;

            if (booked || isPast) {
                button.disabled = true;
                button.title = booked ? "Booked" : "Time passed";
            }

            button.addEventListener("click", () => {
                selectedTime = time;

                document.querySelectorAll(".time-slot")
                    .forEach(btn =>
                        btn.classList.remove("selected")
                    );

                button.classList.add("selected");
            });

            timeSlots.appendChild(button);
        }
    }
}

dateInput.addEventListener("change", showTimeSlots);

// Book appointment
bookingForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const service = document.getElementById("service").value;
    const date = dateInput.value;

    const cleanPhone = phone.replace(/[^0-9]/g, "");

    if (!name || cleanPhone.length < 10 ||
        cleanPhone.length > 15) {
        message.textContent = "Please enter valid details.";
        return;
    }

    if (!selectedTime || !date) {
        message.textContent = "Please select a date and time.";
        return;
    }

    if (appointments.some(a =>
        a.date === date && a.time === selectedTime
    )) {
        message.textContent = "This slot is already booked.";
        showTimeSlots();
        return;
    }

    const bookingId = "HB" + Date.now().toString().slice(-8);

    const appointment = {
        id: bookingId,
        name,
        phone,
        service,
        date,
        time: selectedTime
    };

    appointments.push(appointment);
    saveAppointments();

    message.textContent =
        "Appointment booked successfully! Booking ID: " + bookingId;

    bookingForm.reset();
    selectedTime = "";
    timeSlots.textContent = "Select a date first.";

    showAppointments();
});

// Display appointments
function showAppointments() {
    const list = document.getElementById("appointmentList");
    list.innerHTML = "";

    const upcoming = appointments
        .filter(a => a.date >= localDate)
        .sort((a, b) =>
            (a.date + a.time).localeCompare(b.date + b.time)
        );

    if (upcoming.length === 0) {
        list.textContent = "No upcoming appointments.";
        return;
    }

    upcoming.forEach(a => {
        const card = document.createElement("div");
        card.className = "appointment-card";

        const details = [
            ["Booking ID: ", a.id],
            ["Name: ", a.name],
            ["Service: ", a.service],
            ["Date: ", a.date],
            ["Time: ", a.time]
        ];

        details.forEach(([label, value]) => {
            const line = document.createElement("p");
            const strong = document.createElement("strong");

            strong.textContent = label;
            line.append(strong, document.createTextNode(value));
            card.appendChild(line);
        });

        list.appendChild(card);
    });
}

// Cancel appointment
document.getElementById("cancelForm")
.addEventListener("submit", function(e) {
    e.preventDefault();

    const id = document.getElementById("cancelId")
        .value.trim();

    const phone = document.getElementById("cancelPhone")
        .value.replace(/[^0-9]/g, "");

    const index = appointments.findIndex(a =>
        a.id === id &&
        a.phone.replace(/[^0-9]/g, "") === phone
    );

    const cancelMessage =
        document.getElementById("cancelMessage");

    if (index === -1) {
        cancelMessage.textContent =
            "Booking not found. Check your ID and phone number.";
        return;
    }

    appointments.splice(index, 1);
    saveAppointments();

    cancelMessage.textContent =
        "Your appointment has been cancelled successfully.";

    this.reset();

    showAppointments();
    showTimeSlots();
});

// Initial display
showAppointments();