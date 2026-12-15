# PURPOSE: filters and ranks relative job postings

import json
import re
from pathlib import Path


def load_preferences():
    path = Path(__file__).resolve().parent.parent
    config_path = path / "config" / "preferences.json"

    with open(config_path, "r") as file:
        return json.load(file)

def matches_title(job, preferences):
    title = job["title"].lower()

    for keyword in preferences["job_titles"]:
        if keyword.lower() in title:
            return True

    return False

def matches_location(job, preferences):
    location = job["location"]["name"].lower()

    for keyword in preferences["locations"]:
        pattern = r"\b" + re.escape(keyword.lower()) + r"\b"

        if re.search(pattern, location):
            return True

    return False

def matches_seniority(job, preferences):
    title = job["title"].lower()

    for keyword in preferences["excluded_title_keywords"]:
        pattern = r"\b" + re.escape(keyword.lower()) + r"\b"

        if re.search(pattern, title):
            return False

    return True


def filter_jobs(jobs):
    preferences = load_preferences()
    filtered_jobs = []

    for job in jobs:
        if (
            matches_title(job, preferences)
            and matches_location(job, preferences)
            and matches_seniority(job, preferences)
        ):
            filtered_jobs.append(job)

    return filtered_jobs
