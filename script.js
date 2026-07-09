const loginForm = document.getElementById("login-form");
const loginContainer = document.getElementById("login-container");
const registerContainer = document.getElementById("register-container");
const dashboardContainer = document.getElementById("dashboard-container");
const adminContainer = document.getElementById("admin-dashboard");
const regRoleSelect = document.getElementById("regRole");
const adminSecretInput = document.getElementById("adminSecret");

const logoutBtn = document.getElementById("logout-btn");
const usernameInput = document.getElementById("username");
const rememberMe = document.getElementById("rememberMe");
const toast = document.getElementById("toast");
const themeToggle = document.getElementById("themeToggle");

const daysContainer = document.getElementById("days");
const monthYearText = document.getElementById("monthYear");
const eventText = document.getElementById("event-text");

const eventDateInput = document.getElementById("event-date");
const eventTitleInput = document.getElementById("event-title");
const saveEventBtn = document.getElementById("save-event-btn");
const eventTable = document.getElementById("admin-event-table");
const searchInput = document.getElementById("search");

const announcementTitleInput = document.getElementById("announcement-title");
const announcementContentInput = document.getElementById("announcement-content");
const saveAnnouncementBtn = document.getElementById("save-announcement-btn");
const announcementsList = document.getElementById("announcements-list");
const adminAnnouncementsList = document.getElementById("admin-announcements-list");

const subjectNameInput = document.getElementById("subject-name");
const addSubjectBtn = document.getElementById("add-subject-btn");
const subjectsList = document.getElementById("subjects-list");

const studentSelect = document.getElementById("student-select");
const subjectSelect = document.getElementById("subject-select");
const gradeInput = document.getElementById("grade");
const saveGradeBtn = document.getElementById("save-grade-btn");

const attendanceStudentSelect = document.getElementById("attendance-student-select");
const attendanceSubjectSelect = document.getElementById("attendance-subject-select");
const attendanceRateInput = document.getElementById("attendance-rate-input");
const attendanceClassesInput = document.getElementById("attendance-classes-input");
const saveAttendanceBtn = document.getElementById("save-attendance-btn");
const attendanceAdminList = document.getElementById("attendance-admin-list");
const commandPalette = document.getElementById("command-palette");
const commandSearch = document.getElementById("command-search");
const commandResults = document.getElementById("command-results");
const copilotPanel = document.getElementById("copilot-panel");
const copilotLog = document.getElementById("copilot-log");
const copilotInput = document.getElementById("copilot-input");
const neuralCanvas = document.getElementById("neuralCanvas");
const cursorAura = document.getElementById("cursorAura");

const TOKEN_KEY = "portalToken";
const SESSION_TOKEN_KEY = "portalSessionToken";
const REMEMBERED_USER_KEY = "user";
const PORTAL_DATA_KEY = "academicPortalData";
const ADVANCED_STATE_KEY = "academicPortalAdvancedState";
const ADMIN_ACCESS_CODE = "portal-admin-2026";

let date = new Date();
let currentRole = "";
let currentUser = "";
let chart;
let authToken = "";

let events = {};
let eventRecords = [];
let announcements = [];
let grades = {};
let subjects = [];
let studentData = {};
let attendance = {};
let currentProfile = {};
let adminMeta = {
    adminCount: 0,
    studentCount: 0,
    eventCount: 0
};
let focusSeconds = 25 * 60;
let focusTimerId = null;
let recognition = null;
let activeBattle = null;
let activeMemoryCards = [];
let particles = [];

const commandActions = [
    { label: "Open Dashboard", keywords: "overview home dashboard", run: () => routeToSection("overview") },
    { label: "Open Calendar", keywords: "calendar events schedule", run: () => routeToSection("calendar") },
    { label: "Open Announcements", keywords: "announcements notices updates", run: () => routeToSection("announcements") },
    { label: "Open Grades", keywords: "grades marks scores", run: () => routeToSection("grades") },
    { label: "Open Attendance", keywords: "attendance presence classes", run: () => routeToSection("attendance") },
    { label: "Open Profile", keywords: "profile account user", run: () => routeToSection("profile") },
    { label: "Ask Assistant", keywords: "assistant help study guidance", run: () => openCopilot() },
    { label: "Open Analytics", keywords: "analytics insights reports", run: () => openAnalyticsConsole() },
    { label: "Start Focus Timer", keywords: "timer focus pomodoro", run: () => startFocusTimer() },
    { label: "Start Voice Interface", keywords: "voice speech listen command", run: () => startVoiceCommand() },
    { label: "Export Records", keywords: "download backup export data", run: () => exportPortalData() },
    { label: "Reset Records", keywords: "reset clear restore seed", run: () => resetPortalData() },
    { label: "Toggle Theme", keywords: "theme light dark", run: () => themeToggle.click() }
];

const questTemplates = [
    { id: "checkin", title: "Daily check-in", reward: 15 },
    { id: "focus", title: "Complete or start a focus session", reward: 25 },
    { id: "flashcard", title: "Create one flashcard", reward: 20 },
    { id: "battle", title: "Complete a timed quiz", reward: 30 },
    { id: "mood", title: "Log your mood", reward: 10 }
];

const battleQuestions = [
    { q: "Which habit improves long-term memory most?", options: ["Cramming", "Active recall", "Skipping sleep"], answer: "Active recall" },
    { q: "What does 75% attendance mean?", options: ["3 of 4 classes", "1 of 4 classes", "All classes"], answer: "3 of 4 classes" },
    { q: "Best first move before an exam?", options: ["Plan weak topics", "Ignore schedule", "Only reread notes"], answer: "Plan weak topics" },
    { q: "A progress average uses what?", options: ["Published marks", "Random luck", "Only attendance"], answer: "Published marks" }
];

const skinThemes = {
    cyber: { primary: "#00f5d4", secondary: "#4cc9f0", accent: "#ffbe0b", violet: "#b517ff" },
    solar: { primary: "#ffbe0b", secondary: "#fb7185", accent: "#38bdf8", violet: "#f97316" },
    sakura: { primary: "#ff8fab", secondary: "#c084fc", accent: "#7dd3fc", violet: "#f0abfc" },
    matrix: { primary: "#3cff9d", secondary: "#22c55e", accent: "#a3e635", violet: "#14b8a6" }
};

function getStoredToken() {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(SESSION_TOKEN_KEY) || "";
}

function storeToken(token, persist) {
    authToken = token || "";
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    if (!token) return;
    if (persist) {
        localStorage.setItem(TOKEN_KEY, token);
    } else {
        sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    }
}

function clearToken() {
    authToken = "";
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
}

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

function loadPortalData() {
    const saved = localStorage.getItem(PORTAL_DATA_KEY);
    if (!saved) {
        const seeded = getDefaultPortalData();
        savePortalData(seeded);
        return seeded;
    }

    try {
        return { ...getDefaultPortalData(), ...JSON.parse(saved) };
    } catch (error) {
        const seeded = getDefaultPortalData();
        savePortalData(seeded);
        return seeded;
    }
}

function savePortalData(data) {
    localStorage.setItem(PORTAL_DATA_KEY, JSON.stringify(data));
}

function loadAdvancedState() {
    try {
        return JSON.parse(localStorage.getItem(ADVANCED_STATE_KEY)) || {};
    } catch (error) {
        return {};
    }
}

function saveAdvancedState(nextState) {
    localStorage.setItem(ADVANCED_STATE_KEY, JSON.stringify({ ...loadAdvancedState(), ...nextState }));
}

function userStateKey(key) {
    return `${currentUser}:${key}`;
}

function getTodayKey() {
    return getDateString(new Date());
}

function getUserArray(key) {
    const state = loadAdvancedState();
    return Array.isArray(state[userStateKey(key)]) ? state[userStateKey(key)] : [];
}

function setUserArray(key, value) {
    saveAdvancedState({ [userStateKey(key)]: value });
}

function awardXp(amount, reason = "Progress points earned") {
    if (!currentUser) return;
    const state = loadAdvancedState();
    const xpKey = userStateKey("xp");
    const nextXp = Number(state[xpKey] || 0) + amount;
    saveAdvancedState({ [xpKey]: nextXp });
    showToast(`${reason}: +${amount} points`);
    loadCompanionHub();
}

function completeDailyQuest(id) {
    if (!currentUser) return;
    const today = getTodayKey();
    const completedKey = userStateKey(`quests:${today}`);
    const state = loadAdvancedState();
    const completed = Array.isArray(state[completedKey]) ? state[completedKey] : [];
    if (completed.includes(id)) {
        showToast("Task already completed today");
        return;
    }
    const quest = questTemplates.find((item) => item.id === id);
    completed.push(id);
    saveAdvancedState({ [completedKey]: completed });
    logStudyStreak();
    awardXp(quest?.reward || 10, quest?.title || "Task complete");
}

function logStudyStreak() {
    const days = new Set(getUserArray("streakDays"));
    days.add(getTodayKey());
    setUserArray("streakDays", [...days].sort());
}

function getSession(data = loadPortalData()) {
    return authToken && data.sessions ? data.sessions[authToken] : null;
}

function buildEventsByDate(records = []) {
    return records.reduce((result, item) => {
        result[item.eventDate] = result[item.eventDate] ? `${result[item.eventDate]}, ${item.title}` : item.title;
        return result;
    }, {});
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

const API_BASE_URL = window.location.protocol === "file:" ? "" : `${window.location.origin}/api`;
let useLocalPortalApi = !API_BASE_URL;

async function remoteApiRequest(path, options = {}) {
    const method = options.method || "GET";
    const headers = {};
    const request = { method, headers };

    if (authToken) headers.Authorization = `Bearer ${authToken}`;
    if (method !== "GET") {
        headers["Content-Type"] = "application/json";
        request.body = JSON.stringify(options.body || {});
    }

    const response = await fetch(`${API_BASE_URL}${path}`, request);
    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
        const error = new Error(payload.error || "Portal server request failed");
        error.apiUnavailable = response.status === 404 && !payload.error;
        throw error;
    }

    return payload;
}

