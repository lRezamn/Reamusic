<p align="center">
  <img src="docs/images/Reamusic-logo.webp" alt="Reamusic Logo" width="220">
</p>

<p align="center">
  A modern, responsive music player built with Vanilla JavaScript.
</p>

## Preview

### Desktop

<p align="center">
  <img src="docs/images/Reamusic-full-desktop.webp" width="100%" alt="Reamusic Desktop">
</p>

### Mobile

<p align="center">
  <img src="docs/images/Reamusic-mobile.webp" alt="Reamusic Mobile">
</p>

## About

Reamusic is a frontend portfolio project that provides a responsive music player experience without requiring a backend.

The application uses a static JSON file as its music data source and demonstrates practical JavaScript concepts through features such as audio playback management, dynamic content rendering, search functionality, and interactive music sliders.

## Features

- **Music Playback:** Play, pause, and navigate between tracks.
- **Playback Controls:** Seek through tracks, adjust volume, and mute or unmute audio.
- **Genre Browsing:** Explore music collections by genre.
- **Recently Added:** Discover recently added tracks.
- **Trending Music:** Browse tracks sorted by play count.
- **Music Search:** Search tracks by title or genre.
- **Responsive Design:** Optimized layouts for desktop and mobile devices.
- **Error Handling:** Handle audio, image, and data-loading errors with appropriate fallback UI and notifications.

## Tech Stack

- **HTML5** – Application structure and semantic markup.
- **Tailwind CSS v4** – Utility-first styling.
- **Vanilla JavaScript (ES Modules)** – Application logic and interactivity.
- **Vite** – Development server and production build tool.
- **Swiper** – Responsive and touch-enabled music sliders.

## Project Structure

```text
Reamusic/
├── public/
│   ├── audio/
│   ├── data/
│   │   └── musics.json
│   ├── images/
│   │   ├── covers/
│   │   ├── hero/
│   │   └── logo/
│   └── robots.txt
├── src/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── main.js
├── docs/
│   └── images/
├── index.html
├── package.json
├── package-lock.json
└── vite.config.ts
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20.19+ or 22.12+
- npm (included with Node.js)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/lRezamn/Reamusic.git
   ```

2. Navigate to the project directory:

   ```bash
   cd Reamusic
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL provided by Vite in your browser.

### Production Build

To create an optimized production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Data Source

Reamusic uses a static JSON file located at `public/data/musics.json` to load music information.

Each track contains the following properties:

| Property | Description             |
|----------|-------------------------|
| `id`     | Unique track identifier |
| `title`  | Track title             |
| `genre`  | Music genre             |
| `audio`  | Path to the audio file  |
| `cover`  | Path to the cover image |
| `plays`  | Track play count        |

The project currently includes **24 tracks** across four genres:

- Cyberpunk
- Ambient
- Cinematic Orchestral
- Lo-fi Hip-hop

No backend or database is required. Music data and media assets are served as static files.

## Developer

**Developed by [lRezamn](https://github.com/lRezamn)**
