# StudyNest Pro

A responsive student productivity workspace built using **HTML5, CSS3 and Vanilla JavaScript**. No backend, framework, package manager or build step is required.

## Features
- Demo Login / Signup / Logout with per-browser profiles
- Personalized dashboard with academic snapshot
- Study planner: create, edit, delete, complete, search and filter tasks
- Weighted GPA calculator using credit hours and grade points
- Focus room with 25/5/15-minute Pomodoro sessions and focus history
- Weekly focus activity chart and productivity insights
- Five-question quiz with instant feedback and saved score history
- Academic calendar with events and task deadlines
- Achievements / study streak tracking
- Light and dark themes
- JSON export and import backup
- Responsive mobile and desktop layout

## Run locally
1. Download and extract the ZIP.
2. Open `index.html` in a modern browser.
3. Use **Explore with demo account**, or create your own local demo profile.

For the most reliable local development experience, use VS Code Live Server. The project also works as a static GitHub Pages website.

## Publish on GitHub Pages
1. Create a GitHub repository (e.g. `studynest-pro`).
2. Upload all project files and folders, preserving the folder structure.
3. Open **Settings → Pages**.
4. Select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
5. Open the generated Pages URL.

## Important academic limitation
This is a front-end prototype. Login/signup is a **demo authentication flow**, not secure production authentication. Account details and app data are stored in the current browser's `localStorage`. There is no server, database, encrypted password storage, cloud sync or cross-device account access. Do not enter real or sensitive passwords. A static GitHub Pages deployment can be visited by many students, but each visitor's data remains local to their own browser.

## Project structure
- `index.html` — page structure and dialogs
- `css/style.css` — responsive visual design and themes
- `js/app.js` — authentication demo, application logic, data persistence and interactions
- `assets/icons/logo.svg` — project logo
- `PRESENTATION_NOTES.md` — report / presentation preparation
- `ASSET_NOTES.txt` — asset details

## Technology concepts demonstrated
DOM manipulation, event handling, arrays and objects, CRUD operations, filtering, date handling, weighted average calculation, Canvas API chart drawing, JSON serialization, File API, localStorage and responsive CSS.


## Project credit
Founder: Habiba Yousaf

The interface now opens in dark mode with a blue accent palette.