async function apiRequest(path, options = {}) {
    const method = options.method || "GET";
    const body = options.body || {};

    if (!useLocalPortalApi) {
        try {
            return await remoteApiRequest(path, { method, body });
        } catch (error) {
            if (error.name !== "TypeError" && !error.apiUnavailable) throw error;
            useLocalPortalApi = true;
        }
    }

    const data = loadPortalData();
    const session = getSession(data);
    const todayLabel = new Date().toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

    if (path === "/auth/register" && method === "POST") {
        const username = body.username?.trim();
        const password = body.password?.trim();
        const role = body.role === "admin" ? "admin" : "student";
        if (!username || !password) throw new Error("Username and password are required");
        if (data.users.some((user) => user.username.toLowerCase() === username.toLowerCase())) {
            throw new Error("That username already exists");
        }
        if (role === "admin" && body.adminSecret !== ADMIN_ACCESS_CODE) {
            throw new Error("Invalid admin access code");
        }
        data.users.push({ username, password, role, registrationDate: new Date().toISOString(), lastLogin: null });
        if (role === "student") {
            data.grades[username] = {};
            data.attendance[username] = {};
        }
        savePortalData(data);
        return { ok: true };
    }

    if (path === "/auth/login" && method === "POST") {
        const user = data.users.find((item) => item.username === body.username && item.password === body.password && item.role === body.role);
        if (!user) throw new Error("Invalid ID, password, or role");
        user.lastLogin = new Date().toISOString();
        const token = `portal-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        data.sessions[token] = { username: user.username, role: user.role };
        savePortalData(data);
        return { token };
    }

    if (path === "/auth/logout" && method === "POST") {
        if (authToken && data.sessions) delete data.sessions[authToken];
        savePortalData(data);
        return { ok: true };
    }

    if (!session) throw new Error("Please log in again");

    if (path === "/state" && method === "GET") {
        return makeStatePayload(data, session);
    }

    if (session.role !== "admin" && method !== "GET") {
        throw new Error("Admin access required");
    }

    if (path === "/announcements" && method === "POST") {
        data.announcements.push({ id: data.nextAnnouncementId++, title: body.title, content: body.content, date: todayLabel });
    } else if (path.startsWith("/announcements/") && method === "DELETE") {
        const id = Number(path.split("/").pop());
        data.announcements = data.announcements.filter((item) => item.id !== id);
    } else if (path === "/events" && method === "POST") {
        data.events.push({ id: data.nextEventId++, eventDate: body.eventDate, title: body.title });
    } else if (path.startsWith("/events/") && method === "DELETE") {
        const id = Number(path.split("/").pop());
        data.events = data.events.filter((item) => item.id !== id);
    } else if (path === "/subjects" && method === "POST") {
        if (data.subjects.some((subject) => subject.toLowerCase() === body.name.toLowerCase())) {
            throw new Error("Subject already exists");
        }
        data.subjects.push(body.name);
    } else if (path.startsWith("/subjects/") && method === "DELETE") {
        const subject = decodeURIComponent(path.split("/").pop());
        data.subjects = data.subjects.filter((item) => item !== subject);
        Object.values(data.grades).forEach((studentGrades) => delete studentGrades[subject]);
        Object.values(data.attendance).forEach((studentAttendance) => delete studentAttendance[subject]);
    } else if (path === "/grades" && method === "POST") {
        const grade = Math.max(0, Math.min(100, Number(body.grade)));
        data.grades[body.student] = { ...(data.grades[body.student] || {}), [body.subject]: grade };
    } else if (path === "/attendance" && method === "POST") {
        const rate = Math.max(0, Math.min(100, Number(body.rate)));
        data.attendance[body.student] = {
            ...(data.attendance[body.student] || {}),
            [body.subject]: { rate, classesHeld: Math.max(0, Number(body.classesHeld)), updatedAt: new Date().toISOString() }
        };
    } else if (path.startsWith("/students/") && method === "DELETE") {
        const username = decodeURIComponent(path.split("/").pop());
        data.users = data.users.filter((user) => !(user.username === username && user.role === "student"));
        delete data.grades[username];
        delete data.attendance[username];
    } else {
        throw new Error("Unsupported portal action");
    }

    savePortalData(data);
    return { ok: true };
}

function mapStudents(list = []) {
    return Object.fromEntries(list.map((student) => [student.username, student]));
}

function applyState(payload) {
    const state = payload.data || {};
    currentUser = payload.session?.username || "";
    currentRole = payload.session?.role || "";
    currentProfile = state.currentProfile || {};
    events = state.eventsByDate || {};
    eventRecords = state.events || [];
    announcements = state.announcements || [];
    grades = state.grades || {};
    subjects = state.subjects || [];
    attendance = state.attendance || {};
    studentData = mapStudents(state.students || []);
    adminMeta = state.meta || {
        adminCount: 0,
        studentCount: 0,
        eventCount: Object.keys(events).length
    };
}

async function refreshAppState() {
    const payload = await apiRequest("/state");
    applyState(payload);
    return payload;
}

function getDateString(value) {
    return new Date(value).toISOString().split("T")[0];
}

function formatDate(value) {
    if (!value) return "Not available";
    return new Date(value).toLocaleDateString();
}

function formatDateTime(value) {
    if (!value) return "Never";
    return new Date(value).toLocaleString();
}

function getNumericGrades(studentGrades = {}) {
    return Object.values(studentGrades)
        .map((value) => Number(value))
        .filter((value) => !Number.isNaN(value));
}

function calculateAverage(studentGrades = {}) {
    const numericGrades = getNumericGrades(studentGrades);
    if (!numericGrades.length) return null;
    return numericGrades.reduce((sum, grade) => sum + grade, 0) / numericGrades.length;
}

function getGradeLabel(grade) {
    if (grade >= 90) return "Excellent";
    if (grade >= 75) return "Strong";
    if (grade >= 60) return "Good";
    if (grade >= 40) return "Needs Work";
    return "At Risk";
}

function getGradeTone(grade) {
    if (grade >= 90) return "excellent";
    if (grade >= 75) return "strong";
    if (grade >= 60) return "good";
    if (grade >= 40) return "warning";
    return "risk";
}

function calculateAttendanceAverage(studentAttendance = {}) {
    const rates = Object.values(studentAttendance)
        .map((entry) => Number(entry.rate))
        .filter((value) => !Number.isNaN(value));
    if (!rates.length) return null;
    return rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
}

function getAttendanceTone(rate) {
    if (rate >= 95) return "excellent";
    if (rate >= 85) return "strong";
    if (rate >= 75) return "good";
    if (rate >= 60) return "warning";
    return "risk";
}

function getAttendanceLabel(rate) {
    if (rate >= 95) return "Outstanding";
    if (rate >= 85) return "Stable";
    if (rate >= 75) return "Watchlist";
    if (rate >= 60) return "Low";
    return "Critical";
}

function showToast(msg) {
    toast.innerText = msg;
    toast.style.display = "block";
    setTimeout(() => {
        toast.style.display = "none";
    }, 3000);
}

function showError(msg) {
    const err = document.getElementById("login-error");
    if (!err) return;
    err.innerText = msg;
    setTimeout(() => {
        err.innerText = "";
    }, 3000);
}

function initNeuralCanvas() {
    if (!neuralCanvas) return;
    const ctx = neuralCanvas.getContext("2d");
    const resize = () => {
        neuralCanvas.width = window.innerWidth * window.devicePixelRatio;
        neuralCanvas.height = window.innerHeight * window.devicePixelRatio;
        neuralCanvas.style.width = `${window.innerWidth}px`;
        neuralCanvas.style.height = `${window.innerHeight}px`;
        ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
        particles = Array.from({ length: Math.min(90, Math.floor(window.innerWidth / 18)) }, () => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            r: Math.random() * 1.8 + 0.8
        }));
    };

    const draw = () => {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        particles.forEach((p, index) => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > window.innerWidth) p.vx *= -1;
            if (p.y < 0 || p.y > window.innerHeight) p.vy *= -1;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(0, 245, 212, 0.52)";
            ctx.fill();

            for (let i = index + 1; i < particles.length; i++) {
                const q = particles[i];
                const distance = Math.hypot(p.x - q.x, p.y - q.y);
                if (distance < 135) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(q.x, q.y);
                    ctx.strokeStyle = `rgba(76, 201, 240, ${0.16 * (1 - distance / 135)})`;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        });
        requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
}

function initDelightMotion() {
    document.addEventListener("pointermove", (event) => {
        if (cursorAura) {
            cursorAura.style.left = `${event.clientX}px`;
            cursorAura.style.top = `${event.clientY}px`;
        }
    });

    document.querySelectorAll(".holo-device, .glass-card, .hero-panel").forEach((element) => {
        element.addEventListener("pointermove", (event) => {
            const rect = element.getBoundingClientRect();
            const x = ((event.clientX - rect.left) / rect.width - 0.5) * 8;
            const y = ((event.clientY - rect.top) / rect.height - 0.5) * -8;
            element.style.transform = `perspective(900px) rotateX(${y}deg) rotateY(${x}deg)`;
        });
        element.addEventListener("pointerleave", () => {
            element.style.transform = "";
        });
    });
}

function routeToSection(sectionName) {
    closeCommandPalette();
    if (currentRole === "admin") {
        const adminButtonMap = {
            overview: 0,
            calendar: 1,
            announcements: 2,
            grades: 3,
            profile: 4
        };
        if (sectionName === "attendance") sectionName = "grades";
        const button = document.querySelectorAll(".tab-btn")[adminButtonMap[sectionName] || 0];
        showAdminTab(sectionName, button);
        return;
    }

    const studentButtonMap = {
        overview: 0,
        calendar: 1,
        announcements: 2,
        grades: 3,
        attendance: 4,
        profile: 5
    };
    const button = document.querySelectorAll(".nav-btn")[studentButtonMap[sectionName] || 0];
    showSection(sectionName, button);
}

function openCommandPalette() {
    if (!commandPalette) return;
    commandPalette.classList.add("open");
    commandPalette.setAttribute("aria-hidden", "false");
    renderCommandResults("");
    setTimeout(() => commandSearch?.focus(), 50);
}

function closeCommandPalette() {
    if (!commandPalette) return;
    commandPalette.classList.remove("open");
    commandPalette.setAttribute("aria-hidden", "true");
}

function renderCommandResults(query = "") {
    if (!commandResults) return;
    const normalized = query.trim().toLowerCase();
    const visibleCommands = commandActions.filter((item) => {
        const haystack = `${item.label} ${item.keywords}`.toLowerCase();
        return !normalized || haystack.includes(normalized);
    });

    commandResults.innerHTML = visibleCommands.map((item, index) => `
        <button onclick="runCommand(${index}, '${normalized.replace(/'/g, "\\'")}')">
            <span>${item.label}</span>
            <small>${item.keywords.split(" ").slice(0, 3).join(" / ")}</small>
        </button>
    `).join("") || `<div class="empty-state"><h4>No command found</h4><p>Try calendar, grades, assistant, export, or reset.</p></div>`;
}

function runCommand(visibleIndex, query = "") {
    const normalized = query.trim().toLowerCase();
    const visibleCommands = commandActions.filter((item) => {
        const haystack = `${item.label} ${item.keywords}`.toLowerCase();
        return !normalized || haystack.includes(normalized);
    });
    visibleCommands[visibleIndex]?.run();
}

function openCopilot() {
    if (!copilotPanel) return;
    copilotPanel.classList.add("open");
    copilotPanel.setAttribute("aria-hidden", "false");
    if (!copilotLog.innerHTML.trim()) {
        addCopilotMessage("assistant", "Ask me about study focus, attendance risk, grade summaries, or schedule priorities.");
    }
    setTimeout(() => copilotInput?.focus(), 50);
}

function closeCopilot() {
    if (!copilotPanel) return;
    copilotPanel.classList.remove("open");
    copilotPanel.setAttribute("aria-hidden", "true");
}

function addCopilotMessage(role, message) {
    if (!copilotLog) return;
    const item = document.createElement("div");
    item.className = `copilot-message ${role}`;
    item.innerHTML = `<strong>${role === "user" ? "You" : "Assistant"}</strong><p>${message}</p>`;
    copilotLog.appendChild(item);
    copilotLog.scrollTop = copilotLog.scrollHeight;
}

function getLowestGradeEntry(username) {
    return Object.entries(grades[username] || {}).sort((a, b) => Number(a[1]) - Number(b[1]))[0] || null;
}

function getWeakestAttendanceEntry(username) {
    return Object.entries(attendance[username] || {}).sort((a, b) => Number(a[1].rate) - Number(b[1].rate))[0] || null;
}

function getReadinessModel(username = currentUser) {
    const summary = getStudentOverviewData(username);
    const averageScore = summary.average ?? 50;
    const attendanceScore = summary.attendanceAverage ?? 50;
    const scheduleScore = getSortedUpcomingEvents(3).length ? 76 : 92;
    const readiness = Math.round((averageScore * 0.45) + (attendanceScore * 0.4) + (scheduleScore * 0.15));
    const risk = Math.max(0, Math.round(100 - readiness + (getWeakestAttendanceEntry(username)?.[1].rate < 75 ? 14 : 0)));
    const lowestGrade = getLowestGradeEntry(username);
    const weakestAttendance = getWeakestAttendanceEntry(username);
    let nextAction = "Review announcements and keep your study rhythm active.";

    if (weakestAttendance && Number(weakestAttendance[1].rate) < 80) {
        nextAction = `Recover attendance in ${weakestAttendance[0]} before it affects eligibility.`;
    } else if (lowestGrade && Number(lowestGrade[1]) < 75) {
        nextAction = `Run a focused revision sprint for ${lowestGrade[0]}.`;
    } else if (getSortedUpcomingEvents(1).length) {
        nextAction = `Prepare for ${getSortedUpcomingEvents(1)[0][1]}.`;
    }

    return {
        readiness: Math.max(0, Math.min(100, readiness)),
        risk: Math.max(0, Math.min(100, risk)),
        nextAction,
        lowestGrade,
        weakestAttendance,
        summary
    };
}

function getCopilotReply(prompt) {
    const text = prompt.toLowerCase();
    const model = getReadinessModel();
    const average = model.summary.average !== null ? `${model.summary.average.toFixed(1)}%` : "not published yet";
    const attendanceAverage = model.summary.attendanceAverage !== null ? `${model.summary.attendanceAverage.toFixed(1)}%` : "not recorded yet";

    if (text.includes("attendance")) {
        return model.weakestAttendance ?
            `Your overall attendance is ${attendanceAverage}. Watch ${model.weakestAttendance[0]} first because it is at ${model.weakestAttendance[1].rate}%.` :
            "No attendance records are available yet. Once admin adds them, I can detect weak subjects automatically.";
    }
    if (text.includes("study") || text.includes("next") || text.includes("focus")) {
        return model.lowestGrade ?
            `${model.nextAction} Your lowest score is ${model.lowestGrade[0]} at ${model.lowestGrade[1]}%. Try a 30-minute recall session, then check one practice set.` :
            model.nextAction;
    }
    if (text.includes("progress") || text.includes("summary") || text.includes("grade")) {
        return `Readiness is ${model.readiness}%, risk scan is ${model.risk}%, grade average is ${average}, and attendance is ${attendanceAverage}. ${model.nextAction}`;
    }
    if (text.includes("schedule") || text.includes("event")) {
        const upcoming = getSortedUpcomingEvents(3);
        return upcoming.length ? `Upcoming: ${upcoming.map(([eventDate, title]) => `${title} on ${eventDate}`).join("; ")}.` : "No upcoming events are scheduled right now.";
    }

    return `I reviewed your academic records. Readiness ${model.readiness}%, risk ${model.risk}%. ${model.nextAction}`;
}

function askCopilot(promptText) {
    const prompt = (promptText || copilotInput?.value || "").trim();
    if (!prompt) return;
    openCopilot();
    addCopilotMessage("user", prompt);
    if (copilotInput) copilotInput.value = "";
    setTimeout(() => addCopilotMessage("assistant", getCopilotReply(prompt)), 180);
}

function applyTheme(theme) {
    const isLight = theme === "light";
    document.body.classList.toggle("light", isLight);
    themeToggle.innerText = isLight ? "Moon" : "Sun";
}

function setLoggedOutView() {
    dashboardContainer.style.display = "none";
    adminContainer.style.display = "none";
    registerContainer.style.display = "none";
    loginContainer.style.display = "block";
}

function setStudentView() {
    loginContainer.style.display = "none";
    registerContainer.style.display = "none";
    adminContainer.style.display = "none";
    dashboardContainer.style.display = "flex";
    showSection("overview", document.querySelector(".nav-btn"));
    loadStudentContext();
}

function setAdminView() {
    loginContainer.style.display = "none";
    registerContainer.style.display = "none";
    dashboardContainer.style.display = "none";
    adminContainer.style.display = "block";
    showAdminTab("overview", document.querySelector(".tab-btn"));
    renderAdminTable();
    renderAdminAnnouncements();
    populateStudentSelect();
    populateSubjectSelect();
    populateAttendanceSelectors();
    renderSubjectsList();
    renderStudentGradesTable();
    renderAttendanceAdminList();
    loadAdminOverview();
    loadAdminProfile();
}

async function bootSession() {
    authToken = getStoredToken();
    applyTheme(localStorage.getItem("theme") || "dark");
    setPortalSkin(loadAdvancedState().skin || "cyber", true);
    usernameInput.value = localStorage.getItem(REMEMBERED_USER_KEY) || "";
    renderCalendar();

    if (!authToken) {
        setLoggedOutView();
        return;
    }

    try {
        await refreshAppState();
        if (currentRole === "admin") {
            setAdminView();
        } else if (currentRole === "student") {
            setStudentView();
        } else {
            setLoggedOutView();
        }
    } catch (error) {
        clearToken();
        setLoggedOutView();
    }
}

themeToggle.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("light") ? "dark" : "light";
    localStorage.setItem("theme", nextTheme);
    applyTheme(nextTheme);
});

window.addEventListener("load", () => {
    initNeuralCanvas();
    bootSession();
    initDelightMotion();
});

regRoleSelect.addEventListener("change", () => {
    adminSecretInput.style.display = regRoleSelect.value === "admin" ? "block" : "none";
});

setInterval(() => {
    const clock = document.getElementById("clock");
    if (clock) {
        clock.innerText = new Date().toLocaleTimeString();
    }
}, 1000);

document.getElementById("togglePass").onclick = () => {
    const pass = document.getElementById("password");
    const isHidden = pass.type === "password";
    pass.type = isHidden ? "text" : "password";
    document.getElementById("togglePass").innerText = isHidden ? "Hide" : "Show";
};

document.getElementById("password").oninput = function() {
    const val = this.value;
    let strength = "Weak";
    if (val.length > 5) strength = "Medium";
    if (val.length > 8) strength = "Strong";
    document.getElementById("strength").innerText = "Strength: " + strength;
};

function showRegister() {
    loginContainer.style.display = "none";
    registerContainer.style.display = "block";
}

function backToLogin() {
    registerContainer.style.display = "none";
    loginContainer.style.display = "block";
}

async function registerUser() {
    const role = regRoleSelect.value;
    const username = document.getElementById("regUser").value.trim();
    const password = document.getElementById("regPass").value.trim();
    const adminSecret = adminSecretInput.value.trim();

    if (!username || !password) {
        showToast("Fill all fields!");
        return;
    }

    try {
        await apiRequest("/auth/register", {
            method: "POST",
            body: {
                role,
                username,
                password,
                adminSecret
            }
        });

        document.getElementById("role").value = role;
        usernameInput.value = username;
        document.getElementById("password").value = "";
        document.getElementById("regUser").value = "";
        document.getElementById("regPass").value = "";
        adminSecretInput.value = "";
        showToast(`${role === "admin" ? "Admin" : "Student"} registered successfully. Please login.`);
        backToLogin();
    } catch (error) {
        showToast(error.message);
    }
}

loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    document.getElementById("loader").style.display = "block";

    const role = document.getElementById("role").value;
    const username = usernameInput.value.trim();
    const password = document.getElementById("password").value;

    try {
        const payload = await apiRequest("/auth/login", {
            method: "POST",
            body: {
                role,
                username,
                password
            }
        });

        storeToken(payload.token, rememberMe.checked);
        if (rememberMe.checked) {
            localStorage.setItem(REMEMBERED_USER_KEY, username);
        } else {
            localStorage.removeItem(REMEMBERED_USER_KEY);
        }

        await refreshAppState();

        if (role === "admin") {
            setAdminView();
            showToast("Admin login successful");
        } else {
            setStudentView();
            showToast("Student login successful");
        }
    } catch (error) {
        showError(error.message);
    } finally {
        document.getElementById("loader").style.display = "none";
    }
});

function loadStudentContext() {
    updateStats();
    loadChart();
    loadOverview();
    loadAnnouncements();
    loadStudentGrades();
    loadAttendance();
    loadProfile();
    checkReminder();
}

function showSection(sectionName, triggerButton) {
    document.querySelectorAll(".section").forEach((section) => {
        section.style.display = "none";
        section.classList.remove("active");
    });

    document.querySelectorAll(".nav-btn").forEach((btn) => {
        if (btn.closest(".sidebar")) {
            btn.classList.remove("active");
        }
    });

    const section = document.getElementById(sectionName + "-section");
    if (section) {
        section.style.display = "flex";
        section.classList.add("active");
    }

    if (triggerButton) {
        triggerButton.classList.add("active");
    }

    if (sectionName === "overview") loadOverview();
    if (sectionName === "calendar") renderCalendar();
    if (sectionName === "announcements") loadAnnouncements();
    if (sectionName === "grades") loadStudentGrades();
    if (sectionName === "attendance") loadAttendance();
    if (sectionName === "profile") loadProfile();
}

function showDashboard() {
    adminContainer.style.display = "none";
    loginContainer.style.display = "block";
    clearToken();
    currentRole = "";
    currentUser = "";
}

function showAdmin() {
    if (currentRole !== "admin") {
        showToast("Access denied");
        return;
    }
    setAdminView();
}

function showAdminTab(tabName, triggerButton) {
    document.querySelectorAll(".admin-tab").forEach((tab) => {
        tab.style.display = "none";
        tab.classList.remove("active");
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.classList.remove("active");
    });

    const tab = document.getElementById(tabName + "-tab");
    if (tab) {
        tab.style.display = "grid";
        tab.classList.add("active");
    }

    if (triggerButton) {
        triggerButton.classList.add("active");
    }

    if (tabName === "grades") {
        populateStudentSelect();
        populateSubjectSelect();
        populateAttendanceSelectors();
        renderSubjectsList();
        renderStudentGradesTable();
        renderAttendanceAdminList();
    } else if (tabName === "overview") {
        loadAdminOverview();
    } else if (tabName === "profile") {
        loadAdminProfile();
    } else if (tabName === "calendar") {
        renderAdminTable();
    }
}

saveAnnouncementBtn.onclick = async () => {
    const title = announcementTitleInput.value.trim();
    const content = announcementContentInput.value.trim();

    if (!title || !content) {
        showToast("Enter all fields!");
        return;
    }

    try {
        await apiRequest("/announcements", {
            method: "POST",
            body: { title, content }
        });
        announcementTitleInput.value = "";
        announcementContentInput.value = "";
        await refreshAppState();
        renderAdminAnnouncements();
        loadAnnouncements();
        updateStats();
        loadOverview();
        loadAdminOverview();
        loadAdminProfile();
        showToast("Announcement saved");
    } catch (error) {
        showToast(error.message);
    }
};

function renderAdminAnnouncements() {
    adminAnnouncementsList.innerHTML = announcements.length ?
        announcements.map((ann) => `
            <div class="announcement">
                <h3>${ann.title}</h3>
                <p>${ann.content}</p>
                <small>${ann.date}</small>
                <button class="mini-btn danger-btn" onclick="deleteAnnouncement(${ann.id})">Delete</button>
            </div>
        `).join("") :
        `<div class="empty-state"><h4>No announcements yet</h4><p>Create one to keep students updated.</p></div>`;
}

async function deleteAnnouncement(id) {
    try {
        await apiRequest(`/announcements/${id}`, { method: "DELETE" });
        await refreshAppState();
        renderAdminAnnouncements();
        loadAnnouncements();
        loadOverview();
        updateStats();
        loadAdminOverview();
        loadAdminProfile();
        showToast("Announcement deleted");
    } catch (error) {
        showToast(error.message);
    }
}

function loadAnnouncements() {
    announcementsList.innerHTML = announcements.length ?
        announcements.map((ann) => `
            <div class="announcement">
                <h3>${ann.title}</h3>
                <p>${ann.content}</p>
                <small>${ann.date}</small>
            </div>
        `).join("") :
        `<div class="empty-state"><h4>No announcements yet</h4><p>Fresh updates will appear here.</p></div>`;
}

saveEventBtn.onclick = async () => {
    const eventDate = eventDateInput.value;
    const title = eventTitleInput.value.trim();

    if (!eventDate || !title) {
        showToast("Enter all fields!");
        return;
    }

    try {
        await apiRequest("/events", {
            method: "POST",
            body: {
                eventDate,
                title
            }
        });
        eventDateInput.value = "";
        eventTitleInput.value = "";
        await refreshAppState();
        renderAdminTable();
        renderCalendar();
        updateStats();
        loadChart();
        loadOverview();
        loadAdminOverview();
        loadAdminProfile();
        showToast("Event saved");
    } catch (error) {
        showToast(error.message);
    }
};

async function deleteEvent(id) {
    try {
        await apiRequest(`/events/${id}`, { method: "DELETE" });
        await refreshAppState();
        renderAdminTable();
        renderCalendar();
        updateStats();
        loadChart();
        loadOverview();
        loadAdminOverview();
        loadAdminProfile();
        showToast("Event deleted");
    } catch (error) {
        showToast(error.message);
    }
}

function renderAdminTable(filteredEvents = eventRecords) {
    eventTable.innerHTML = filteredEvents.length ?
        filteredEvents.map((item) => `
            <tr>
                <td>${item.eventDate}</td>
                <td>${item.title}</td>
                <td><button class="mini-btn danger-btn" onclick="deleteEvent(${item.id})">Delete</button></td>
            </tr>
        `).join("") :
        `<tr><td colspan="3">No events scheduled yet.</td></tr>`;
}

searchInput.oninput = function() {
    const query = this.value.toLowerCase();
    const filtered = eventRecords.filter((item) => item.title.toLowerCase().includes(query));
    renderAdminTable(filtered);
};

saveGradeBtn.onclick = async () => {
    const student = studentSelect.value;
    const subject = subjectSelect.value;
    const grade = Number(gradeInput.value);

    if (!student || !subject || Number.isNaN(grade)) {
        showToast("Fill all fields!");
        return;
    }

    try {
        await apiRequest("/grades", {
            method: "POST",
            body: {
                student,
                subject,
                grade
            }
        });
        gradeInput.value = "";
        await refreshAppState();
        renderStudentGradesTable();
        loadAdminOverview();
        loadAdminProfile();
        if (currentRole === "student" && currentUser === student) {
            loadStudentGrades();
            loadOverview();
            loadChart();
            loadProfile();
        }
        showToast("Grade saved");
    } catch (error) {
        showToast(error.message);
    }
};

saveAttendanceBtn.onclick = async () => {
    const student = attendanceStudentSelect.value;
    const subject = attendanceSubjectSelect.value;
    const rate = Number(attendanceRateInput.value);
    const classesHeld = Number(attendanceClassesInput.value);

    if (!student || !subject || Number.isNaN(rate) || Number.isNaN(classesHeld)) {
        showToast("Fill all attendance fields!");
        return;
    }

    try {
        await apiRequest("/attendance", {
            method: "POST",
            body: {
                student,
                subject,
                rate,
                classesHeld
            }
        });
        attendanceRateInput.value = "";
        attendanceClassesInput.value = "";
        await refreshAppState();
        renderAttendanceAdminList();
        renderStudentGradesTable();
        loadAdminOverview();
        loadAdminProfile();
        if (currentRole === "student" && currentUser === student) {
            loadAttendance();
            loadOverview();
            loadChart();
            loadProfile();
            updateStats();
        }
        showToast("Attendance saved");
    } catch (error) {
        showToast(error.message);
    }
};

addSubjectBtn.onclick = async () => {
    const subjectName = subjectNameInput.value.trim();
    if (!subjectName) {
        showToast("Enter subject name!");
        return;
    }

    try {
        await apiRequest("/subjects", {
            method: "POST",
            body: { name: subjectName }
        });
        subjectNameInput.value = "";
        await refreshAppState();
        populateSubjectSelect();
        populateAttendanceSelectors();
        renderSubjectsList();
        renderStudentGradesTable();
        renderAttendanceAdminList();
        loadAdminOverview();
        loadAdminProfile();
        showToast("Subject added");
    } catch (error) {
        showToast(error.message);
    }
};

function populateStudentSelect() {
    const options = Object.keys(studentData).sort();
    const markup = [`<option value="">Select Student</option>`]
        .concat(options.map((user) => `<option value="${user}">${user}</option>`))
        .join("");
    studentSelect.innerHTML = markup;
}

function populateSubjectSelect() {
    const markup = [`<option value="">Select Subject</option>`]
        .concat(subjects.map((subject) => `<option value="${subject}">${subject}</option>`))
        .join("");
    subjectSelect.innerHTML = markup;
}

function populateAttendanceSelectors() {
    const studentMarkup = [`<option value="">Select Student</option>`]
        .concat(Object.keys(studentData).sort().map((user) => `<option value="${user}">${user}</option>`))
        .join("");
    const subjectMarkup = [`<option value="">Select Subject</option>`]
        .concat(subjects.map((subject) => `<option value="${subject}">${subject}</option>`))
        .join("");

    attendanceStudentSelect.innerHTML = studentMarkup;
    attendanceSubjectSelect.innerHTML = subjectMarkup;
}

function renderSubjectsList() {
    subjectsList.innerHTML = subjects.length ?
        subjects.map((subject) => `
            <div class="subject-item">
                <div>
                    <strong>${subject}</strong>
                    <small>Available for grades and attendance</small>
                </div>
                <button onclick="deleteSubject('${encodeURIComponent(subject)}')" class="mini-btn danger-btn">Delete</button>
            </div>
        `).join("") :
        `<div class="empty-state"><h4>No subjects yet</h4><p>Add subjects to begin tracking student performance.</p></div>`;
}

async function deleteSubject(encodedSubject) {
    const subject = decodeURIComponent(encodedSubject);
    try {
        await apiRequest(`/subjects/${encodeURIComponent(subject)}`, { method: "DELETE" });
        await refreshAppState();
        populateSubjectSelect();
        populateAttendanceSelectors();
        renderSubjectsList();
        renderStudentGradesTable();
        renderAttendanceAdminList();
        loadAdminOverview();
        loadAdminProfile();
        showToast("Subject deleted");
    } catch (error) {
        showToast(error.message);
    }
}

function getSortedUpcomingEvents(limit = 5) {
    const today = getDateString(new Date());
    return Object.entries(events)
        .filter(([eventDate]) => eventDate >= today)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .slice(0, limit);
}

function getStudentOverviewData(username) {
    const studentGrades = grades[username] || {};
    const studentAttendance = attendance[username] || {};
    const average = calculateAverage(studentGrades);
    const attendanceAverage = calculateAttendanceAverage(studentAttendance);
    const subjectsDone = Object.keys(studentGrades).length;
    const attendanceSubjects = Object.keys(studentAttendance).length;
    return {
        average,
        attendanceAverage,
        subjectsDone,
        attendanceSubjects,
        progressScore: subjects.length ? Math.min(100, Math.round((subjectsDone / subjects.length) * 100)) : 0,
        nextEvent: getSortedUpcomingEvents(1)[0] || null
    };
}

function loadOverview() {
    const summary = getStudentOverviewData(currentUser);
    const currentStudent = currentProfile.username ? currentProfile : (studentData[currentUser] || { username: "Student" });
    const welcomeTitle = document.getElementById("welcomeTitle");
    const overviewHeadline = document.getElementById("overviewHeadline");
    const heroAttendance = document.getElementById("heroAttendance");
    const heroAverage = document.getElementById("heroAverage");
    const heroNextEvent = document.getElementById("heroNextEvent");
    const highlights = document.getElementById("performance-highlights");
    const focusPlanner = document.getElementById("focus-planner");
    const overviewAnnouncements = document.getElementById("overview-announcements");
    const overviewEvents = document.getElementById("overview-events");
    const heroStatus = document.getElementById("heroStatus");
    const heroUpdated = document.getElementById("heroUpdated");
    const chartCenterLabel = document.getElementById("chartCenterLabel");

    if (!welcomeTitle) return;

    welcomeTitle.innerText = `Welcome back, ${currentStudent.username}`;
    overviewHeadline.innerText = summary.average !== null ?
        `Your current average is ${summary.average.toFixed(1)}%. Keep your momentum strong this week.` :
        "Start building your academic dashboard by checking new grades, events, and attendance.";
    heroAttendance.innerText = `Attendance: ${summary.attendanceAverage !== null ? summary.attendanceAverage.toFixed(1) + "%" : "Not set"}`;
    heroAverage.innerText = `Average: ${summary.average !== null ? summary.average.toFixed(1) + "%" : "Not set"}`;
    heroNextEvent.innerText = summary.nextEvent ? `Next event: ${summary.nextEvent[1]}` : "Next event: None";
    heroStatus.innerText = `Status: ${getStudentStatusLabel(summary)}`;
    heroUpdated.innerText = `Updated ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
    chartCenterLabel.innerText = summary.average !== null ? `${summary.average.toFixed(0)}% Avg` : "New Student";

    const topSubjectEntry = Object.entries(grades[currentUser] || {}).sort((a, b) => Number(b[1]) - Number(a[1]))[0];
    const attendanceEntries = Object.entries(attendance[currentUser] || {});
    const weakestAttendance = attendanceEntries.sort((a, b) => Number(a[1].rate) - Number(b[1].rate))[0];

    const highlightItems = [];
    if (topSubjectEntry) {
        highlightItems.push({
            title: topSubjectEntry[0],
            detail: `Top score: ${topSubjectEntry[1]}%`
        });
    }
    if (summary.attendanceAverage !== null) {
        highlightItems.push({
            title: "Attendance",
            detail: `${summary.attendanceAverage.toFixed(1)}% overall presence`
        });
    }
    if (summary.subjectsDone) {
        highlightItems.push({
            title: "Subjects graded",
            detail: `${summary.subjectsDone} published so far`
        });
    }
    if (!highlightItems.length) {
        highlightItems.push({
            title: "Fresh start",
            detail: "Grades and attendance will appear here as soon as they are updated."
        });
    }

    highlights.innerHTML = highlightItems.map((item) => `
        <div class="insight-item">
            <strong>${item.title}</strong>
            <p>${item.detail}</p>
        </div>
    `).join("");

    const focusItems = [];
    if (weakestAttendance) {
        focusItems.push(`Improve attendance in ${weakestAttendance[0]} (${weakestAttendance[1].rate}%).`);
    }
    if (summary.average !== null && summary.average < 75) {
        focusItems.push("Spend 30 minutes revising your lowest scoring subject.");
    }
    if (getSortedUpcomingEvents(1).length) {
        focusItems.push(`Prepare for "${getSortedUpcomingEvents(1)[0][1]}" before the due date.`);
    }
    if (announcements.length) {
        focusItems.push("Read the latest announcement and note any submission changes.");
    }
    if (!focusItems.length) {
        focusItems.push("No urgent items. Keep your learning streak active.");
    }

    focusPlanner.innerHTML = focusItems.map((item) => `
        <div class="task-item">
            <span class="task-bullet"></span>
            <p>${item}</p>
        </div>
    `).join("");

    overviewAnnouncements.innerHTML = announcements.slice(0, 3).map((ann) => `
        <div class="feed-item">
            <strong>${ann.title}</strong>
            <p>${ann.content}</p>
            <small>${ann.date}</small>
        </div>
    `).join("") || `<div class="empty-state"><h4>No announcements</h4><p>Updates from staff will appear here.</p></div>`;

    overviewEvents.innerHTML = getSortedUpcomingEvents(3).map(([eventDate, title]) => `
        <div class="feed-item">
            <strong>${title}</strong>
            <p>${eventDate}</p>
        </div>
    `).join("") || `<div class="empty-state"><h4>No upcoming events</h4><p>Your calendar is clear for now.</p></div>`;

    loadNeuralOps();
}

