import json
import urllib.error
import urllib.request


payload = {
    "level": "B1",
    "count": 3,
    "topics": ["passive_tenses"],
    "sentenceTypes": ["negative"],
    "exerciseTypes": ["write_sentence"],
}

request = urllib.request.Request(
    "https://engex.185-237-186-111.sslip.io/api/exercises/generate",
    data=json.dumps(payload).encode("utf-8"),
    headers={"Content-Type": "application/json"},
    method="POST",
)

try:
    with urllib.request.urlopen(request, timeout=180) as response:
        print(response.read().decode("utf-8"))
except urllib.error.HTTPError as error:
    print(error.read().decode("utf-8"))
    raise SystemExit(1)
