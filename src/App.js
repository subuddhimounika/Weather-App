import React, { useState } from "react";
import "./App.css";

const weatherMapping = {
  0: { icon: "☀️", desc: "Clear sky", bg: "sunny" },
  1: { icon: "🌤️", desc: "Mainly clear", bg: "sunny" },
  2: { icon: "⛅", desc: "Partly cloudy", bg: "cloudy" },
  3: { icon: "☁️", desc: "Overcast", bg: "cloudy" },
  45: { icon: "🌫️", desc: "Fog", bg: "fog" },
  48: { icon: "🌫️", desc: "Depositing rime fog", bg: "fog" },

  51: { icon: "🌦️", desc: "Light drizzle", bg: "rainy" },
  53: { icon: "🌦️", desc: "Moderate drizzle", bg: "rainy" },
  55: { icon: "🌦️", desc: "Dense drizzle", bg: "rainy" },
  56: { icon: "🌧️", desc: "Freezing drizzle: Light", bg: "rainy" },
  57: { icon: "🌧️", desc: "Freezing drizzle: Dense", bg: "rainy" },

  61: { icon: "🌧️", desc: "Slight rain", bg: "rainy" },
  63: { icon: "🌧️", desc: "Moderate rain", bg: "rainy" },
  65: { icon: "🌧️", desc: "Heavy rain", bg: "rainy" },
  66: { icon: "🌨️", desc: "Freezing rain: Light", bg: "snowy" },
  67: { icon: "🌨️", desc: "Freezing rain: Heavy", bg: "snowy" },

  71: { icon: "❄️", desc: "Slight snow fall", bg: "snowy" },
  73: { icon: "❄️", desc: "Moderate snow fall", bg: "snowy" },
  75: { icon: "❄️", desc: "Heavy snow fall", bg: "snowy" },
  77: { icon: "❄️", desc: "Snow grains", bg: "snowy" },

  80: { icon: "🌦️", desc: "Slight rain showers", bg: "rainy" },
  81: { icon: "🌧️", desc: "Moderate rain showers", bg: "rainy" },
  82: { icon: "🌧️", desc: "Violent rain showers", bg: "rainy" },

  85: { icon: "❄️", desc: "Slight snow showers", bg: "snowy" },
  86: { icon: "❄️", desc: "Heavy snow showers", bg: "snowy" },

  95: { icon: "⛈️", desc: "Thunderstorm", bg: "thunder" },
  96: { icon: "⛈️", desc: "Thunderstorm with slight hail", bg: "thunder" },
  99: { icon: "⛈️", desc: "Thunderstorm with heavy hail", bg: "thunder" },
};


function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [startIndex, setStartIndex] = useState(0);

  const fetchWeather = async () => {
    setLoading(true);
    setError("");
    setWeather(null);
    setForecast([]);

    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
      );
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError("City not found!");
        setLoading(false);
        return;
      }

      const { latitude, longitude, name } = geoData.results[0];

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode,windspeed_10m_max&timezone=auto`
      );
      const weatherData = await weatherRes.json();

      setWeather({ ...weatherData.current_weather, city: name });
      setForecast(
        weatherData.daily.time.map((date, i) => ({
          date,
          max: weatherData.daily.temperature_2m_max[i],
          min: weatherData.daily.temperature_2m_min[i],
          code: weatherData.daily.weathercode[i],
        }))
      );
    } catch (err) {
      console.error(err);
      setError("Failed to fetch weather data!");
    }
    setLoading(false);
  };

  const bgClass =
    weather && weatherMapping[weather.weathercode]?.bg
      ? weatherMapping[weather.weathercode].bg
      : "default";

  const handlePrev = () => {
    if (startIndex > 0) setStartIndex(startIndex - 1);
  };

  const handleNext = () => {
    if (startIndex < forecast.length - 3) setStartIndex(startIndex + 1);
  };

  return (
    <div className={`app ${bgClass}`}>

      <div className="overlay">
        
        <div className="card">
          <header className="app-header">
        <h1>Weather Now</h1>
      </header>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter city name"
          />
          <button onClick={fetchWeather}>Get Weather</button>

          {loading && <p>Loading...</p>}
          {error && <p style={{ color: "red" }}>{error}</p>}

          {weather && (
            <div className="weather-info">
              <h2>{weather.city}</h2>
              <div className="current-weather">
                <div className="icon">{weatherMapping[weather.weathercode]?.icon}</div>
                <div className="temp">{weather.temperature}°C</div>
                <div className="desc">{weatherMapping[weather.weathercode]?.desc}</div>
              </div>

              <div className="additional-info">
                <div className="info-item">
                  <p>Wind</p>
                  <p>{weather.windspeed} km/h</p>
                </div>
                <div className="info-item">
                  <p>Sky</p>
                  <p>{weatherMapping[weather.weathercode]?.desc}</p>
                </div>
              </div>
            </div>
          )}

          {forecast.length > 0 && (
            <div className="forecast-container">
              <button className="nav-btn" onClick={handlePrev} disabled={startIndex === 0}>
                ◀
              </button>
              <div className="forecast">
                {forecast.slice(startIndex, startIndex + 4).map((day) => (
                  <div className="forecast-day" key={day.date}>
                    <p>{day.date}</p>
                    <div className="icon">
                      {weatherMapping[day.code]?.icon || "❓"}
                    </div>
                    <p>{day.max}° / {day.min}°</p>
                  </div>
                ))}
              </div>
              <button
                className="nav-btn"
                onClick={handleNext}
                disabled={startIndex >= forecast.length - 4}
              >
                ▶
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;