function loadNeuralOps() {
    const readinessScore = document.getElementById("readinessScore");
    if (!readinessScore || currentRole !== "student") return;

    const model = getReadinessModel();
    const readinessBar = document.getElementById("readinessBar");
    const riskBar = document.getElementById("riskBar");
    const predictiveFeed = document.getElementById("predictive-feed");

    readinessScore.innerText = `${model.readiness}%`;
    document.getElementById("riskScore").innerText = `${model.risk}%`;
    document.getElementById("readinessText").innerText = model.readiness >= 85 ? "High-performance learning state detected." : model.readiness >= 70 ? "Stable, with room for a precision push." : "Needs a focused recovery sprint.";
    document.getElementById("riskText").innerText = model.risk >= 45 ? "Multiple signals need attention." : model.risk >= 25 ? "Moderate risk, manageable with one focused action." : "Low risk profile.";
    document.getElementById("nextActionTitle").innerText = model.nextAction.split(" ").slice(0, 3).join(" ");
    document.getElementById("nextActionText").innerText = model.nextAction;

    readinessBar.style.width = `${model.readiness}%`;
    riskBar.style.width = `${model.risk}%`;

    const insights = [
        model.lowestGrade ? `Lowest grade signal: ${model.lowestGrade[0]} at ${model.lowestGrade[1]}%.` : "Grade map is clean or not yet published.",
        model.weakestAttendance ? `Attendance pressure: ${model.weakestAttendance[0]} at ${model.weakestAttendance[1].rate}%.` : "No attendance pressure detected.",
        getSortedUpcomingEvents(1).length ? `Next calendar node: ${getSortedUpcomingEvents(1)[0][1]}.` : "No upcoming calendar load.",
        announcements.length ? `Latest announcement: ${announcements[0].title}.` : "No announcement signal."
    ];

    predictiveFeed.innerHTML = insights.map((item) => `
        <div class="predictive-item">
            <span></span>
            <p>${item}</p>
        </div>
    `).join("");

    loadQuantumLab();
}

