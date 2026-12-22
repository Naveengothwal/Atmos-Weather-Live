
(function () {
  const { useState, useEffect, useMemo, useRef, useCallback } = React;
  const h = React.createElement;

  const QUICK_CITIES = [
    { name: 'Jaipur', admin1: 'Rajasthan', country: 'India', latitude: 26.9124, longitude: 75.7873 },
    { name: 'New York', admin1: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.006 },
    { name: 'London', admin1: 'England', country: 'United Kingdom', latitude: 51.5072, longitude: -0.1276 },
    { name: 'Tokyo', admin1: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503 },
    { name: 'Paris', admin1: 'Île-de-France', country: 'France', latitude: 48.8566, longitude: 2.3522 },
    { name: 'Los Angeles', admin1: 'California', country: 'United States', latitude: 34.0522, longitude: -118.2437 },
    { name: 'Chicago', admin1: 'Illinois', country: 'United States', latitude: 41.8781, longitude: -87.6298 },
    { name: 'Shimla', admin1: 'Himachal Pradesh', country: 'India', latitude: 31.1048, longitude: 77.1734 },
  ];

  const WMO_MAP = {
    0: { label: 'Clear Sky', category: 'clear', icon: 'sun' },
    1: { label: 'Mainly Clear', category: 'clear', icon: 'sun-cloud' },
    2: { label: 'Partly Cloudy', category: 'cloudy', icon: 'sun-cloud' },
    3: { label: 'Overcast', category: 'cloudy', icon: 'cloud' },
    45: { label: 'Foggy', category: 'cloudy', icon: 'fog' },
    48: { label: 'Rime Fog', category: 'snow', icon: 'fog' },
    51: { label: 'Light Drizzle', category: 'rain', icon: 'rain' },
    53: { label: 'Moderate Drizzle', category: 'rain', icon: 'rain' },
    55: { label: 'Dense Drizzle', category: 'rain', icon: 'rain' },
    56: { label: 'Freezing Drizzle', category: 'snow', icon: 'snow' },
    57: { label: 'Dense Freezing Drizzle', category: 'snow', icon: 'snow' },
    61: { label: 'Slight Rain', category: 'rain', icon: 'rain' },
    63: { label: 'Moderate Rain', category: 'rain', icon: 'rain' },
    65: { label: 'Heavy Rain', category: 'rain', icon: 'rain' },
    66: { label: 'Freezing Rain', category: 'snow', icon: 'snow' },
    67: { label: 'Heavy Freezing Rain', category: 'snow', icon: 'snow' },
    71: { label: 'Light Snowfall', category: 'snow', icon: 'snow' },
    73: { label: 'Moderate Snowfall', category: 'snow', icon: 'snow' },
    75: { label: 'Heavy Snowfall', category: 'snow', icon: 'snow' },
    77: { label: 'Snow Grains', category: 'snow', icon: 'snow' },
    80: { label: 'Rain Showers', category: 'rain', icon: 'rain' },
    81: { label: 'Moderate Showers', category: 'rain', icon: 'rain' },
    82: { label: 'Violent Showers', category: 'storm', icon: 'storm' },
    85: { label: 'Snow Showers', category: 'snow', icon: 'snow' },
    86: { label: 'Heavy Snow Showers', category: 'snow', icon: 'snow' },
    95: { label: 'Thunderstorm', category: 'storm', icon: 'storm' },
    96: { label: 'Thunderstorm & Hail', category: 'storm', icon: 'storm' },
    99: { label: 'Severe Thunderstorm', category: 'storm', icon: 'storm' },
  };

  const THEME_META = {
    clear: { name: 'Sunny', accent: '#fbbf24' },
    night: { name: 'Clear Night', accent: '#a5b4fc' },
    rain: { name: 'Rainy', accent: '#38bdf8' },
    snow: { name: 'Snow / Ice', accent: '#bae6fd' },
    storm: { name: 'Storm', accent: '#f59e0b' },
    cloudy: { name: 'Cloudy', accent: '#94a3b8' },
  };

  function decodeWmo(code, isDay = 1, tempC = 20) {
    const base = WMO_MAP[code] || { label: 'Partly Cloudy', category: 'cloudy', icon: 'cloud' };
    let theme = base.category;
    if (theme === 'clear' && !isDay) theme = 'night';
    else if (theme === 'clear' && tempC <= 2) theme = 'snow';
    return { ...base, theme };
  }

  function getWindDirection(deg) {
    if (deg === undefined || deg === null || Number.isNaN(deg)) return 'N/A';
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
  }

  function formatTemp(tempC, unit) {
    if (tempC === undefined || tempC === null || Number.isNaN(tempC)) return '--';
    const val = unit === 'F' ? (tempC * 9) / 5 + 32 : tempC;
    return `${Math.round(val)}°`;
  }

  function convertTempNumber(tempC, unit) {
    return Number((unit === 'F' ? (tempC * 9) / 5 + 32 : tempC).toFixed(1));
  }

  function formatWind(speedKmh, windUnit) {
    if (speedKmh === undefined || speedKmh === null || Number.isNaN(speedKmh)) return 'N/A';
    return windUnit === 'ms' ? `${(speedKmh / 3.6).toFixed(1)} m/s` : `${speedKmh.toFixed(1)} km/h`;
  }

  function formatHourLabel(iso) {
    if (!iso) return '';
    const timePart = iso.split('T')[1] || '00:00';
    const hour = parseInt(timePart.split(':')[0], 10);
    if (Number.isNaN(hour)) return timePart;
    if (hour === 0) return '12 AM';
    if (hour === 12) return '12 PM';
    return hour > 12 ? `${hour - 12} PM` : `${hour} AM`;
  }

  function formatClockTime(iso) {
    if (!iso) return '--:--';
    const [hStr, mStr] = (iso.split('T')[1] || '00:00').split(':');
    const hr = parseInt(hStr, 10);
    if (Number.isNaN(hr)) return iso;
    return `${hr % 12 === 0 ? 12 : hr % 12}:${mStr || '00'} ${hr >= 12 ? 'PM' : 'AM'}`;
  }

  function formatDayName(dateStr, idx) {
    if (idx === 0) return 'Today';
    const d = new Date(`${dateStr}T12:00:00`);
    return Number.isNaN(d.getTime())
      ? dateStr
      : d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function WeatherSvg({ iconType, isDay = 1, size = 48 }) {
    const common = {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
    };

    if (iconType === 'sun') {
      if (!isDay) {
        return h(
          'svg',
          { ...common, stroke: '#c7d2fe' },
          h('path', { d: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' })
        );
      }
      return h(
        'svg',
        { ...common, stroke: '#fcd34d' },
        h('circle', { cx: 12, cy: 12, r: 4 }),
        h('path', {
          d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41',
        })
      );
    }

    if (iconType === 'rain') {
      return h(
        'svg',
        { ...common, stroke: '#7dd3fc' },
        h('path', { d: 'M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242' }),
        h('path', { d: 'M8 19v2M12 19v2M16 19v2' })
      );
    }

    if (iconType === 'snow') {
      return h(
        'svg',
        { ...common, stroke: '#cffafe' },
        h('path', { d: 'M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242' }),
        h('path', { d: 'M8 19h.01M12 20h.01M16 19h.01M10 17h.01M14 17h.01' })
      );
    }

    if (iconType === 'storm') {
      return h(
        'svg',
        { ...common, stroke: '#fbbf24' },
        h('path', { d: 'M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973', stroke: '#cbd5e1' }),
        h('path', { d: 'm13 12-3 5h4l-3 5' })
      );
    }

    if (iconType === 'sun-cloud') {
      return h(
        'svg',
        { ...common, stroke: '#fde68a' },
        h('path', { d: 'M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.947 12.65a4 4 0 0 0-5.925-4.128' }),
        h('path', { d: 'M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z', stroke: '#e2e8f0' })
      );
    }

    return h(
      'svg',
      { ...common, stroke: '#cbd5e1' },
      h('path', { d: 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z' })
    );
  }

  function WeatherBackdrop({ theme }) {
    const rainDrops = useMemo(
      () =>
        Array.from({ length: 48 }, (_, i) => ({
          id: i,
          left: `${(i * 2.15 + (i % 5) * 1.7) % 100}%`,
          delay: `${((i * 0.17) % 1.8).toFixed(2)}s`,
          duration: `${(0.65 + (i % 6) * 0.12).toFixed(2)}s`,
          height: 18 + (i % 4) * 10,
          opacity: 0.22 + (i % 5) * 0.1,
        })),
      []
    );

    const snowFlakes = useMemo(
      () =>
        Array.from({ length: 42 }, (_, i) => ({
          id: i,
          left: `${(i * 2.4 + (i % 7) * 1.9) % 100}%`,
          delay: `${((i * 0.35) % 6).toFixed(2)}s`,
          duration: `${(5 + (i % 6) * 1.4).toFixed(2)}s`,
          size: 4 + (i % 5) * 2,
          opacity: 0.35 + (i % 5) * 0.12,
        })),
      []
    );

    const stars = useMemo(
      () =>
        Array.from({ length: 55 }, (_, i) => ({
          id: i,
          left: `${(i * 7.3 + (i % 4) * 3.1) % 100}%`,
          top: `${(i * 5.7 + (i % 3) * 4.2) % 62}%`,
          size: i % 5 === 0 ? 3 : 2,
          delay: `${((i * 0.4) % 4).toFixed(2)}s`,
        })),
      []
    );

    return h(
      'div',
      { className: `backdrop backdrop--${theme}`, 'aria-hidden': 'true' },
      theme === 'clear' && h('div', { className: 'sun-glow' }),
      theme === 'night' &&
        stars.map((s) =>
          h('span', {
            key: s.id,
            className: 'star',
            style: { left: s.left, top: s.top, width: `${s.size}px`, height: `${s.size}px`, animationDelay: s.delay },
          })
        ),
      (theme === 'rain' || theme === 'storm') &&
        rainDrops.map((d) =>
          h('span', {
            key: d.id,
            className: 'raindrop',
            style: {
              left: d.left,
              height: `${d.height}px`,
              '--op': d.opacity,
              animationDuration: d.duration,
              animationDelay: d.delay,
            },
          })
        ),
      theme === 'storm' && h('div', { className: 'lightning-flash' }),
      theme === 'snow' && h('div', { className: 'frost-overlay' }),
      theme === 'snow' &&
        snowFlakes.map((f) =>
          h('span', {
            key: f.id,
            className: 'snowflake',
            style: {
              left: f.left,
              width: `${f.size}px`,
              height: `${f.size}px`,
              '--op': f.opacity,
              animationDuration: f.duration,
              animationDelay: f.delay,
            },
          })
        ),
      theme === 'cloudy' && [
        h('div', { key: 'c1', className: 'cloud-band cloud-band--1' }),
        h('div', { key: 'c2', className: 'cloud-band cloud-band--2' }),
      ],
      h('div', { className: 'backdrop__scrim' })
    );
  }

  function HourlyChart({ hourly, unit, windUnit, metric, accentColor }) {
    const canvasRef = useRef(null);
    const chartInstanceRef = useRef(null);

    useEffect(() => {
      if (!canvasRef.current || !hourly || !hourly.length || typeof Chart === 'undefined') return;
      const ctx = canvasRef.current.getContext('2d');

      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }

      const labels = hourly.map((item) => item.label);
      const primaryColor = metric === 'wind' ? '#34d399' : metric === 'humidity' ? '#38bdf8' : accentColor;

      const gradient = ctx.createLinearGradient(0, 0, 0, 260);
      gradient.addColorStop(0, `${primaryColor}77`);
      gradient.addColorStop(1, `${primaryColor}05`);

      const datasets = [];
      if (metric === 'temp') {
        datasets.push({
          type: 'bar',
          label: 'Rain Chance (%)',
          data: hourly.map((item) => item.rainChance),
          yAxisID: 'yRain',
          backgroundColor: 'rgba(56, 189, 248, 0.3)',
          borderRadius: 4,
          barThickness: 10,
          order: 2,
        });
        datasets.push({
          type: 'line',
          label: `Temperature (°${unit})`,
          data: hourly.map((item) => convertTempNumber(item.tempC, unit)),
          yAxisID: 'yMain',
          borderColor: primaryColor,
          backgroundColor: gradient,
          borderWidth: 3,
          fill: true,
          tension: 0.38,
          pointRadius: 2,
          pointHoverRadius: 6,
          pointBackgroundColor: '#ffffff',
          order: 1,
        });
      } else if (metric === 'wind') {
        datasets.push({
          type: 'line',
          label: `Wind Speed (${windUnit === 'ms' ? 'm/s' : 'km/h'})`,
          data: hourly.map((item) =>
            windUnit === 'ms' ? Number((item.windKmh / 3.6).toFixed(1)) : Number(item.windKmh.toFixed(1))
          ),
          yAxisID: 'yMain',
          borderColor: primaryColor,
          backgroundColor: gradient,
          borderWidth: 3,
          fill: true,
          tension: 0.38,
          pointRadius: 2,
          pointHoverRadius: 6,
          pointBackgroundColor: '#ffffff',
        });
      } else {
        datasets.push({
          type: 'line',
          label: 'Humidity (%)',
          data: hourly.map((item) => item.humidity),
          yAxisID: 'yMain',
          borderColor: primaryColor,
          backgroundColor: gradient,
          borderWidth: 3,
          fill: true,
          tension: 0.38,
          pointRadius: 2,
          pointHoverRadius: 6,
          pointBackgroundColor: '#ffffff',
        });
      }

      chartInstanceRef.current = new Chart(ctx, {
        data: { labels, datasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: {
              labels: { color: 'rgba(255,255,255,0.78)', boxWidth: 12, font: { size: 11 } },
            },
            tooltip: {
              backgroundColor: 'rgba(15, 23, 42, 0.92)',
              titleColor: '#ffffff',
              bodyColor: '#e2e8f0',
              borderColor: 'rgba(255,255,255,0.16)',
              borderWidth: 1,
              padding: 10,
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: 'rgba(255,255,255,0.72)', maxTicksLimit: 9, font: { size: 11 } },
            },
            yMain: {
              position: 'left',
              grid: { color: 'rgba(255,255,255,0.1)' },
              ticks: {
                color: 'rgba(255,255,255,0.72)',
                font: { size: 11 },
                callback: (val) =>
                  metric === 'temp' ? `${Math.round(val)}°` : metric === 'humidity' ? `${val}%` : val,
              },
            },
            yRain: {
              display: false,
              min: 0,
              max: 100,
            },
          },
        },
      });

      return () => {
        if (chartInstanceRef.current) {
          chartInstanceRef.current.destroy();
        }
      };
    }, [hourly, unit, windUnit, metric, accentColor]);

    return h('div', { className: 'chart-container' }, h('canvas', { ref: canvasRef }));
  }

  function buildFallbackData(cityObj) {
    const now = new Date();
    const baseTemp = cityObj.name === 'Shimla' ? 4 : cityObj.name === 'London' ? 11 : 22;
    const hourly = Array.from({ length: 24 }, (_, idx) => {
      const hr = (now.getHours() + idx) % 24;
      const temp = Number((baseTemp + Math.sin(((hr - 8) / 24) * Math.PI * 2) * 5).toFixed(1));
      const isDay = hr >= 6 && hr <= 18 ? 1 : 0;
      const d = new Date(now.getTime() + idx * 3600000);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(
        2,
        '0'
      )}T${String(d.getHours()).padStart(2, '0')}:00`;
      return {
        time: iso,
        label: idx === 0 ? 'Now' : formatHourLabel(iso),
        tempC: temp,
        feelsLikeC: Number((temp - 1.1).toFixed(1)),
        rainChance: cityObj.name === 'London' ? 55 : 15,
        windKmh: Number((10 + (idx % 5) * 2.2).toFixed(1)),
        humidity: 48 + (idx % 4) * 5,
        weatherCode: cityObj.name === 'Shimla' ? 71 : cityObj.name === 'London' ? 61 : isDay ? 1 : 0,
        isDay,
      };
    });

    const daily = Array.from({ length: 5 }, (_, idx) => {
      const d = new Date(now.getTime() + idx * 86400000);
      const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(
        2,
        '0'
      )}`;
      return {
        date: dateStr,
        maxC: baseTemp + 5 - (idx % 2),
        minC: baseTemp - 4 + (idx % 2),
        weatherCode: cityObj.name === 'Shimla' ? 71 : cityObj.name === 'London' ? 61 : idx % 2 === 0 ? 0 : 2,
        rainMax: cityObj.name === 'London' ? 65 : 15,
        sunrise: `${dateStr}T06:55`,
        sunset: `${dateStr}T17:42`,
        uvMax: 5.4,
      };
    });

    return {
      location: cityObj,
      isFallback: true,
      timezone: 'Local',
      current: {
        time: hourly[0].time,
        tempC: hourly[0].tempC,
        feelsLikeC: hourly[0].feelsLikeC,
        humidity: hourly[0].humidity,
        windKmh: hourly[0].windKmh,
        windGustKmh: Number((hourly[0].windKmh + 8).toFixed(1)),
        windDir: 215,
        cloudCover: 24,
        pressure: 1014,
        weatherCode: hourly[0].weatherCode,
        isDay: hourly[0].isDay,
      },
      hourly,
      daily,
    };
  }

  function App() {
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [weather, setWeather] = useState(null);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');
    const [unit, setUnit] = useState('C');
    const [windUnit, setWindUnit] = useState('kmh');
    const [chartMetric, setChartMetric] = useState('temp');
    const [themeOverride, setThemeOverride] = useState(null);
    const [geoLoading, setGeoLoading] = useState(false);
    const searchRef = useRef(null);

    const fetchWeatherForCity = useCallback(async (cityObj) => {
      setLoading(true);
      setErrorMsg('');
      setThemeOverride(null);
      try {
        const url =
          `https://api.open-meteo.com/v1/forecast?latitude=${cityObj.latitude}&longitude=${cityObj.longitude}` +
          `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
          `&hourly=temperature_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,relative_humidity_2m,is_day` +
          `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max` +
          `&timezone=auto&forecast_days=5`;

        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();

        const currentHourPrefix = (data.current.time || '').slice(0, 13);
        let startIdx = data.hourly.time.findIndex((t) => t.startsWith(currentHourPrefix));
        if (startIdx < 0) startIdx = 0;

        const hourly = data.hourly.time.slice(startIdx, startIdx + 24).map((iso, offset) => {
          const i = startIdx + offset;
          return {
            time: iso,
            label: offset === 0 ? 'Now' : formatHourLabel(iso),
            tempC: Number(data.hourly.temperature_2m[i] ?? 0),
            feelsLikeC: Number(data.hourly.apparent_temperature[i] ?? 0),
            rainChance: Number(data.hourly.precipitation_probability[i] ?? 0),
            windKmh: Number(data.hourly.wind_speed_10m[i] ?? 0),
            humidity: Number(data.hourly.relative_humidity_2m[i] ?? 0),
            weatherCode: Number(data.hourly.weather_code[i] ?? 0),
            isDay: Number(data.hourly.is_day[i] ?? 1),
          };
        });

        const daily = (data.daily?.time || []).map((dateStr, i) => ({
          date: dateStr,
          maxC: Number(data.daily.temperature_2m_max[i] ?? 0),
          minC: Number(data.daily.temperature_2m_min[i] ?? 0),
          weatherCode: Number(data.daily.weather_code[i] ?? 0),
          rainMax: Number(data.daily.precipitation_probability_max[i] ?? 0),
          sunrise: data.daily.sunrise?.[i] || '',
          sunset: data.daily.sunset?.[i] || '',
          uvMax: Number(data.daily.uv_index_max?.[i] ?? 0),
        }));

        setWeather({
          location: cityObj,
          isFallback: false,
          timezone: data.timezone_abbreviation || data.timezone || 'Local',
          current: {
            time: data.current.time,
            tempC: Number(data.current.temperature_2m),
            feelsLikeC: Number(data.current.apparent_temperature),
            humidity: Number(data.current.relative_humidity_2m),
            windKmh: Number(data.current.wind_speed_10m),
            windGustKmh: Number(data.current.wind_gusts_10m),
            windDir: Number(data.current.wind_direction_10m),
            cloudCover: Number(data.current.cloud_cover),
            pressure: Math.round(Number(data.current.surface_pressure)),
            weatherCode: Number(data.current.weather_code),
            isDay: Number(data.current.is_day),
          },
          hourly,
          daily,
        });
      } catch (err) {
        setErrorMsg('Live weather API is temporarily unreachable. Showing sample forecast.');
        setWeather(buildFallbackData(cityObj));
      } finally {
        setLoading(false);
      }
    }, []);

    useEffect(() => {
      fetchWeatherForCity(QUICK_CITIES[0]);
    }, [fetchWeatherForCity]);

    useEffect(() => {
      const onDocClick = (e) => {
        if (searchRef.current && !searchRef.current.contains(e.target)) {
          setShowSuggestions(false);
        }
      };
      document.addEventListener('mousedown', onDocClick);
      return () => document.removeEventListener('mousedown', onDocClick);
    }, []);

    useEffect(() => {
      const q = searchQuery.trim();
      if (q.length < 2) {
        setSuggestions([]);
        return;
      }
      let cancelled = false;
      const timer = setTimeout(async () => {
        try {
          const res = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`
          );
          if (!res.ok) return;
          const data = await res.json();
          if (!cancelled) {
            setSuggestions(data.results || []);
            setShowSuggestions(true);
          }
        } catch {
          if (!cancelled) setSuggestions([]);
        }
      }, 300);
      return () => {
        cancelled = true;
        clearTimeout(timer);
      };
    }, [searchQuery]);

    const handleManualSearch = async (e) => {
      e.preventDefault();
      const q = searchQuery.trim();
      if (!q) return;
      setShowSuggestions(false);
      setErrorMsg('');

      if (suggestions.length > 0) {
        const top = suggestions[0];
        setSearchQuery('');
        fetchWeatherForCity({
          name: top.name,
          admin1: top.admin1 || '',
          country: top.country || '',
          latitude: top.latitude,
          longitude: top.longitude,
        });
        return;
      }

      setLoading(true);
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`
        );
        const data = await res.json();
        if (!data.results || !data.results.length) {
          setErrorMsg(`No location found for "${q}". Please check the spelling.`);
          setLoading(false);
          return;
        }
        const m = data.results[0];
        setSearchQuery('');
        await fetchWeatherForCity({
          name: m.name,
          admin1: m.admin1 || '',
          country: m.country || '',
          latitude: m.latitude,
          longitude: m.longitude,
        });
      } catch {
        setErrorMsg(`Could not search "${q}" right now. Try again or select a quick city.`);
        setLoading(false);
      }
    };

    const handleMyLocation = () => {
      if (!navigator.geolocation) {
        setErrorMsg('Geolocation is not supported by your browser.');
        return;
      }
      setGeoLoading(true);
      setErrorMsg('');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGeoLoading(false);
          fetchWeatherForCity({
            name: 'Your Location',
            admin1: `${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°`,
            country: 'GPS',
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        () => {
          setGeoLoading(false);
          setErrorMsg('Location access denied. Type any city name manually in the search bar.');
        },
        { timeout: 8000 }
      );
    };

    const liveCondition = useMemo(() => {
      if (!weather) return { label: 'Clear Sky', icon: 'sun', theme: 'clear' };
      return decodeWmo(weather.current.weatherCode, weather.current.isDay, weather.current.tempC);
    }, [weather]);

    const activeTheme = themeOverride || liveCondition.theme;
    const themeInfo = THEME_META[activeTheme] || THEME_META.clear;
    const today = weather?.daily?.[0];

    const weeklyRange = useMemo(() => {
      if (!weather?.daily?.length) return { min: 0, max: 40 };
      const min = Math.min(...weather.daily.map((d) => d.minC));
      const max = Math.max(...weather.daily.map((d) => d.maxC));
      return { min, max: max === min ? min + 1 : max };
    }, [weather]);

    return h(
      React.Fragment,
      null,
      h(WeatherBackdrop, { theme: activeTheme }),
      h(
        'div',
        { className: 'app-shell' },
        // Header
        h(
          'header',
          { className: 'header' },
          h(
            'div',
            { className: 'header-top' },
            h(
              'div',
              { className: 'brand' },
              h(
                'div',
                { className: 'brand__icon' },
                h(WeatherSvg, { iconType: liveCondition.icon, isDay: weather?.current?.isDay ?? 1, size: 22 })
              ),
              h(
                'div',
                null,
                h('h1', { className: 'brand__title' }, 'Atmos Weather'),
                h('p', { className: 'brand__sub' }, 'Live React meteorological dashboard')
              )
            ),
            h(
              'div',
              { className: 'controls-row' },
              h(
                'div',
                { className: 'segmented' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: `segmented__btn ${unit === 'C' ? 'segmented__btn--active' : ''}`,
                    onClick: () => setUnit('C'),
                  },
                  '°C'
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: `segmented__btn ${unit === 'F' ? 'segmented__btn--active' : ''}`,
                    onClick: () => setUnit('F'),
                  },
                  '°F'
                )
              ),
              h(
                'div',
                { className: 'segmented' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: `segmented__btn ${windUnit === 'kmh' ? 'segmented__btn--active' : ''}`,
                    onClick: () => setWindUnit('kmh'),
                  },
                  'km/h'
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: `segmented__btn ${windUnit === 'ms' ? 'segmented__btn--active' : ''}`,
                    onClick: () => setWindUnit('ms'),
                  },
                  'm/s'
                )
              ),
              h(
                'button',
                {
                  type: 'button',
                  className: 'icon-btn',
                  title: 'Refresh weather',
                  onClick: () => weather && fetchWeatherForCity(weather.location),
                },
                h('span', { className: loading ? 'spin' : '' }, '↻')
              )
            )
          ),

          // Search + Geolocation
          h(
            'div',
            { className: 'search-row' },
            h(
              'div',
              { className: 'search-box', ref: searchRef },
              h(
                'form',
                { className: 'search-form', onSubmit: handleManualSearch },
                h('span', { className: 'search-icon' }, '🔍'),
                h('input', {
                  type: 'text',
                  className: 'search-input',
                  value: searchQuery,
                  onChange: (e) => setSearchQuery(e.target.value),
                  onFocus: () => suggestions.length > 0 && setShowSuggestions(true),
                  placeholder: 'Search any city worldwide (e.g. Jaipur, Shimla, London, Tokyo)...',
                }),
                searchQuery &&
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'search-clear',
                      onClick: () => {
                        setSearchQuery('');
                        setSuggestions([]);
                        setShowSuggestions(false);
                      },
                    },
                    '✕'
                  ),
                h('button', { type: 'submit', className: 'search-submit' }, 'Search')
              ),
              showSuggestions &&
                suggestions.length > 0 &&
                h(
                  'div',
                  { className: 'suggestions' },
                  suggestions.map((item) =>
                    h(
                      'button',
                      {
                        key: `${item.id}-${item.latitude}`,
                        type: 'button',
                        className: 'suggestion-item',
                        onClick: () => {
                          setShowSuggestions(false);
                          setSearchQuery('');
                          fetchWeatherForCity({
                            name: item.name,
                            admin1: item.admin1 || '',
                            country: item.country || '',
                            latitude: item.latitude,
                            longitude: item.longitude,
                          });
                        },
                      },
                      h(
                        'div',
                        null,
                        h('span', { className: 'suggestion-name' }, item.name),
                        h(
                          'span',
                          { className: 'suggestion-meta' },
                          [item.admin1, item.country].filter(Boolean).join(', ')
                        )
                      ),
                      h(
                        'span',
                        { className: 'suggestion-coords tabular' },
                        `${item.latitude.toFixed(2)}°, ${item.longitude.toFixed(2)}°`
                      )
                    )
                  )
                )
            ),
            h(
              'button',
              { type: 'button', className: 'geo-btn', onClick: handleMyLocation, disabled: geoLoading },
              geoLoading ? 'Locating...' : '📍 My Location'
            )
          ),

          // Quick cities + BG preview
          h(
            'div',
            { className: 'pills-bar' },
            h(
              'div',
              { className: 'pills-group' },
              QUICK_CITIES.map((c) => {
                const active = weather?.location?.name === c.name && weather?.location?.country === c.country;
                return h(
                  'button',
                  {
                    key: c.name,
                    type: 'button',
                    className: `pill ${active ? 'pill--active' : ''}`,
                    onClick: () => fetchWeatherForCity(c),
                  },
                  c.name
                );
              })
            ),
            h(
              'div',
              { className: 'pills-group' },
              h('span', { className: 'pills-label' }, 'BG:'),
              h(
                'button',
                {
                  type: 'button',
                  className: `pill ${themeOverride === null ? 'pill--auto' : ''}`,
                  onClick: () => setThemeOverride(null),
                },
                `Auto (${THEME_META[liveCondition.theme]?.name || 'Live'})`
              ),
              [
                { k: 'clear', l: 'Sunny' },
                { k: 'rain', l: 'Rain' },
                { k: 'snow', l: 'Snow / Ice' },
                { k: 'storm', l: 'Storm' },
                { k: 'cloudy', l: 'Cloudy' },
                { k: 'night', l: 'Night' },
              ].map((t) =>
                h(
                  'button',
                  {
                    key: t.k,
                    type: 'button',
                    className: `pill ${themeOverride === t.k ? 'pill--active' : ''}`,
                    onClick: () => setThemeOverride(t.k),
                  },
                  t.l
                )
              )
            )
          )
        ),

        // Error Notice
        errorMsg &&
          h(
            'div',
            { className: 'notice' },
            h('span', null, `⚠️ ${errorMsg}`),
            h('button', { type: 'button', onClick: () => setErrorMsg('') }, '✕')
          ),

        // Main Content
        loading && !weather
          ? h('div', { className: 'glass-card loading-box' }, 'Fetching live weather data...')
          : weather &&
              h(
                'main',
                null,
                // Top Grid: Hero + Metrics
                h(
                  'div',
                  { className: 'top-grid' },
                  h(
                    'section',
                    { className: 'glass-card hero-card' },
                    h(
                      'div',
                      null,
                      h(
                        'div',
                        { className: 'hero-head' },
                        h(
                          'div',
                          null,
                          h('h2', { className: 'hero-city' }, weather.location.name),
                          h(
                            'p',
                            { className: 'hero-region' },
                            [weather.location.admin1, weather.location.country].filter(Boolean).join(', ')
                          )
                        ),
                        h('span', { className: 'status-badge' }, weather.isFallback ? 'Sample Preview' : 'Live API')
                      ),
                      h(
                        'div',
                        { className: 'hero-main' },
                        h(
                          'div',
                          null,
                          h('div', { className: 'hero-temp tabular' }, formatTemp(weather.current.tempC, unit)),
                          h('p', { className: 'hero-cond' }, liveCondition.label),
                          h(
                            'p',
                            { className: 'hero-sub tabular' },
                            `Feels like ${formatTemp(weather.current.feelsLikeC, unit)}` +
                              (today ? ` • H: ${formatTemp(today.maxC, unit)} / L: ${formatTemp(today.minC, unit)}` : '')
                          )
                        ),
                        h(
                          'div',
                          { className: 'hero-icon-wrap' },
                          h(WeatherSvg, { iconType: liveCondition.icon, isDay: weather.current.isDay, size: 60 })
                        )
                      )
                    ),
                    h(
                      'div',
                      { className: 'hero-footer tabular' },
                      h(
                        'div',
                        { className: 'sun-times' },
                        today?.sunrise && h('span', null, `🌅 ${formatClockTime(today.sunrise)}`),
                        today?.sunset && h('span', null, `🌇 ${formatClockTime(today.sunset)}`)
                      ),
                      h('span', null, `🕒 ${formatClockTime(weather.current.time)} ${weather.timezone}`)
                    )
                  ),

                  // 6 Atmospheric Metric Cards
                  h(
                    'section',
                    { className: 'metrics-grid' },
                    h(
                      'div',
                      { className: 'metric-card' },
                      h('div', { className: 'metric-head' }, h('span', null, 'Feels Like'), h('span', null, '🌡️')),
                      h(
                        'div',
                        null,
                        h('div', { className: 'metric-val tabular' }, formatTemp(weather.current.feelsLikeC, unit)),
                        h('p', { className: 'metric-note' }, 'Apparent temperature')
                      )
                    ),
                    h(
                      'div',
                      { className: 'metric-card' },
                      h('div', { className: 'metric-head' }, h('span', null, 'Humidity'), h('span', null, '💧')),
                      h(
                        'div',
                        null,
                        h('div', { className: 'metric-val tabular' }, `${weather.current.humidity}%`),
                        h(
                          'div',
                          { className: 'progress-track' },
                          h('div', {
                            className: 'progress-fill',
                            style: { width: `${Math.min(100, Math.max(0, weather.current.humidity))}%` },
                          })
                        )
                      )
                    ),
                    h(
                      'div',
                      { className: 'metric-card' },
                      h('div', { className: 'metric-head' }, h('span', null, 'Wind Speed'), h('span', null, '💨')),
                      h(
                        'div',
                        null,
                        h('div', { className: 'metric-val tabular' }, formatWind(weather.current.windKmh, windUnit)),
                        h(
                          'p',
                          { className: 'metric-note' },
                          `Dir: ${getWindDirection(weather.current.windDir)} (${Math.round(weather.current.windDir)}°)`
                        )
                      )
                    ),
                    h(
                      'div',
                      { className: 'metric-card' },
                      h('div', { className: 'metric-head' }, h('span', null, 'Wind Gusts'), h('span', null, '🌬️')),
                      h(
                        'div',
                        null,
                        h('div', { className: 'metric-val tabular' }, formatWind(weather.current.windGustKmh, windUnit)),
                        h('p', { className: 'metric-note' }, 'Peak wind burst')
                      )
                    ),
                    h(
                      'div',
                      { className: 'metric-card' },
                      h('div', { className: 'metric-head' }, h('span', null, 'Cloud Cover'), h('span', null, '☁️')),
                      h(
                        'div',
                        null,
                        h('div', { className: 'metric-val tabular' }, `${weather.current.cloudCover}%`),
                        h('p', { className: 'metric-note' }, `Max UV: ${today?.uvMax?.toFixed(1) ?? 'N/A'}`)
                      )
                    ),
                    h(
                      'div',
                      { className: 'metric-card' },
                      h('div', { className: 'metric-head' }, h('span', null, 'Pressure'), h('span', null, '🧭')),
                      h(
                        'div',
                        null,
                        h('div', { className: 'metric-val tabular' }, `${weather.current.pressure} hPa`),
                        h(
                          'p',
                          { className: 'metric-note' },
                          weather.current.pressure >= 1018
                            ? 'High • Stable air'
                            : weather.current.pressure <= 1006
                            ? 'Low • Unsettled'
                            : 'Normal pressure'
                        )
                      )
                    )
                  )
                ),

                // Full-Day 24-Hour Forecast Diagram
                h(
                  'section',
                  { className: 'glass-card diagram-card' },
                  h(
                    'div',
                    { className: 'section-head' },
                    h(
                      'div',
                      null,
                      h('h3', { className: 'section-title' }, '24-Hour Full-Day Forecast Diagram'),
                      h(
                        'p',
                        { className: 'section-sub' },
                        `Hourly weather breakdown for ${weather.location.name}`
                      )
                    ),
                    h(
                      'div',
                      { className: 'segmented' },
                      [
                        { id: 'temp', label: 'Temp & Rain' },
                        { id: 'wind', label: 'Wind' },
                        { id: 'humidity', label: 'Humidity' },
                      ].map((tab) =>
                        h(
                          'button',
                          {
                            key: tab.id,
                            type: 'button',
                            className: `segmented__btn ${chartMetric === tab.id ? 'segmented__btn--active' : ''}`,
                            onClick: () => setChartMetric(tab.id),
                          },
                          tab.label
                        )
                      )
                    )
                  ),
                  h(HourlyChart, {
                    hourly: weather.hourly,
                    unit,
                    windUnit,
                    metric: chartMetric,
                    accentColor: themeInfo.accent,
                  }),
                  h(
                    'div',
                    { className: 'hourly-strip' },
                    weather.hourly
                      .filter((_, idx) => idx % 2 === 0)
                      .map((hrItem) => {
                        const info = decodeWmo(hrItem.weatherCode, hrItem.isDay, hrItem.tempC);
                        return h(
                          'div',
                          { key: hrItem.time, className: 'hour-pill' },
                          h('span', { className: 'hour-pill__time' }, hrItem.label),
                          h(WeatherSvg, { iconType: info.icon, isDay: hrItem.isDay, size: 22 }),
                          h('span', { className: 'hour-pill__temp tabular' }, formatTemp(hrItem.tempC, unit)),
                          h('span', { className: 'hour-pill__rain tabular' }, `💧 ${hrItem.rainChance}%`)
                        );
                      })
                  )
                ),

                // 5-Day Forecast
                h(
                  'section',
                  { className: 'glass-card' },
                  h(
                    'div',
                    { className: 'section-head' },
                    h('h3', { className: 'section-title' }, '5-Day Forecast'),
                    h('span', { className: 'section-sub' }, 'Daily min / max range')
                  ),
                  h(
                    'div',
                    { className: 'daily-list' },
                    weather.daily.map((day, idx) => {
                      const info = decodeWmo(day.weatherCode, 1, day.maxC);
                      const leftPct = ((day.minC - weeklyRange.min) / (weeklyRange.max - weeklyRange.min)) * 100;
                      const widthPct = Math.max(
                        12,
                        ((day.maxC - day.minC) / (weeklyRange.max - weeklyRange.min)) * 100
                      );
                      return h(
                        'div',
                        { key: day.date, className: 'daily-row' },
                        h('strong', null, formatDayName(day.date, idx)),
                        h(
                          'div',
                          { className: 'daily-cond' },
                          h(WeatherSvg, { iconType: info.icon, isDay: 1, size: 20 }),
                          h('span', null, info.label)
                        ),
                        h('div', { className: 'daily-rain tabular' }, `💧 ${day.rainMax}%`),
                        h(
                          'div',
                          { className: 'daily-range tabular' },
                          h('span', { style: { color: 'rgba(255,255,255,0.65)' } }, formatTemp(day.minC, unit)),
                          h(
                            'div',
                            { className: 'range-bar' },
                            h('div', {
                              className: 'range-fill',
                              style: { left: `${leftPct}%`, width: `${Math.min(100 - leftPct, widthPct)}%` },
                            })
                          ),
                          h('strong', null, formatTemp(day.maxC, unit))
                        )
                      );
                    })
                  )
                )
              )
      )
    );
  }

  const rootEl = document.getElementById('root');
  if (rootEl) {
    ReactDOM.createRoot(rootEl).render(h(App));
  }
})();
