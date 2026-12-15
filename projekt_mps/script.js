"use strict";

const bmiForm = document.querySelector("#bmi-form");
const heartForm = document.querySelector("#heart-form");
const paceForm = document.querySelector("#pace-form");
const themeToggleButtons = document.querySelectorAll("[data-theme-toggle]");

function updateThemeButtons() {
    const isDarkMode = document.documentElement.classList.contains("dark-mode");
    themeToggleButtons.forEach((button) => {
        button.setAttribute("aria-pressed", String(isDarkMode));
        button.setAttribute("aria-label", isDarkMode ? "Vypnout noční režim" : "Zapnout noční režim");
        button.title = isDarkMode ? "Vypnout noční režim" : "Zapnout noční režim";
        button.firstElementChild.textContent = isDarkMode ? "☀" : "☾";
    });
}

document.documentElement.classList.toggle("dark-mode", localStorage.getItem("sportcalc-theme") === "dark");
updateThemeButtons();

themeToggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const isDarkMode = document.documentElement.classList.toggle("dark-mode");
        localStorage.setItem("sportcalc-theme", isDarkMode ? "dark" : "light");
        updateThemeButtons();
    });
});

function showMessage(container, message, isError) {
    container.replaceChildren();
    const text = document.createElement("span");
    text.className = isError ? "result-error" : "result-detail";
    text.textContent = message;
    container.append(text);
}

function showResult(container, main, detail) {
    container.replaceChildren();
    const title = document.createElement("span");
    title.className = "result-main";
    title.textContent = main;
    container.append(title);

    if (detail) {
        const description = document.createElement("span");
        description.className = "result-detail";
        description.textContent = detail;
        container.append(description);
    }
}

function getBmiCategory(bmi) {
    if (bmi < 18.5) return "Podváha";
    if (bmi < 25) return "Normální rozmezí";
    if (bmi < 30) return "Nadváha";
    if (bmi < 35) return "Obezita I. stupně";
    if (bmi < 40) return "Obezita II. stupně";
    return "Obezita III. stupně";
}

if (bmiForm) {
    bmiForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!bmiForm.reportValidity()) return;

        const weight = Number(bmiForm.elements.weight.value);
        const heightInMeters = Number(bmiForm.elements.height.value) / 100;
        const bmi = weight / (heightInMeters * heightInMeters);
        showResult(document.querySelector("#bmi-result"), `BMI ${bmi.toFixed(1)}`, getBmiCategory(bmi));
    });
}

if (heartForm) {
    heartForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!heartForm.reportValidity()) return;

        const age = Number(heartForm.elements.age.value);
        const maxHeartRate = Math.round(208 - (0.7 * age));
        const zones = [
            { name: "Lehká", low: 0.5, high: 0.6, color: "#9bc875" },
            { name: "Aerobní", low: 0.6, high: 0.7, color: "#83b4db" },
            { name: "Tempo", low: 0.7, high: 0.8, color: "#efbe6b" },
            { name: "Vysoká intenzita", low: 0.8, high: 0.9, color: "#e99170" },
            { name: "Maximum", low: 0.9, high: 1, color: "#d97878" }
        ];
        const result = document.querySelector("#heart-result");
        result.replaceChildren();
        result.classList.add("has-zones");

        const heading = document.createElement("span");
        heading.className = "result-detail";
        heading.textContent = `Odhad maxima: ${maxHeartRate} tepů/min`;
        result.append(heading);

        zones.forEach((zone) => {
            const row = document.createElement("div");
            row.className = "zone-row";

            const label = document.createElement("span");
            label.className = "zone-label";
            const dot = document.createElement("span");
            dot.className = "zone-dot";
            dot.style.backgroundColor = zone.color;
            const name = document.createElement("span");
            name.textContent = zone.name;
            label.append(dot, name);

            const range = document.createElement("span");
            range.className = "zone-range";
            range.textContent = `${Math.round(maxHeartRate * zone.low)}–${Math.round(maxHeartRate * zone.high)} tepů/min`;
            row.append(label, range);
            result.append(row);
        });
    });
}

if (paceForm) {
    paceForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!paceForm.reportValidity()) return;

        const distance = Number(paceForm.elements.distance.value);
        const hours = Number(paceForm.elements.hours.value || 0);
        const minutes = Number(paceForm.elements.minutes.value || 0);
        const seconds = Number(paceForm.elements.seconds.value || 0);
        const totalSeconds = (hours * 3600) + (minutes * 60) + seconds;
        const result = document.querySelector("#pace-result");

        if (totalSeconds <= 0) {
            showMessage(result, "Zadej celkový čas delší než nula.", true);
            return;
        }

        const secondsPerKilometer = Math.round(totalSeconds / distance);
        const paceMinutes = Math.floor(secondsPerKilometer / 60);
        const paceSeconds = secondsPerKilometer % 60;
        const formattedPace = `${paceMinutes}:${String(paceSeconds).padStart(2, "0")} min/km`;
        const speed = (distance / (totalSeconds / 3600)).toFixed(1);
        showResult(result, formattedPace, `Průměrná rychlost ${speed} km/h`);
    });
}

const currentYear = document.querySelector("#current-year");
if (currentYear) currentYear.textContent = String(new Date().getFullYear());