function loadQuantumLab() {
    const goalStatus = document.getElementById("goalStatus");
    if (!goalStatus || currentRole !== "student") return;

    const state = loadAdvancedState();
    const model = getReadinessModel();
    const goal = Number(state[`${currentUser}:goal`] || 0);
    const goalInput = document.getElementById("goal-input");
    const focusInsight = document.getElementById("focusInsight");

    if (goalInput && goal) goalInput.value = goal;
    if (goal) {
        const currentAverage = model.summary.average || 0;
        const gap = Math.max(0, goal - currentAverage);
        goalStatus.innerText = `${goal}% target`;
        document.getElementById("goalInsight").innerText = gap <= 0 ?
            "Target achieved. Raise the ceiling when ready." :
            `${gap.toFixed(1)} points needed to reach your target.`;
    } else {
        goalStatus.innerText = "No goal set";
        document.getElementById("goalInsight").innerText = "Set a target to track your learning trajectory.";
    }

    updateFocusTimerDisplay();
    if (focusInsight) {
        focusInsight.innerText = focusTimerId ? "Focus timer is active. Stay with the task." : "A 25-minute study session is ready.";
    }

    loadCompanionHub();
}

function loadCompanionHub() {
    const xpLevel = document.getElementById("xpLevel");
    if (!xpLevel || currentRole !== "student") return;

    const state = loadAdvancedState();
    const xp = Number(state[userStateKey("xp")] || 0);
    const level = Math.floor(xp / 100) + 1;
    const xpProgress = xp % 100;
    const avatar = state[userStateKey("avatar")] || "Student";
    const mood = state[userStateKey("mood")] || "";
    const mode = state[userStateKey("studyMode")] || "Deep Study";

    document.getElementById("avatar-select").value = avatar;
    document.getElementById("study-mode-select").value = mode;
    xpLevel.innerText = `Lv ${level}`;
    document.getElementById("xpBar").style.width = `${xpProgress}%`;
    document.getElementById("xpStatus").innerText = `${avatar} has ${xp} progress points. ${100 - xpProgress} points to next level.`;
    document.getElementById("moodAdvice").innerText = getMoodAdvice(mood);
    document.getElementById("studyModeAdvice").innerText = getStudyModeAdvice(mode);

    renderExamCountdown();
    renderQuestBoard();
    renderAchievements();
    renderFlashcards();
    renderMemoryGame();
    renderStudyBattle();
    renderSmartTimetable();
    renderLeaderboard();
    renderStreakCalendar();
    renderMotivationFeed();
    renderGuardianSummary();
    renderMissionStrip();
}

