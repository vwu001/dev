const DEFAULT_NOTES = [
    {
        id: crypto.randomUUID(),
        title: "Capture sparks instantly",
        type: "idea",
        tags: ["workflow", "habits"],
        body: "Use quick capture to keep ideas flowing before they fade.",
        createdAt: new Date().toLocaleDateString(),
    },
    {
        id: crypto.randomUUID(),
        title: "Resource: Building a second brain",
        type: "resource",
        tags: ["reading", "productivity"],
        body: "Summaries, key takeaways, and links belong here so you can revisit them anytime.",
        createdAt: new Date().toLocaleDateString(),
    },
    {
        id: crypto.randomUUID(),
        title: "Project: Launch portfolio site",
        type: "project",
        tags: ["design", "career"],
        body: "Break the project into milestones and link supporting notes.",
        createdAt: new Date().toLocaleDateString(),
    },
];

const DEFAULT_TASKS = [
    { id: crypto.randomUUID(), text: "Review inbox notes", done: false },
    { id: crypto.randomUUID(), text: "Highlight key insights from reading", done: true },
];

const NOTE_STORAGE_KEY = "secondBrainNotes";
const TASK_STORAGE_KEY = "secondBrainTasks";

const noteGrid = document.getElementById("noteGrid");
const captureForm = document.getElementById("captureForm");
const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");
const noteCount = document.getElementById("noteCount");
const tagCount = document.getElementById("tagCount");
const taskCount = document.getElementById("taskCount");
const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const exportBtn = document.getElementById("exportBtn");
const reviewBtn = document.getElementById("reviewBtn");

let notes = loadNotes();
let tasks = loadTasks();

function loadNotes() {
    const stored = localStorage.getItem(NOTE_STORAGE_KEY);
    if (!stored) {
        return DEFAULT_NOTES;
    }
    try {
        const parsed = JSON.parse(stored);
        return Array.isArray(parsed) ? parsed : DEFAULT_NOTES;
    } catch {
        return DEFAULT_NOTES;
    }
}

function loadTasks() {
    const stored = localStorage.getItem(TASK_STORAGE_KEY);
    if (!stored) {
        return DEFAULT_TASKS;
    }
    try {
        const parsed = JSON.parse(stored);
        return Array.isArray(parsed) ? parsed : DEFAULT_TASKS;
    } catch {
        return DEFAULT_TASKS;
    }
}

function saveNotes() {
    localStorage.setItem(NOTE_STORAGE_KEY, JSON.stringify(notes));
}

function saveTasks() {
    localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(tasks));
}

function renderNotes() {
    const query = searchInput.value.toLowerCase();
    const typeFilter = filterType.value;

    const filtered = notes.filter((note) => {
        const matchesType = typeFilter === "all" || note.type === typeFilter;
        const matchesQuery =
            note.title.toLowerCase().includes(query) ||
            note.body.toLowerCase().includes(query) ||
            note.tags.join(" ").toLowerCase().includes(query);
        return matchesType && matchesQuery;
    });

    noteGrid.innerHTML = "";
    filtered.forEach((note) => {
        const card = document.createElement("article");
        card.className = "note";

        const type = document.createElement("span");
        type.className = "note__type";
        type.textContent = note.type;

        const title = document.createElement("h3");
        title.className = "note__title";
        title.textContent = note.title;

        const body = document.createElement("p");
        body.className = "note__body";
        body.textContent = note.body;

        const meta = document.createElement("div");
        meta.className = "note__meta";

        note.tags.forEach((tag) => {
            const tagEl = document.createElement("span");
            tagEl.className = "tag";
            tagEl.textContent = tag;
            meta.appendChild(tagEl);
        });

        const date = document.createElement("span");
        date.className = "tag";
        date.textContent = note.createdAt;
        meta.appendChild(date);

        card.append(type, title, body, meta);
        noteGrid.appendChild(card);
    });

    noteCount.textContent = notes.length.toString();
    tagCount.textContent = new Set(notes.flatMap((note) => note.tags)).size.toString();
}

function renderTasks() {
    taskList.innerHTML = "";
    tasks.forEach((task) => {
        const item = document.createElement("li");
        item.className = "task__item";

        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;
        checkbox.addEventListener("change", () => {
            task.done = checkbox.checked;
            saveTasks();
            updateCounts();
        });

        const text = document.createElement("span");
        text.textContent = task.text;

        label.append(checkbox, text);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "ghost";
        removeBtn.textContent = "Done";
        removeBtn.addEventListener("click", () => {
            tasks = tasks.filter((entry) => entry.id !== task.id);
            saveTasks();
            renderTasks();
            updateCounts();
        });

        item.append(label, removeBtn);
        taskList.appendChild(item);
    });

    updateCounts();
}

function updateCounts() {
    taskCount.textContent = tasks.length.toString();
}

captureForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = document.getElementById("noteTitle").value.trim();
    const type = document.getElementById("noteType").value;
    const tags = document
        .getElementById("noteTags")
        .value.split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);
    const body = document.getElementById("noteBody").value.trim();

    if (!title) {
        return;
    }

    const newNote = {
        id: crypto.randomUUID(),
        title,
        type,
        tags: tags.length ? tags : ["inbox"],
        body: body || "No details yet.",
        createdAt: new Date().toLocaleDateString(),
    };

    notes = [newNote, ...notes];
    saveNotes();
    captureForm.reset();
    renderNotes();
});

searchInput.addEventListener("input", renderNotes);
filterType.addEventListener("change", renderNotes);

exportBtn.addEventListener("click", () => {
    const payload = {
        exportedAt: new Date().toISOString(),
        notes,
        tasks,
    };

    const element = document.createElement("a");
    element.setAttribute(
        "href",
        `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(payload, null, 2))}`
    );
    element.setAttribute("download", "second-brain-export.json");
    element.click();
});

reviewBtn.addEventListener("click", () => {
    alert("Review your inbox and pick your top three priorities for today.");
});

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.getElementById("taskInput");
    const text = input.value.trim();
    if (!text) {
        return;
    }
    tasks = [{ id: crypto.randomUUID(), text, done: false }, ...tasks];
    saveTasks();
    input.value = "";
    renderTasks();
});

renderNotes();
renderTasks();
