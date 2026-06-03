# 🎮 PokéGrow

PokéGrow is a gamified life-tracking and habit-building mobile application built with React Native and Expo. By bridging real-world productivity goals with Pokémon evolutionary mechanics and RPG leveling systems, PokéGrow turns daily habits, fitness tasks, study schedules, and creative reflections into an immersive role-playing journey.

---

## 🌟 Key Features

### 👾 1. 18-Type & 3-Frequency Pokémon Database
- **54 Active Roster Companions**: Mapped across all 18 official Pokémon types (Fire, Water, Grass, Electric, etc.) and 3 distinct repeat schedules (Daily 🕒, Weekly 📅, and Long Term 🏆).
- **Dynamic 180-Evolutionary Progression**: Includes 3-stage, 4-stage (Mega Evolution), and 5-stage (Gigantamax/G-Max) evolutionary lines loaded dynamically with official high-fidelity PokéAPI sprite illustrations.
- **Dynamic Evolution Carousel**: A horizontal scrolling progression dashboard allowing trainers to preview next forms, custom unlock conditions, and required XP.

### 🎭 2. Pokémon Mood & Reflection mascots
- **Mascot Speech Cards**: Iconic companion owl **Rowlet** welcomes you dynamically based on your custom profile name, delivering coaching recommendations.
- **Dynamic Emotion States**: Bounces happily when all active goals are checked off, warns you if your streaks are in danger past 9:00 PM, and encourages high streaks.
- **Daily Reflection Mascot**: Chooses a unique guide daily (Eevee, Dratini, Charmander) to assist you with structured reflections.

### 🥇 3. RPG Trainer Leveling (1-100) & Perks Dashboard
- **Progressive Level Formula**: Utilizes the canonical RPG progression curve $50 \times \text{Level} \times (\text{Level} + 1)$ from Level 1 up to Master Level 100.
- **Milestone Buff Items**: Unlock specialized Pokémon items (Exp. Share, Shiny Charm, Lucky Egg, Lucky Punch) at every 10-level milestone to gain passive bonuses.

### 🏆 4. Regional Gym Badges Museum
- **15 Canonical SVG Badges**: Boulder, Cascade, Thunder, Rainbow, Soul, Marsh, Volcano, Earth, Zephyr, and more.
- **Milestone Evaluation**: Scans milestones ( streaks, completed goals count, total journals written) to award regional badges in a custom glowing museum frame.

### ⚔️ 5. Legendary Rivals & Support Companions
- **Rival battles**: Pit your best party companions against Cynthia's Garchomp, Steven's Metagross, or Red's Charizard in a battle arena.
- **Active Challenges**: Legendary trainers issue weekly challenges on your Home Screen to unlock legendary companions (Mew, Dialga, Giratina, Arceus).

### 📓 6. Structured Reflection Journal
- **Ratings and Emojis**: Rate your productivity from 1-10 with dynamically colored indicator badges.
- **JSON Serialization**: Structured JSON logs are saved directly inside the Supabase client without requiring structural migrations.

---

## 🛠️ Technical Architecture

- **Frontend**: React Native, Expo, React Navigation, React Native Safe Area Context
- **State Management**: Zustand (State hydration, persistent local fallbacks)
- **Database Client**: Supabase Client (Live synchronization)
- **Notifications**: Expo Push Notifications integrated with platform-specific HTML5 web fallbacks.
- **Aesthetic**: Obsidian-glassmorphism dark palette (`#050508`), high-fidelity HSL accents, delicate glowing outline borders, and typography powered by the Nunito font family.

---

## 📂 Code Structure

```text
├── assets/                  # App icon, custom splashes, and SVG graphics
├── components/              # Shared UI components (BadgeToast, WeeklyReport, WeeklyToast)
│   └── badges/              # 15 Gym Badges high-fidelity SVG drawings
├── constants/               # Color tokens, quotes, calendar tables, and Pokemon details
│   ├── colors.js            # Obsidian palettes and area colors
│   ├── moods.js             # Speech prompts and mood states
│   └── pokemon.js           # 18-type progression chains data
├── lib/                     # Utilities (checkBadgeUnlocks, supabase client, notifications)
├── screens/                 # Main layout screen tabs
│   ├── HomeScreen.jsx       # Mascot greeting, stats overview, and goal checklists
│   ├── GoalsScreen.jsx      # Creation control dashboard and recurrence filters
│   ├── PokedexScreen.jsx    # Evolution swiper carousel and Custom renaming modal
│   ├── SidequestScreen.jsx  # Moving checklists segment switches
│   ├── JournalScreen.jsx    # Reflected editor tiles, ratings inputs, and logs feed
│   └── ProfileScreen.jsx    # Trainer card progress bar, Perks grid, and Badge museum
├── store/                   # Zustand central store bindings and background sync actions
└── App.js                   # Application main gateway and Navigation Container
```

---

## 🚀 Getting Started

### 📋 Prerequisites
Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v16 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Expo CLI](https://docs.expo.dev/get-started/installation/)

### 📦 Installation
1. Clone the repository and navigate to the project directory:
   ```bash
   cd Pokegrow
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### 🏃 Running the Application
To launch the project in development mode:
- **Web Platform**:
  ```bash
  npx expo start --web
  ```
- **Android/iOS emulator**:
  ```bash
  npx expo start
  ```
