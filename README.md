# 🌙 VibeCheck

### Productivity without burnout.

VibeCheck is a modern student productivity and wellbeing web application that helps users understand the relationship between **study habits, sleep, mood, and overall balance**.

Instead of simply encouraging users to study more, VibeCheck analyzes their daily patterns and generates a personalized **Vibe Score**, insights, trends, and recommendations.

> **The goal isn't to work more. It's to work better without burning out.**

---

## ✨ Features

* 📊 **Vibe Score (0–100)** — Understand your daily balance at a glance.
* 📚 **Study Tracking** — Track daily study hours.
* 😴 **Sleep Tracking** — Monitor sleep patterns.
* 🧠 **Mood Tracking** — Record your daily mental vibe.
* 💡 **Smart Insights** — Identify patterns between productivity, sleep, and mood.
* 📈 **Interactive Analytics** — Visualize trends using Chart.js.
* 🕘 **History** — Review, edit, and delete previous check-ins.
* 🎯 **Personal Goals** — Set study, sleep, and mood goals.
* 📅 **Weekly Reports** — See your biggest wins and areas for improvement.
* 💬 **Ask VibeCheck** — Get data-driven responses based on your tracked information.
* 🌙 **Dark Glassmorphism UI** — Modern, responsive, and accessible interface.
* 💾 **Persistent Data** — User data is saved using browser localStorage.
* 📱 **Responsive Design** — Optimized for desktop, tablet, and mobile.

---

## 🖥️ Pages

| Page         | Description                                             |
| ------------ | ------------------------------------------------------- |
| `/login`     | Sign in, sign up, and demo authentication               |
| `/dashboard` | Overview of Vibe Score, statistics, and recommendations |
| `/checkin`   | Daily study, sleep, and mood check-in                   |
| `/analytics` | Charts, trends, and smart insights                      |
| `/history`   | Previous daily check-ins                                |
| `/goals`     | Personal study, sleep, and mood goals                   |
| `/settings`  | Profile, preferences, logout, and data reset            |

---

## 🧠 How the Vibe Score Works

VibeCheck generates a score from **0–100** using several aspects of the user's routine:

* Sleep
* Mood
* Study balance
* Consistency

The system focuses on **balance rather than simply rewarding longer study hours**.

### Score Categories

🟢 **80–100 — Balanced**

Your productivity and recovery patterns are looking healthy.

🟡 **50–79 — Needs Attention**

Some areas of your routine may need improvement.

🔴 **0–49 — Recovery Recommended**

Your recent patterns suggest that rest and recovery should become a priority.

> VibeCheck provides general wellbeing insights and is not a medical or mental health diagnostic tool.

---

## 🛠️ Tech Stack

* **React**
* **Vite**
* **Tailwind CSS**
* **React Router**
* **Lucide React**
* **Chart.js**
* **JavaScript**
* **Browser localStorage**

---

## 📂 Project Structure

```text
vibecheck/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── VibeScoreCard.jsx
│   │   ├── StatCard.jsx
│   │   ├── InsightCard.jsx
│   │   ├── ChartCard.jsx
│   │   ├── HistoryCard.jsx
│   │   └── ...
│   │
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── CheckIn.jsx
│   │   ├── Analytics.jsx
│   │   ├── History.jsx
│   │   ├── Goals.jsx
│   │   └── Settings.jsx
│   │
│   ├── utils/
│   │   ├── vibeScore.js
│   │   └── storage.js
│   │
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── .gitignore
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/vibecheck.git
```

### 2. Enter the project

```bash
cd vibecheck
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

The application will be available at the local development URL shown in your terminal.

---

## 💾 Data Storage

VibeCheck currently uses **browser localStorage** for persistence.

This means:

* Data survives browser refreshes.
* No external database is required.
* Data is stored locally on the user's device.
* Clearing browser data will remove the stored application data.

This architecture is intentionally used for the current frontend prototype.

---

## 🎨 Design Philosophy

VibeCheck uses a mature dark glassmorphism design system built around:

* Deep slate backgrounds
* Electric indigo accents
* Transparent surfaces
* Backdrop blur
* Minimal borders
* Subtle animations
* Responsive layouts

The interface is designed to feel more like a **premium wellness analytics product** than a traditional student tracker.

---

## 🔮 Future Improvements

Potential future versions could include:

* ☁️ Cloud database synchronization
* 🔐 Real authentication
* 🤖 AI-powered personalized insights
* 📱 Progressive Web App support
* 📤 Data export
* 🔔 Smart reminders
* 📊 Advanced long-term analytics
* 💳 Real premium subscriptions
* 🧑‍⚕️ Verified professional wellbeing resources

---

## ⚠️ Disclaimer

VibeCheck is a **wellbeing and productivity tracking project**.

It does not provide medical diagnoses, professional mental health treatment, or clinical recommendations.

---

## 👨‍💻 Project

Built as a portfolio project demonstrating:

* React development
* Responsive UI/UX
* Client-side state management
* Data visualization
* Local data persistence
* Multi-page application architecture
* Product-oriented frontend development

---

### VibeCheck

**Track your habits. Understand your balance. Protect your energy.**

> **Productivity without burnout.**
