
import { supabase } from "./supabase.js";

const SHE_ID = "76a7fa9c-7086-434f-9b2b-f0ea0ab77dbc";
const HE_ID = "f265523f-dca9-4391-924c-f1f02d7789de";

let currentUser = null;
let listenersInitialized = false;
let activeTab = "incoming";
let cachedLetters = [];

const recipientSelect = document.getElementById("cloud-letter-recipient");
const subjectInput = document.getElementById("cloud-letter-subject");
const bodyInput = document.getElementById("cloud-letter-body");
const sendButton = document.getElementById("send-cloud-letter");
const statusElement = document.getElementById("cloud-letter-status");
const lettersList = document.getElementById("cloud-letters-list");
const composePanel = document.getElementById("cloud-compose-panel");
const tabButtons = document.querySelectorAll("[data-letter-tab]");

const viewer = document.getElementById("cloud-letter-viewer");
const viewerSubject = document.getElementById("cloud-opened-subject");
const viewerText = document.getElementById("cloud-opened-text");
const viewerDate = document.getElementById("cloud-opened-date");
const closeViewerButton = document.getElementById("close-cloud-letter");

function showStatus(message, type = "") {
    statusElement.textContent = message;
    statusElement.className = `cloud-letter-status ${type}`;
}

function getPersonName(userId) {
    return userId === SHE_ID ? "Она ♡" : "Он ♡";
}

function formatDate(date) {
    return new Date(date).toLocaleString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function setupRecipient() {
    recipientSelect.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Выбери получателя";

    const recipient = document.createElement("option");

    if (currentUser.id === HE_ID) {
        recipient.value = SHE_ID;
        recipient.textContent = "Ей ♡";
    } else if (currentUser.id === SHE_ID) {
        recipient.value = HE_ID;
        recipient.textContent = "Ему ♡";
    } else {
        showStatus("Этот аккаунт не входит в вашу пару.", "error");
        sendButton.disabled = true;
        recipientSelect.append(placeholder);
        return;
    }

    recipientSelect.append(placeholder, recipient);
    sendButton.disabled = false;
}

function setActiveTab(tab) {
    activeTab = tab;

    tabButtons.forEach((button) => {
        const isActive = button.dataset.letterTab === tab;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-selected", String(isActive));
    });

    const isCompose = tab === "compose";

    composePanel.hidden = !isCompose;
    lettersList.hidden = isCompose;

    if (isCompose) {
        showStatus("");
        return;
    }

    renderLetters(cachedLetters);
}

async function openLetter(letter) {
    viewerSubject.textContent = letter.subject;
    viewerText.textContent = letter.body;
    viewerDate.textContent = formatDate(letter.created_at);
    viewer.hidden = false;

    if (
        activeTab !== "incoming" ||
        letter.recipient_id !== currentUser.id ||
        letter.read_at
    ) {
        return;
    }

    const readAt = new Date().toISOString();

    const { error } = await supabase
        .from("letters")
        .update({ read_at: readAt })
        .eq("id", letter.id)
        .eq("recipient_id", currentUser.id)
        .is("read_at", null);

    if (error) {
        console.error("Mark as read error:", error.message);
        return;
    }

    letter.read_at = readAt;
    renderLetters(cachedLetters);
}

function closeLetter() {
    viewer.hidden = true;
}

function renderLetters(letters) {
    lettersList.replaceChildren();

    let filteredLetters = [];

    if (activeTab === "incoming") {
        filteredLetters = letters.filter(
            (letter) => letter.recipient_id === currentUser.id
        );
    }

    if (activeTab === "sent") {
        filteredLetters = letters.filter(
            (letter) => letter.sender_id === currentUser.id
        );
    }

    if (filteredLetters.length === 0) {
        const empty = document.createElement("p");
        empty.className = "cloud-letter-empty";

        empty.textContent = activeTab === "incoming"
            ? "Пока входящих писем нет ♡"
            : "Ты ещё не отправлял письма. Самое время написать первое! ♡";

        lettersList.append(empty);
        return;
    }

    filteredLetters.forEach((letter) => {
        const card = document.createElement("article");
        card.className = "cloud-letter-card";

        const title = document.createElement("h3");
        title.textContent = letter.subject;

        const meta = document.createElement("div");
        meta.className = "cloud-letter-meta";

        const person = document.createElement("span");

        person.textContent = activeTab === "incoming"
            ? `От: ${getPersonName(letter.sender_id)}`
            : `Кому: ${getPersonName(letter.recipient_id)}`;

        const date = document.createElement("span");
        date.textContent = formatDate(letter.created_at);

        const status = document.createElement("p");
        status.className = "cloud-letter-status";

        if (activeTab === "incoming") {
            status.textContent = letter.read_at
                ? "Прочитано ♡"
                : "Новое письмо ✉";
        } else {
            status.textContent = letter.read_at
                ? "Получатель прочитал ♡"
                : "Ожидает прочтения";
        }

        const preview = document.createElement("p");
        preview.className = "cloud-letter-preview";
        preview.textContent = letter.body.length > 120
            ? `${letter.body.slice(0, 120)}...`
            : letter.body;

        const openButton = document.createElement("button");
        openButton.type = "button";
        openButton.className = "primary-button cloud-letter-open";
        openButton.textContent = "Открыть письмо ♡";
        openButton.addEventListener("click", () => openLetter(letter));

        meta.append(person, date);
        card.append(title, meta, status, preview, openButton);
        lettersList.append(card);
    });
}

export async function loadCloudLetters() {
    lettersList.replaceChildren();

    const loading = document.createElement("p");
    loading.className = "cloud-letter-empty";
    loading.textContent = "Загружаем ваши письма...";
    lettersList.append(loading);

    const { data, error } = await supabase
        .from("letters")
        .select("id, sender_id, recipient_id, subject, body, created_at, read_at")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Letters loading error:", error.message);
        showStatus("Не удалось загрузить письма.", "error");
        return;
    }

    cachedLetters = data || [];
    renderLetters(cachedLetters);
}

