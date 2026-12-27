<p align="center">
  🌈 RANGVERSE — 7 Games. 7 Colours. 1 Beautiful Holi Celebration.
</p>

**RANGVERSE** is an interactive, Holi-themed educational adventure that combines seven exciting games with cultural storytelling to help players explore the history, traditions and significance of Holi.

🌐 **Live Game:** https://rangverse-game-hackathon-umber.vercel.app/

💻 **GitHub Repository:** https://github.com/26eu02171/rangverse_game_hackathon

---

## 1. Project Overview and Objectives

### Project Overview

Festivals are an important part of India's cultural heritage. However, people may participate in celebrations without fully understanding the stories, traditions and cultural significance behind them.

RANGVERSE aims to make cultural learning more engaging by combining gaming with interactive storytelling.

Players enter a beautiful Indian Holi festival village that initially appears in monochrome. Through seven different games, they gradually restore the seven colours of the rainbow. After completing each level, an illustrated storybook chapter reveals information about Holi's mythology, history, traditions and regional celebrations.

### Objectives

- Make learning about Indian festivals interactive and enjoyable.
- Introduce players to the cultural and historical significance of Holi.
- Combine entertainment with educational storytelling.
- Encourage curiosity about India's diverse regional traditions.
- Create an engaging browser-based gaming experience.

## 2. Festival Theme and Concept

### Theme: Holi — The Festival of Colours

RANGVERSE is based on Holi, one of India's most celebrated festivals, associated with joy, spring, togetherness and different cultural and religious traditions.

### Core Concept: Bring Back the Seven Colours!

The game begins in a monochrome Indian festival village. Players must complete seven Holi-themed levels to bring the colours back to the world.

| Level |           Game          |   Colour   |
|-------|-------------------------|----------- |
|   1   | Water Balloon Challenge | 🔴 Red    |
|   2   | Rang Barse Freeze Dance | 🟠 Orange |
|   3   | Matki Phod Challenge    | 🟡 Yellow |
|   4   | Holi Treasure Hunt      | 🟢 Green  |
|   5   | Gulal Splash Challenge  | 🔵 Blue   |
|   6   | Holi Rangoli Creator    | 🟣 Indigo |
|   7   | Holi Festival Parade    | 🟪 Violet |

Levels unlock sequentially. After completing each level, players discover a related chapter in the illustrated storybook before progressing to the next level.

After all seven levels are completed, the entire festival village becomes colourful, leading to the final rainbow celebration.

## 3. Game Features and Gameplay Mechanics

### Seven Interactive Games

1. **Water Balloon Challenge:** Aim and throw virtual water balloons at targets while testing accuracy.
2. **Rang Barse Freeze Dance:** Dance with the characters and freeze when the music stops.
3. **Matki Phod Challenge:** Aim and throw colour balls at decorated hanging pots.
4. **Holi Treasure Hunt:** Explore the festival courtyard and find hidden Holi-related objects.
5. **Gulal Splash Challenge:** Participate in a colour-powder throwing challenge.
6. **Holi Rangoli Creator:** Create beautiful rangoli patterns through interactive challenges.
7. **Holi Festival Parade:** Participate in a joyful festival parade with interactive tasks.

### Sequential Level Progression

- Only the first level is initially available.
- Completing a level restores its corresponding rainbow colour.
- A new storybook chapter appears after each completed level.
- The next level unlocks after the corresponding story chapter is completed.
- Previously completed levels remain accessible.

### Illustrated Cultural Storybook

The game introduces Holi's cultural significance through seven chapters:

1. Why Do We Celebrate Holi?
2. The Story of Prahlad and Holika.
3. Krishna, Radha and the Colours.
4. Holi and the Arrival of Spring.
5. The Traditions of Holi.
6. Different Ways India Celebrates Holi.
7. Love, Renewal and Togetherness.

Each chapter uses relevant illustrations alongside the story text to make cultural learning more engaging.

Regional traditions introduced include Lathmar Holi in Barsana, Basanta Utsav in Shantiniketan, Yaosang and Thabal Chongba in Manipur, and Phoolon Wali Holi in Vrindavan.

### Additional Gameplay Features

- Progressive monochrome-to-colour world restoration.
- Colourful animations and gulal visual effects.
- Festival-themed background music and sound effects.
- Game progress saving through browser storage.
- Final rainbow restoration and celebration.

