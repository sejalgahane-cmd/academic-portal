# Academic Portal

A student information system for managing academic records, attendance, announcements, calendar events, and student progress. The project includes a Node backend with JSON-file storage and a browser fallback for simple local use.

## Run

On Windows, you can double-click:

```text
start-backend.bat
```

Or run from a terminal:

```bash
npm start
```

Open:

```text
http://localhost:3000
```

Check the backend API:

```text
http://localhost:3000/api/health
```

The backend stores records in:

```text
data/portal-data.json
```

You can also open `index.html` directly for browser-only testing.

## Sample Accounts

- Admin: `admin` / `admin123`
- Student: `student1` / `student123`
- Student: `amina` / `amina123`
- Student: `rahul` / `rahul123`

Admin registration access code:

```text
portal-admin-2026
```

## Main Files

- `index.html` - application layout
- `style.css` - visual design
- `script.js` - frontend behavior and API calls
- `server.js` - backend API and static file server
- `package.json` - project scripts
- `data/portal-data.json` - saved records after first backend run

## Features

- Student and admin login
- Student registration with protected admin registration
- Academic calendar management
- Announcements
- Subject, grade, and attendance management
- Student dashboard with progress indicators
- Study planning tools, flashcards, timed quiz, and focus timer
- Analytics panel for students and administrators
- Import and export for portal records
