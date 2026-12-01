import {
    saveDiaryEntry,
    getDiaryEntries,
    deleteDiaryEntry
} from "./storage.js";

const diaryTitle = document.getElementById("diary-title");
const diaryContent = document.getElementById("diary-content");
const saveDiaryButton = document.getElementById("save-diary-button");
const diaryList = document.getElementById("diary-list");

function formatDate(date) {
    return new Date(date).toLocaleString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function createDiaryCard(entry) {
    const card = document.createElement("article");
    card.className = "diary-card";

    const title = document.createElement("h3");
    title.textContent = entry.title;

    const content = document.createElement("p");
    content.textContent = entry.content;

    const date = document.createElement("span");
    date.className = "diary-date";
    date.textContent = formatDate(entry.createdAt);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Удалить";

    deleteButton.addEventListener("click", async () => {
        const confirmed = confirm("Удалить эту запись из дневника?");

        if (!confirmed) {
            return;
        }

        try {
            await deleteDiaryEntry(entry.id);
            await renderDiary();
        } catch (error) {
            console.error(error);
            alert("Не удалось удалить запись");
        }
    });

    card.append(title, content, date, deleteButton);

    return card;
}

export async function renderDiary() {
    if (!diaryList) {
        return;
    }

    try {
        const entries = await getDiaryEntries();

        diaryList.replaceChildren();

        entries.sort((a, b) => {
            return new Date(b.createdAt) - new Date(a.createdAt);
        });

        if (entries.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "empty-message";
            emptyMessage.textContent = "Здесь будут храниться маленькие победы и тёплые воспоминания ♡";
            diaryList.append(emptyMessage);
            return;
        }

        entries.forEach((entry) => {
            diaryList.append(createDiaryCard(entry));
        });
    } catch (error) {
        console.error("Ошибка загрузки дневника:", error);
        alert("Не удалось загрузить дневник");
    }
}

export function initDiary() {
    if (!saveDiaryButton || !diaryTitle || !diaryContent || !diaryList) {
        return;
    }

    saveDiaryButton.addEventListener("click", async () => {
        try {
            await saveDiaryEntry(diaryTitle.value, diaryContent.value);

            diaryTitle.value = "";
            diaryContent.value = "";

            await renderDiary();

            alert("Твоя запись сохранена ♡");
        } catch (error) {
            alert(error.message || "Не удалось сохранить запись");
        }
    });

    renderDiary();
}