## 4. Technology Stack and Tools Used

RANGVERSE is developed as a browser-based interactive game.

| Technology / Tool | Purpose |
|---|---|
| Google AI Studio | AI-assisted game development |
| HTML | Web page structure |
| CSS | Styling and visual presentation |
| JavaScript / Project Framework | Game logic and interactions |
| Browser Local Storage | Saving player progress |
| Vercel | Game deployment and hosting |
| GitHub | Source code hosting and version control |

*The exact frameworks and libraries should match the submitted source code.*

## 5. System Architecture and Project Structure

### System Architecture

RANGVERSE follows a browser-based game architecture consisting of the following main components:

1. **User Interface Layer:** Displays the festival village, level map, game controls and storybook.
2. **Game Logic Layer:** Handles gameplay, player interactions, scoring and level completion.
3. **Progression System:** Controls sequential level unlocking and rainbow colour restoration.
4. **Educational Storybook:** Displays cultural stories and relevant illustrations after level completion.
5. **Audio System:** Manages background music and gameplay sound effects.
6. **Progress Storage:** Saves completed levels and storybook progress using browser storage.
7. **Deployment Layer:** Makes the game publicly accessible through Vercel.

### Project Structure

The following is an illustrative structure. Update filenames to match the actual repository.

```text
rangverse_game_hackathon/
│
├── public/
│   └── assets/
│       ├── images/
│       ├── audio/
│       └── illustrations/
│
├── src/
│   ├── components/
│   │   ├── FestivalMap
│   │   ├── LevelSelection
│   │   ├── Storybook
│   │   └── GameUI
│   │
│   ├── games/
│   │   ├── WaterBalloon
│   │   ├── FreezeDance
│   │   ├── MatkiPhod
│   │   ├── TreasureHunt
│   │   ├── GulalSplash
│   │   ├── RangoliCreator
│   │   └── FestivalParade
│   │
│   ├── data/
│   ├── styles/
│   └── main application files
│
├── index.html
├── package.json
└── README.md
```

## 6. Installation, Setup and Execution Instructions

### Prerequisites

- Node.js and npm.
- Git.
- A modern web browser.

### Step 1: Clone the repository

```bash
git clone https://github.com/26eu02171/rangverse_game_hackathon.git
```

### Step 2: Navigate to the project folder

```bash
cd rangverse_game_hackathon
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Start the development server

```bash
npm run dev
```

Open the local URL displayed in the terminal to play the game.

### Step 5: Create a production build

```bash
npm run build
```

*Note: These commands assume the project contains a Node.js package.json with the corresponding scripts. Refer to the actual project configuration if the commands differ.*

### Play Without Installation

The deployed game can be accessed directly through a browser:

https://rangverse-game-hackathon-umber.vercel.app/

## 7. Screenshots

### 1. Festival Village and Level Selection

<img width="1366" height="641" alt="pic 1" src="https://github.com/user-attachments/assets/862c9d48-f74c-4d4c-a979-95909116e60a" />


### 2. Gameplay — Holi Activities

<img width="1366" height="643" alt="pic 2" src="https://github.com/user-attachments/assets/1dff8ed1-9ca6-4e5a-88a6-49b91b2a61a8" />

### 3. Illustrated Cultural Storybook

<img width="1352" height="645" alt="pic 3" src="https://github.com/user-attachments/assets/caa08e08-74f3-44f3-bc83-032c825c0965" />


### 4. Rainbow Restoration and Final Celebration

<img width="1366" height="640" alt="pic 4" src="https://github.com/user-attachments/assets/7ddcaeb3-70d3-4551-9a7f-6435ad6e7321" />


## 8. Credits and References

- **AI-assisted development:** Google AI Studio.
- **Cultural research:** [India Someday — Unique Holi Celebrations Across India](https://indiasomeday.com/en/unique-holi-celebrations-across-india/).
- **Audio:** Background music used with permission.
- **Visual assets and illustrations:** Credit the respective creators and sources of external assets used in the project.
- **Development and deployment:** GitHub and Vercel.
- **Libraries and dependencies:** Refer to the respective documentation and licences of the libraries used in the project.

---


<p align="center">

🌈 RANGVERSE

Seven Colours. One Celebration. Endless Joy.

</p>
