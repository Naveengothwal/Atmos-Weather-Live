# Atmos-Weather-Live
A clean, responsive weather web app built with React 18, HTML5, CSS3, and Chart.js.
I started this project as a simple static city dropdown weather checker and later rebuilt it into a full interactive dashboard to practice working with live REST APIs, React hooks, data visualization, and dynamic CSS animations.

**Features**

*Search Any City Manually*: Type any city name worldwide and pick from live autocomplete suggestions, or hit Enter to search directly.

*Current Location Support*: One-click My Location button using the browser Geolocation API, plus quick-pick buttons for popular cities.

*Live Weather Data (No API Key Needed)*: Fetches real-time temperature, feels-like temperature, humidity, wind speed & direction, wind gusts, cloud cover, pressure, UV index, and sunrise/sunset times from the Open-Meteo API.

*Weather-Reactive Backgrounds*: The background automatically changes based on the current weather—falling rain for rainy weather, drifting snow with frosty highlights for winter/snow, lightning flashes for thunderstorms, drifting clouds for overcast skies, warm sun glow for clear days, and twinkling stars at night. There is also a small BG switcher at the top if you want to preview each theme manually.

*24-Hour Full-Day Forecast Diagram*: Interactive Chart.js graph showing how the weather changes throughout the day, with tabs to switch between Temperature & Rain %, Wind Speed, and Humidity.

*5-Day Outlook & Unit Toggles*: Includes a 5-day min/max forecast and quick toggles for °C / °F and km/h / m/s.

*Graceful Fallback*: If the API is unreachable or a city isn't found, the app shows a clear inline message instead of crashing or popping up browser alerts.

**Tech Stack**

*Frontend*: HTML5, CSS3 (Custom Properties, Flexbox, Grid, Keyframe Animations), JavaScript (ES6+), React 18

*Charts*: Chart.js 4

*APIs*: Open-Meteo Geocoding API & Open-Meteo Weather Forecast API

**Project Structure**

atmos-weather/
├── index.html      # Main HTML file loading React 18, Chart.js, styles, and app.js
├── styles.css      # Glassmorphic UI layout, responsive media queries, and weather animations
├── app.js          # React components, API fetching, state management, and Chart.js setup
└── README.md       # Project documentation

**How to Run Locally**

No build tools, npm install, or API keys are required.

Clone or download this repository:

git clone https://github.com/NaveenGothwal/atmos-weather.git
cd atmos-weather

Open index.html directly in your browser (Chrome, Edge, or Firefox), or open the folder in VS Code and run it with the Live Server extension.

**What I Learned While Building This**

Working with two connected public APIs (converting a city name to latitude/longitude first, then fetching weather data for those coordinates).

Adding debouncing to the search input so autocomplete requests don't fire on every single keystroke.

Managing async loading states, error handling, and fallback data cleanly in React using useState, useEffect, useMemo, and useCallback.

Integrating a third-party charting library (Chart.js) inside React using useRef and properly destroying old chart instances on re-render.

Mapping WMO weather codes to human-readable labels, icons, and dynamic CSS backgrounds.

**Ideas for Future Updates**

Add an Air Quality Index (AQI) card for searched cities.

Save recent or favorite cities using localStorage.

Migrate the codebase to a Vite + React + Tailwind CSS setup as the project grows.

**Author**

**Naveen Kumar Jangid**

*GitHub*: github.com/NaveenGothwal

*LinkedIn*: linkedin.com/in/Naveen-jangid1403
