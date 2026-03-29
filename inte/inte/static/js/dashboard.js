let chart;

function loadDashboard(interval) {
    const fromDate = document.getElementById('fromDate').value;
    const toDate = document.getElementById('toDate').value;

    // Determine URL based on Date Range or Interval
    let url = `/api/dashboard?interval=${interval}`;
    if (fromDate && toDate) {
        url = `/api/dashboard?start_date=${fromDate}&end_date=${toDate}`;
        // Deactivate time buttons if date range used
        document.querySelectorAll('.time-btn').forEach(btn => btn.classList.remove('active'));
    } else {
        // Update active button state
        document.querySelectorAll('.time-btn').forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.querySelector(`.time-btn[data-interval="${interval}"]`);
        if (activeBtn) activeBtn.classList.add('active');
    }

    fetch(url)
        .then(res => res.json())
        .then(data => {
            if (chart) chart.destroy();

            Chart.defaults.color = document.body.classList.contains('dark') ? '#9CA3AF' : '#6B7280';
            Chart.defaults.borderColor = document.body.classList.contains('dark') ? '#374151' : '#E5E7EB';

            const ctx = document.getElementById("weatherChart").getContext('2d');

            // Check Active Params (default all true if missing)
            const checkboxes = document.querySelectorAll('.checkbox-btn');
            const paramFlags = checkboxes.length > 0 ? [
                checkboxes[0].classList.contains('active'), // Temp
                checkboxes[1].classList.contains('active'), // Humid
                checkboxes[2].classList.contains('active'), // Rain
                checkboxes[3].classList.contains('active'), // Wind
                checkboxes[4].classList.contains('active'), // Solar
                checkboxes[5].classList.contains('active')  // Direction
            ] : [true, true, true, true, true, true];

            const gradTemp = ctx.createLinearGradient(0, 0, 0, 400);
            gradTemp.addColorStop(0, 'rgba(244, 114, 182, 0.5)');
            gradTemp.addColorStop(1, 'rgba(244, 114, 182, 0)');

            const gradHum = ctx.createLinearGradient(0, 0, 0, 400);
            gradHum.addColorStop(0, 'rgba(45, 212, 191, 0.5)');
            gradHum.addColorStop(1, 'rgba(45, 212, 191, 0)');

            chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: data.timestamps,
                    datasets: [
                        { ...createSet("Temperature", data.data.temperature, "#F472B6", gradTemp), hidden: !paramFlags[0] },
                        { ...createSet("Humidity", data.data.humidity, "#2DD4BF", gradHum), hidden: !paramFlags[1] },
                        { ...createSet("Rainfall", data.data.rainfall, "#3B82F6", null), hidden: !paramFlags[2] },
                        { ...createSet("Wind", data.data.wind, "#8B5CF6", null), hidden: !paramFlags[3] },
                        { ...createSet("Solar", data.data.solar, "#F59E0B", null), hidden: !paramFlags[4] },
                        { ...createSet("Direction", data.data.wind_direction, "#94A3B8", null), hidden: !paramFlags[5] }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: { mode: 'index', intersect: false },
                    plugins: {
                        legend: { position: 'top', align: 'end', labels: { usePointStyle: true, boxWidth: 8, color: '#94A3B8' } },
                        tooltip: { backgroundColor: 'rgba(15, 23, 42, 0.9)', titleColor: '#F8FAFC', bodyColor: '#CBD5E1', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, padding: 12, cornerRadius: 12 }
                    },
                    elements: { point: { radius: 0, hitRadius: 10 } },
                    scales: {
                        x: { grid: { display: false }, ticks: { color: '#64748B' } },
                        y: { border: { display: false }, grid: { borderDash: [4, 4], color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748B' } }
                    }
                }
            });

            window.chart = chart;
        });
}

function createSet(label, data, color, fillGrad) {
    return {
        label: label,
        data: data,
        borderColor: color,
        backgroundColor: fillGrad || 'transparent',
        fill: !!fillGrad,
        tension: 0.4,
        borderWidth: 2
    }
}

function resetDashboard() {
    // Clear Date Inputs
    const from = document.getElementById('fromDate');
    const to = document.getElementById('toDate');
    if (from) from.value = '';
    if (to) to.value = '';

    // Reset Parameters to Active
    document.querySelectorAll('.checkbox-btn').forEach(btn => btn.classList.add('active'));

    // Load Default View
    loadDashboard(60);
}

function updateDateRange() {
    const from = document.getElementById('fromDate').value;
    const to = document.getElementById('toDate').value;
    if (from && to) {
        loadDashboard(0); // Interval handled inside by querying dates
    }
}

function toggleParam(el, index) {
    el.classList.toggle('active');
    const isVisible = el.classList.contains('active');

    // Toggle Chart Dataset
    if (chart) {
        chart.setDatasetVisibility(index, isVisible);
        chart.update();
    }
}

// Common Gauge Options
const gaugeOptions = {
    width: 140, height: 140, colorPlate: "transparent", colorNeedle: "#F472B6", colorNeedleEnd: "#F472B6",
    colorUnits: "#94A3B8", colorNumbers: "#94A3B8", fontNumbersSize: 20, needleCircleSize: 5,
    needleCircleOuter: true, needleCircleInner: false, animationDuration: 1500, animationRule: "linear",
    borders: false, borderShadowWidth: 0, colorMajorTicks: "#64748B", colorMinorTicks: "#475569",
};

