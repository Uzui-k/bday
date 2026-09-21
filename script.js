import { db } from "./firebase.js";
import {
    collection,
    addDoc,
    getDocs,
    query,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

// =========================
// OPEN INVITATION BUTTON
// =========================

const openButton = document.getElementById("openInvitation");

openButton.addEventListener("click", function () {
    document.querySelector(".details").scrollIntoView({
        behavior: "smooth"
    });
});


// =========================
// COUNTDOWN
// =========================

const birthdayDate = new Date("December 22, 2026 02:00:00").getTime();

function updateCountdown() {

    const now = new Date().getTime();

    const difference = birthdayDate - now;

    if (difference <= 0) {

        document.getElementById("days").textContent = "00";
        document.getElementById("hours").textContent = "00";
        document.getElementById("minutes").textContent = "00";
        document.getElementById("seconds").textContent = "00";

        return;
    }

    const days = Math.floor(
        difference / (1000 * 60 * 60 * 24)
    );

    const hours = Math.floor(
        (difference / (1000 * 60 * 60)) % 24
    );

    const minutes = Math.floor(
        (difference / (1000 * 60)) % 60
    );

    const seconds = Math.floor(
        (difference / 1000) % 60
    );


    document.getElementById("days").textContent =
        String(days).padStart(2, "0");

    document.getElementById("hours").textContent =
        String(hours).padStart(2, "0");

    document.getElementById("minutes").textContent =
        String(minutes).padStart(2, "0");

    document.getElementById("seconds").textContent =
        String(seconds).padStart(2, "0");
}


// Update every second
updateCountdown();

setInterval(updateCountdown, 1000);


// =========================
// RSVP FORM + FIREBASE
// =========================

const rsvpForm = document.getElementById("rsvpForm");

rsvpForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const name = document.getElementById("guestName").value;
    const guests = document.getElementById("guestCount").value;
    const attendance = document.getElementById("attendance").value;
    const message = document.getElementById("message").value;

    const rsvpMessage = document.getElementById("rsvpMessage");

    try {

        // Save RSVP to Firebase Firestore
        await addDoc(collection(db, "rsvps"), {

            name: name,
            guests: Number(guests),
            attendance: attendance,
            message: message,

            createdAt: serverTimestamp()

        });


        // Success message
        rsvpMessage.textContent =
            `Thank you, ${name}! Your RSVP has been saved. 💗`;

        // Clear form
        rsvpForm.reset();

        // I-reload agad ang listahan para makita ang bago
        loadRsvps();

        console.log("RSVP successfully saved to Firebase!");

    } catch (error) {

        console.error("Firebase Error:", error);

        rsvpMessage.textContent =
            "Sorry, there was a problem saving your RSVP. Please try again.";

    }

});


// =========================
// LOAD RSVP GUEST LIST
// =========================

async function loadRsvps() {
    const container = document.getElementById("rsvpListContainer");
    
    try {
        const q = query(collection(db, "rsvps"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);
        
        if (querySnapshot.empty) {
            container.innerHTML = "<p>Wala pang nagre-reply sa RSVP.</p>";
            return;
        }

        let html = "<ul style='list-style: none; padding: 0;'>";
        
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            html += `
                <li style='background: #fff; padding: 15px; margin-bottom: 10px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.05); color: #333;'>
                    <strong>${data.name}</strong> (${data.guests} guests)<br>
                    Attendance: <strong>${data.attendance}</strong><br>
                    <em>"${data.message || 'Walang mensahe'}"</em>
                </li>
            `;
        });
        
        html += "</ul>";
        container.innerHTML = html;

    } catch (error) {
        console.error("Error loading rsvps:", error);
        container.innerHTML = "<p>May error sa pagkuha ng listahan.</p>";
    }
}

// Tawagin ang function kapag nag-load ang website
loadRsvps();