function renderMissionStrip() {
    const missionText = document.getElementById("missionText");
    if (!missionText || currentRole !== "student") return;
    const model = getReadinessModel();
    const state = loadAdvancedState();
    const xp = Number(state[userStateKey("xp")] || 0);
    const nextReward = 100 - (xp % 100);
    const mood = state[userStateKey("mood")] || "Focused";

    missionText.innerText = model.nextAction;
    document.getElementById("vibeText").innerText = mood.charAt(0).toUpperCase() + mood.slice(1);
    document.getElementById("rewardText").innerText = `${nextReward} points`;
}

function getMoodAdvice(mood) {
    const advice = {
        focused: "Great. Use Deep Study mode and attack your weakest subject first.",
        tired: "Go light: 15 minutes revision, water break, then one easy win.",
        stressed: "Use a small plan: one topic, one timer, one checklist. Keep it tiny.",
        confident: "Good time for a timed quiz or harder practice set."
    };
    return advice[mood] || "Pick your mood for adaptive advice.";
}

function getStudyModeAdvice(mode) {
    const advice = {
        "Deep Study": "25-minute timer, no switching, one hard topic.",
        "Revision Sprint": "15-minute speed review with flashcards and recall.",
        "Exam Prep": "Prioritize countdown event, weak grades, and practice questions.",
        "Chill Reading": "Lower pressure mode for reading notes and announcements."
    };
    return advice[mode] || "Choose a mode to tune timer and theme energy.";
}

function saveAvatarChoice() {
    const avatar = document.getElementById("avatar-select").value;
    saveAdvancedState({ [userStateKey("avatar")]: avatar });
    awardXp(5, "Profile updated");
}

function setMood(mood) {
    saveAdvancedState({ [userStateKey("mood")]: mood });
    completeDailyQuest("mood");
    loadCompanionHub();
}

function setStudyMode() {
    const mode = document.getElementById("study-mode-select").value;
    saveAdvancedState({ [userStateKey("studyMode")]: mode });
    focusSeconds = mode === "Revision Sprint" ? 15 * 60 : mode === "Chill Reading" ? 20 * 60 : 25 * 60;
    updateFocusTimerDisplay();
    loadCompanionHub();
    showToast(`${mode} mode active`);
}

function renderExamCountdown() {
    const countdown = document.getElementById("examCountdown");
    const countdownText = document.getElementById("examCountdownText");
    const next = getSortedUpcomingEvents(1)[0];
    if (!next) {
        countdown.innerText = "Clear";
        countdownText.innerText = "No upcoming academic event found.";
        return;
    }
    const diff = Math.ceil((new Date(next[0]) - new Date(getDateString(new Date()))) / 86400000);
    countdown.innerText = `${Math.max(0, diff)} days`;
    countdownText.innerText = `${next[1]} on ${next[0]}. Plan calmly, start early.`;
}

function renderQuestBoard() {
    const board = document.getElementById("quest-board");
    const completed = getUserArray(`quests:${getTodayKey()}`);
    board.innerHTML = questTemplates.map((quest) => `
        <div class="quest-item ${completed.includes(quest.id) ? "done" : ""}">
            <div>
                <strong>${quest.title}</strong>
                <p>${quest.reward} point reward</p>
            </div>
            <button onclick="completeDailyQuest('${quest.id}')">${completed.includes(quest.id) ? "Done" : "Claim"}</button>
        </div>
    `).join("");
}

function renderAchievements() {
    const board = document.getElementById("achievement-board");
    const state = loadAdvancedState();
    const xp = Number(state[userStateKey("xp")] || 0);
    const model = getReadinessModel();
    const flashcards = getUserArray("flashcards");
    const streakDays = getUserArray("streakDays");
    const achievements = [
        { title: "First Check-In", unlocked: xp > 0 },
        { title: "Consistent Scholar", unlocked: xp >= 200 },
        { title: "Attendance Guardian", unlocked: (model.summary.attendanceAverage || 0) >= 90 },
        { title: "Flashcard Crafter", unlocked: flashcards.length >= 3 },
        { title: "Streak Starter", unlocked: streakDays.length >= 3 },
        { title: "Exam Boss", unlocked: (model.summary.average || 0) >= 85 }
    ];
    board.innerHTML = achievements.map((item) => `
        <div class="achievement ${item.unlocked ? "unlocked" : ""}">
            <strong>${item.unlocked ? "Unlocked" : "Locked"}</strong>
            <p>${item.title}</p>
        </div>
    `).join("");
}

function addFlashcard() {
    const input = document.getElementById("flashcard-topic");
    const topic = input.value.trim();
    if (!topic) {
        showToast("Enter a flashcard topic");
        return;
    }
    const cards = getUserArray("flashcards");
    cards.unshift({ id: Date.now(), front: topic, back: `Explain ${topic} in your own words, then test yourself once.` });
    setUserArray("flashcards", cards.slice(0, 8));
    input.value = "";
    completeDailyQuest("flashcard");
    renderFlashcards();
}

function renderFlashcards() {
    const deck = document.getElementById("flashcard-deck");
    const cards = getUserArray("flashcards");
    deck.innerHTML = cards.length ? cards.map((card) => `
        <button class="flashcard" onclick="this.classList.toggle('flipped')">
            <span>${card.front}</span>
            <strong>${card.back}</strong>
        </button>
    `).join("") : `<div class="empty-state"><h4>No flashcards yet</h4><p>Add one topic to start quick revision.</p></div>`;
}

function startMemoryGame() {
    const source = subjects.length ? subjects : ["Math", "Science", "English", "Computer"];
    activeMemoryCards = source.slice(0, 4).flatMap((subject) => [subject, subject]).sort(() => Math.random() - 0.5)
        .map((value, index) => ({ value, index, open: false, matched: false }));
    renderMemoryGame();
}

function renderMemoryGame() {
    const board = document.getElementById("memory-game");
    if (!activeMemoryCards.length) startMemoryGame();
    board.innerHTML = activeMemoryCards.map((card) => `
        <button class="${card.open || card.matched ? "open" : ""}" onclick="flipMemoryCard(${card.index})">
            ${card.open || card.matched ? card.value : "?"}
        </button>
    `).join("");
}

function flipMemoryCard(index) {
    const card = activeMemoryCards.find((item) => item.index === index);
    if (!card || card.matched) return;
    card.open = true;
    const openCards = activeMemoryCards.filter((item) => item.open && !item.matched);
    if (openCards.length === 2) {
        if (openCards[0].value === openCards[1].value) {
            openCards.forEach((item) => item.matched = true);
            awardXp(8, "Memory pair matched");
        } else {
            setTimeout(() => {
                openCards.forEach((item) => item.open = false);
                renderMemoryGame();
            }, 650);
        }
    }
    renderMemoryGame();
}

