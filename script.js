const weatherIcon = document.querySelector(".weather-icon");
const searchButton = document.querySelector(".search-box button");
const cityInput = document.querySelector(".search-box input");
const cityName = document.querySelector(".weather-card h2");
const temperature = document.querySelector(".weather-card h3");
const weatherCondition = document.querySelector(".weather-card > p");
const humidity = document.querySelector(".weather-details div:first-child strong");
const windSpeed = document.querySelector(".weather-details div:last-child strong");
const forecastDays = document.querySelector(".forecast-days");
const loading = document.querySelector(".loading");

// Paste your OpenWeather API key here
const apiKey = "de9480f90e9c530191bee65481b05aad";

searchButton.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        getWeather();
    }
});

async function getWeather() {
    const city = cityInput.value.trim();

    if (city === "") {
        alert("Please enter a city name!");
        return;
    }

    // Show loading message
    loading.style.display = "block";

    const currentWeatherUrl =
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    try {
        const response = await fetch(currentWeatherUrl);
        const data = await response.json();

        if (!response.ok) {
            alert(data.message);
            return;
        }

        // Update current weather
        cityName.textContent = data.name;
        temperature.textContent = Math.round(data.main.temp) + "°C";
        weatherCondition.textContent = data.weather[0].description;
        humidity.textContent = data.main.humidity + "%";
        windSpeed.textContent = data.wind.speed + " m/s";

        // Update weather icon
        weatherIcon.textContent = getWeatherEmoji(data.weather[0].main);

        // Get the 5-day forecast
        await getForecast(city);

        // Clear the search input
        cityInput.value = "";

    } catch (error) {
        alert("Something went wrong. Please check your internet connection.");
        console.error(error);
    } finally {
        // Hide loading message whether successful or unsuccessful
        loading.style.display = "none";
    }
}

async function getForecast(city) {
    const forecastUrl =
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    try {
        const response = await fetch(forecastUrl);
        const data = await response.json();

        if (!response.ok) {
            console.error(data.message);
            return;
        }

        // Clear old forecast cards
        forecastDays.innerHTML = "";

        // Get one forecast for each day around midday
        const dailyForecasts = data.list.filter(item =>
            item.dt_txt.includes("12:00:00")
        );

        // Create forecast cards
        dailyForecasts.slice(0, 5).forEach(item => {
            const date = new Date(item.dt_txt);
            const dayName = date.toLocaleDateString("en-US", {
                weekday: "short"
            });

            const emoji = getWeatherEmoji(item.weather[0].main);
            const temp = Math.round(item.main.temp);

            forecastDays.innerHTML += `
                <div class="day">
                    <p>${dayName}</p>
                    <span>${emoji}</span>
                    <strong>${temp}°C</strong>
                </div>
            `;
        });

    } catch (error) {
        console.error("Could not get forecast data:", error);
    }
}

function getWeatherEmoji(condition) {
    if (condition === "Clear") {
        return "☀️";
    } else if (condition === "Clouds") {
        return "☁️";
    } else if (condition === "Rain") {
        return "🌧️";
    } else if (condition === "Thunderstorm") {
        return "⛈️";
    } else if (condition === "Snow") {
        return "❄️";
    } else {
        return "🌤️";
    }
}