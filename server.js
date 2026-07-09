const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const DATA_FILE = path.join(DATA_DIR, "portal-data.json");
const ADMIN_ACCESS_CODE = "portal-admin-2026";

const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon"
};

function getDefaultPortalData() {
    const now = new Date().toISOString();
    return {
        users: [
            { username: "admin", password: "admin123", role: "admin", registrationDate: "2026-01-05T09:00:00.000Z", lastLogin: null },
            { username: "student1", password: "student123", role: "student", registrationDate: "2026-01-12T09:00:00.000Z", lastLogin: null },
            { username: "amina", password: "amina123", role: "student", registrationDate: "2026-02-02T09:00:00.000Z", lastLogin: null },
            { username: "rahul", password: "rahul123", role: "student", registrationDate: "2026-02-15T09:00:00.000Z", lastLogin: null }
        ],
        sessions: {},
        nextEventId: 9,
        nextAnnouncementId: 4,
        subjects: ["Mathematics", "Science", "English", "Computer Science"],
        events: [
            { id: 1, eventDate: "2026-01-26", title: "Republic Day Program" },
            { id: 2, eventDate: "2026-03-04", title: "Holi Celebration" },
            { id: 3, eventDate: "2026-04-14", title: "Ambedkar Jayanti" },
            { id: 4, eventDate: "2026-08-15", title: "Independence Day Assembly" },
            { id: 5, eventDate: "2026-09-05", title: "Teachers Day" },
            { id: 6, eventDate: "2026-10-20", title: "Diwali Break Begins" },
            { id: 7, eventDate: "2026-11-14", title: "Childrens Day Activities" },
            { id: 8, eventDate: "2026-12-24", title: "Winter Program" }
        ],
        announcements: [
            { id: 1, title: "Mid-term schedule published", content: "Students can review upcoming exam dates in the calendar section.", date: "Apr 24, 2026" },
            { id: 2, title: "Attendance reminder", content: "Maintain at least 75% attendance in every subject.", date: "Apr 20, 2026" },
            { id: 3, title: "Project submission week", content: "Computer Science project files should be submitted before the final lab review.", date: "Apr 15, 2026" }
        ],
        grades: {
            student1: { Mathematics: 84, Science: 78, English: 91, "Computer Science": 88 },
            amina: { Mathematics: 92, Science: 86, English: 89, "Computer Science": 95 },
            rahul: { Mathematics: 68, Science: 74, English: 72, "Computer Science": 81 }
        },
        attendance: {
            student1: {
                Mathematics: { rate: 88, classesHeld: 42, updatedAt: now },
                Science: { rate: 82, classesHeld: 40, updatedAt: now },
                English: { rate: 94, classesHeld: 38, updatedAt: now }
            },
            amina: {
                Mathematics: { rate: 96, classesHeld: 42, updatedAt: now },
                Science: { rate: 91, classesHeld: 40, updatedAt: now },
                "Computer Science": { rate: 98, classesHeld: 36, updatedAt: now }
            },
            rahul: {
                Mathematics: { rate: 76, classesHeld: 42, updatedAt: now },
                Science: { rate: 71, classesHeld: 40, updatedAt: now },
                English: { rate: 80, classesHeld: 38, updatedAt: now }
            }
        }
    };
}

function ensureDataFile() {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(DATA_FILE)) {
        fs.writeFileSync(DATA_FILE, JSON.stringify(getDefaultPortalData(), null, 2));
    }
}

function loadPortalData() {
    ensureDataFile();
    try {
        return { ...getDefaultPortalData(), ...JSON.parse(fs.readFileSync(DATA_FILE, "utf8")) };
    } catch (error) {
        const seeded = getDefaultPortalData();
        savePortalData(seeded);
        return seeded;
    }
}

function savePortalData(data) {
    ensureDataFile();
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function buildEventsByDate(records = []) {
    return records.reduce((result, item) => {
        result[item.eventDate] = result[item.eventDate] ? `${result[item.eventDate]}, ${item.title}` : item.title;
        return result;
    }, {});
}

function getSession(req, data) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    return token && data.sessions ? data.sessions[token] : null;
}

function makeStatePayload(data, session) {
    const users = data.users || [];
    const students = users.filter((user) => user.role === "student").map(({ password, ...student }) => student);
    const profileUser = users.find((user) => user.username === session?.username && user.role === session?.role);
    const currentProfile = profileUser ? (({ password, ...profile }) => profile)(profileUser) : {};

    return {
        session: session || {},
        data: {
            currentProfile,
            eventsByDate: buildEventsByDate(data.events || []),
            events: [...(data.events || [])].sort((a, b) => a.eventDate.localeCompare(b.eventDate)),
            announcements: [...(data.announcements || [])].sort((a, b) => b.id - a.id),
            grades: data.grades || {},
            subjects: data.subjects || [],
            attendance: data.attendance || {},
            students,
            meta: {
                adminCount: users.filter((user) => user.role === "admin").length,
                studentCount: students.length,
                eventCount: (data.events || []).length
            }
        }
    };
}

function sendJson(res, status, payload) {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
    return new Promise((resolve, reject) => {
        let raw = "";
        req.on("data", (chunk) => {
            raw += chunk;
            if (raw.length > 1_000_000) {
                req.destroy();
                reject(new Error("Request body is too large"));
            }
        });
        req.on("end", () => {
            if (!raw) {
                resolve({});
                return;
            }
            try {
                resolve(JSON.parse(raw));
            } catch (error) {
                reject(new Error("Invalid JSON body"));
            }
        });
        req.on("error", reject);
    });
}

