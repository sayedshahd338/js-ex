document.addEventListener("DOMContentLoaded", function () {
  const select = document.getElementById("global-country");

  fetch("https://date.nager.at/api/v3/AvailableCountries")
    .then((response) => response.json())
    .then((countries) => {
      countries.forEach((country) => {
        const option = document.createElement("option");
        option.value = country.countryCode;
        option.textContent = country.name;

        // عشان مصر تفضل متعلم عليها
        if (country.countryCode === "EG") {
          option.selected = true;
        }

        select.appendChild(option);
      });
    })
    .catch((error) => {
      console.error("Error fetching countries:", error);
    });
});
// Dashboard
// &&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
function showView(viewId) {
  const views = document.querySelectorAll(".view");
  const view = document.getElementById(viewId);

  views.forEach((v) => v.classList.remove("active"));

  if (view) view.classList.add("active");
}

const navItems = document.querySelectorAll(".sidebar-nav .nav-item");

// أول ما الصفحة تفتح
showView("dashboard-view");

navItems.forEach((item) => {
  item.addEventListener("click", () => {
    const targetView = item.dataset.view;
    showView(`${targetView}-view`);

    navItems.forEach((i) => i.classList.remove("active"));
    item.classList.add("active");
  });
});
// Holidays
//&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
const holidaysContainer = document.getElementById("holidays-content");
const countrySelect = document.getElementById("global-country");

const YEAR = new Date().getFullYear();

async function loadHolidays(countryCode) {
  holidaysContainer.innerHTML = "<p>Loading holidays...</p>";

  try {
    const res = await fetch(
      `https://date.nager.at/api/v3/PublicHolidays/${YEAR}/${countryCode}`,
    );

    const holidays = await res.json();
    holidaysContainer.innerHTML = "";

    holidays.forEach((holiday) => {
      const date = new Date(holiday.date);
      const day = date.getDate();
      const month = date.toLocaleString("en-US", { month: "short" });
      const weekday = date.toLocaleString("en-US", { weekday: "long" });

      const card = document.createElement("div");
      card.className = "holiday-card";

      card.innerHTML = `
        <div class="holiday-card-header">
          <div class="holiday-date-box">
            <span class="day">${day}</span>
            <span class="month">${month}</span>
          </div>
          <button class="holiday-action-btn">
            <i class="fa-regular fa-heart"></i>
          </button>
        </div>

        <h3>${holiday.localName}</h3>
        <p class="holiday-name">${holiday.name}</p>

        <div class="holiday-card-footer">
          <span class="holiday-day-badge">
            <i class="fa-regular fa-calendar"></i> ${weekday}
          </span>
          <span class="holiday-type-badge">
            ${holiday.global ? "Public" : "Local"}
          </span>
        </div>
      `;

      holidaysContainer.appendChild(card);
    });
  } catch (err) {
    holidaysContainer.innerHTML = "<p>Failed to load holidays </p>";
    console.error(err);
  }
}

countrySelect.addEventListener("change", () => {
  const countryCode = countrySelect.value;
  if (countryCode) {
    loadHolidays(countryCode);
  }
});

loadHolidays("EG");
// Weather
// &&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
const weatherCity = document.querySelector(".weather-location span");
const weatherDate = document.querySelector(".weather-time");
const tempValue = document.querySelector(".temp-value");
const feelsLike = document.querySelector(".weather-feels");
const highTemp = document.querySelector(".high");
const lowTemp = document.querySelector(".low");

const humidityValue = document.querySelector(
  ".detail-icon.humidity + .detail-info .detail-value",
);
const windValue = document.querySelector(
  ".detail-icon.wind + .detail-info .detail-value",
);
const uvValue = document.querySelector(
  ".detail-icon.uv + .detail-info .detail-value",
);
const precipValue = document.querySelector(
  ".detail-icon.precip + .detail-info .detail-value",
);

function getWeatherIcon(code) {
  if (code === 0) return "fa-sun";
  if ([1, 2].includes(code)) return "fa-cloud-sun";
  if ([3].includes(code)) return "fa-cloud";
  if ([45, 48].includes(code)) return "fa-smog";
  if (code >= 51 && code <= 67) return "fa-cloud-rain";
  if (code >= 71 && code <= 77) return "fa-snowflake";
  if (code >= 95) return "fa-cloud-bolt";
  return "fa-cloud";
}

