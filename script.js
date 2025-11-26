// 1. State

let allHolidays = [];
let currentRegion = "england-and-wales";

// 2. DOM references

const heroHolidayNameEl = document.getElementById("hero-holiday-name");
const heroCountdownEl = document.getElementById("hero-countdown");
const heroDateEl = document.getElementById("hero-date");
//const heroRegionEl = document.getElementById("hero-region");
const heroTipEl = document.getElementById("hero-tip");
const tableBodyEl = document.getElementById("holiday-table-body");
const regionButtons = document.querySelectorAll(".region-button");

// 3. Load data on page load

document.addEventListener("DOMContentLoaded", () => {
  loadHolidays()
    .then(() => {
      updateForRegion(currentRegion);
      setupRegionButtons();
    })
    .catch((error) => {
      console.error("Error loading holidays", error);
      heroHolidayNameEl.textContent = "Could not load holiday data";
      heroCountdownEl.textContent = "";
      heroDateEl.textContent = formatDayMonthYear(new Date(h.date));
      //heroRegionEl.textContent = "";
      heroTipEl.textContent = "";
    });
});

// 4. Fetch holidays from JSON

async function loadHolidays() {
  const response = await fetch("data/holidays.json");
  if (!response.ok) {
    throw new Error("Network response was not ok");
  }
  const data = await response.json();
  allHolidays = data;
}

// 5. Update page when region changes

function updateForRegion(region) {
  const today = new Date();
  const upcoming = getUpcomingHolidaysForRegion(allHolidays, region, today);

  if (upcoming.length === 0) {
    heroHolidayNameEl.textContent = "No upcoming holidays";
    heroCountdownEl.textContent = "";
    //heroRegionEl.textContent = formatRegionLabel(region);
    heroTipEl.textContent = "";
    tableBodyEl.innerHTML = "";
    return;
  }

  const nextHoliday = upcoming[0];

  renderHero(nextHoliday, region, today);
  renderTable(upcoming);
}

// 6. Filter + sort holidays for a region

function getUpcomingHolidaysForRegion(holidays, region, today) {
  return holidays
    .filter((holiday) => {
      const date = new Date(holiday.date);
      return (
        date >= startOfDay(today) &&
        holiday.regions.includes(region)
      );
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

// Helper: normalise to midnight

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// 7. Render hero card

function renderHero(holiday, region, today) {
  const holidayDate = new Date(holiday.date);
  const daysDiff = daysBetween(today, holidayDate);

  heroHolidayNameEl.textContent = holiday.name;

  if (daysDiff === 0) {
    heroCountdownEl.textContent = "Today";
  } else if (daysDiff === 1) {
    heroCountdownEl.textContent = "In 1 day";
  } else {
    heroCountdownEl.textContent = `In ${daysDiff} days`;
  }

  //heroRegionEl.textContent = `Region. ${formatRegionLabel(region)}`;
  heroTipEl.textContent = holiday.notes || "";
}

// Helper. inclusive day difference

function daysBetween(fromDate, toDate) {
  const start = startOfDay(fromDate);
  const end = startOfDay(toDate);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((end - start) / msPerDay);
}

// Helper. nice label for region
// This function is no longer needed, as I am not displaying the region in the hero card anymore
function formatRegionLabel(region) {
  switch (region) {
    case "england-and-wales":
      return "England and Wales";
    case "scotland":
      return "Scotland";
    case "northern-ireland":
      return "Northern Ireland";
    default:
      return region;
  }
}

// 8. Render table of upcoming holidays

function renderTable(holidays) {
  tableBodyEl.innerHTML = "";

  holidays.forEach((holiday) => {
    const date = new Date(holiday.date);

    const tr = document.createElement("tr");

    // Date cell
    const dateTd = document.createElement("td");
    dateTd.innerHTML = `
      <span class="holiday-date">
        ${formatDayMonth(date)}
      </span>
      <span class="holiday-weekday">
        ${formatWeekday(date)}
      </span>
    `;
    tr.appendChild(dateTd);

    // Holiday name cell
    const nameTd = document.createElement("td");
    nameTd.textContent = holiday.name;
    tr.appendChild(nameTd);

    // Notes cell
    const notesTd = document.createElement("td");
    notesTd.innerHTML = `<span class="holiday-notes">${holiday.notes || ""}</span>`;
    tr.appendChild(notesTd);

    tableBodyEl.appendChild(tr);
  });
}

// Date format helpers

function formatDayMonth(date) {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

function formatWeekday(date) {
  return date.toLocaleDateString("en-GB", {
    weekday: "long"
  });
}

// Used to display the date in the Hero card
function formatDayMonthYear(date) {
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

// 9. Region button interactions

function setupRegionButtons() {
  regionButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedRegion = button.getAttribute("data-region");

      if (selectedRegion === currentRegion) {
        return;
      }

      currentRegion = selectedRegion;
      setActiveRegionButton(selectedRegion);
      updateForRegion(selectedRegion);
    });
  });
}

function setActiveRegionButton(region) {
  regionButtons.forEach((button) => {
    const buttonRegion = button.getAttribute("data-region");
    if (buttonRegion === region) {
      button.classList.add("region-button--active");
    } else {
      button.classList.remove("region-button--active");
    }
  });
}