function startStudyBattle() {
    activeBattle = { index: 0, score: 0 };
    completeDailyQuest("battle");
    renderStudyBattle();
}

function renderStudyBattle() {
    const arena = document.getElementById("battle-arena");
    if (!activeBattle) {
        arena.innerHTML = `<div class="empty-state"><h4>Quiz ready</h4><p>Start a timed quiz and earn points for correct answers.</p></div>`;
        return;
    }
    const question = battleQuestions[activeBattle.index];
    if (!question) {
        const finalScore = activeBattle.score;
        arena.innerHTML = `<div class="battle-result"><strong>${activeBattle.score}/${battleQuestions.length}</strong><p>Quiz complete. Your points have been updated.</p></div>`;
        activeBattle = null;
        awardXp(finalScore * 10, "Quiz score");
        return;
    }
    arena.innerHTML = `
        <div class="battle-question">
            <strong>${question.q}</strong>
            <div class="chip-row">
                ${question.options.map((option) => `<button onclick="answerBattle('${option.replace(/'/g, "\\'")}')">${option}</button>`).join("")}
            </div>
        </div>
    `;
}

function answerBattle(answer) {
    const question = battleQuestions[activeBattle.index];
    if (answer === question.answer) activeBattle.score += 1;
    activeBattle.index += 1;
    renderStudyBattle();
}

function renderSmartTimetable() {
    const table = document.getElementById("smart-timetable");
    const model = getReadinessModel();
    const weakSubject = model.lowestGrade?.[0] || model.weakestAttendance?.[0] || subjects[0] || "Core subject";
    const nextEvent = getSortedUpcomingEvents(1)[0]?.[1] || "upcoming work";
    const plan = [
        `10 min: Review announcements and ${nextEvent}.`,
        `25 min: Focus session on ${weakSubject}.`,
        "8 min: Create or revise flashcards.",
        "5 min: Check daily tasks and log mood."
    ];
    table.innerHTML = plan.map((item) => `<div class="task-item"><span class="task-bullet"></span><p>${item}</p></div>`).join("");
}

function renderLeaderboard() {
    const board = document.getElementById("leaderboard");
    const rows = Object.keys(studentData).map((username) => {
        const average = calculateAverage(grades[username] || {}) || 0;
        const attendanceAvg = calculateAttendanceAverage(attendance[username] || {}) || 0;
        const xp = Number(loadAdvancedState()[`${username}:xp`] || 0);
        return { username, score: Math.round(average + attendanceAvg + xp / 10) };
    }).sort((a, b) => b.score - a.score);
    board.innerHTML = rows.map((row, index) => `
        <div class="leader-row ${row.username === currentUser ? "active" : ""}">
            <strong>#${index + 1} ${row.username}</strong>
            <span>${row.score} pts</span>
        </div>
    `).join("");
}

function renderStreakCalendar() {
    const box = document.getElementById("streak-calendar");
    const days = new Set(getUserArray("streakDays"));
    const today = new Date();
    const cells = Array.from({ length: 14 }, (_, index) => {
        const day = new Date(today);
        day.setDate(today.getDate() - (13 - index));
        const key = getDateString(day);
        return `<span class="${days.has(key) ? "hot" : ""}" title="${key}"></span>`;
    });
    box.innerHTML = `<p>${days.size} active study days logged</p><div>${cells.join("")}</div>`;
}

function renderMotivationFeed() {
    const feed = document.getElementById("motivation-feed");
    const model = getReadinessModel();
    const lines = [
        model.nextAction,
        "Small daily wins beat last-minute panic.",
        "Your future self loves boring consistency.",
        "One clean focus session can change the whole day."
    ];
    feed.innerHTML = `<strong>Motivation Pulse</strong><p>${lines[Math.floor(Date.now() / 60000) % lines.length]}</p>`;
}

function renderGuardianSummary() {
    const box = document.getElementById("guardian-summary");
    const model = getReadinessModel();
    box.innerHTML = `
        <strong>Guardian Summary</strong>
        <p>Average: ${model.summary.average !== null ? model.summary.average.toFixed(1) + "%" : "Pending"}</p>
        <p>Attendance: ${model.summary.attendanceAverage !== null ? model.summary.attendanceAverage.toFixed(1) + "%" : "Pending"}</p>
        <p>Recommended support: ${model.nextAction}</p>
    `;
}

function setPortalSkin(name, silent = false) {
    const skin = skinThemes[name] || skinThemes.cyber;
    Object.entries(skin).forEach(([key, value]) => document.documentElement.style.setProperty(`--${key}`, value));
    saveAdvancedState({ skin: name });
    if (!silent) showToast(`${name} skin applied`);
}

function saveLearningGoal() {
    const goalInput = document.getElementById("goal-input");
    const goal = Math.max(1, Math.min(100, Number(goalInput?.value || 0)));
    if (!goal) {
        showToast("Enter a target average");
        return;
    }
    saveAdvancedState({ [`${currentUser}:goal`]: goal });
    loadQuantumLab();
    showToast("Learning goal locked");
}

function runGradeSimulation() {
    const rawScore = document.getElementById("simulation-score")?.value;
    if (rawScore === "") {
        showToast("Enter a score to estimate");
        return;
    }
    const score = Math.max(0, Math.min(100, Number(rawScore)));
    const currentGrades = getNumericGrades(grades[currentUser] || {});
    const nextAverage = [...currentGrades, score].reduce((sum, item) => sum + item, 0) / Math.max(1, currentGrades.length + 1);
    document.getElementById("simulationResult").innerText = `${nextAverage.toFixed(1)}%`;
    document.getElementById("simulationInsight").innerText = currentGrades.length ?
        `A ${score}% next score would move your average to ${nextAverage.toFixed(1)}%.` :
        `Your first published score would initialize your average at ${score}%.`;
}

function updateFocusTimerDisplay() {
    const timer = document.getElementById("focusTimer");
    if (!timer) return;
    const minutes = String(Math.floor(focusSeconds / 60)).padStart(2, "0");
    const seconds = String(focusSeconds % 60).padStart(2, "0");
    timer.innerText = `${minutes}:${seconds}`;
}

function startFocusTimer() {
    if (focusTimerId) return;
    completeDailyQuest("focus");
    focusTimerId = setInterval(() => {
        focusSeconds -= 1;
        updateFocusTimerDisplay();
        if (focusSeconds <= 0) {
            pauseFocusTimer();
            focusSeconds = 25 * 60;
            updateFocusTimerDisplay();
            showToast("Focus session complete");
            triggerSmartNotification("Focus session complete", "Great work. Log a short recap before switching tasks.");
        }
    }, 1000);
    loadQuantumLab();
    showToast("Focus timer started");
}

function pauseFocusTimer() {
    clearInterval(focusTimerId);
    focusTimerId = null;
    loadQuantumLab();
}

function resetFocusTimer() {
    pauseFocusTimer();
    focusSeconds = 25 * 60;
    updateFocusTimerDisplay();
    showToast("Focus timer reset");
}

function startVoiceCommand() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const voiceStatus = document.getElementById("voiceStatus");
    if (!SpeechRecognition) {
        if (voiceStatus) voiceStatus.innerText = "Unavailable";
        showToast("Voice recognition is not supported in this browser");
        return;
    }

    recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.onstart = () => {
        if (voiceStatus) voiceStatus.innerText = "Listening";
    };
    recognition.onresult = (event) => {
        const command = event.results[0][0].transcript.toLowerCase();
        if (voiceStatus) voiceStatus.innerText = command;
        runVoiceCommand(command);
    };
    recognition.onerror = () => {
        if (voiceStatus) voiceStatus.innerText = "Error";
        showToast("Voice command failed");
    };
    recognition.onend = () => {
        if (voiceStatus && voiceStatus.innerText === "Listening") voiceStatus.innerText = "Standby";
    };
    recognition.start();
}

function runVoiceCommand(command) {
    if (command.includes("grade")) routeToSection("grades");
    else if (command.includes("calendar") || command.includes("schedule")) routeToSection("calendar");
    else if (command.includes("attendance")) routeToSection("attendance");
    else if (command.includes("profile")) routeToSection("profile");
    else if (command.includes("copilot") || command.includes("assistant")) openCopilot();
    else if (command.includes("analytics")) openAnalyticsConsole();
    else if (command.includes("export")) exportPortalData();
    else openCommandPalette();
    showToast(`Voice command: ${command}`);
}

async function triggerSmartNotification(title = "Academic Portal", body = null) {
    const model = currentRole === "student" ? getReadinessModel() : null;
    const message = body || (model ? model.nextAction : "Your portal is ready.");
    if (!("Notification" in window)) {
        showToast(message);
        return;
    }
    if (Notification.permission === "default") {
        await Notification.requestPermission();
    }
    if (Notification.permission === "granted") {
        new Notification(title, { body: message });
    }
    showToast(message);
}

function openAnalyticsConsole() {
    const modal = document.getElementById("analytics-console");
    const content = document.getElementById("analytics-content");
    if (!modal || !content) return;

    const model = currentRole === "student" ? getReadinessModel() : null;
    const allGradeValues = Object.values(grades).flatMap((studentGrades) => getNumericGrades(studentGrades));
    const classAverage = allGradeValues.length ? allGradeValues.reduce((sum, item) => sum + item, 0) / allGradeValues.length : 0;
    const attendanceValues = Object.values(attendance)
        .map((studentAttendance) => calculateAttendanceAverage(studentAttendance))
        .filter((value) => value !== null);
    const attendanceAverageValue = attendanceValues.length ? attendanceValues.reduce((sum, item) => sum + item, 0) / attendanceValues.length : 0;

    const analytics = currentRole === "student" && model ? [
        ["Readiness", `${model.readiness}%`, "Weighted from grades, attendance, and calendar load"],
        ["Risk", `${model.risk}%`, model.risk > 40 ? "Needs intervention" : "Controlled"],
        ["Lowest Grade", model.lowestGrade ? `${model.lowestGrade[0]} ${model.lowestGrade[1]}%` : "None", "Academic weak point"],
        ["Attendance Pressure", model.weakestAttendance ? `${model.weakestAttendance[0]} ${model.weakestAttendance[1].rate}%` : "None", "Presence weak point"],
        ["Next Action", model.nextAction, "Based on current records"]
    ] : [
        ["Students", Object.keys(studentData).length, "Registered learners"],
        ["Subjects", subjects.length, "Tracked learning tracks"],
        ["Class Average", `${classAverage.toFixed(1)}%`, "Across all published marks"],
        ["Attendance Average", `${attendanceAverageValue.toFixed(1)}%`, "Across all attendance records"],
        ["Announcements", announcements.length, "Published updates"]
    ];

    content.innerHTML = analytics.map(([label, value, detail]) => `
        <div class="analytics-tile">
            <span>${label}</span>
            <strong>${value}</strong>
            <p>${detail}</p>
        </div>
    `).join("");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
}

function closeAnalyticsConsole() {
    const modal = document.getElementById("analytics-console");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
}

function getStudentStatusLabel(summary) {
    if (summary.average !== null && summary.attendanceAverage !== null) {
        if (summary.average >= 85 && summary.attendanceAverage >= 90) return "Excellent progress";
        if (summary.average >= 70 && summary.attendanceAverage >= 80) return "On track";
        return "Needs attention";
    }

    if (summary.subjectsDone || summary.attendanceSubjects) {
        return "Building momentum";
    }

    return "Ready to start";
}

function loadAdminOverview() {
    const adminTotalStudents = document.getElementById("adminTotalStudents");
    if (!adminTotalStudents) return;

    document.getElementById("adminTotalStudents").innerText = adminMeta.studentCount || Object.keys(studentData).length;
    document.getElementById("adminTotalAdmins").innerText = adminMeta.adminCount || 0;
    document.getElementById("adminTotalEvents").innerText = adminMeta.eventCount || eventRecords.length;

    const focusItems = [
        `${adminMeta.studentCount || Object.keys(studentData).length} student accounts are currently active in the portal.`,
        `${subjects.length} subjects are available for grades and attendance tracking.`,
        getSortedUpcomingEvents(1).length ? `Next calendar item: ${getSortedUpcomingEvents(1)[0][1]}.` : "No upcoming calendar items are scheduled.",
        announcements.length ? `Latest announcement: ${announcements[0].title}.` : "No announcements have been posted yet."
    ];

    document.getElementById("admin-focus-list").innerHTML = focusItems.map((item) => `
        <div class="task-item">
            <span class="task-bullet"></span>
            <p>${item}</p>
        </div>
    `).join("");

    document.getElementById("admin-overview-announcements").innerHTML = announcements.slice(0, 4).map((ann) => `
        <div class="feed-item">
            <strong>${ann.title}</strong>
            <p>${ann.content}</p>
            <small>${ann.date}</small>
        </div>
    `).join("") || `<div class="empty-state"><h4>No announcements</h4><p>Share updates with students from the announcements tab.</p></div>`;

    document.getElementById("admin-overview-events").innerHTML = getSortedUpcomingEvents(5).map(([eventDate, title]) => `
        <div class="feed-item">
            <strong>${title}</strong>
            <p>${eventDate}</p>
        </div>
    `).join("") || `<div class="empty-state"><h4>No events</h4><p>Calendar items will appear here after publishing.</p></div>`;
}

function loadAdminProfile() {
    const profile = currentProfile.username ? currentProfile : {
        username: currentUser,
        registrationDate: null,
        lastLogin: null
    };
    const adminProfileUsername = document.getElementById("admin-profile-username");
    if (!adminProfileUsername) return;

    adminProfileUsername.innerText = currentUser || "Admin";
    document.getElementById("admin-profile-role").innerText = "Administrator";
    document.getElementById("admin-profile-created").innerText = formatDate(profile.registrationDate);
    document.getElementById("admin-profile-last-login").innerText = formatDateTime(profile.lastLogin);
    document.getElementById("admin-profile-summary").innerHTML = `
        <div class="insight-item">
            <strong>Managed students</strong>
            <p>${adminMeta.studentCount || Object.keys(studentData).length} student accounts</p>
        </div>
        <div class="insight-item">
            <strong>Published announcements</strong>
            <p>${announcements.length} updates shared</p>
        </div>
        <div class="insight-item">
            <strong>Calendar coverage</strong>
            <p>${eventRecords.length} total dates, including seeded Indian festivals and school programs for 2026.</p>
        </div>
    `;
}

function renderStudentGradesTable() {
    const table = document.getElementById("student-grades-table");
    if (!table) return;

    const studentNames = Object.keys(studentData);
    if (!studentNames.length) {
        table.innerHTML = `<div class="empty-state"><h4>No students registered yet</h4><p>Once students sign up, records will appear here.</p></div>`;
        return;
    }

    const allGradeValues = Object.values(grades).flatMap((studentGrades) => getNumericGrades(studentGrades));
    const classAverage = allGradeValues.length ? (allGradeValues.reduce((sum, grade) => sum + grade, 0) / allGradeValues.length).toFixed(1) : "0.0";
    const attendanceValues = Object.values(attendance)
        .map((studentAttendance) => calculateAttendanceAverage(studentAttendance))
        .filter((value) => value !== null);
    const attendanceAverageValue = attendanceValues.length ? (attendanceValues.reduce((sum, value) => sum + value, 0) / attendanceValues.length).toFixed(1) : "0.0";

    let cardsHtml = `
        <div class="grades-overview-grid">
            <div class="stat-panel accent-blue">
                <span class="stat-label">Students</span>
                <strong>${studentNames.length}</strong>
                <small>Active learner records</small>
            </div>
            <div class="stat-panel accent-gold">
                <span class="stat-label">Subjects</span>
                <strong>${subjects.length}</strong>
                <small>Available learning tracks</small>
            </div>
            <div class="stat-panel accent-green">
                <span class="stat-label">Class Average</span>
                <strong>${classAverage}%</strong>
                <small>Across submitted marks</small>
            </div>
            <div class="stat-panel accent-pink">
                <span class="stat-label">Attendance Avg</span>
                <strong>${attendanceAverageValue}%</strong>
                <small>Presence across classes</small>
            </div>
        </div>
        <div class="student-grade-cards">
    `;

    studentNames.forEach((username) => {
        const student = studentData[username];
        const studentGrades = grades[username] || {};
        const studentAttendance = attendance[username] || {};
        const average = calculateAverage(studentGrades);
        const attendanceAverageForStudent = calculateAttendanceAverage(studentAttendance);
        const gradeEntries = Object.entries(studentGrades);

        cardsHtml += `
            <article class="student-grade-card">
                <div class="student-grade-card-top">
                    <div class="student-avatar">${student.username.charAt(0).toUpperCase()}</div>
                    <div>
                        <h4>${student.username}</h4>
                        <p>Registered ${formatDate(student.registrationDate)}</p>
                    </div>
                </div>
                <div class="student-meta">
                    <span>Last login: ${formatDateTime(student.lastLogin)}</span>
                    <span>${average !== null ? average.toFixed(1) + "% avg" : "Awaiting marks"}</span>
                    <span>${attendanceAverageForStudent !== null ? attendanceAverageForStudent.toFixed(1) + "% attendance" : "No attendance yet"}</span>
                </div>
                <div class="student-grade-chip-row">
                    ${gradeEntries.length ? gradeEntries.map(([subject, grade]) => `
                        <div class="grade-chip ${getGradeTone(Number(grade))}">
                            <span>${subject}</span>
                            <strong>${grade}</strong>
                        </div>
                    `).join("") : `<p class="muted-text">No grades assigned yet.</p>`}
                </div>
                <div class="student-card-actions">
                    <button onclick="editStudentGrades('${username}')" class="mini-btn">Edit Records</button>
                    <button onclick="deleteStudent('${username}')" class="mini-btn danger-btn">Delete</button>
                </div>
            </article>
        `;
    });
    cardsHtml += `</div>`;

    let tableHtml = `
        <div class="table-shell">
            <table class="grades-table">
                <thead>
                    <tr>
                        <th>Student</th>
                        <th>Average</th>
                        <th>Attendance</th>
                        <th>Last Login</th>
    `;

    subjects.forEach((subject) => {
        tableHtml += `<th>${subject}</th>`;
    });

    tableHtml += `<th>Actions</th></tr></thead><tbody>`;

    studentNames.forEach((username) => {
        const average = calculateAverage(grades[username] || {});
        const studentAttendanceAverage = calculateAttendanceAverage(attendance[username] || {});
        tableHtml += `
            <tr>
                <td><strong>${username}</strong></td>
                <td>${average !== null ? average.toFixed(1) + "%" : "-"}</td>
                <td>${studentAttendanceAverage !== null ? studentAttendanceAverage.toFixed(1) + "%" : "-"}</td>
                <td>${formatDateTime(studentData[username].lastLogin)}</td>
        `;

        subjects.forEach((subject) => {
            const grade = grades[username] && grades[username][subject] !== undefined ? grades[username][subject] : "-";
            const badgeClass = grade === "-" ? "neutral" : getGradeTone(Number(grade));
            tableHtml += `<td><span class="table-grade-badge ${badgeClass}">${grade}</span></td>`;
        });

        tableHtml += `
                <td>
                    <button onclick="editStudentGrades('${username}')" class="mini-btn">Edit</button>
                    <button onclick="deleteStudent('${username}')" class="mini-btn danger-btn">Delete</button>
                </td>
            </tr>
        `;
    });

    tableHtml += `</tbody></table></div>`;
    table.innerHTML = cardsHtml + tableHtml;
}

function renderAttendanceAdminList() {
    if (!attendanceAdminList) return;

    const rows = Object.keys(studentData).map((username) => {
        const avg = calculateAttendanceAverage(attendance[username] || {});
        return `
            <div class="attendance-admin-card">
                <div>
                    <strong>${username}</strong>
                    <p>${avg !== null ? avg.toFixed(1) + "% average attendance" : "No attendance recorded"}</p>
                </div>
                <span class="grade-badge ${avg !== null ? getAttendanceTone(avg) : "neutral"}">
                    ${avg !== null ? getAttendanceLabel(avg) : "Pending"}
                </span>
            </div>
        `;
    }).join("");

    attendanceAdminList.innerHTML = rows || `<div class="empty-state"><h4>No attendance yet</h4><p>Start recording presence by subject.</p></div>`;
}

function editStudentGrades(username) {
    studentSelect.value = username;
    attendanceStudentSelect.value = username;
    document.querySelector(".grades-section").scrollIntoView({ behavior: "smooth" });
}

async function deleteStudent(username) {
    if (!confirm(`Delete student ${username}? This will remove grades and attendance too.`)) {
        return;
    }

    try {
        await apiRequest(`/students/${encodeURIComponent(username)}`, { method: "DELETE" });
        await refreshAppState();
        populateStudentSelect();
        populateAttendanceSelectors();
        renderStudentGradesTable();
        renderAttendanceAdminList();
        loadAdminOverview();
        loadAdminProfile();
        showToast("Student deleted");
    } catch (error) {
        showToast(error.message);
    }
}

function loadStudentGrades() {
    const gradesList = document.getElementById("grades-list");
    const studentGrades = grades[currentUser] || {};
    const gradeEntries = Object.entries(studentGrades);
    const average = calculateAverage(studentGrades);
    const numericGrades = getNumericGrades(studentGrades);
    const bestScore = numericGrades.length ? Math.max(...numericGrades) : null;

    if (!gradeEntries.length) {
        gradesList.innerHTML = `
            <div class="empty-state">
                <h4>No grades available yet</h4>
                <p>Your marks will appear here as soon as teachers publish them.</p>
            </div>
            <p class="grades-note">Consistency matters more than perfection. Keep building your progress.</p>
        `;
        return;
    }

    gradesList.innerHTML = `
        <div class="student-grade-summary">
            <div class="stat-panel accent-blue">
                <span class="stat-label">Average Score</span>
                <strong>${average !== null ? average.toFixed(1) : "0.0"}%</strong>
                <small>Your overall performance</small>
            </div>
            <div class="stat-panel accent-green">
                <span class="stat-label">Completed Subjects</span>
                <strong>${gradeEntries.length}</strong>
                <small>Subjects with published marks</small>
            </div>
            <div class="stat-panel accent-gold">
                <span class="stat-label">Top Score</span>
                <strong>${bestScore !== null ? bestScore + "%" : "-"}</strong>
                <small>Your best subject result</small>
            </div>
        </div>
        <div class="grade-card-grid">
            ${gradeEntries.map(([subject, grade]) => {
                const safeGrade = Number(grade);
                const tone = getGradeTone(safeGrade);
                return `
                    <article class="grade-card ${tone}">
                        <div class="grade-card-header">
                            <div>
                                <p class="grade-subject-label">Subject</p>
                                <h3>${subject}</h3>
                            </div>
                            <span class="grade-badge ${tone}">${getGradeLabel(safeGrade)}</span>
                        </div>
                        <div class="grade-score-row">
                            <strong>${grade}%</strong>
                            <span>${safeGrade}/100</span>
                        </div>
                        <div class="grade-progress-track">
                            <div class="grade-progress-fill ${tone}" style="width: ${Math.max(8, Math.min(safeGrade, 100))}%"></div>
                        </div>
                    </article>
                `;
            }).join("")}
        </div>
        <p class="grades-note">Consistency matters more than perfection. Keep building your progress.</p>
    `;
}

function loadAttendance() {
    const attendanceList = document.getElementById("attendance-list");
    const studentAttendance = attendance[currentUser] || {};
    const attendanceEntries = Object.entries(studentAttendance);
    const attendanceAverage = calculateAttendanceAverage(studentAttendance);
    const totalClasses = attendanceEntries.reduce((sum, [, entry]) => sum + (Number(entry.classesHeld) || 0), 0);

    if (!attendanceEntries.length) {
        attendanceList.innerHTML = `
            <div class="empty-state">
                <h4>No attendance records yet</h4>
                <p>Your class attendance will appear here after the first update.</p>
            </div>
        `;
        return;
    }

    attendanceList.innerHTML = `
        <div class="student-grade-summary">
            <div class="stat-panel accent-blue">
                <span class="stat-label">Overall Attendance</span>
                <strong>${attendanceAverage !== null ? attendanceAverage.toFixed(1) : "0.0"}%</strong>
                <small>Across tracked subjects</small>
            </div>
            <div class="stat-panel accent-green">
                <span class="stat-label">Classes Held</span>
                <strong>${totalClasses}</strong>
                <small>Total sessions recorded</small>
            </div>
            <div class="stat-panel accent-gold">
                <span class="stat-label">Target Status</span>
                <strong>${attendanceAverage !== null ? getAttendanceLabel(attendanceAverage) : "Pending"}</strong>
                <small>Based on your current trend</small>
            </div>
        </div>
        <div class="attendance-grid">
            ${attendanceEntries.map(([subject, entry]) => {
                const tone = getAttendanceTone(Number(entry.rate));
                return `
                    <article class="attendance-card ${tone}">
                        <div class="grade-card-header">
                            <div>
                                <p class="grade-subject-label">Subject</p>
                                <h3>${subject}</h3>
                            </div>
                            <span class="grade-badge ${tone}">${getAttendanceLabel(Number(entry.rate))}</span>
                        </div>
                        <div class="grade-score-row">
                            <strong>${entry.rate}%</strong>
                            <span>${entry.classesHeld || 0} classes held</span>
                        </div>
                        <div class="grade-progress-track">
                            <div class="grade-progress-fill ${tone}" style="width: ${Math.max(8, Math.min(Number(entry.rate), 100))}%"></div>
                        </div>
                        <p class="attendance-meta">Updated ${formatDateTime(entry.updatedAt)}</p>
                    </article>
                `;
            }).join("")}
        </div>
    `;
}

function loadProfile() {
    const profile = currentProfile.username ? currentProfile : {};
    const gradeAverage = calculateAverage(grades[currentUser] || {});
    const attendanceAverage = calculateAttendanceAverage(attendance[currentUser] || {});

    document.getElementById("profile-username").innerText = currentUser || "Guest";
    document.getElementById("profile-role").innerText = currentRole ? currentRole.charAt(0).toUpperCase() + currentRole.slice(1) : "Unknown";
    document.getElementById("profile-created").innerText = formatDate(profile.registrationDate);
    document.getElementById("profile-last-login").innerText = formatDateTime(profile.lastLogin);
    document.getElementById("profile-summary").innerHTML = `
        <div class="insight-item">
            <strong>Grade average</strong>
            <p>${gradeAverage !== null ? gradeAverage.toFixed(1) + "%" : "No marks published yet"}</p>
        </div>
        <div class="insight-item">
            <strong>Attendance</strong>
            <p>${attendanceAverage !== null ? attendanceAverage.toFixed(1) + "%" : "No attendance records yet"}</p>
        </div>
        <div class="insight-item">
            <strong>Upcoming events</strong>
            <p>${getSortedUpcomingEvents(2).length ? getSortedUpcomingEvents(2).map((item) => item[1]).join(", ") : "No upcoming events right now"}</p>
        </div>
    `;
}

function editProfile() {
    showToast("Profile editing can be added next");
}

logoutBtn.onclick = async () => {
    try {
        if (authToken) {
            await apiRequest("/auth/logout", { method: "POST" });
        }
    } catch (error) {
        // Best-effort logout even if the saved session is already gone.
    }

    clearToken();
    currentRole = "";
    currentUser = "";
    setLoggedOutView();
    showToast("Logged out");
};

function renderCalendar() {
    daysContainer.innerHTML = "";
    const month = date.getMonth();
    const year = date.getFullYear();
    monthYearText.innerText = `${new Intl.DateTimeFormat("en-US", { month: "long" }).format(date)} ${year}`;

    const firstDayIndex = new Date(year, month, 1).getDay();
    const lastDay = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDayIndex; i++) {
        daysContainer.innerHTML += `<div></div>`;
    }

    for (let dayNumber = 1; dayNumber <= lastDay; dayNumber++) {
        const dateString = `${year}-${String(month + 1).padStart(2, "0")}-${String(dayNumber).padStart(2, "0")}`;
        const todayStr = getDateString(new Date());
        const day = document.createElement("div");
        day.innerText = dayNumber;
        if (dateString === todayStr) day.classList.add("today");
        if (events[dateString]) day.classList.add("event-day");
        day.onclick = () => {
            eventText.innerHTML = events[dateString] ? `<strong>${dateString}:</strong> ${events[dateString]}` : "No events";
        };
        daysContainer.appendChild(day);
    }

    loadUpcomingEvents();
}

function loadUpcomingEvents() {
    const upcomingList = document.getElementById("upcoming-list");
    const upcoming = getSortedUpcomingEvents(5);
    upcomingList.innerHTML = upcoming.length ?
        upcoming.map(([eventDate, title]) => `<p><strong>${eventDate}:</strong> ${title}</p>`).join("") :
        "<p>No upcoming events</p>";
}

document.getElementById("prev").onclick = () => {
    date.setMonth(date.getMonth() - 1);
    renderCalendar();
};

document.getElementById("next").onclick = () => {
    date.setMonth(date.getMonth() + 1);
    renderCalendar();
};

function checkReminder() {
    const today = getDateString(new Date());
    if (events[today]) {
        showToast("Reminder: " + events[today]);
    }
}

function updateStats() {
    const total = Object.keys(events).length;
    const today = getDateString(new Date());
    const todayCount = events[today] ? 1 : 0;
    const totalAnnouncements = announcements.length;
    const attendanceAverage = currentUser && currentRole === "student" ? calculateAttendanceAverage(attendance[currentUser] || {}) : null;

    document.getElementById("totalEvents").innerText = total;
    document.getElementById("todayEvents").innerText = todayCount;
    document.getElementById("totalAnnouncements").innerText = totalAnnouncements;
    document.getElementById("attendanceRateCard").innerText = attendanceAverage !== null ? `${attendanceAverage.toFixed(1)}%` : "0%";
}

function exportPortalData() {
    const data = loadPortalData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `academic-portal-records-${getDateString(new Date())}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Records exported");
}

