const letters = [
    {
        id: 1,
        category: "Для грустных моментов",
        title: "Открой, когда грустно",
        text: "Моя хорошая, если ты читаешь это письмо, значит, сейчас тебе немного грустно.\n\nЯ хочу напомнить тебе, что ты невероятно важный и дорогой для меня человек. Тебе не нужно всегда улыбаться, быть сильной или делать вид, что всё хорошо.\n\nПозволь себе немного отдохнуть. Ты заслуживаешь заботы, тепла и счастья.\n\nИ помни: я очень тебя люблю. ♡\n\nТвой Паша."
    },
    {
        id: 2,
        category: "Когда скучаешь",
        title: "Открой, когда скучаешь",
        text: "Если бы сейчас я мог оказаться рядом, то обязательно крепко тебя обнял бы.\n\nИногда расстояние мешает быть рядом физически, но оно совершенно не мешает мне думать о тебе.\n\nПредставь, что я сейчас рядом и тихонько говорю тебе, как сильно ты мне дорога.\n\nОбнимаю тебя. ♡\n\nТвой Паша."
    },
    {
        id: 3,
        category: "Для улыбки",
        title: "Открой, когда нужен повод улыбнуться",
        text: "Знаешь, у меня есть одна очень простая причина улыбаться.\n\nЭто ты.\n\nТвоя улыбка, твой голос, твои маленькие привычки и даже самые обычные моменты с тобой делают мой мир лучше.\n\nНадеюсь, сейчас ты хотя бы немного улыбнулась. ♡\n\nТвой Паша."
    },
    {
        id: 4,
        category: "Перед сном",
        title: "Открой перед сном",
        text: "Пора отдыхать, моя хорошая.\n\nПусть все тревоги сегодняшнего дня останутся позади. Тебе не нужно сейчас ни о чём переживать.\n\nЖелаю тебе самых спокойных снов, тёплого одеяла и приятных мыслей.\n\nСпокойной ночи. Я тебя люблю. ♡\n\nТвой Паша."
    },
    {
        id: 5,
        category: "Просто так",
        title: "Просто потому, что люблю тебя",
        text: "У этого письма нет особого повода.\n\nМне просто захотелось напомнить тебе, насколько ты важна для меня.\n\nЯ рад, что в моей жизни есть именно ты. И даже если иногда я не нахожу подходящих слов, знай: мои чувства к тебе намного больше, чем можно выразить одним письмом.\n\nЯ очень тебя люблю. ♡\n\nТвой Паша."
    }
];

function createEnvelope(letter, openLetter) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "letter-envelope";
    button.setAttribute("aria-label", letter.title);

    const icon = document.createElement("span");
    icon.className = "envelope-icon";
    icon.setAttribute("aria-hidden", "true");

    const category = document.createElement("span");
    category.className = "envelope-category";
    category.textContent = letter.category;

    const title = document.createElement("span");
    title.className = "envelope-title";
    title.textContent = letter.title;

    button.append(icon, category, title);

    button.addEventListener("click", () => {
        openLetter(letter, button);
    });

    return button;
}

export function initMessages() {
    const messagesList = document.getElementById("messages-list");
    const letterViewer = document.getElementById("letter-viewer");
    const letterViewerContent = document.querySelector(".letter-viewer-content");
    const closeLetterButton = document.getElementById("close-letter-button");

    const openedLetterCategory = document.getElementById("opened-letter-category");
    const openedLetterTitle = document.getElementById("opened-letter-title");
    const openedLetterText = document.getElementById("opened-letter-text");

    const addMessageButton = document.getElementById("add-message-button");

    if (!messagesList) {
        console.error("Our Little World: элемент messages-list не найден.");
        return;
    }

    if (addMessageButton) {
        addMessageButton.hidden = true;
    }

    let previousActiveElement = null;
    let openingInProgress = false;
    let closingInProgress = false;

    let animationTimer = null;

    function renderMessages() {
        messagesList.replaceChildren();

        letters.forEach((letter) => {
            messagesList.append(
                createEnvelope(letter, openLetter)
            );
        });
    }

    function openLetter(letter, sourceElement) {
        if (
            !letterViewer ||
            !openedLetterCategory ||
            !openedLetterTitle ||
            !openedLetterText ||
            openingInProgress ||
            closingInProgress
        ) {
            return;
        }

        openingInProgress = true;
        previousActiveElement = sourceElement;

        openedLetterCategory.textContent = letter.category;
        openedLetterTitle.textContent = letter.title;
        openedLetterText.textContent = letter.text;

        sourceElement.classList.add("is-opening");

        animationTimer = window.setTimeout(() => {
            letterViewer.hidden = false;
            document.body.style.overflow = "hidden";

            sourceElement.classList.remove("is-opening");

            openingInProgress = false;

            closeLetterButton?.focus();
        }, 450);
    }

    function closeLetter() {
        if (
            !letterViewer ||
            letterViewer.hidden ||
            closingInProgress ||
            openingInProgress
        ) {
            return;
        }

        closingInProgress = true;

        letterViewerContent?.classList.add("is-closing");

        animationTimer = window.setTimeout(() => {
            letterViewer.hidden = true;
            document.body.style.overflow = "";

            letterViewerContent?.classList.remove("is-closing");

            closingInProgress = false;

            previousActiveElement?.focus();
            previousActiveElement = null;
        }, 300);
    }

    closeLetterButton?.addEventListener("click", closeLetter);

    letterViewer?.addEventListener("click", (event) => {
        if (event.target === letterViewer) {
            closeLetter();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeLetter();
        }
    });

    renderMessages();

    console.log("Our Little World: загружено писем:", letters.length);
}
