
import {
    getStartDate,
    saveStartDate,
    updateCounter
} from "./counter.js";

import { initMessages } from "./messages.js";
import { initDiary } from "./diary.js";
import { initSettings } from "./settings.js";
import { initCloudLetters } from "./cloud-letters.js";
import { supabase } from "./supabase.js";

const authScreen = document.getElementById("auth-screen");
const appShell = document.getElementById("app-shell");
const authForm = document.getElementById("auth-form");
const authEmail = document.getElementById("auth-email");
const authPassword = document.getElementById("auth-password");
const authSubmit = document.getElementById("auth-submit");
const authError = document.getElementById("auth-error");
const logoutButton = document.getElementById("logout-button");
const accountEmail = document.getElementById("account-email");

const pages = document.querySelectorAll(".page");
const navigationButtons = document.querySelectorAll("[data-view]");

let appInitialized = false;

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

function showAuthError(message) {
    authError.textContent = message;
    authError.hidden = false;
}

function clearAuthError() {
    authError.textContent = "";
    authError.hidden = true;
}

function showLogin() {
    authScreen.hidden = false;
    appShell.hidden = true;
    authForm.reset();
    clearAuthError();
}

function showApplication(user) {
    authScreen.hidden = true;
    appShell.hidden = false;

    accountEmail.textContent = user.email || "Аккаунт";

    if (!appInitialized) {
        initializeApplication(user);
        appInitialized = true;
    } else {
        initCloudLetters(user);
    }
}

function initializeApplication(user) {
    const setDateButton = document.getElementById("set-date-button");

    navigationButtons.forEach((button) => {
        button.addEventListener("click", () => {
            showPage(button.dataset.view);
        });
    });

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
    initCloudLetters(user);

    showPage("home");
}

authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearAuthError();

    const email = authEmail.value.trim();
    const password = authPassword.value;

    authSubmit.disabled = true;
    authSubmit.textContent = "Входим в наш мир...";

    try {
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            throw error;
        }
    } catch (error) {
        showAuthError("Не удалось войти. Проверь почту и пароль.");
        console.error("Login error:", error.message);
    } finally {
        authSubmit.disabled = false;
        authSubmit.textContent = "Войти в наш мир ♡";
    }
});

logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;

    const { error } = await supabase.auth.signOut();

    if (error) {
        console.error("Logout error:", error.message);
        alert("Не удалось выйти из аккаунта.");
        logoutButton.disabled = false;
    }
});

supabase.auth.onAuthStateChange((event, session) => {
    if (session?.user) {
        showApplication(session.user);
    } else {
        showLogin();
        logoutButton.disabled = false;
    }
});

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch((error) => {
            console.error("Ошибка регистрации Service Worker:", error);
        });
    });
}
