# PURPOSE: retrieve job postings from external sources 

import requests
import json
from pathlib import Path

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


if __name__ == "__main__":
    jobs = collect_all_jobs()

    print("-" * 40)
    print(f"Total jobs collected: {len(jobs)}")