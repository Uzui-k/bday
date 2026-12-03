import { db } from "./firebase.js";
import {
    collection,
    addDoc,
    getDocs,
    query,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

// Target Date: December 22, 2026 at 3:00 PM (PHT / UTC+8)
const partyDate = new Date("2026-12-22T15:00:00+08:00").getTime();

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");

function updateCountdown() {
    const now = new Date().getTime();
    const distance = partyDate - now;

    if (distance <= 0) {
        if (daysEl) daysEl.textContent = "00";
        if (hoursEl) hoursEl.textContent = "00";
        if (minutesEl) minutesEl.textContent = "00";
        if (secondsEl) secondsEl.textContent = "00";
        clearInterval(timerInterval);
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (daysEl) daysEl.textContent = String(days).padStart(2, "0");
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, "0");
    if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, "0");
    if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, "0");
}

updateCountdown();
const timerInterval = setInterval(updateCountdown, 1000);

// Background Audio + Smooth scroll para sa "Open Invitation" button
const bgMusic = document.getElementById("bgMusic");
const openBtn = document.getElementById("openInvitation");
const toggleSoundBtn = document.getElementById("toggleSound");

if (openBtn) {
    openBtn.addEventListener("click", async () => {
        if (bgMusic) {
            bgMusic.volume = 0.5;
            try {
                await bgMusic.play();
                if (toggleSoundBtn) toggleSoundBtn.textContent = "🔊 Sound";
            } catch (err) {
                console.log("Audio play error:", err.name, err.message);
            }
        }

        const targetSection = document.getElementById("welcome") || document.querySelector(".details");
        if (targetSection) {
            targetSection.scrollIntoView({ behavior: "smooth" });
        }
    });
}

if (toggleSoundBtn && bgMusic) {
    toggleSoundBtn.addEventListener("click", () => {
        if (bgMusic.paused) {
            bgMusic.play();
            toggleSoundBtn.textContent = "🔊 Sound";
        } else {
            bgMusic.pause();
            toggleSoundBtn.textContent = "🔇 Muted";
        }
    });
}

// Lightbox preview kapag pinindot ang gallery photos
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImage");
const closeLightbox = document.getElementById("closeLightbox");

document.querySelectorAll(".gallery-photo img").forEach((img) => {
    img.addEventListener("click", () => {
        if (lightbox && lightboxImg) {
            lightboxImg.src = img.src;
            lightbox.classList.add("active");
        }
    });
});

if (closeLightbox && lightbox) {
    closeLightbox.addEventListener("click", () => {
        lightbox.classList.remove("active");
    });
}

if (lightbox) {
    lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) {
            lightbox.classList.remove("active");
        }
    });
}

// RSVP Form + Firebase Firestore
const rsvpForm = document.getElementById("rsvpForm");
const rsvpMessage = document.getElementById("rsvpMessage");
const submitBtn = document.getElementById("submitRsvp");

if (rsvpForm) {
    rsvpForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const name = document.getElementById("guestName").value.trim();
        const guests = Number(document.getElementById("guestCount").value);
        const attendance = document.getElementById("attendance").value;
        const message = document.getElementById("message").value.trim();

        if (!name || !guests || !attendance) return;

        if (submitBtn) submitBtn.disabled = true;

        try {
            await addDoc(collection(db, "rsvps"), {
                name,
                guests,
                attendance,
                message,
                createdAt: serverTimestamp()
            });

            if (rsvpMessage) {
                rsvpMessage.textContent = `Thank you, ${name}! Your RSVP has been saved. 💗`;
            }
            rsvpForm.reset();
            await loadRsvps();
        } catch (error) {
            console.error("Firebase Error:", error);
            if (rsvpMessage) {
                rsvpMessage.textContent = "Sorry, there was a problem saving your RSVP. Please try again.";
            }
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }
    });
}

// Load RSVP Guest List
async function loadRsvps() {
    const container = document.getElementById("rsvpListContainer");
    if (!container) return;

    try {
        const q = query(collection(db, "rsvps"), orderBy("createdAt", "desc"));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            container.innerHTML = "<p>No RSVPs yet. Be the first to respond!</p>";
            return;
        }

        let html = "";
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const safeName = String(data.name || "");
            const safeAttendance = String(data.attendance || "");
            const safeMessage = String(data.message || "");
            const safeGuests = Number(data.guests) || 1;

            html += `
                <div class="guest-card">
                    <strong>${safeName}</strong> (${safeGuests} ${safeGuests === 1 ? "guest" : "guests"})<br>
                    <span>Attendance: <strong>${safeAttendance}</strong></span>
                    ${safeMessage ? `<p>"${safeMessage}"</p>` : ""}
                </div>
            `;
        });

        container.innerHTML = html;
    } catch (error) {
        console.error("Error loading RSVPs:", error);
        container.innerHTML = "<p>Unable to load guest list right now.</p>";
    }
}

loadRsvps();