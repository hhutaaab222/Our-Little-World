
import {
    getStartDate,
    saveStartDate,
    updateCounter
} from "./counter.js";

import { initMessages } from "./messages.js";
import { initDiary } from "./diary.js";
import { initSettings } from "./settings.js";

const pages = document.querySelectorAll(".page");
const navigationButtons = document.querySelectorAll("[data-view]");

function showPage(pageName) {
    pages.forEach((page) => {
        page.classList.toggle("active", page.id === pageName);
    });

    navigationButtons.forEach((button) => {
        const isActive = button.dataset.view === pageName;

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-current", isActive ? "page" : "false");
    });
}

navigationButtons.forEach((button) => {
    button.addEventListener("click", () => {
        showPage(button.dataset.view);
    });
});

const setDateButton = document.getElementById("set-date-button");

if (setDateButton) {
    setDateButton.addEventListener("click", () => {
        showPage("settings");
    });
}

const relationshipDateInput = document.getElementById("relationship-date");
const saveDateButton = document.getElementById("save-date-button");

if (relationshipDateInput) {
    relationshipDateInput.value = getStartDate();
}

if (saveDateButton && relationshipDateInput) {
    saveDateButton.addEventListener("click", () => {
        try {
            saveStartDate(relationshipDateInput.value);
            updateCounter();
            alert("Дата начала отношений сохранена ♡");
        } catch (error) {
            alert(error.message);
        }
    });
}

initSettings();
updateCounter();
initMessages();
initDiary();
showPage("home");

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch((error) => {
            console.error("Ошибка регистрации Service Worker:", error);
        });
    });
}
