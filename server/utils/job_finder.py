import requests
import os
from dotenv import load_dotenv

load_dotenv()


JOOBLE_API_KEY = os.getenv("JOOBLE_API_KEY") # paste actual key
JOOBLE_API_URL = f"https://jooble.org/api/{JOOBLE_API_KEY}"

def fetch_jobs(skills, location):
    payload = {
        "keywords": ", ".join(skills),
        "location": location,
        "radius": "25",  # optional
        "page": 1
    }

    try:
        response = requests.post(JOOBLE_API_URL, json=payload)
        print("Status:", response.status_code)
        print("Preview:", response.text[:200])  # Show partial response

        if response.status_code == 200:
            jobs = response.json().get("jobs", [])
            return [
                {
                    "title": job.get("title", ""),
                    "location": job.get("location", ""),
                    "company": job.get("company", ""),
                    "description": job.get("snippet", "")[:150],
                    "link": job.get("link", "")
                }
                for job in jobs[:3]
            ]
        else:
            print("❌ Jooble returned error:", response.text)
            return []
    except Exception as e:
        print("❗ Error fetching jobs:", e)
        return []