async function sendLetter() {
    const recipientId = recipientSelect.value;
    const subject = subjectInput.value.trim();
    const body = bodyInput.value.trim();

    showStatus("");

    if (!recipientId) {
        showStatus("Выбери получателя.", "error");
        return;
    }

    if (!subject || !body) {
        showStatus("Заполни заголовок и текст письма.", "error");
        return;
    }

    if (recipientId === currentUser.id) {
        showStatus("Нельзя отправить письмо самому себе.", "error");
        return;
    }

    sendButton.disabled = true;
    sendButton.textContent = "Отправляем письмо...";

    try {
        const { error } = await supabase
            .from("letters")
            .insert({
                sender_id: currentUser.id,
                recipient_id: recipientId,
                subject,
                body
            });

        if (error) {
            throw error;
        }

        subjectInput.value = "";
        bodyInput.value = "";

        showStatus("Письмо успешно отправлено! ♡", "success");

        await loadCloudLetters();
        setActiveTab("sent");
    } catch (error) {
        console.error("Letter sending error:", error.message);
        showStatus("Не удалось отправить письмо. Попробуй ещё раз.", "error");
    } finally {
        sendButton.disabled = false;
        sendButton.textContent = "Отправить письмо ♡";
    }
}

let realtimeChannel = null;

export function initCloudLetters(user) {
    currentUser = user;

    setupRecipient();

    if (!listenersInitialized) {
        tabButtons.forEach((button) => {
            button.addEventListener("click", () => {
                setActiveTab(button.dataset.letterTab);
            });
        });

        sendButton.addEventListener("click", sendLetter);
        closeViewerButton.addEventListener("click", closeLetter);

        viewer.addEventListener("click", (event) => {
            if (event.target === viewer) {
                closeLetter();
            }
        });

        listenersInitialized = true;
    }

    if (realtimeChannel) {
        supabase.removeChannel(realtimeChannel);
    }

    realtimeChannel = supabase
        .channel("our-little-world-letters")
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "letters"
            },
            () => {
                loadCloudLetters();
            }
        )
        .subscribe((status) => {
            console.log("Letters Realtime:", status);
        });

    setActiveTab("incoming");
    loadCloudLetters();
}