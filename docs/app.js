let allJobs = [];

let jobStatuses = JSON.parse(
    localStorage.getItem("jobStatuses") || "{}"
);


function populateFilters() {
    const companyFilter =
        document.getElementById("company-filter");

    const locationFilter =
        document.getElementById("location-filter");

    const companies = [
        ...new Set(allJobs.map(job => job.company))
    ].sort();

    const locations = [
        ...new Set(allJobs.map(job => job.location))
    ].sort();

    for (const company of companies) {
        const option = document.createElement("option");

        option.value = company;
        option.textContent = company;

        companyFilter.appendChild(option);
    }

    for (const location of locations) {
        const option = document.createElement("option");

        option.value = location;
        option.textContent = location;

        locationFilter.appendChild(option);
    }
}

async function loadJobs() {
    try {
        const response = await fetch("./jobs.json");

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        allJobs = await response.json();

       populateFilters();
       updateStats(allJobs);
       applyFilters();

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

    const statuses = Object.values(jobStatuses);

    const applied = statuses.filter(status =>
        [
            "Applied",
            "Interviewing",
            "Rejected",
            "Offer Received"
        ].includes(status)
    ).length;

    const saved = statuses.filter(status =>
        status === "Saved"
    ).length;

    document.getElementById("applied-count").textContent =
        applied;

    document.getElementById("saved-count").textContent =
        saved;
}


function updateJobStatus(jobId, status) {
    jobStatuses[jobId] = status;

    localStorage.setItem(
        "jobStatuses",
        JSON.stringify(jobStatuses)
    );

    updateStats(allJobs);
    applyFilters();
}


function createStatusDropdown(job) {
    const dropdown = document.createElement("select");
    dropdown.className = "status-dropdown";
    dropdown.setAttribute("aria-label", "Application status");

    const statuses = [
        "Not Applied",
        "Saved",
        "Applied",
        "Interviewing",
        "Rejected",
        "Offer Received"
    ];

    for (const status of statuses) {
        const option = document.createElement("option");

        option.value = status;
        option.textContent = status;

        dropdown.appendChild(option);
    }

    dropdown.value = jobStatuses[job.id] || "Not Applied";

    dropdown.addEventListener("change", () => {
        updateJobStatus(job.id, dropdown.value);
    });

    return dropdown;
}

function displayJobs(jobs) {
    const jobList = document.getElementById("job-list");
    const status = document.getElementById("status-message");

    jobList.replaceChildren();

    status.textContent =
    `${jobs.length} of ${allJobs.length} jobs found`;

    if (jobs.length === 0) {
        status.textContent =
            "No jobs match your current filters.";
    }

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

        const dropdown = createStatusDropdown(job);
        card.appendChild(dropdown);

        jobList.appendChild(card);
    }
}


function sortJobs(jobs, sortBy) {
    switch (sortBy) {
        case "newest":
            jobs.sort((a, b) =>
                (Date.parse(b.updated_at) || 0) -
                (Date.parse(a.updated_at) || 0)
            );
            break;

        case "oldest":
            jobs.sort((a, b) =>
                (Date.parse(a.updated_at) || 0) -
                (Date.parse(b.updated_at) || 0)
            );
            break;

        case "title":
            jobs.sort((a, b) =>
                a.title.localeCompare(b.title)
            );
            break;

        case "company":
            jobs.sort((a, b) =>
                a.company.localeCompare(b.company)
            );
            break;
    }

    return jobs;
}

function applyFilters() {
    const query = document
        .getElementById("search-input")
        .value.toLowerCase().trim();

    const company = document
        .getElementById("company-filter").value;

    const location = document
        .getElementById("location-filter").value;

    const status = document
        .getElementById("status-filter").value;

    const sortBy = document
        .getElementById("sort-filter").value;

    const filtered = allJobs.filter(job => {
        const jobStatus =
            jobStatuses[job.id] || "Not Applied";

        const matchesSearch =
            job.title.toLowerCase().includes(query) ||
            job.company.toLowerCase().includes(query) ||
            job.location.toLowerCase().includes(query);

        const matchesCompany =
            company === "" || job.company === company;

        const matchesLocation =
            location === "" || job.location === location;

        const matchesStatus =
            status === "" || jobStatus === status;

        return (
            matchesSearch &&
            matchesCompany &&
            matchesLocation &&
            matchesStatus
        );
    });

    sortJobs(filtered, sortBy);
    displayJobs(filtered);
}

function resetFilters() {
    document.getElementById("search-input").value = "";
    document.getElementById("company-filter").value = "";
    document.getElementById("location-filter").value = "";
    document.getElementById("status-filter").value = "";
    document.getElementById("sort-filter").value = "newest";

    applyFilters();
}



document
    .getElementById("search-input")
    .addEventListener("input", applyFilters);

const filterIds = [
    "company-filter",
    "location-filter",
    "status-filter",
    "sort-filter"
];

for (const id of filterIds) {
    document
        .getElementById(id)
        .addEventListener("change", applyFilters);
}

document
    .getElementById("reset-filters")
    .addEventListener("click", resetFilters);

loadJobs();
