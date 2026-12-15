let allJobs = [];

async function loadJobs() {
    try {
        const response = await fetch("./jobs.json");

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        allJobs = await response.json();

        updateStats(allJobs);
        displayJobs(allJobs);

    } catch (error) {
        console.error("Error loading jobs:", error);

        document.getElementById("status-message").textContent =
            "Unable to load job listings.";
    }
}

function updateStats(jobs) {
    document.getElementById("job-count").textContent =
        jobs.length;

    const companies = new Set(
        jobs.map(job => job.company)
    );

    document.getElementById("company-count").textContent =
        companies.size;
}


function displayJobs(jobs) {
    const jobList = document.getElementById("job-list");
    const status = document.getElementById("status-message");

    jobList.replaceChildren();

    status.textContent = `${jobs.length} jobs found`;

    for (const job of jobs) {
        const card = document.createElement("article");
        card.className = "job-card";

        const title = document.createElement("h3");
        title.textContent = job.title;

        const company = document.createElement("p");
        company.className = "job-company";
        company.textContent = job.company;

        const location = document.createElement("p");
        location.className = "job-location";
        location.textContent = job.location;

        const source = document.createElement("p");
        source.className = "job-source";
        source.textContent = `Source: ${job.source}`;

        card.append(title, company, location, source);

        try {
            const url = new URL(job.url);

            if (url.protocol === "https:") {
                const link = document.createElement("a");
                link.className = "apply-button";
                link.href = url.href;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = "View Job";

                card.appendChild(link);
            }
        } catch (error) {
            console.warn("Invalid job URL:", job.url);
        }

        jobList.appendChild(card);
    }
}

function searchJobs() {
    const query = document
        .getElementById("search-input")
        .value
        .toLowerCase()
        .trim();

    const filtered = allJobs.filter(job => {
        return (
            job.title.toLowerCase().includes(query) ||
            job.company.toLowerCase().includes(query) ||
            job.location.toLowerCase().includes(query)
        );
    });

    displayJobs(filtered);
}

document
    .getElementById("search-input")
    .addEventListener("input", searchJobs);

loadJobs();