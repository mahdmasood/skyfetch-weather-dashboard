function WeatherApp(apiKey) {
    this.apiKey = apiKey;
    this.apiUrl = 'https://api.openweathermap.org/data/2.5/weather';
    this.forecastUrl = 'https://api.openweathermap.org/data/2.5/forecast';

    this.searchBtn = document.getElementById('search-btn');
    this.cityInput = document.getElementById('city-input');
    this.weatherDisplay = document.getElementById('weather-display');

    this.recentSection = document.getElementById('recent-searches-section');
    this.recentContainer = document.getElementById('recent-searches-container');
    this.clearBtn = document.getElementById('clear-history-btn');

    this.recentSearches = [];
    this.maxRecentSearches = 5;

    this.init();
}

/* INIT */
WeatherApp.prototype.init = function () {
    this.searchBtn.addEventListener('click', this.handleSearch.bind(this));

    this.cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            this.handleSearch();
        }
    });

    this.clearBtn.addEventListener('click', this.clearHistory.bind(this));

    this.loadRecentSearches();
    this.loadLastCity();
};

/* HANDLE SEARCH */
WeatherApp.prototype.handleSearch = function () {
    const city = this.cityInput.value.trim();

    if (!city) {
        this.showError("⚠️ Please enter a city name.");
        return;
    }

    this.getWeather(city);
    this.cityInput.value = '';
};

/* GET WEATHER */
WeatherApp.prototype.getWeather = async function (city) {
    this.showLoading();
    this.searchBtn.disabled = true;

    const currentUrl = `${this.apiUrl}?q=${city}&appid=${this.apiKey}&units=metric`;
    const forecastUrl = `${this.forecastUrl}?q=${city}&appid=${this.apiKey}&units=metric`;

    try {
        const [currentWeather, forecastData] = await Promise.all([
            axios.get(currentUrl),
            axios.get(forecastUrl)
        ]);

        this.displayWeather(currentWeather.data);
        this.displayForecast(forecastData.data);

        this.saveRecentSearch(city);
        localStorage.setItem('lastCity', city);

    } catch (error) {
        this.showError("❌ City not found or error occurred.");
    } finally {
        this.searchBtn.disabled = false;
    }
};

/* DISPLAY WEATHER */
WeatherApp.prototype.displayWeather = function (data) {
    const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    this.weatherDisplay.innerHTML = `
        <div class="weather-card">
            <h2>${data.name}</h2>
            <img src="${iconUrl}">
            <h3>${Math.round(data.main.temp)}°C</h3>
            <p style="text-transform: capitalize;">
                ${data.weather[0].description}
            </p>
        </div>
    `;
};

/* FORECAST */
WeatherApp.prototype.processForecastData = function (data) {
    return data.list
        .filter(item => item.dt_txt.includes("12:00:00"))
        .slice(0, 5);
};

WeatherApp.prototype.displayForecast = function (data) {
    const daily = this.processForecastData(data);

    const forecastHTML = daily.map(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const iconUrl = `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;

        return `
            <div class="forecast-card">
                <h4>${dayName}</h4>
                <img src="${iconUrl}">
                <div class="forecast-temp">${Math.round(day.main.temp)}°C</div>
                <div class="forecast-desc">${day.weather[0].description}</div>
            </div>
        `;
    }).join('');

    this.weatherDisplay.innerHTML += `
        <div class="forecast-section">
            <h3 class="forecast-title">5-Day Forecast</h3>
            <div class="forecast-container">
                ${forecastHTML}
            </div>
        </div>
    `;
};

/* RECENT SEARCHES */
WeatherApp.prototype.loadRecentSearches = function () {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
        this.recentSearches = JSON.parse(saved);
    }
    this.displayRecentSearches();
};

WeatherApp.prototype.saveRecentSearch = function (city) {
    const formatted = city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();

    const index = this.recentSearches.indexOf(formatted);
    if (index > -1) this.recentSearches.splice(index, 1);

    this.recentSearches.unshift(formatted);

    if (this.recentSearches.length > this.maxRecentSearches) {
        this.recentSearches.pop();
    }

    localStorage.setItem('recentSearches', JSON.stringify(this.recentSearches));
    this.displayRecentSearches();
};

WeatherApp.prototype.displayRecentSearches = function () {
    this.recentContainer.innerHTML = '';

    if (this.recentSearches.length === 0) {
        this.recentSection.style.display = 'none';
        return;
    }

    this.recentSection.style.display = 'block';

    this.recentSearches.forEach(city => {
        const btn = document.createElement('button');
        btn.className = 'recent-search-btn';
        btn.textContent = city;

        btn.addEventListener('click', () => {
            this.getWeather(city);
        });

        this.recentContainer.appendChild(btn);
    });
};

WeatherApp.prototype.clearHistory = function () {
    if (confirm("Clear all recent searches?")) {
        this.recentSearches = [];
        localStorage.removeItem('recentSearches');
        this.displayRecentSearches();
    }
};

/* LOAD LAST CITY */
WeatherApp.prototype.loadLastCity = function () {
    const lastCity = localStorage.getItem('lastCity');

    if (lastCity) {
        this.getWeather(lastCity);
    } else {
        this.showWelcome();
    }
};

/* WELCOME */
WeatherApp.prototype.showWelcome = function () {
    this.weatherDisplay.innerHTML = `
        <div class="welcome-message">
            <h2>🌤 Welcome to SkyFetch</h2>
            <p>Search for a city to get started!</p>
        </div>
    `;
};

/* LOADING */
WeatherApp.prototype.showLoading = function () {
    this.weatherDisplay.innerHTML = `
        <div class="loading-container">
            <div class="spinner"></div>
            <p>Loading weather...</p>
        </div>
    `;
};

/* ERROR */
WeatherApp.prototype.showError = function (message) {
    this.weatherDisplay.innerHTML = `
        <div class="error-message">
            <h3>${message}</h3>
        </div>
    `;
};

const app = new WeatherApp(CONFIG.API_KEY);