function importPortalData(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
        try {
            const imported = JSON.parse(reader.result);
            if (!Array.isArray(imported.users) || !Array.isArray(imported.events)) {
                throw new Error("Invalid records file");
            }
            savePortalData({ ...getDefaultPortalData(), ...imported, sessions: {} });
            clearToken();
            await bootSession();
            showToast("Records imported");
        } catch (error) {
            showToast(error.message || "Import failed");
        } finally {
            event.target.value = "";
        }
    };
    reader.readAsText(file);
}

async function resetPortalData() {
    if (!confirm("Reset all saved portal records?")) return;
    localStorage.removeItem(PORTAL_DATA_KEY);
    localStorage.removeItem(ADVANCED_STATE_KEY);
    clearToken();
    await bootSession();
    showToast("Portal records reset");
}

function loadChart() {
    const ctx = document.getElementById("chart");
    if (!ctx || typeof Chart === "undefined") return;
    if (chart) chart.destroy();

    const summary = currentUser && currentRole === "student" ? getStudentOverviewData(currentUser) : {
        average: 0,
        attendanceAverage: 0,
        progressScore: 0
    };
    const chartLegend = document.getElementById("chartLegend");
    const values = [
        Math.max(0, Number(summary.average || 0)),
        Math.max(0, Number(summary.attendanceAverage || 0)),
        Math.max(0, Number(summary.progressScore || 0))
    ];
    const labels = ["Average Score", "Attendance", "Completion"];
    const colors = ["#00f5d4", "#4cc9f0", "#ffbe0b"];

    if (chartLegend) {
        chartLegend.innerHTML = labels.map((label, index) => `
            <div class="legend-item">
                <span class="legend-dot" style="background:${colors[index]}"></span>
                <div>
                    <strong>${label}</strong>
                    <p>${values[index].toFixed(0)}%</p>
                </div>
            </div>
        `).join("");
    }

    chart = new Chart(ctx, {
        type: "pie",
        data: {
            labels,
            datasets: [{
                label: "Student Snapshot",
                data: values,
                backgroundColor: colors,
                borderColor: "rgba(255,255,255,0.08)",
                borderWidth: 3,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label(context) {
                            return `${context.label}: ${context.raw}%`;
                        }
                    }
                }
            }
        }
    });
}

