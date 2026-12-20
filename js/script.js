(function () {
  "use strict";

  const STORAGE_KEY = "weatherRecentCities";
  const MAX_RECENT = 5;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const WMO_CODES = {
    0: { label: "Clear sky", icon: "sun" },
    1: { label: "Mainly clear", icon: "partly-cloudy" },
    2: { label: "Partly cloudy", icon: "partly-cloudy" },
    3: { label: "Overcast", icon: "cloud" },
    45: { label: "Fog", icon: "fog" },
    48: { label: "Depositing rime fog", icon: "fog" },
    51: { label: "Light drizzle", icon: "drizzle" },
    52: { label: "Light to moderate drizzle", icon: "drizzle" },
    53: { label: "Moderate drizzle", icon: "drizzle" },
    54: { label: "Moderate to dense drizzle", icon: "drizzle" },
    55: { label: "Dense drizzle", icon: "drizzle" },
    56: { label: "Light freezing drizzle", icon: "drizzle" },
    57: { label: "Dense freezing drizzle", icon: "drizzle" },
    61: { label: "Slight rain", icon: "rain" },
    62: { label: "Slight to moderate rain", icon: "rain" },
    63: { label: "Moderate rain", icon: "rain" },
    64: { label: "Moderate to heavy rain", icon: "rain" },
    65: { label: "Heavy rain", icon: "rain" },
    66: { label: "Light freezing rain", icon: "rain" },
    67: { label: "Heavy freezing rain", icon: "rain" },
    71: { label: "Slight snow fall", icon: "snow" },
    72: { label: "Slight to moderate snow fall", icon: "snow" },
    73: { label: "Moderate snow fall", icon: "snow" },
    74: { label: "Moderate to heavy snow fall", icon: "snow" },
    75: { label: "Heavy snow fall", icon: "snow" },
    76: { label: "Diamond dust", icon: "snow" },
    77: { label: "Snow grains", icon: "snow" },
    80: { label: "Slight rain showers", icon: "rain" },
    81: { label: "Moderate rain showers", icon: "rain" },
    82: { label: "Violent rain showers", icon: "rain" },
    85: { label: "Slight snow showers", icon: "snow" },
    86: { label: "Heavy snow showers", icon: "snow" },
    95: { label: "Thunderstorm", icon: "thunder" },
    96: { label: "Thunderstorm with slight hail", icon: "thunder" },
    99: { label: "Thunderstorm with heavy hail", icon: "thunder" }
  };

  const searchForm = document.getElementById("search-form");
  const cityInput = document.getElementById("city-input");
  const searchButton = document.getElementById("search-button");

  const recentSection = document.getElementById("recent-section");
  const recentList = document.getElementById("recent-list");
  const clearRecentButton = document.getElementById("clear-recent-button");

  const statusRegion = document.getElementById("status-region");
  const statusMessage = document.getElementById("status-message");
  const errorRegion = document.getElementById("error-region");
  const errorMessage = document.getElementById("error-message");

  const weatherResults = document.getElementById("weather-results");
  const currentHeading = document.getElementById("current-heading");
  const locationMeta = document.getElementById("location-meta");
  const currentIcon = document.getElementById("current-icon");
  const currentDescription = document.getElementById("current-description");
  const currentTemp = document.getElementById("current-temp");
  const currentWind = document.getElementById("current-wind");
  const forecastGrid = document.getElementById("forecast-grid");

  let activeController = null;
  let activeRequestId = 0;

  function createSvgElement(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach(function (key) {
      el.setAttribute(key, String(attrs[key]));
    });
    return el;
  }

  function buildWeatherIcon(iconType, size) {
    const svg = createSvgElement("svg", {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true"
    });

    if (iconType === "sun") {
      svg.appendChild(createSvgElement("circle", { cx: 12, cy: 12, r: 4 }));
      const rays = [
        [12, 2, 12, 4],
        [12, 20, 12, 22],
        [4.93, 4.93, 6.34, 6.34],
        [17.66, 17.66, 19.07, 19.07],
        [2, 12, 4, 12],
        [20, 12, 22, 12],
        [4.93, 19.07, 6.34, 17.66],
        [17.66, 6.34, 19.07, 4.93]
      ];
      rays.forEach(function (r) {
        svg.appendChild(createSvgElement("line", { x1: r[0], y1: r[1], x2: r[2], y2: r[3] }));
      });
    } else if (iconType === "partly-cloudy") {
      svg.appendChild(createSvgElement("path", { d: "M12 2v2" }));
      svg.appendChild(createSvgElement("path", { d: "M4.93 4.93l1.41 1.41" }));
      svg.appendChild(createSvgElement("path", { d: "M2 12h2" }));
      svg.appendChild(createSvgElement("path", { d: "M15.5 8a4 4 0 0 0-7.46-1.5" }));
      svg.appendChild(createSvgElement("path", { d: "M17.5 19H9a5 5 0 1 1 1.3-9.83A4 4 0 0 1 18 12a3.5 3.5 0 0 1-.5 7z" }));
    } else if (iconType === "cloud") {
      svg.appendChild(createSvgElement("path", { d: "M17.5 19H7a5 5 0 1 1 .9-9.92A6 6 0 0 1 19.5 11a4 4 0 0 1-2 8z" }));
    } else if (iconType === "fog") {
      svg.appendChild(createSvgElement("path", { d: "M4 14h16" }));
      svg.appendChild(createSvgElement("path", { d: "M6 18h12" }));
      svg.appendChild(createSvgElement("path", { d: "M7 10a5 5 0 0 1 9.9-1A3.5 3.5 0 0 1 19 10" }));
    } else if (iconType === "drizzle" || iconType === "rain") {
      svg.appendChild(createSvgElement("path", { d: "M16.5 15H7a4.5 4.5 0 1 1 .9-8.9A5.5 5.5 0 0 1 18.5 8a3.5 3.5 0 0 1-2 7z" }));
      svg.appendChild(createSvgElement("line", { x1: 8, y1: 18, x2: 7, y2: 21 }));
      svg.appendChild(createSvgElement("line", { x1: 12, y1: 18, x2: 11, y2: 21 }));
      if (iconType === "rain") {
        svg.appendChild(createSvgElement("line", { x1: 16, y1: 18, x2: 15, y2: 21 }));
      }
    } else if (iconType === "snow") {
      svg.appendChild(createSvgElement("path", { d: "M16.5 15H7a4.5 4.5 0 1 1 .9-8.9A5.5 5.5 0 0 1 18.5 8a3.5 3.5 0 0 1-2 7z" }));
      svg.appendChild(createSvgElement("circle", { cx: 8, cy: 19, r: 0.75, fill: "currentColor" }));
      svg.appendChild(createSvgElement("circle", { cx: 12, cy: 20, r: 0.75, fill: "currentColor" }));
      svg.appendChild(createSvgElement("circle", { cx: 16, cy: 19, r: 0.75, fill: "currentColor" }));
    } else if (iconType === "thunder") {
      svg.appendChild(createSvgElement("path", { d: "M16.5 14H7a4.5 4.5 0 1 1 .9-8.9A5.5 5.5 0 0 1 18.5 7a3.5 3.5 0 0 1-2 7z" }));
      svg.appendChild(createSvgElement("polyline", { points: "13 13 10 18 13.5 18 11 22" }));
    } else {
      svg.appendChild(createSvgElement("circle", { cx: 12, cy: 12, r: 9 }));
      svg.appendChild(createSvgElement("path", { d: "M9.5 9a2.5 2.5 0 1 1 3.8 2.1c-.8.5-1.3 1.1-1.3 1.9" }));
      svg.appendChild(createSvgElement("circle", { cx: 12, cy: 17, r: 0.75, fill: "currentColor" }));
    }

    return svg;
  }

  function describeWeatherCode(code) {
    if (Object.prototype.hasOwnProperty.call(WMO_CODES, code)) {
      return WMO_CODES[code];
    }
    return { label: "Unknown", icon: "unknown" };
  }

  function formatForecastDate(dateStr) {
    const parts = String(dateStr).split("-");
    if (parts.length !== 3) {
      return String(dateStr);
    }
    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
      return String(dateStr);
    }
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    return utcDate.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC"
    });
  }

  function readRecentCities() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
        return [];
      }
      return parsed.filter(function (item) {
        return typeof item === "string" && item.trim().length > 0;
      }).slice(0, MAX_RECENT);
    } catch (_err) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
      } catch (_ignore) {
        // Storage unavailable
      }
      return [];
    }
  }

  function saveRecentCity(cityName) {
    const cleaned = cityName.trim();
    if (!cleaned) {
      return;
    }
    const current = readRecentCities();
    const filtered = current.filter(function (item) {
      return item.toLowerCase() !== cleaned.toLowerCase();
    });
    const updated = [cleaned].concat(filtered).slice(0, MAX_RECENT);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (_err) {
      // Ignore storage write errors (e.g. private mode quota)
    }
    renderRecentCities(updated);
  }

  function clearRecentCities() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (_err) {
      // Ignore storage errors
    }
    renderRecentCities([]);
  }

  function renderRecentCities(cities) {
    recentList.replaceChildren();
    if (!cities || cities.length === 0) {
      recentSection.hidden = true;
      return;
    }
    recentSection.hidden = false;
    cities.forEach(function (city) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "recent-chip";
      btn.textContent = city;
      btn.addEventListener("click", function () {
        cityInput.value = city;
        runWeatherSearch(city);
      });
      recentList.appendChild(btn);
    });
  }

  function setStatus(text, isLoading) {
    statusRegion.hidden = false;
    statusMessage.textContent = text;
    statusMessage.className = isLoading
      ? "status-message status-loading"
      : "status-message status-hint";
  }

  function hideStatus() {
    statusRegion.hidden = true;
    statusMessage.textContent = "";
  }

  function showError(message) {
    weatherResults.hidden = true;
    hideStatus();
    errorMessage.textContent = message;
    errorRegion.hidden = false;
  }

  function clearError() {
    errorRegion.hidden = true;
    errorMessage.textContent = "";
  }

  function createServiceError(status) {
    const err = new Error("HTTP " + status);
    err.name = "ServiceError";
    err.status = status;
    return err;
  }

  function createCityNotFoundError(city) {
    const err = new Error("City not found");
    err.name = "CityNotFoundError";
    err.city = city;
    return err;
  }

  async function fetchJson(url, signal) {
    const response = await fetch(url, { signal: signal });
    if (!response.ok) {
      throw createServiceError(response.status);
    }
    return response.json();
  }

  function renderWeather(place, forecast) {
    const current = forecast.current;
    const currentUnits = forecast.current_units || {};
    const daily = forecast.daily;
    const dailyUnits = forecast.daily_units || {};

    const tempUnit = currentUnits.temperature_2m || "°C";
    const windUnit = currentUnits.wind_speed_10m || "km/h";
    const maxUnit = dailyUnits.temperature_2m_max || tempUnit;
    const minUnit = dailyUnits.temperature_2m_min || tempUnit;

    const locationParts = [place.name];
    if (place.country) {
      locationParts.push(place.country);
    }
    currentHeading.textContent = locationParts.join(", ");

    const metaParts = [];
    if (place.admin1 && place.admin1 !== place.name) {
      metaParts.push(place.admin1);
    }
    if (forecast.timezone) {
      metaParts.push("Timezone: " + forecast.timezone);
    }
    locationMeta.textContent = metaParts.join(" · ");

    const currentCondition = describeWeatherCode(current.weather_code);
    currentIcon.replaceChildren(buildWeatherIcon(currentCondition.icon, 28));
    currentDescription.textContent = currentCondition.label;
    currentTemp.textContent = current.temperature_2m + " " + tempUnit;
    currentWind.textContent = current.wind_speed_10m + " " + windUnit;

    forecastGrid.replaceChildren();
    const dates = Array.isArray(daily.time) ? daily.time : [];
    const codes = Array.isArray(daily.weather_code) ? daily.weather_code : [];
    const maxTemps = Array.isArray(daily.temperature_2m_max) ? daily.temperature_2m_max : [];
    const minTemps = Array.isArray(daily.temperature_2m_min) ? daily.temperature_2m_min : [];

    dates.forEach(function (dateStr, idx) {
      const card = document.createElement("article");
      card.className = "forecast-card";

      const dateHeading = document.createElement("h3");
      dateHeading.className = "forecast-date";
      dateHeading.textContent = formatForecastDate(dateStr);

      const condInfo = describeWeatherCode(codes[idx]);
      const condRow = document.createElement("div");
      condRow.className = "forecast-condition";

      const iconWrap = document.createElement("span");
      iconWrap.className = "forecast-icon";
      iconWrap.setAttribute("aria-hidden", "true");
      iconWrap.appendChild(buildWeatherIcon(condInfo.icon, 22));

      const descSpan = document.createElement("span");
      descSpan.className = "forecast-desc";
      descSpan.textContent = condInfo.label;

      condRow.appendChild(iconWrap);
      condRow.appendChild(descSpan);

      const tempsRow = document.createElement("div");
      tempsRow.className = "forecast-temps";

      const maxSpan = document.createElement("span");
      maxSpan.className = "temp-max";
      maxSpan.textContent = "High: " + maxTemps[idx] + " " + maxUnit;

      const minSpan = document.createElement("span");
      minSpan.className = "temp-min";
      minSpan.textContent = "Low: " + minTemps[idx] + " " + minUnit;

      tempsRow.appendChild(maxSpan);
      tempsRow.appendChild(minSpan);

      card.appendChild(dateHeading);
      card.appendChild(condRow);
      card.appendChild(tempsRow);

      forecastGrid.appendChild(card);
    });

    weatherResults.hidden = false;
    setStatus("Showing weather for " + locationParts.join(", ") + ".", false);
  }

  async function runWeatherSearch(rawCity) {
    const city = rawCity.trim();
    if (!city) {
      showError("Please enter a city name to search.");
      return;
    }

    if (navigator.onLine === false) {
      showError("You seem to be offline. Check your internet connection and try again.");
      return;
    }

    if (activeController) {
      activeController.abort();
    }
    activeController = new AbortController();
    activeRequestId += 1;
    const requestId = activeRequestId;

    clearError();
    searchButton.disabled = true;
    setStatus("Loading weather...", true);

    try {
      const geoUrl =
        "https://geocoding-api.open-meteo.com/v1/search?name=" +
        encodeURIComponent(city) +
        "&count=1&language=en&format=json";

      const geoData = await fetchJson(geoUrl, activeController.signal);
      if (requestId !== activeRequestId) {
        return;
      }

      if (!geoData || !Array.isArray(geoData.results) || geoData.results.length === 0) {
        throw createCityNotFoundError(city);
      }

      const place = geoData.results[0];
      const forecastUrl =
        "https://api.open-meteo.com/v1/forecast?latitude=" +
        encodeURIComponent(place.latitude) +
        "&longitude=" +
        encodeURIComponent(place.longitude) +
        "&current=temperature_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5";

      const forecastData = await fetchJson(forecastUrl, activeController.signal);
      if (requestId !== activeRequestId) {
        return;
      }

      if (!forecastData || !forecastData.current || !forecastData.daily) {
        throw new Error("Incomplete forecast data");
      }

      renderWeather(place, forecastData);
      saveRecentCity(place.name || city);
    } catch (err) {
      if (err && err.name === "AbortError") {
        return;
      }
      if (requestId !== activeRequestId) {
        return;
      }

      if (err && err.name === "CityNotFoundError") {
        showError('We couldn\'t find "' + err.city + '". Check the spelling and try again.');
      } else if (err && err.name === "ServiceError") {
        showError("The weather service had a problem (status " + err.status + "). Please try again later.");
      } else if (navigator.onLine === false || (err && err.name === "TypeError")) {
        showError("You seem to be offline. Check your internet connection and try again.");
      } else {
        showError("Unable to load weather right now. Please try again later.");
      }
    } finally {
      if (requestId === activeRequestId) {
        searchButton.disabled = false;
      }
    }
  }

  searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    runWeatherSearch(cityInput.value);
  });

  clearRecentButton.addEventListener("click", function () {
    clearRecentCities();
  });

  renderRecentCities(readRecentCities());
})();
