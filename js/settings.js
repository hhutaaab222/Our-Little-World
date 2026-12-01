
const THEMES = {
    rose: "Розовая",
    cream: "Молочная",
    lavender: "Лавандовая"
};

const THEME_STORAGE_KEY = "ourLittleWorldTheme";

function applyTheme(theme) {
    const selectedTheme = THEMES[theme] ? theme : "rose";

    document.documentElement.dataset.theme = selectedTheme;
    localStorage.setItem(THEME_STORAGE_KEY, selectedTheme);
}

function createThemeSelector() {
    const settingsPage = document.getElementById("settings");

    if (!settingsPage) {
        return;
    }

    const section = document.createElement("div");
    section.className = "settings-group";

    const title = document.createElement("h3");
    title.textContent = "Тема оформления";

    const description = document.createElement("p");
    description.textContent = "Выбери цвета для вашего маленького мира";

    const select = document.createElement("select");
    select.className = "theme-select";
    select.id = "theme-select";

    Object.entries(THEMES).forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        select.append(option);
    });

    select.value = localStorage.getItem(THEME_STORAGE_KEY) || "rose";

    select.addEventListener("change", () => {
        applyTheme(select.value);
    });

    section.append(title, description, select);
    settingsPage.append(section);
}

export function initSettings() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "rose";

    applyTheme(savedTheme);
    createThemeSelector();
}
