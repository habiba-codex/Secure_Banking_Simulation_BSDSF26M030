# Secure Bank — Banking Simulation Website

A responsive, front-end banking simulation built with **HTML, CSS, and vanilla JavaScript**. This is an educational semester project demonstrating common banking interface flows.

## Features

- Responsive landing page and dashboard layout
- User registration and login using sample account details
- New demo accounts start with a simulated opening balance of Rs. 5 crore (PKR 50,000,000)
- Account balance display
- Simulated transfers between accounts registered in the same browser
- Simulated water and gas bill payments
- Transaction history and profile/settings screens
- Password/PIN visibility toggle
- Session timeout and logout flow
- Search/navigation interactions

## Technologies

- HTML5
- CSS3 (responsive media queries)
- JavaScript (vanilla)
- Browser `localStorage` for demonstration data
- SVG icons

## Run locally

1. Download or clone this repository.
2. Keep the `assets` folder, `index.html`, `style.css`, and `script.js` in their original relative locations.
3. Open `index.html` in a modern browser.
4. Register two fictional test accounts to try the simulated transfer feature.

No package installation or build step is required.

## Important limitations and safety notice

**This is not a real banking application.** It has no server, backend, database, bank integration, or real payment processing. All account data is stored in the browser's `localStorage` and can be viewed or changed by anyone with access to that browser profile. PINs and other sample details are not protected by production-grade authentication or encryption.

- Do not enter real names, CNIC numbers, PINs, passwords, account numbers, or financial information.
- Use fictional details only.
- Transfers and bill payments only update the local demonstration data.
- The contact form does not send or store messages.
- Clearing browser site data may remove the saved demo accounts and transactions.

A real banking product would require a secure server-side architecture, database, authentication, authorization, encrypted transport, audit logging, fraud controls, and independent security testing. Those capabilities are outside the scope of this front-end project.

## Project structure

```text
secure-bank/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    └── images/
        └── icons/
            └── *.svg
```

## Project purpose

Created as a student project to practice front-end web development, responsive design, DOM manipulation, form validation, and browser-based data handling.
