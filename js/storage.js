const DATABASE_NAME = "OurLittleWorld";
const DATABASE_VERSION = 1;

let databasePromise;

function openDatabase() {
    if (databasePromise) {
        return databasePromise;
    }

    databasePromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

        request.onupgradeneeded = () => {
            const database = request.result;

            if (!database.objectStoreNames.contains("messages")) {
                database.createObjectStore("messages", {
                    keyPath: "id",
                    autoIncrement: true
                });
            }

            if (!database.objectStoreNames.contains("diary")) {
                database.createObjectStore("diary", {
                    keyPath: "id",
                    autoIncrement: true
                });
            }
        };

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });

    return databasePromise;
}

async function addRecord(storeName, data) {
    const database = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, "readwrite");
        const store = transaction.objectStore(storeName);
        const request = store.add(data);

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function getAllRecords(storeName) {
    const database = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, "readonly");
        const store = transaction.objectStore(storeName);
        const request = store.getAll();

        request.onsuccess = () => {
            resolve(request.result);
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

async function deleteRecord(storeName, id) {
    const database = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, "readwrite");
        const store = transaction.objectStore(storeName);
        const request = store.delete(id);

        request.onsuccess = () => {
            resolve();
        };

        request.onerror = () => {
            reject(request.error);
        };
    });
}

export async function saveMessage(text) {
    const content = text.trim();

    if (!content) {
        throw new Error("Сообщение не может быть пустым");
    }

    return addRecord("messages", {
        text: content,
        createdAt: new Date().toISOString()
    });
}

export async function getMessages() {
    return getAllRecords("messages");
}

export async function deleteMessage(id) {
    return deleteRecord("messages", id);
}

export async function saveDiaryEntry(title, content) {
    const entryTitle = title.trim();
    const entryContent = content.trim();

    if (!entryTitle || !entryContent) {
        throw new Error("Заполни заголовок и текст записи");
    }

    return addRecord("diary", {
        title: entryTitle,
        content: entryContent,
        createdAt: new Date().toISOString()
    });
}

export async function getDiaryEntries() {
    return getAllRecords("diary");
}

export async function deleteDiaryEntry(id) {
    return deleteRecord("diary", id);
}