document.getElementById("fab").onclick = () => {
    openCommandPalette();
};

commandSearch?.addEventListener("input", () => renderCommandResults(commandSearch.value));

commandSearch?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        runCommand(0, commandSearch.value);
    }
});

copilotInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        askCopilot();
    }
});

document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openCommandPalette();
    }
    if (event.key === "Escape") {
        closeCommandPalette();
        closeCopilot();
        closeAnalyticsConsole();
    }
});

window.showRegister = showRegister;
window.backToLogin = backToLogin;
window.registerUser = registerUser;
window.showSection = showSection;
window.showDashboard = showDashboard;
window.showAdminTab = showAdminTab;
window.deleteAnnouncement = deleteAnnouncement;
window.deleteEvent = deleteEvent;
window.deleteSubject = deleteSubject;
window.editStudentGrades = editStudentGrades;
window.deleteStudent = deleteStudent;
window.editProfile = editProfile;
window.openCommandPalette = openCommandPalette;
window.closeCommandPalette = closeCommandPalette;
window.runCommand = runCommand;
window.openCopilot = openCopilot;
window.closeCopilot = closeCopilot;
window.askCopilot = askCopilot;
window.exportPortalData = exportPortalData;
window.importPortalData = importPortalData;
window.resetPortalData = resetPortalData;
window.saveLearningGoal = saveLearningGoal;
window.runGradeSimulation = runGradeSimulation;
window.startFocusTimer = startFocusTimer;
window.pauseFocusTimer = pauseFocusTimer;
window.resetFocusTimer = resetFocusTimer;
window.startVoiceCommand = startVoiceCommand;
window.triggerSmartNotification = triggerSmartNotification;
window.openAnalyticsConsole = openAnalyticsConsole;
window.closeAnalyticsConsole = closeAnalyticsConsole;
window.completeDailyQuest = completeDailyQuest;
window.saveAvatarChoice = saveAvatarChoice;
window.setMood = setMood;
window.setStudyMode = setStudyMode;
window.addFlashcard = addFlashcard;
window.startMemoryGame = startMemoryGame;
window.flipMemoryCard = flipMemoryCard;
window.startStudyBattle = startStudyBattle;
window.answerBattle = answerBattle;
window.setPortalSkin = setPortalSkin;