async function loadWeatherByCountry(countryCode) {
  // 1️⃣ نجيب بيانات الدولة
  const countryRes = await fetch(
    `https://restcountries.com/v3.1/alpha/${countryCode}`,
  );
  const countryData = await countryRes.json();

  const country = countryData[0];
  const city = country.capital?.[0] || country.name.common;
  const [lat, lon] = country.capitalInfo?.latlng || country.latlng;

  // 2️⃣ نجيب الطقس
  const weatherRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,uv_index&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max&timezone=auto`,
  );

  const weather = await weatherRes.json();

  // 3️⃣ نعوّض البيانات (Current)
  weatherCity.textContent = city;
  weatherDate.textContent = new Date().toDateString();

  tempValue.textContent = Math.round(weather.current.temperature_2m);
  feelsLike.textContent = `Feels like ${Math.round(
    weather.current.apparent_temperature,
  )}°C`;

  highTemp.innerHTML = `<i class="fa-solid fa-arrow-up"></i> ${Math.round(
    weather.daily.temperature_2m_max[0],
  )}°`;

  lowTemp.innerHTML = `<i class="fa-solid fa-arrow-down"></i> ${Math.round(
    weather.daily.temperature_2m_min[0],
  )}°`;

  humidityValue.textContent = `${weather.current.relative_humidity_2m}%`;
  windValue.textContent = `${Math.round(weather.current.wind_speed_10m)} km/h`;
  uvValue.textContent = weather.current.uv_index;
  precipValue.textContent = `${weather.daily.precipitation_probability_max[0]}%`;

  // 4️⃣ أيقونة الهيرو
  const heroIcon = document.querySelector(".weather-hero-icon i");
  heroIcon.className = `fa-solid ${getWeatherIcon(
    weather.current.weather_code,
  )}`;
}

document.getElementById("global-country").addEventListener("change", (e) => {
  if (e.target.value) {
    loadWeatherByCountry(e.target.value);
  }
});

loadWeatherByCountry("EG");
// Long Weekend
// &&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&

function initLongWeekends() {
  const yearSelect = document.getElementById("global-year");
  const countrySelect = document.getElementById("global-country");
  const lwContent = document.getElementById("lw-content");

  async function loadLongWeekends() {
    const year = yearSelect.value;
    const country = countrySelect.value;

    if (!country) return;

    const url = `https://date.nager.at/api/v3/LongWeekend/${year}/${country}`;

    try {
      const res = await fetch(url);
      const data = await res.json();

      renderLongWeekends(data, year, country);
    } catch (err) {
      lwContent.innerHTML = `<p>Something went wrong </p>`;
      console.error(err);
    }
  }

  function renderLongWeekends(weekends, year, country) {
    lwContent.innerHTML = "";

    if (!weekends.length) {
      lwContent.innerHTML = `<p>No long weekends found</p>`;
      return;
    }

    weekends.forEach((weekend, index) => {
      const start = new Date(weekend.startDate);
      const end = new Date(weekend.endDate);

      lwContent.insertAdjacentHTML(
        "beforeend",
        `
        <div class="lw-card">
          <div class="lw-card-header">
            <span class="lw-badge">
              <i class="fa-solid fa-calendar-days"></i>
              ${weekend.dayCount} Days
            </span>
            <button class="holiday-action-btn">
              <i class="fa-regular fa-heart"></i>
            </button>
          </div>

          <h3>Long Weekend #${index + 1}</h3>

          <div class="lw-dates">
            <i class="fa-regular fa-calendar"></i>
            ${formatDate(start)} - ${formatDate(end)}, ${year}
          </div>

          <div class="lw-info-box ${
            weekend.needBridgeDay ? "warning" : "success"
          }">
            <i class="fa-solid ${
              weekend.needBridgeDay ? "fa-info-circle" : "fa-check-circle"
            }"></i>
            ${
              weekend.needBridgeDay
                ? "Requires taking a bridge day off"
                : "No extra days off needed!"
            }
          </div>
        </div>
        `,
      );
    });
  }

  function formatDate(date) {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }

  yearSelect.addEventListener("change", loadLongWeekends);
  countrySelect.addEventListener("change", loadLongWeekends);
}
initLongWeekends();
// Country Information
// &&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
// &&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
document.addEventListener("DOMContentLoaded", function () {
  // العناصر الأساسية
  const countrySelect = document.getElementById("global-country");
  const citySelect = document.getElementById("global-city");
  const exploreBtn = document.getElementById("global-search-btn");
  const clearBtn = document.getElementById("clear-selection-btn");
  const countryInfoSection = document.getElementById(
    "dashboard-country-info-section",
  );

  // Badge elements (الكارد الصغير)

  const badgeCountry = document.getElementById("selected-country-name");
  const badgeCity = document.getElementById("selected-city-name");
  const badgeFlag = document.querySelector(".selection-flag");
  const badgeFlag2 = document.querySelector("#selected-country-flag");

  // نخفي كارد الانفورميشن الكبير أول ما الصفحة تفتح
  countryInfoSection.style.display = "none";

  // تحميل الدول في Select
  fetch("https://date.nager.at/api/v3/AvailableCountries")
    .then((response) => response.json())
    .then((countries) => {
      countries.forEach((country) => {
        const option = document.createElement("option");
        option.value = country.countryCode;
        option.textContent = country.name;
        if (country.countryCode === "EG") option.selected = true;
        countrySelect.appendChild(option);
      });
    })
    .catch((error) => console.error("Error fetching countries:", error));

  // تحديث الكارد الصغير
  function updateBadge(countryCode, countryName, cityName = null) {
    // لو مفيش cityName محدد، نستخدم القيمة الحالية للـ select
    const city = cityName || citySelect.value || "—";

    // تحديث العلم
    badgeFlag2.src = `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
    badgeFlag.alt = countryName;

    // تحديث اسم الدولة
    badgeCountry.textContent = countryName;

    // تحديث المدينة
    badgeCity.textContent = `• ${city}`;
  }
  // تحميل بيانات الدولة
  async function loadCountryInfo(countryCode) {
    try {
      const res = await fetch(
        `https://restcountries.com/v3.1/alpha/${countryCode}`,
      );
      const data = await res.json();
      const country = data[0];

      // كارد كبير
      document.querySelector(".dashboard-country-flag").src = country.flags.png;
      document.querySelector(".dashboard-country-flag").alt =
        country.name.common;
      document.querySelector(".dashboard-country-title h3").textContent =
        country.name.common;
      document.querySelector(".official-name").textContent =
        country.name.official;
      document.querySelector(".region").innerHTML =
        `<i class="fa-solid fa-location-dot"></i> ${country.region} • ${country.subregion ?? ""}`;

      const details = document.querySelectorAll(
        ".dashboard-country-detail .value",
      );
      details[0].textContent = country.capital?.[0] || "—";
      details[1].textContent = country.population.toLocaleString();
      details[2].textContent = `${country.area.toLocaleString()} km²`;
      details[3].textContent = country.region;
      details[4].textContent =
        country.idd?.root && country.idd?.suffixes
          ? country.idd.root + country.idd.suffixes[0]
          : "—";
      details[5].textContent = country.car?.side ?? "—";
      details[6].textContent = country.startOfWeek ?? "—";

      // عملة
      const currencyBox = document.querySelector(
        ".dashboard-country-extra:nth-child(1) .extra-tags",
      );
      currencyBox.innerHTML = "";
      if (country.currencies) {
        Object.values(country.currencies).forEach((c) => {
          currencyBox.innerHTML += `<span class="extra-tag">${c.name} (${c.symbol ?? ""})</span>`;
        });
      }

      // لغات
      const langBox = document.querySelector(
        ".dashboard-country-extra:nth-child(2) .extra-tags",
      );
      langBox.innerHTML = "";
      if (country.languages) {
        Object.values(country.languages).forEach((lang) => {
          langBox.innerHTML += `<span class="extra-tag">${lang}</span>`;
        });
      }

      // حدود
      const bordersBox = document.querySelector(
        ".dashboard-country-extra:nth-child(3) .extra-tags",
      );
      bordersBox.innerHTML = "";
      if (country.borders?.length) {
        country.borders.forEach((b) => {
          bordersBox.innerHTML += `<span class="extra-tag border-tag">${b}</span>`;
        });
      } else {
        bordersBox.innerHTML = `<span class="extra-tag">None</span>`;
      }

      // خريطة
      document.querySelector(".btn-map-link").href = country.maps.googleMaps;

      // المنطقة الزمنية
      document.querySelector(".local-time-zone").textContent =
        country.timezones?.[0] ?? "UTC";

      // إظهار الكارد الكبير
      countryInfoSection.style.display = "block";
      countryInfoSection.classList.add("animate-fade-in");

      // تحديث الكارد الصغير
      updateBadge(countryCode, country.name.common);
    } catch (err) {
      console.error("Error loading country info:", err);
    }
  }

  // تحديث الكارد الصغير عند تغيير المدينة
  citySelect.addEventListener("change", () => {
    if (!countrySelect.value) return;
    const countryName = countrySelect.options[countrySelect.selectedIndex].text;
    updateBadge(countrySelect.value, countryName);
  });

  // -----------------------------
  // Explore Button
  // -----------------------------
  // لما تختار دولة
  exploreBtn.addEventListener("click", () => {
    if (!countrySelect.value) return;
    const countryName = countrySelect.options[countrySelect.selectedIndex].text;
    updateBadge(countrySelect.value, countryName, citySelect.value);
    loadCountryInfo(countrySelect.value); // كارد كبير
  });

  // لما تغير المدينة
  citySelect.addEventListener("change", () => {
    if (!countrySelect.value) return;
    const countryName = countrySelect.options[countrySelect.selectedIndex].text;
    updateBadge(countrySelect.value, countryName, citySelect.value);
  });

  // -----------------------------
  // Clear Button
  // -----------------------------
  clearBtn.addEventListener("click", () => {
    countryInfoSection.style.display = "none";
  });

  loadCountryInfo("EG");
});
// Currency Converter
// &&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
function initCurrencyConverter() {
  const amountInput = document.getElementById("currency-amount");
  const fromSelect = document.getElementById("currency-from");
  const toSelect = document.getElementById("currency-to");
  const convertBtn = document.getElementById("convert-btn");
  const resultBox = document.getElementById("currency-result");
  const swapBtn = document.getElementById("swap-currencies-btn");

  async function convertCurrency() {
    const amount = amountInput.value;
    const from = fromSelect.value;
    const to = toSelect.value;

    if (!amount || amount <= 0) return;

    const url = `https://v6.exchangerate-api.com/v6/1c577d93574d1ca393d7fe26/pair/${from}/${to}/${amount}`;
    try {
      const res = await fetch(url);
      const data = await res.json();

      renderResult(data, amount, from, to);
    } catch (error) {
      resultBox.innerHTML = " <p>Failed to convert </p>";
    }
  }

  function renderResult(data, amount, from, to) {
    resultBox.innerHTML = `
      <div class="conversion-display">
        <div class="conversion-from">
          <span class="amount">${Number(amount).toFixed(2)}</span>
          <span class="currency-code">${from}</span>
        </div>

        <div class="conversion-equals">
          <i class="fa-solid fa-equals"></i>
        </div>

        <div class="conversion-to">
          <span class="amount">${data.conversion_result.toFixed(2)}</span>
          <span class="currency-code">${to}</span>
        </div>
      </div>

      <div class="exchange-rate-info">
        <p>1 ${from} = ${data.conversion_rate} ${to}</p>
        <small>Last updated: ${formatDate(data.time_last_update_utc)}</small>
      </div>
    `;
  }

  function formatDate(dateString) {
    const d = new Date(dateString);
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  convertBtn.addEventListener("click", convertCurrency);
}

initCurrencyConverter();
// Sunrise & Sunset Times
// &&&&&&&&&&&&&&&&&&&&&&&&&&&&
document.addEventListener("DOMContentLoaded", () => {
  // العناصر في السكشن
  const sunLocation = document.querySelector(".sun-location h2");
  const sunDate = document.querySelector(".sun-date-display .date");
  const sunDay = document.querySelector(".sun-date-display .day");

  const dawnTime = document.querySelector(".sun-time-card.dawn .time");
  const sunriseTime = document.querySelector(".sun-time-card.sunrise .time");
  const noonTime = document.querySelector(".sun-time-card.noon .time");
  const sunsetTime = document.querySelector(".sun-time-card.sunset .time");
  const duskTime = document.querySelector(".sun-time-card.dusk .time");
  const daylightTime = document.querySelector(".sun-time-card.daylight .time");
  const dayProgressFill = document.querySelector(".day-progress-fill");

  const countrySelect = document.getElementById("global-country");
  const flagImg = document.querySelector(".current-selection-badge img");
  const countryNameSpan = document.querySelector(
    ".current-selection-badge span:first-child",
  );
  const citySpan = document.querySelector(
    ".current-selection-badge .selection-city",
  );

  function formatTime(timeString) {
    const date = new Date(timeString);
    let h = date.getHours();
    let m = date.getMinutes().toString().padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${m} ${ampm}`;
  }

  async function loadSunTimes(countryCode, date = "2026-01-25") {
    if (!countryCode) return;

    try {
      // بيانات الدولة
      const resCountry = await fetch(
        `https://restcountries.com/v3.1/alpha/${countryCode}`,
      );
      const country = (await resCountry.json())[0];

      const city = country.capital?.[0] || country.name.common;
      const lat = country.capitalInfo?.latlng?.[0] || country.latlng[0];
      const lng = country.capitalInfo?.latlng?.[1] || country.latlng[1];

      // بيانات الشروق والغروب
      const resSun = await fetch(
        `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&date=${date}&formatted=0`,
      );
      const r = (await resSun.json()).results;

      // تحديث السكشن
      sunLocation.textContent = city;
      sunDate.textContent = new Date(date).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
      sunDay.textContent = new Date(date).toLocaleDateString("en-US", {
        weekday: "long",
      });

      dawnTime.textContent = formatTime(r.civil_twilight_begin);
      sunriseTime.textContent = formatTime(r.sunrise);
      noonTime.textContent = formatTime(r.solar_noon);
      sunsetTime.textContent = formatTime(r.sunset);
      duskTime.textContent = formatTime(r.civil_twilight_end);

      const dayLengthSec = r.day_length;
      const hours = Math.floor(dayLengthSec / 3600);
      const minutes = Math.floor((dayLengthSec % 3600) / 60);
      daylightTime.textContent = `${hours}h ${minutes}m`;
      dayProgressFill.style.width = `${((dayLengthSec / 86400) * 100).toFixed(1)}%`;

      // تحديث العلم واسم الدولة والمدينة
      flagImg.src = `https://flagcdn.com/w40/${countryCode.toLowerCase()}.png`;
      countryNameSpan.textContent = country.name.common;
      citySpan.textContent = `• ${city}`;
    } catch (err) {
      console.error("Error loading sun times:", err);
    }
  }

  // تشغيل أول مرة
  loadSunTimes(countrySelect.value);

  // حدث تغير الدولة
  countrySelect.addEventListener("change", () => {
    loadSunTimes(countrySelect.value);
  });
});
// my plan
// &&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
function initMyPlans() {
  const plansContent = document.getElementById("plans-content");
  const clearBtn = document.getElementById("clear-all-plans-btn");

  const getPlans = () => JSON.parse(localStorage.getItem("saved")) || [];

  const savePlans = (plans) =>
    localStorage.setItem("saved", JSON.stringify(plans));

  // ? READ
  function renderPlans() {
    const plans = getPlans();
    plansContent.innerHTML = "";

    if (!plans.length) {
      plansContent.innerHTML = `<p>No Saved Plans</p>`;
      return;
    }

    plans.forEach((p) => {
      const div = document.createElement("div");
      div.innerHTML = p.html;
      const card = div.firstElementChild;
      card.dataset.id = p.id;
      plansContent.appendChild(card);
    });
  }

  // ? CREATE
  function addPlan(card, type) {
    const plans = getPlans();
    const id = card.querySelector("h3")?.textContent + type;

    plans.push({
      id,
      type,
      html: card.outerHTML,
    });

    savePlans(plans);
    renderPlans();
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".holiday-action-btn");
    if (!btn) return;

    const card = btn.closest(".holiday-card, .lw-card");
    if (!card) return;

    const type = card.classList.contains("holiday-card")
      ? "holiday"
      : "longweekend";

    addPlan(card, type);

    btn.querySelector("i")?.classList.replace("fa-regular", "fa-solid");
  });

  // ? CLEAR
  clearBtn?.addEventListener("click", () => {
    localStorage.removeItem("saved");
    renderPlans();
  });

  renderPlans();
}

initMyPlans();