const tempGauge = new RadialGauge({ renderTo: 'tempGauge', ...gaugeOptions, units: "°C", minValue: 0, maxValue: 50, majorTicks: ["0", "10", "20", "30", "40", "50"], colorNeedle: "#F472B6", colorNeedleEnd: "#ec4899", highlights: [] }).draw();
const humidityGauge = new RadialGauge({ renderTo: 'humidityGauge', ...gaugeOptions, units: "%", minValue: 0, maxValue: 100, colorNeedle: "#2DD4BF", colorNeedleEnd: "#14b8a6", highlights: [] }).draw();
const windGauge = new RadialGauge({ renderTo: 'windGauge', ...gaugeOptions, units: "m/s", minValue: 0, maxValue: 20, colorNeedle: "#8B5CF6", colorNeedleEnd: "#7c3aed", highlights: [] }).draw();
const rainGauge = new RadialGauge({ renderTo: 'rainGauge', ...gaugeOptions, units: "mm", minValue: 0, maxValue: 50, colorNeedle: "#3B82F6", colorNeedleEnd: "#2563eb", highlights: [] }).draw();
const solarGauge = new RadialGauge({ renderTo: 'solarGauge', ...gaugeOptions, units: "W/m²", minValue: 0, maxValue: 1000, colorNeedle: "#F59E0B", colorNeedleEnd: "#d97706", highlights: [] }).draw();

function setValue(id, value, gauge) {
    if (gauge) gauge.value = value;
    const el = document.getElementById(id);
    if (el) el.innerText = value;
}

function updateWeatherIcon(temp, humidity, rain, solar) {
    const iconContainer = document.getElementById('weather-icon-display');
    if (!iconContainer) return;
    let iconClass = 'fa-sun'; let label = 'Sunny'; let color = '#F59E0B';
    if (rain > 0.5) { iconClass = 'fa-cloud-showers-heavy'; label = 'Rainy'; color = '#3B82F6'; }
    else if (solar < 200 && temp < 20) { iconClass = 'fa-cloud'; label = 'Cloudy'; color = '#94A3B8'; }
    else if (humidity > 80) { iconClass = 'fa-smog'; label = 'Humid'; color = '#2DD4BF'; }
    else if (temp > 30) { iconClass = 'fa-fire'; label = 'Hot'; color = '#EF4444'; }
    const iconEl = iconContainer.querySelector('i');
    const textEl = iconContainer.querySelector('span');
    if (iconEl && textEl) {
        iconEl.className = `fa-solid ${iconClass}`;
        iconEl.style.color = color;
        textEl.innerText = label;
    }
}

function loadLive() {
    fetch("/api/live")
        .then(res => res.json())
        .then(d => {
            setValue("temperature", d.temperature, tempGauge);
            setValue("humidity", d.humidity, humidityGauge);
            setValue("wind_speed", d.wind_speed, windGauge);
            setValue("rainfall", d.rainfall, rainGauge);
            setValue("solar_radiation", d.solar_radiation, solarGauge);
            // Update Direction Text
            const dirEl = document.getElementById("wind_direction");
            if (dirEl) dirEl.innerText = d.wind_direction + "°";
            updateWeatherIcon(d.temperature, d.humidity, d.rainfall, d.solar_radiation);
            const now = new Date();
            const timeEl = document.getElementById("time");
            if (timeEl) timeEl.innerText = `Last updated: ${now.toLocaleTimeString()}`;
        });
}

function toggleDark() {
    document.body.classList.toggle("dark");
    loadDashboard(60);
}

// Initial Load
setInterval(loadLive, 3000);
loadDashboard(60);
loadLive();



function toggleNotifs() {
    alert("🔔 Notifications:\n1. Rain predicted at 16:00 (Accuracy: 85%)\n2. Filter maintenance due in 2 days.");
}

/* --- DryBot Chat Logic --- */
function toggleChat() {
    const win = document.getElementById('dryBotWindow');
    const badge = document.querySelector('.bot-notification');
    win.classList.toggle('open');
    if (win.classList.contains('open') && badge) {
        badge.style.display = 'none';
    }
}

function handleChat(e) { if (e.key === 'Enter') sendChat(); }

function sendChat() {
    const input = document.getElementById('userMsg');
    const txt = input.value.trim();
    if (!txt) return;
    addMsg(txt, 'user');
    input.value = '';
    setTimeout(() => {
        const reply = getBotResponse(txt);
        addMsg(reply, 'bot');
    }, 600);
}

function addMsg(txt, sender) {
    const container = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.classList.add('msg', sender);
    div.innerHTML = txt;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

function getBotResponse(input) {
    input = input.toLowerCase();

    // 1. Rain Query
    if (input.includes('rain') || input.includes('weather')) {
        if (window.chart && window.chart.data) {
            const rainSet = window.chart.data.datasets.find(d => d.label === 'Rainfall');
            const rainData = rainSet ? rainSet.data : [];
            const hasRain = rainData.some(val => val > 0.5);
            if (hasRain) return "🌧️ <strong>Alert:</strong> Rain detected in forecast! Consider covering.";
            else return "☀️ <strong>Clear Skies:</strong> No rain predicted.";
        }
        return "I can't access the forecast data right now.";
    }
    if (input.includes('hello') || input.includes('hi')) return "Hello! I'm DryBot.";
    if (input.includes('status') || input.includes('ok')) return "All systems green.";

    return "I'm not sure about that. Try asking 'Is it going to rain?'";
}
