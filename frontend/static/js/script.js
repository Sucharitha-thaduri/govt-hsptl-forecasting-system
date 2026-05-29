// =========================
// THEME TOGGLE
// =========================

const themeToggle = document.getElementById('themeToggle');
const body = document.body;

function setTheme(isLight) {

    if (isLight) {

        body.classList.add('light');
        themeToggle.textContent = '☀️';
        localStorage.setItem('theme', 'light');

    } else {

        body.classList.remove('light');
        themeToggle.textContent = '🌙';
        localStorage.setItem('theme', 'dark');

    }
}

if (localStorage.getItem('theme') === 'light') {
    setTheme(true);
} else {
    setTheme(false);
}

themeToggle.addEventListener('click', () => {
    setTheme(!body.classList.contains('light'));
});


// =========================
// CHARTS
// =========================

let patientTrendChart;
let resourcePieChart;

function initializeCharts() {

    // =========================
    // PATIENT TREND CHART
    // =========================

    const trendCanvas = document.getElementById("patientTrendChart");

    if (trendCanvas) {

        patientTrendChart = new Chart(trendCanvas, {

            type: "line",

            data: {

                labels: [
                    "May 10",
                    "May 11",
                    "May 12",
                    "May 13",
                    "May 14",
                    "May 15",
                    "May 16"
                ],

                datasets: [{

                    label: "Patients",

                    data: [
                        680,
                        950,
                        1150,
                        1220,
                        1180,
                        1250,
                        1480
                    ],

                    borderColor: "#38bdf8",

                    backgroundColor: "rgba(56,189,248,0.1)",

                    tension: 0.4,

                    fill: true,

                    borderWidth: 3,

                    pointRadius: 5

                }]
            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {
                        display: false
                    }
                },

                scales: {

                    x: {
                        ticks: {
                            color: "#94a3b8"
                        },
                        grid: {
                            color: "#334155"
                        }
                    },

                    y: {
                        ticks: {
                            color: "#94a3b8"
                        },
                        grid: {
                            color: "#334155"
                        }
                    }
                }
            }
        });
    }


    // =========================
    // RESOURCE PIE CHART
    // =========================

    const pieCanvas = document.getElementById("resourcePieChart");

    if (pieCanvas) {

        resourcePieChart = new Chart(pieCanvas, {

            type: "doughnut",

            data: {

                labels: [
                    "Beds",
                    "ICU",
                    "Oxygen"
                ],

                datasets: [{

                    data: [
                        65,
                        20,
                        15
                    ],

                    backgroundColor: [
                        "#38bdf8",
                        "#f97316",
                        "#8b5cf6"
                    ],

                    borderWidth: 0,

                    hoverOffset: 10
                }]
            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                cutout: "70%",

                plugins: {

                    legend: {

                        position: "bottom",

                        labels: {

                            color: "#e2e8f0",

                            padding: 15,

                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }
}


// =========================
// PREDICTION FUNCTION
// =========================

async function predictResources() {

    const patient_count =
        document.getElementById("patient_count").value;

    const disease_type =
        document.getElementById("disease_type").value;

    const season =
        document.getElementById("season").value;

    const occupancy_rate =
        document.getElementById("occupancy_rate").value;

    const available_beds =
        document.getElementById("available_beds").value;


    // VALIDATION

    if (
        patient_count === "" ||
        disease_type === "" ||
        season === "" ||
        occupancy_rate === "" ||
        available_beds === ""
    ) {

        alert("Please fill all fields");
        return;
    }


    // REQUEST DATA

    const requestData = {

        patient_count: parseInt(patient_count),

        disease_type: disease_type,

        season: season,

        occupancy_rate: parseFloat(occupancy_rate),

        available_beds: parseInt(available_beds)
    };

    console.log("Sending:", requestData);


    try {

        const response = await fetch(
            "http://127.0.0.1:8000/predict",
            {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(requestData)
            }
        );

        console.log("Status:", response.status);

        if (!response.ok) {
            throw new Error("Prediction failed");
        }

        const data = await response.json();

        console.log("Result:", data);


        // =========================
        // UPDATE RESULTS
        // =========================

        document.getElementById("bedsResult").innerText =
            data["Beds Required"];

        document.getElementById("icuResult").innerText =
            data["ICU Required"];

        document.getElementById("oxygenResult").innerText =
            data["Oxygen Required"];

        document.getElementById("doctorResult").innerText =
            data["Doctors Required"];

        document.getElementById("medicineResult").innerText =
            data["Medicine Units"];

        document.getElementById("emergencyResult").innerText =
            data["Emergency Level"];


        // =========================
        // UPDATE PIE CHART LIVE
        // =========================

        if (resourcePieChart) {

            resourcePieChart.data.datasets[0].data = [

                data["Beds Required"],

                data["ICU Required"],

                data["Oxygen Required"]
            ];

            resourcePieChart.update();
        }

    } catch (error) {

        console.error(error);

        alert("Backend connection failed");
    }
}


// =========================
// PAGE LOAD
// =========================

document.addEventListener("DOMContentLoaded", () => {

    initializeCharts();

});