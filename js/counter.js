const DEFAULT_START_DATE = "2026-01-01";

export function getStartDate() {
    return localStorage.getItem("relationshipStartDate") || DEFAULT_START_DATE;
}

export function saveStartDate(date) {
    if (!date) {
        throw new Error("Дата не указана");
    }

    const selectedDate = new Date(`${date}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (Number.isNaN(selectedDate.getTime())) {
        throw new Error("Некорректная дата");
    }

    if (selectedDate > today) {
        throw new Error("Дата не может быть в будущем");
    }

    localStorage.setItem("relationshipStartDate", date);
}

export function getDaysTogether() {
    const startDate = new Date(`${getStartDate()}T00:00:00`);
    const today = new Date();

    today.setHours(0, 0, 0, 0);

    if (Number.isNaN(startDate.getTime()) || startDate > today) {
        return 0;
    }

    const difference = today.getTime() - startDate.getTime();

    return Math.floor(difference / (1000 * 60 * 60 * 24));
}

export function updateCounter() {
    const daysElement = document.getElementById("days-count");
    const dateElement = document.getElementById("start-date");

    if (!daysElement || !dateElement) {
        return;
    }

    daysElement.textContent = getDaysTogether();
    dateElement.textContent = new Date(`${getStartDate()}T00:00:00`).toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}
