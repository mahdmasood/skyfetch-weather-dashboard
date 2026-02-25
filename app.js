const API_KEY = "b6ee2d46c238bce887342ef9f5a82551";
const API_URL = "https://api.openweathermap.org/data/2.5/weather";

const searchBtn = document.getElementById("search-btn");
const cityInput = document.getElementById("city-input");
const displayDiv = document.getElementById("weather-display");

/* =========================
   Event Listeners
========================= */

searchBtn.addEventListener("click", handleSearch);

cityInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        handleSearch();
    }
});

function handleSearch() {
    const city = cityInput.value.trim();

    if (!city) {
        showError("⚠️ Please enter a city name.");
        return;
    }

    if (city.length < 2) {
        showError("⚠️ City name is too short.");
        return;
    }

    getWeather(city);
    cityInput.value = "";
}

/* =========================
   Async Weather Function
========================= */

async function getWeather(city) {

    showLoading();

    searchBtn.disabled = true;
    searchBtn.textContent = "Searching...";

    const url = `${API_URL}?q=${city}&appid=${API_KEY}&units=metric`;

    try {
        const response = await axios.get(url);
        console.log(response.data);
        displayWeather(response.data);

    } catch (error) {

        if (error.response && error.response.status === 404) {
            showError("❌ City not found. Check spelling.");
        } else {
            showError("⚠️ Something went wrong. Try again later.");
        }

    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "🔍 Search";
    }
}

/* =========================
   Display Weather
========================= */

function displayWeather(data) {

    const weatherHTML = `
        <div class="weather-card">
            <h2>${data.name}</h2>
            <h3>${data.main.temp}°C</h3>
            <p>${data.weather[0].description}</p>
            <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png" />
        </div>
    `;

    displayDiv.innerHTML = weatherHTML;

    cityInput.focus();
}

/* =========================
   Error Handling
========================= */

function showError(message) {

    const errorHTML = `
        <div class="error-message">
            <h3>${message}</h3>
        </div>
    `;

    displayDiv.innerHTML = errorHTML;
}

/* =========================
   Loading State
========================= */

function showLoading() {

    const loadingHTML = `
        <div class="loading-container">
            <div class="spinner"></div>
            <p>Loading weather...</p>
        </div>
    `;

    displayDiv.innerHTML = loadingHTML;
}

/* =========================
   Initial Welcome Message
========================= */

displayDiv.innerHTML = `
    <div class="welcome-message">
        <h2>🌤 Welcome to SkyFetch</h2>
        <p>Enter a city name to get started!</p>
    </div>
`;