async function handleApi(req, res, pathname) {
    const method = req.method || "GET";
    const route = pathname.replace(/^\/api/, "") || "/";
    const body = method === "GET" ? {} : await readJsonBody(req);
    const data = loadPortalData();
    const todayLabel = new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

    if (route === "/health" && method === "GET") {
        sendJson(res, 200, {
            ok: true,
            app: "Academic Portal",
            storage: DATA_FILE
        });
        return;
    }

    if (route === "/auth/register" && method === "POST") {
        const username = body.username?.trim();
        const password = body.password?.trim();
        const role = body.role === "admin" ? "admin" : "student";
        if (!username || !password) throw Object.assign(new Error("Username and password are required"), { status: 400 });
        if (data.users.some((user) => user.username.toLowerCase() === username.toLowerCase())) {
            throw Object.assign(new Error("That username already exists"), { status: 409 });
        }
        if (role === "admin" && body.adminSecret !== ADMIN_ACCESS_CODE) {
            throw Object.assign(new Error("Invalid admin access code"), { status: 403 });
        }
        data.users.push({ username, password, role, registrationDate: new Date().toISOString(), lastLogin: null });
        if (role === "student") {
            data.grades[username] = {};
            data.attendance[username] = {};
        }
        savePortalData(data);
        sendJson(res, 201, { ok: true });
        return;
    }

    if (route === "/auth/login" && method === "POST") {
        const user = data.users.find((item) => item.username === body.username && item.password === body.password && item.role === body.role);
        if (!user) throw Object.assign(new Error("Invalid ID, password, or role"), { status: 401 });
        user.lastLogin = new Date().toISOString();
        const token = `portal-${Date.now()}-${crypto.randomBytes(16).toString("hex")}`;
        data.sessions[token] = { username: user.username, role: user.role };
        savePortalData(data);
        sendJson(res, 200, { token });
        return;
    }

    const session = getSession(req, data);

    if (route === "/auth/logout" && method === "POST") {
        const header = req.headers.authorization || "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : "";
        if (token && data.sessions) delete data.sessions[token];
        savePortalData(data);
        sendJson(res, 200, { ok: true });
        return;
    }

    if (!session) throw Object.assign(new Error("Please log in again"), { status: 401 });

    if (route === "/state" && method === "GET") {
        sendJson(res, 200, makeStatePayload(data, session));
        return;
    }

    if (session.role !== "admin" && method !== "GET") {
        throw Object.assign(new Error("Admin access required"), { status: 403 });
    }

    if (route === "/announcements" && method === "POST") {
        data.announcements.push({ id: data.nextAnnouncementId++, title: body.title, content: body.content, date: todayLabel });
    } else if (route.startsWith("/announcements/") && method === "DELETE") {
        const id = Number(route.split("/").pop());
        data.announcements = data.announcements.filter((item) => item.id !== id);
    } else if (route === "/events" && method === "POST") {
        data.events.push({ id: data.nextEventId++, eventDate: body.eventDate, title: body.title });
    } else if (route.startsWith("/events/") && method === "DELETE") {
        const id = Number(route.split("/").pop());
        data.events = data.events.filter((item) => item.id !== id);
    } else if (route === "/subjects" && method === "POST") {
        if (data.subjects.some((subject) => subject.toLowerCase() === body.name.toLowerCase())) {
            throw Object.assign(new Error("Subject already exists"), { status: 409 });
        }
        data.subjects.push(body.name);
    } else if (route.startsWith("/subjects/") && method === "DELETE") {
        const subject = decodeURIComponent(route.split("/").pop());
        data.subjects = data.subjects.filter((item) => item !== subject);
        Object.values(data.grades).forEach((studentGrades) => delete studentGrades[subject]);
        Object.values(data.attendance).forEach((studentAttendance) => delete studentAttendance[subject]);
    } else if (route === "/grades" && method === "POST") {
        const grade = Math.max(0, Math.min(100, Number(body.grade)));
        data.grades[body.student] = { ...(data.grades[body.student] || {}), [body.subject]: grade };
    } else if (route === "/attendance" && method === "POST") {
        const rate = Math.max(0, Math.min(100, Number(body.rate)));
        data.attendance[body.student] = {
            ...(data.attendance[body.student] || {}),
            [body.subject]: { rate, classesHeld: Math.max(0, Number(body.classesHeld)), updatedAt: new Date().toISOString() }
        };
    } else if (route.startsWith("/students/") && method === "DELETE") {
        const username = decodeURIComponent(route.split("/").pop());
        data.users = data.users.filter((user) => !(user.username === username && user.role === "student"));
        delete data.grades[username];
        delete data.attendance[username];
    } else {
        throw Object.assign(new Error("Unsupported portal action"), { status: 404 });
    }

    savePortalData(data);
    sendJson(res, 200, { ok: true });
}

function serveStatic(req, res, pathname) {
    const requestedPath = pathname === "/" ? "/index.html" : pathname;
    const filePath = path.normalize(path.join(ROOT_DIR, requestedPath));

    if (!filePath.startsWith(ROOT_DIR)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            res.writeHead(404);
            res.end("Not found");
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
        res.end(content);
    });
}

const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);

    try {
        if (url.pathname.startsWith("/api/")) {
            await handleApi(req, res, url.pathname);
            return;
        }

        serveStatic(req, res, url.pathname);
    } catch (error) {
        sendJson(res, error.status || 500, { error: error.message || "Server error" });
    }
});

server.listen(PORT, () => {
    console.log(`Academic Portal running on port ${PORT}`);
});
