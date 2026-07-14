# MoodBite: Mood-Based Recipe Recommendation App

MoodBite is a premium, glassmorphic single-page web application that recommends custom recipes based on your current state of mind. Built with Node.js, Express, SQLite, and Vanilla HTML/CSS/JS.

## Features

- **Secure User Access**: Registration and login with client-side real-time form validation and server-side checks.
- **Bcrypt Password Hashing**: Securely stores hashed user passwords using `bcryptjs`.
- **JWT Session Persistence**: Maintains user login state securely via HttpOnly, Secure, SameSite cookie-based JSON Web Tokens (JWT).
- **Interactive Mood Selector**: Choose from 5 mood states:
  - 😊 **Happy**
  - 😢 **Sad**
  - 😴 **Lazy**
  - ⚡ **Energetic**
  - 💔 **Devastated**
- **Dynamic Theme Shift**: The entire UI changes its ambient glow, gradients, and typography accent colors dynamically to reflect your selected mood.
- **Smart Recipe Recommendation**: Recommends one delicious recipe at a time suitable for your mood.
- **No-Repeat Rotation**: Guarantees recipes will not repeat until all recipes for the selected mood have been shown to the user. Tracks seen history per-user in SQLite database.

---

## Tech Stack

- **Frontend**: Vanilla HTML5, Vanilla CSS3 (custom CSS variables, glassmorphism), Vanilla JavaScript (ES6, Fetch API)
- **Backend**: Node.js, Express.js
- **Database**: SQLite3

---

## Installation & Setup

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ or v20+)
- npm (v9+)

### 1. Clone & Navigate to Workspace
Navigate to the directory containing the project:
```bash
cd D:/ICareer
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Initialize & Seed Database
The SQLite database file `data/recipes.db` will be automatically initialized and seeded with 20 premium recipes (4 recipes per mood category) when starting the server.
Alternatively, you can run the setup script:
```bash
node src/db.js
```

### 4. Start Server
Run the production script:
```bash
npm start
```
Or start the development server with automatic reloading (via Nodemon):
```bash
npm run dev
```

The application will be accessible at: **[http://localhost:3000](http://localhost:3000)**.

---

## Project Structure

```text
├── data/
│   └── recipes.db       # SQLite Database File (auto-generated)
├── public/
│   ├── images/
│   │   └── app_background.png # Generated ambient background
│   ├── app.js           # Frontend single-page app controller
│   ├── index.html       # Single-page HTML interface
│   └── style.css        # Rich CSS design system & dynamic variables
├── src/
│   ├── routes/
│   │   ├── auth.js      # Auth API endpoints (register, login, logout, me)
│   │   └── recipes.js   # Recipe recommendation & rotation logic
│   ├── db.js            # SQLite connection, table schema, & seeds
│   └── server.js        # Main Express.js server entry point
├── package.json         # Node.js manifest & scripts
└── README.md            # Setup and user guide
```

---

## Testing

A comprehensive integration test script is included in the development artifacts to verify core user registration, password hashing, validation logic, and the seen-recipe rotation algorithm.

Run the test suite:
```bash
node src/db.js
node C:/Users/Saad` Mostafa/.gemini/antigravity-ide/brain/c500b48e-4d37-4d57-ae0c-4e477588a6ee/scratch/test_backend.js
```
All assertions verify:
1. Short or invalid email/passwords are successfully rejected.
2. User passwords are correctly hashed and matched.
3. Recipe suggestion does not yield duplicates during the first 4 fetches of a mood.
4. On the 5th fetch, the user's history resets and repeats correctly.
