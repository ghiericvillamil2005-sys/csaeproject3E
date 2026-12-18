const path = require("node:path");
const cors = require("cors");
const express = require("express");

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const PUBLIC_DIRECTORY = path.join(__dirname, "public");
const VALID_CATEGORIES = ["general", "academic", "events", "enrollment", "reminders"];
const startedAt = new Date().toISOString();

const notices = [
    {
        id: 1,
        title: "STNHS campus portal sample",
        message: "This demonstration notice shows how the campus notice board displays a general update.",
        category: "general",
        createdAt: startedAt
    },
    {
        id: 2,
        title: "Sample library reminder",
        message: "Example academic content for practicing notice search and filtering.",
        category: "academic",
        createdAt: startedAt
    },
    {
        id: 3,
        title: "Student activities example",
        message: "A sample notice for event and activity announcements.",
        category: "events",
        createdAt: startedAt
    },
    {
        id: 4,
        title: "Enrollment guidance example",
        message: "Confirm actual enrollment dates and requirements directly with the school.",
        category: "enrollment",
        createdAt: startedAt
    }
];
let nextNoticeId = notices.length + 1;

function requestLogger(req, res, next) {
    console.log(`${req.method} ${req.originalUrl}`);
    next();
}

function validateNotice(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return "Title is required.";
    }

    if (typeof body.title !== "string" || !body.title.trim()) {
        return "Title is required.";
    }

    if (body.title.trim().length > 100) {
        return "Title must not exceed 100 characters.";
    }

    if (typeof body.message !== "string" || !body.message.trim()) {
        return "Message is required.";
    }

    if (body.category !== undefined && !VALID_CATEGORIES.includes(body.category)) {
        return `Category must be one of: ${VALID_CATEGORIES.join(", ")}.`;
    }

    return null;
}

function validateNoticePatch(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return "At least one field must be provided.";
    }

    const fields = ["title", "message", "category"];
    const hasSupportedField = fields.some((field) =>
        Object.prototype.hasOwnProperty.call(body, field)
    );

    if (!hasSupportedField) {
        return "At least one field must be provided.";
    }

    if (Object.prototype.hasOwnProperty.call(body, "title")) {
        if (typeof body.title !== "string" || !body.title.trim()) {
            return "Title is required.";
        }

        if (body.title.trim().length > 100) {
            return "Title must not exceed 100 characters.";
        }
    }

    if (Object.prototype.hasOwnProperty.call(body, "message") &&
        (typeof body.message !== "string" || !body.message.trim())) {
        return "Message is required.";
    }

    if (Object.prototype.hasOwnProperty.call(body, "category") &&
        !VALID_CATEGORIES.includes(body.category)) {
        return `Category must be one of: ${VALID_CATEGORIES.join(", ")}.`;
    }

    return null;
}

function findNotice(idParameter) {
    const id = Number(idParameter);

    if (!Number.isSafeInteger(id) || id < 1) {
        return null;
    }

    return notices.find((notice) => notice.id === id) || null;
}

app.use(requestLogger);
app.use(cors());
app.use(express.json());
app.use(express.static(PUBLIC_DIRECTORY, { index: false }));

app.get("/", (req, res) => {
    res.vary("Accept");

    if ((req.get("accept") || "").includes("text/html")) {
        return res.sendFile(path.join(PUBLIC_DIRECTORY, "index.html"));
    }

    return res.type("text/plain").send("Hello from Express");
});

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/api/notices", (req, res) => {
    const searchTerm = typeof req.query.search === "string"
        ? req.query.search.trim().toLowerCase()
        : "";
    const matchingNotices = searchTerm
        ? notices.filter((notice) =>
            notice.title.toLowerCase().includes(searchTerm) ||
            notice.message.toLowerCase().includes(searchTerm)
        )
        : notices;

    res.json(matchingNotices);
});

app.get("/api/notices/:id", (req, res) => {
    const notice = findNotice(req.params.id);

    if (!notice) {
        return res.status(404).json({ error: "Notice not found." });
    }

    return res.json(notice);
});

app.post("/api/notices", (req, res) => {
    const validationError = validateNotice(req.body);

    if (validationError) {
        return res.status(400).json({ error: validationError });
    }

    const notice = {
        id: nextNoticeId,
        title: req.body.title.trim(),
        message: req.body.message.trim(),
        category: req.body.category || "general",
        createdAt: new Date().toISOString()
    };

    nextNoticeId += 1;
    notices.unshift(notice);

    return res.status(201).json(notice);
});

app.put("/api/notices/:id", (req, res) => {
    const notice = findNotice(req.params.id);

    if (!notice) {
        return res.status(404).json({ error: "Notice not found." });
    }

    const validationError = validateNotice(req.body);

    if (validationError) {
        return res.status(400).json({ error: validationError });
    }

    notice.title = req.body.title.trim();
    notice.message = req.body.message.trim();

    if (req.body.category !== undefined) {
        notice.category = req.body.category;
    }

    return res.json(notice);
});

app.delete("/api/notices/:id", (req, res) => {
    const notice = findNotice(req.params.id);

    if (!notice) {
        return res.status(404).json({ error: "Notice not found." });
    }

    notices.splice(notices.indexOf(notice), 1);
    return res.status(204).end();
});

app.patch("/api/notices/:id", (req, res) => {
    const notice = findNotice(req.params.id);

    if (!notice) {
        return res.status(404).json({ error: "Notice not found." });
    }

    const validationError = validateNoticePatch(req.body);

    if (validationError) {
        return res.status(400).json({ error: validationError });
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "title")) {
        notice.title = req.body.title.trim();
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "message")) {
        notice.message = req.body.message.trim();
    }

    if (Object.prototype.hasOwnProperty.call(req.body, "category")) {
        notice.category = req.body.category;
    }

    return res.json(notice);
});

app.use((req, res) => {
    res.status(404).json({ error: "Route not found." });
});

app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ error: "Request body must contain valid JSON." });
    }

    if (error.type === "entity.too.large") {
        return res.status(413).json({ error: "Request body is too large." });
    }

    console.error(error);
    return res.status(500).json({ error: "An unexpected server error occurred." });
});

app.listen(PORT, () => {
    console.log(`STNHS Notices API listening at http://localhost:${PORT}`);
});
