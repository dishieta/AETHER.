
let buttons = document.querySelectorAll(".planet-btn:not(#apodButton)");

buttons.forEach(function(button) {
    button.addEventListener("click", function() {
        let title = button.textContent.replace("Explore ", "");

        document.getElementById("planetTitle").textContent = title;
        document.getElementById("planetInfo").textContent =
            "More information about " + title + " coming soon.";

        let modal = new bootstrap.Modal(document.getElementById("planetModal"));
        modal.show();
    });
});

let topButton = document.getElementById("backToTop");

window.addEventListener("scroll", function() {
    if (window.scrollY > 300) {
        topButton.style.display = "block";
    } else {
        topButton.style.display = "none";
    }
});

topButton.addEventListener("click", function() {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});


let apodImage = document.getElementById("apodImage");
let apodTitle = document.getElementById("apodTitle");
let apodDescription = document.getElementById("apodDescription");
let apodButton = document.getElementById("apodButton");

let apodImageUrl = "";

if (apodImage) {
    fetch("https://science.nasa.gov/wp-json/wp/v2/apod-basic")
        .then(function(response) {
            if (!response.ok) {
                throw new Error("NASA API error: " + response.status);
            }
            return response.json();
        })
        .then(function(data) {
            let today = data[0];

            apodTitle.textContent = today.title;
            apodDescription.textContent = today.explanation.replace(/<[^>]*>/g, " ");

            if (today.media_type === "image" && today.hdurl) {
                apodImage.src = today.hdurl;
                apodImageUrl = today.hdurl;
            }
        })
        .catch(function(error) {
            apodTitle.textContent = "A Universe Worth Exploring";
            apodDescription.textContent = "NASA's Astronomy Picture of the Day is temporarily unavailable. Please try again later.";
            console.log("APOD Error:", error);
        });
}

if (apodButton) {
    apodButton.addEventListener("click", function() {
        if (apodImageUrl) {
            window.open(apodImageUrl, "_blank");
        }
    });
}

let asteroidContainer = document.getElementById("asteroidContainer");
let asteroidStatus = document.getElementById("asteroidStatus");
let asteroidDate = document.getElementById("asteroidDate");

if (asteroidContainer) {
    let today = new Date();
    let endDate = new Date();

    endDate.setDate(today.getDate() + 6);

    function formatDate(date) {
        let year = date.getFullYear();
        let month = String(date.getMonth() + 1).padStart(2, "0");
        let day = String(date.getDate()).padStart(2, "0");

        return year + "-" + month + "-" + day;
    }

    let start = formatDate(today);
    let end = formatDate(endDate);

    asteroidDate.textContent = start + " to " + end;

    let apiKey = "DEMO_KEY";

    let url = "https://api.nasa.gov/neo/rest/v1/feed?start_date="
        + start + "&end_date=" + end + "&api_key=" + apiKey;

    fetch(url)
        .then(function(response) {
            if (!response.ok) {
                throw new Error("NASA API error: " + response.status);
            }

            return response.json();
        })
        .then(function(data) {
            let asteroids = Object.values(data.near_earth_objects).flat();

            asteroids.sort(function(a, b) {
                return new Date(a.close_approach_data[0].close_approach_date)
                    - new Date(b.close_approach_data[0].close_approach_date);
            });

            let selectedAsteroids = asteroids.slice(0, 6);

            asteroidStatus.textContent =
                asteroids.length + " asteroids detected in this period.";

            selectedAsteroids.forEach(function(asteroid) {
                let approach = asteroid.close_approach_data[0];

                let diameterMin =
                    asteroid.estimated_diameter.meters.estimated_diameter_min;

                let diameterMax =
                    asteroid.estimated_diameter.meters.estimated_diameter_max;

                let distance =
                    Number(approach.miss_distance.kilometers);

                let hazardous =
                    asteroid.is_potentially_hazardous_asteroid;

                let card = document.createElement("div");
                card.className = "col-md-6 col-lg-4";

                card.innerHTML = `
                    <div class="asteroid-card">
                        <h3>${asteroid.name}</h3>
                        <h4>${diameterMin.toFixed(1)} - ${diameterMax.toFixed(1)} m</h4>
                        <p>Estimated Diameter</p>
                        <p>Closest Approach: ${approach.close_approach_date}</p>
                        <p>Distance: ${distance.toLocaleString("en-US", {maximumFractionDigits: 0})} km</p>
                        <p>Potentially Hazardous: ${hazardous ? "Yes" : "No"}</p>
                    </div>
                `;

                asteroidContainer.appendChild(card);
            });
        })
        .catch(function(error) {
            asteroidStatus.textContent =
                "Unable to load asteroid data. Please try again later.";

            console.log("Asteroid API Error:", error);
        });
}

console.log("Asteroid script loaded");

console.log(document.getElementById("asteroidContainer"));