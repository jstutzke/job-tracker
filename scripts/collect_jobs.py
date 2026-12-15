# PURPOSE: retrieve job postings from external sources 

import requests
import json
from pathlib import Path
from filter_jobs import filter_jobs

def fetch_jobs(company):
    url = f"https://boards-api.greenhouse.io/v1/boards/{company}/jobs"

    response = requests.get(url, timeout=30)

    if response.status_code == 200:
        data = response.json()
        return data["jobs"]
    else:
        print(f"Error retrieving jobs: {response.status_code}")
        return []

def load_companies():
    path = Path(__file__).resolve().parent.parent
    config_path = path / "config" / "companies.json"

    with open(config_path, "r") as file:
        return json.load(file)



def collect_all_jobs():
    companies = load_companies()
    all_jobs = []

    for company in companies:
        print(f"Collecting jobs from {company['name']}...")

        jobs = fetch_jobs(company["board_token"])

        for job in jobs:
            job["company"] = company["name"]
            all_jobs.append(job)

        print(f"Found {len(jobs)} jobs")

    return all_jobs

def format_jobs(jobs):
    formatted_jobs = []

    for job in jobs:
        formatted_job = {
            "id": f"{job['company']}-{job['id']}",
            "company": job["company"],
            "title": job["title"],
            "location": job["location"]["name"],
            "url": job["absolute_url"],
            "updated_at": job.get("updated_at", ""),
            "source": "Greenhouse"
        }

        formatted_jobs.append(formatted_job)

    return formatted_jobs

def save_jobs(jobs):
    root = Path(__file__).resolve().parent.parent

    output_paths = [
        root / "data" / "jobs.json",
        root / "docs" / "jobs.json"
    ]

    for output_path in output_paths:
        output_path.parent.mkdir(parents=True, exist_ok=True)

        with open(output_path, "w", encoding="utf-8") as file:
            json.dump(jobs, file, indent=4, ensure_ascii=False)

        print(f"Saved {len(jobs)} jobs to {output_path}")


if __name__ == "__main__":
    jobs = collect_all_jobs()
    filtered = filter_jobs(jobs)
    formatted = format_jobs(filtered)

    save_jobs(formatted)

    print("-" * 40)
    print(f"Total jobs collected: {len(jobs)}")
    print(f"Matching jobs found: {len(filtered)}")
    print("-" * 40)