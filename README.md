Live site: https://<your-username>.github.io/<repo-name>/ (add after publishing)

# Skyline Weather

A minimalist, accessible Weather Dashboard built with plain HTML, CSS, and vanilla JavaScript. It fetches live current conditions and a 5-day forecast from the free Open-Meteo APIs with no API keys, build steps, or external dependencies.

## Features

- **Live Current Weather:** Displays city, country, region, timezone, current temperature, wind speed, and WMO weather condition with an inline SVG icon and text description.
- **5-Day Forecast:** Responsive CSS Grid cards showing weekday and date (parsed safely in UTC to avoid timezone off-by-one bugs), weather icon and description, and daily high/low temperatures using the units returned by the API.
- **Recent Searches:** Saves the last 5 successfully searched cities in `localStorage` (`weatherRecentCities`), most recent first with case-insensitive deduplication, quick-search buttons, and a **Clear recent searches** action.
- **Resilient Async Handling:** Uses `async/await` with `AbortController` and a request ID counter so rapid searches ignore stale responses, while disabling the Search button and showing a loading indicator during active requests.
- **Accessible by Design:** Semantic landmarks (`header`, `main`, `footer`), skip link, `:focus-visible` outlines, `aria-live` status/error regions (`role="status"` and `role="alert"`), `prefers-reduced-motion` support, and WCAG AA contrast.

## APIs Used

No API key is required. Both endpoints use HTTPS and support static hosting on GitHub Pages:

- **Open-Meteo Geocoding API:**
  `https://geocoding-api.open-meteo.com/v1/search?name=<city>&count=1&language=en&format=json`
- **Open-Meteo Forecast API:**
  `https://api.open-meteo.com/v1/forecast?latitude=<lat>&longitude=<lon>&current=temperature_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`

## Error Handling

- **Empty or whitespace input:** Prompts the user to enter a city name without making any network request.
- **City not found:** If the geocoding response has no `results` key, displays `We couldn't find "<city>". Check the spelling and try again.` and clears previous results.
- **Offline / network failure:** Detects `navigator.onLine === false` or `fetch` `TypeError` rejections and displays `You seem to be offline. Check your internet connection and try again.`
- **Server / HTTP errors:** Checks `response.ok` and displays `The weather service had a problem (status X). Please try again later.`

## How Recent Searches Are Stored

Successfully found city names are stored in `localStorage` under the key `weatherRecentCities` as a JSON array of up to 5 strings (most recent first). All `localStorage` reads and writes are wrapped in `try/catch`; if the stored JSON is corrupted or invalid, the app resets it to an empty list and hides the Recent searches section without throwing errors.

## Run Locally

From inside the `weather-dashboard` folder, start a static HTTP server:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

## Project Structure

```text
weather-dashboard/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   └── script.js
└── screenshots/
    ├── desktop-1280.png
    ├── mobile-360.png
    └── error-not-found.png
```

## Screenshots

### Desktop (1280px)
![Desktop view showing live weather and 5-day forecast](screenshots/desktop-1280.png)

### Mobile (360px)
![Mobile view showing responsive forecast cards](screenshots/mobile-360.png)

### Error State (City Not Found)
![Friendly error message when a city is not found](screenshots/error-not-found.png)

## Publish with GitHub Pages

1. Push the contents of `weather-dashboard/` to the `main` branch of your GitHub repository.
2. In your repository on GitHub, go to **Settings > Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Choose branch **main** and folder **/ (root)**, then click **Save**.
5. Once deployed, replace the placeholder URL on line 1 of this `README.md` with your live GitHub Pages URL.
