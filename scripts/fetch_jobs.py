#!/usr/bin/env python3
"""Collect Gen AI / LLM / ML engineering job postings from public, keyless job sources
and company career boards, and write data/jobs.json for the site's Jobs page.

Runs on GitHub Actions (see .github/workflows/jobs.yml). Standard library only.

Sources (all public endpoints meant for automated reading):
  - Company boards on Greenhouse, Lever, Ashby, Workable and Recruitee (scripts/jobs_config.json)
  - Remotive, Remote OK, Jobicy, Himalayas, Arbeitnow, The Muse, Hacker News "Who is hiring"
  - Optional, only if free keys are set as repository secrets: Adzuna, Jooble
Sites that forbid automated access or need a sign-in (LinkedIn, Naukri, Indeed, Glassdoor ...)
are not fetched; the page links to their own searches instead.
"""
import concurrent.futures as cf
import datetime as dt
import hashlib
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "jobs.json")
BOARDS = os.path.join(ROOT, "data", "ats-boards.json")
CONFIG = os.path.join(ROOT, "scripts", "jobs_config.json")
UA = "GenAIPrep-jobs/1.0 (+https://github.com/Jainamrockk/genai-interviewprep)"
NOW = dt.datetime.now(dt.timezone.utc)
MAX_AGE_DAYS = 120          # drop postings older than this
MAX_JOBS = 8000
RETRY_MISSING_BOARD_DAYS = 7
MIN_GAP = {"Remotive": 6 * 3600}   # seconds between calls for sources that ask for fewer requests


# ───────────────────────── http ─────────────────────────
def get(url, *, data=None, headers=None, timeout=30, tries=3, want="json"):
    """GET (or POST when data is given). Returns parsed JSON / text, or raises."""
    hdrs = {"User-Agent": UA, "Accept": "application/json, text/plain, */*"}
    if headers:
        hdrs.update(headers)
    body = None
    if data is not None:
        body = json.dumps(data).encode()
        hdrs["Content-Type"] = "application/json"
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, data=body, headers=hdrs, method="POST" if body else "GET")
            with urllib.request.urlopen(req, timeout=timeout) as r:
                raw = r.read().decode("utf-8", "replace")
            return json.loads(raw) if want == "json" else raw
        except urllib.error.HTTPError as e:
            last = e
            if e.code in (429, 500, 502, 503, 504) and i < tries - 1:
                wait = e.headers.get("Retry-After")
                time.sleep(min(int(wait), 30) if wait and wait.isdigit() else 3 * (i + 1))
                continue
            raise
        except Exception as e:  # network hiccup
            last = e
            if i < tries - 1:
                time.sleep(2 * (i + 1))
                continue
            raise
    raise last


# ───────────────────────── classification ─────────────────────────
STRONG = re.compile(r"(gen[\s\-]?ai\b|generative|\bllms?\b|large language|machine[\s\-]learning|\bml\b|\bml[/\-]|/ml\b|\bmlops|llmops|"
                    r"deep[\s\-]learning|\bnlp\b|natural language|applied scientist|research scientist|ai research|prompt engineer|"
                    r"foundation model|agentic|ai agents?\b|computer vision|data scientist|\baiml\b|\bai/ml\b|\bai & ml\b|\bai ml\b|"
                    r"\brag\b|retrieval|inference engineer|model (training|serving|evaluation)|post[\s\-]training|pre[\s\-]training|"
                    r"\brlhf\b|reinforcement learning|speech recognition|\basr\b|conversational ai|\bgpu\b.*engineer)", re.I)
AI_WORD = re.compile(r"(\bai\b|artificial intelligence|\bgenai\b)", re.I)
ENG_WORD = re.compile(r"(engineer|engineering|developer|scientist|architect|researcher|specialist|\bmts\b|member of technical staff|\bmle\b|\blead\b|consultant|technical|forward[\s\-]deployed|"
                      r"solutions?|programmer|\bsde\b|swe\b|platform|infrastructure|research|expert|head of)", re.I)
EXCLUDE = re.compile(r"(\bsales\b|account (executive|manager|director)|recruit|talent|sourcer|marketing|counsel|\blegal\b|attorney|"
                     r"paralegal|accountant|payroll|\bhr\b|people partner|human resources|executive assistant|office manager|"
                     r"copywriter|content (writer|creator)|customer success|support (specialist|agent|representative)|"
                     r"business development|partnerships?\b|communications|\bpolicy\b|public affairs|trainer\b|tutor|annotat|"
                     r"\brater\b|labell?ing|data entry|product manager|program manager|project manager|product marketing|"
                     r"designer|\bux\b|writer\b|editor\b|translator|transcri|evaluator|freelance ai|chat moderator|"
                     r"procurement|real estate|facilities|security guard|nurse|physician|teacher\b|instructor)", re.I)


AI_NATIVE_ROLE = re.compile(r"(research (engineer|scientist)|researcher|member of technical staff|applied|interpretab|alignment|"
                            r"safety|evals?\b|pre[\s\-]?train|post[\s\-]?train|model|training|inference|fine[\s\-]?tun|"
                            r"agent|reasoning|multimodal|speech|vision|data engineer|ai |ml )", re.I)


COMPLIANCE = re.compile(r"(compliance|operations (associate|specialist|analyst|coordinator)|programs? associate|"
                        r"\bassociate\b(?!.*(engineer|scientist|developer|research)))", re.I)


def relevant(title, ai_native=False):
    t = title or ""
    if EXCLUDE.search(t) or COMPLIANCE.search(t) or not ENG_WORD.search(t):
        return False
    if STRONG.search(t):
        return True
    if ai_native and AI_NATIVE_ROLE.search(t + " "):
        return True
    return bool(AI_WORD.search(t))


def role_of(t):
    t = t.lower()
    if re.search(r"mlops|llmops|ml ?platform|ml infra|ai infra|machine learning infra|inference|model serving|ml systems|\bgpu\b|"
                 r"training infra|ai platform|ml ops", t):
        return "ops"
    if re.search(r"research|applied scientist|\bscientist\b", t) and "data scientist" not in t:
        return "research"
    if re.search(r"data scien", t):
        return "ds"
    if re.search(r"architect|solutions? (engineer|consultant)|forward[\s\-]deployed|field engineer|customer engineer|"
                 r"consultant|pre[\s\-]?sales|technical account", t):
        return "arch"
    if re.search(r"gen[\s\-]?ai|generative|\bllm|prompt|agent|\brag\b|conversational|ai engineer|ai developer|applied ai|"
                 r"\bai\b.*engineer|foundation model|copilot", t):
        return "genai"
    if re.search(r"machine learning|\bml\b|deep learning|computer vision|\bnlp\b|natural language|speech|recommend", t):
        return "mle"
    return "genai"


def level_of(t, hint=""):
    s = f"{t} {hint}".lower()
    if re.search(r"intern\b|internship|new grad|graduate|trainee|fresher|campus|apprentice|student|working student|praktikum|werkstudent", s):
        return "fresher"
    s = s.replace("member of technical staff", "mts")
    if re.search(r"\b(staff|principal|distinguished|director|head of|vp\b|vice president|chief|manager|lead|fellow)\b", s):
        return "lead"
    if re.search(r"\b(senior|sr\.?|iii|iv|l5|l6|e5|e6|level 3|expert)\b", s):
        return "sr"
    if re.search(r"\b(junior|jr\.?|entry|associate|level 1|\bi\b|early career|0-2|1-3)\b", s):
        return "jr"
    if re.search(r"\b(mid|ii|intermediate|level 2)\b", s):
        return "mid"
    return "na"


# ───────────────────────── locations ─────────────────────────
COUNTRIES = {
    "India": ("Asia", ["india", "bangalore", "bengaluru", "hyderabad", "pune", "mumbai", "new delhi", "delhi", "gurgaon", "gurugram",
                       "noida", "chennai", "kolkata", "ahmedabad", "jaipur", "kochi", "cochin", "indore", "chandigarh", "coimbatore",
                       "trivandrum", "thiruvananthapuram", "mysore", "nagpur", "vadodara", "bhubaneswar", "lucknow", "goa"]),
    "United States": ("North America", ["united states", "usa", "u.s.", "san francisco", "new york", "nyc", "seattle", "boston",
                       "austin", "palo alto", "mountain view", "sunnyvale", "menlo park", "redwood city", "san jose", "san mateo",
                       "los angeles", "chicago", "denver", "atlanta", "washington, dc", "washington dc", "bay area", "pittsburgh",
                       "philadelphia", "miami", "dallas", "houston", "san diego", "portland", "salt lake", "raleigh", "minneapolis",
                       "detroit", "phoenix", "indianapolis", "nashville", "boulder", "cupertino", "santa clara", "brooklyn",
                       "california", "texas", "massachusetts", "virginia", "colorado", "illinois", "georgia, us", "north carolina",
                       "new jersey", "pennsylvania", "michigan", "ohio", "oregon", "arizona", "florida", "maryland", "utah",
                       "minnesota", "tennessee", "wisconsin", "missouri", "connecticut", "kirkland", "bellevue", "redmond", "cambridge, ma"]),
    "Canada": ("North America", ["canada", "toronto", "vancouver", "montreal", "montréal", "ottawa", "calgary", "waterloo",
                                 "ontario", "british columbia", "quebec", "edmonton"]),
    "United Kingdom": ("Europe", ["united kingdom", "uk", "england", "scotland", "wales", "london", "manchester", "edinburgh",
                                 "bristol", "oxford", "cambridge, uk", "cambridge, england", "leeds", "glasgow", "belfast", "birmingham, uk"]),
    "Germany": ("Europe", ["germany", "deutschland", "berlin", "munich", "münchen", "hamburg", "frankfurt", "cologne", "köln",
                           "stuttgart", "heidelberg", "düsseldorf", "dusseldorf", "leipzig", "karlsruhe", "tübingen"]),
    "France": ("Europe", ["france", "paris", "lyon", "toulouse", "grenoble", "nice"]),
    "Netherlands": ("Europe", ["netherlands", "amsterdam", "rotterdam", "utrecht", "eindhoven", "the hague", "delft"]),
    "Ireland": ("Europe", ["ireland", "dublin", "cork"]),
    "Switzerland": ("Europe", ["switzerland", "zurich", "zürich", "geneva", "lausanne", "basel", "bern"]),
    "Spain": ("Europe", ["spain", "madrid", "barcelona", "valencia", "málaga", "malaga"]),
    "Portugal": ("Europe", ["portugal", "lisbon", "lisboa", "porto"]),
    "Poland": ("Europe", ["poland", "warsaw", "warszawa", "krakow", "kraków", "wroclaw", "wrocław", "gdansk", "poznan"]),
    "Sweden": ("Europe", ["sweden", "stockholm", "gothenburg", "malmö", "malmo"]),
    "Denmark": ("Europe", ["denmark", "copenhagen", "aarhus"]),
    "Finland": ("Europe", ["finland", "helsinki", "espoo"]),
    "Norway": ("Europe", ["norway", "oslo"]),
    "Italy": ("Europe", ["italy", "milan", "milano", "rome", "turin", "torino"]),
    "Belgium": ("Europe", ["belgium", "brussels", "antwerp", "ghent"]),
    "Austria": ("Europe", ["austria", "vienna", "wien", "graz"]),
    "Czechia": ("Europe", ["czech", "prague", "brno"]),
    "Romania": ("Europe", ["romania", "bucharest", "cluj"]),
    "Greece": ("Europe", ["greece", "athens"]),
    "Estonia": ("Europe", ["estonia", "tallinn"]),
    "Lithuania": ("Europe", ["lithuania", "vilnius"]),
    "Latvia": ("Europe", ["latvia", "riga"]),
    "Hungary": ("Europe", ["hungary", "budapest"]),
    "Serbia": ("Europe", ["serbia", "belgrade"]),
    "Ukraine": ("Europe", ["ukraine", "kyiv", "kiev", "lviv"]),
    "Bulgaria": ("Europe", ["bulgaria", "sofia"]),
    "Croatia": ("Europe", ["croatia", "zagreb"]),
    "Luxembourg": ("Europe", ["luxembourg"]),
    "Turkey": ("Middle East & Africa", ["turkey", "türkiye", "istanbul", "ankara"]),
    "Israel": ("Middle East & Africa", ["israel", "tel aviv", "haifa", "jerusalem", "herzliya"]),
    "United Arab Emirates": ("Middle East & Africa", ["united arab emirates", "uae", "dubai", "abu dhabi"]),
    "Saudi Arabia": ("Middle East & Africa", ["saudi", "riyadh", "jeddah"]),
    "Qatar": ("Middle East & Africa", ["qatar", "doha"]),
    "Egypt": ("Middle East & Africa", ["egypt", "cairo"]),
    "Nigeria": ("Middle East & Africa", ["nigeria", "lagos", "abuja"]),
    "Kenya": ("Middle East & Africa", ["kenya", "nairobi"]),
    "South Africa": ("Middle East & Africa", ["south africa", "cape town", "johannesburg"]),
    "Singapore": ("Asia", ["singapore"]),
    "Japan": ("Asia", ["japan", "tokyo", "osaka", "kyoto"]),
    "South Korea": ("Asia", ["korea", "seoul"]),
    "China": ("Asia", ["china", "beijing", "shanghai", "shenzhen", "hangzhou"]),
    "Hong Kong": ("Asia", ["hong kong"]),
    "Taiwan": ("Asia", ["taiwan", "taipei"]),
    "Philippines": ("Asia", ["philippines", "manila", "cebu"]),
    "Indonesia": ("Asia", ["indonesia", "jakarta"]),
    "Vietnam": ("Asia", ["vietnam", "viet nam", "ho chi minh", "hanoi"]),
    "Malaysia": ("Asia", ["malaysia", "kuala lumpur"]),
    "Thailand": ("Asia", ["thailand", "bangkok"]),
    "Pakistan": ("Asia", ["pakistan", "karachi", "lahore", "islamabad"]),
    "Bangladesh": ("Asia", ["bangladesh", "dhaka"]),
    "Sri Lanka": ("Asia", ["sri lanka", "colombo"]),
    "Australia": ("Oceania", ["australia", "sydney", "melbourne", "brisbane", "perth", "canberra", "adelaide"]),
    "New Zealand": ("Oceania", ["new zealand", "auckland", "wellington"]),
    "Brazil": ("Latin America", ["brazil", "brasil", "são paulo", "sao paulo", "rio de janeiro", "belo horizonte"]),
    "Mexico": ("Latin America", ["mexico", "méxico", "guadalajara", "monterrey"]),
    "Argentina": ("Latin America", ["argentina", "buenos aires"]),
    "Colombia": ("Latin America", ["colombia", "bogota", "bogotá", "medellin", "medellín"]),
    "Chile": ("Latin America", ["chile", "santiago"]),
    "Peru": ("Latin America", ["peru", "lima"]),
    "Uruguay": ("Latin America", ["uruguay", "montevideo"]),
    "Costa Rica": ("Latin America", ["costa rica", "san josé, costa", "san jose, costa"]),
}
US_STATES = "AL AK AZ AR CA CO CT DE FL GA HI ID IL IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC".split()
US_STATE_RE = re.compile(r",\s*(" + "|".join(US_STATES) + r")\b(?!\w)")
REGION_WORDS = {
    "Europe": ["europe", "emea", "eu ", "eu)", "(eu", "european"],
    "Asia": ["apac", "asia"],
    "Latin America": ["latam", "latin america", "south america"],
    "North America": ["north america", "americas"],
    "Middle East & Africa": ["africa", "middle east", "mena"],
}
ANYWHERE = re.compile(r"\b(anywhere|worldwide|global|international|any location|fully remote, global)\b", re.I)
ALIAS = [(k, a, v[0]) for k, v in COUNTRIES.items() for a in v[1]]
ALIAS.sort(key=lambda x: -len(x[1]))
ISO2 = {"in": "India", "us": "United States", "ca": "Canada", "gb": "United Kingdom", "uk": "United Kingdom", "de": "Germany",
        "fr": "France", "nl": "Netherlands", "ie": "Ireland", "ch": "Switzerland", "es": "Spain", "pt": "Portugal", "pl": "Poland",
        "se": "Sweden", "dk": "Denmark", "fi": "Finland", "no": "Norway", "it": "Italy", "be": "Belgium", "at": "Austria",
        "cz": "Czechia", "ro": "Romania", "gr": "Greece", "ee": "Estonia", "il": "Israel", "ae": "United Arab Emirates",
        "sa": "Saudi Arabia", "sg": "Singapore", "jp": "Japan", "kr": "South Korea", "cn": "China", "hk": "Hong Kong",
        "tw": "Taiwan", "ph": "Philippines", "id": "Indonesia", "vn": "Vietnam", "my": "Malaysia", "au": "Australia",
        "nz": "New Zealand", "br": "Brazil", "mx": "Mexico", "ar": "Argentina", "co": "Colombia", "cl": "Chile",
        "za": "South Africa", "ng": "Nigeria", "ke": "Kenya", "eg": "Egypt", "tr": "Turkey", "ua": "Ukraine", "hu": "Hungary",
        "lt": "Lithuania", "lv": "Latvia", "rs": "Serbia", "bg": "Bulgaria", "hr": "Croatia", "lu": "Luxembourg", "pk": "Pakistan",
        "th": "Thailand", "pe": "Peru", "uy": "Uruguay", "cr": "Costa Rica", "qa": "Qatar", "bd": "Bangladesh", "lk": "Sri Lanka"}
REGION_OF = {k: v[0] for k, v in COUNTRIES.items()}


def place(*texts):
    """Return (countries, regions) found in free-text location strings."""
    s = " " + " | ".join(t for t in texts if t) + " "
    low = s.lower()
    found = []
    for country, alias, _ in ALIAS:
        if alias in ("uk", "usa", "uae", "u.s."):
            if re.search(r"(?<![a-z])" + re.escape(alias) + r"(?![a-z])", low):
                found.append(country)
            continue
        if re.search(r"(?<![a-z])" + re.escape(alias) + r"(?![a-z])", low):
            found.append(country)
    if US_STATE_RE.search(s) or re.search(r"\b(US|U\.S\.)\b", s):
        found.append("United States")
    countries = list(dict.fromkeys(found))
    regions = list(dict.fromkeys(REGION_OF[c] for c in countries))
    for reg, words in REGION_WORDS.items():
        if any(w in low for w in words) and reg not in regions:
            regions.append(reg)
    if ANYWHERE.search(s) or (not countries and not regions and re.search(r"\bremote\b", low)):
        regions.append("Anywhere")
    return countries, list(dict.fromkeys(regions))


def workplace(*texts, flag=None):
    if flag in ("Remote", "Hybrid", "On-site"):
        return flag
    s = " ".join(t for t in texts if t).lower()
    if "hybrid" in s:
        return "Hybrid"
    if re.search(r"\bremote\b|work from home|wfh|telecommut|anywhere", s):
        return "Remote"
    if re.search(r"on[\s\-]?site|in[\s\-]office|onsite", s):
        return "On-site"
    return ""


# ───────────────────────── helpers ─────────────────────────
def iso(v):
    """Many date formats -> ISO date string (UTC) or ''."""
    if v in (None, "", 0):
        return ""
    try:
        if isinstance(v, (int, float)) or (isinstance(v, str) and v.isdigit()):
            n = float(v)
            if n > 1e12:
                n /= 1000
            return dt.datetime.fromtimestamp(n, dt.timezone.utc).isoformat(timespec="seconds")
        s = str(v).strip().replace("Z", "+00:00")
        if re.match(r"^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$", s):
            s = s.replace(" ", "T") + "+00:00"
        d = dt.datetime.fromisoformat(s)
        if d.tzinfo is None:
            d = d.replace(tzinfo=dt.timezone.utc)
        return d.astimezone(dt.timezone.utc).isoformat(timespec="seconds")
    except Exception:
        try:
            from email.utils import parsedate_to_datetime
            return parsedate_to_datetime(str(v)).astimezone(dt.timezone.utc).isoformat(timespec="seconds")
        except Exception:
            return ""


def clean(s, n=160):
    s = html.unescape(re.sub(r"<[^>]+>", " ", str(s or "")))
    s = re.sub(r"\s+", " ", s).strip()
    return s[:n]


def norm(s):
    return re.sub(r"[^a-z0-9]+", " ", str(s or "").lower()).strip()


def salary(lo=None, hi=None, cur="", per=""):
    def f(x):
        try:
            x = float(x)
        except Exception:
            return None
        if not x:
            return None
        return f"{x/1000:.0f}k" if x >= 1000 else f"{x:.0f}"
    a, b = f(lo), f(hi)
    if not a and not b:
        return ""
    rng = f"{a}–{b}" if a and b and a != b else (a or b)
    return " ".join(x for x in [cur or "", rng, f"/{per}" if per else ""] if x).replace(" /", "/")


AI_NATIVE = set()   # filled from jobs_config.json: companies whose whole business is AI


SEEN = {}


def make(src, title, company, url, *, loc="", posted="", remote_flag=None, extra_loc=(), level_hint="", sal="", tags=()):
    SEEN[src] = SEEN.get(src, 0) + 1
    title = clean(title, 140)
    company = clean(company, 80)
    if not title or not url or not relevant(title, norm(company) in AI_NATIVE):
        return None
    loc = clean(loc, 120)
    countries, regions = place(loc, *extra_loc)
    wp = workplace(loc, title, *extra_loc, flag=remote_flag)
    if wp == "Remote" and not countries and "Anywhere" not in regions and not regions:
        regions = ["Anywhere"]
    return {
        "id": hashlib.sha1(f"{src}|{url}".encode()).hexdigest()[:12],
        "title": title, "company": company or "Unknown", "location": loc or ("Remote" if wp == "Remote" else ""),
        "countries": countries, "regions": regions, "workplace": wp,
        "role": role_of(title), "level": level_of(title, level_hint),
        "posted": iso(posted), "source": src, "url": url, "salary": sal, "tags": [clean(t, 30) for t in tags if t][:6],
    }


# ───────────────────────── company boards ─────────────────────────
def gh_board(slug):
    meta = get(f"https://boards-api.greenhouse.io/v1/boards/{slug}")
    data = get(f"https://boards-api.greenhouse.io/v1/boards/{slug}/jobs")
    return (meta or {}).get("name"), data.get("jobs", [])


def gh_jobs(slug, name):
    _, jobs = gh_board(slug)
    out = []
    for j in jobs:
        loc = (j.get("location") or {}).get("name", "")
        offices = []
        for m in j.get("metadata") or []:
            if isinstance(m, dict) and isinstance(m.get("value"), str) and re.search(r"remote|location|workplace", str(m.get("name", "")), re.I):
                offices.append(m["value"])
        out.append(make("Greenhouse", j.get("title"), name, j.get("absolute_url"), loc=loc,
                        posted=j.get("first_published") or j.get("updated_at"), extra_loc=offices))
    return out


def lever_fetch(slug, eu=False):
    host = "api.eu.lever.co" if eu else "api.lever.co"
    out, skip = [], 0
    while True:
        page = get(f"https://{host}/v0/postings/{slug}?mode=json&limit=100&skip={skip}")
        if not isinstance(page, list):
            break
        out += page
        if len(page) < 100 or skip > 2000:
            break
        skip += 100
    return out


def lever_jobs(slug, name, eu=False):
    out = []
    for j in lever_fetch(slug, eu):
        cat = j.get("categories") or {}
        allloc = cat.get("allLocations") or []
        wpt = (j.get("workplaceType") or "").lower()
        flag = {"remote": "Remote", "hybrid": "Hybrid", "onsite": "On-site", "on-site": "On-site"}.get(wpt)
        extra = list(allloc) + ([ISO2.get(str(j.get("country", "")).lower(), "")] if j.get("country") else [])
        out.append(make("Lever", j.get("text"), name, j.get("hostedUrl"), loc=cat.get("location", ""),
                        posted=j.get("createdAt"), remote_flag=flag, extra_loc=extra, level_hint=cat.get("commitment", "")))
    return out


def ashby_fetch(slug):
    d = get(f"https://api.ashbyhq.com/posting-api/job-board/{slug}?includeCompensation=true")
    if not isinstance(d, dict) or "jobs" not in d:
        raise ValueError("not an Ashby board")
    return d["jobs"]


def ashby_jobs(slug, name):
    out = []
    for j in ashby_fetch(slug):
        if j.get("isListed") is False:
            continue
        flag = {"Remote": "Remote", "Hybrid": "Hybrid", "OnSite": "On-site"}.get(j.get("workplaceType") or "")
        extra = []
        for sl in j.get("secondaryLocations") or []:
            extra.append(sl.get("location", ""))
            a = (sl.get("address") or {})
            extra.append(a.get("addressCountry", ""))
        pa = ((j.get("address") or {}).get("postalAddress") or {})
        extra += [pa.get("addressLocality", ""), pa.get("addressCountry", "")]
        comp = (j.get("compensation") or {}).get("scrapeableCompensationSalarySummary") or ""
        out.append(make("Ashby", j.get("title"), name, j.get("jobUrl") or j.get("applyUrl"), loc=j.get("location", ""),
                        posted=j.get("publishedAt"), remote_flag=flag, extra_loc=extra, sal=clean(comp, 60),
                        level_hint=j.get("employmentType", "")))
    return out


def workable_fetch(slug):
    d = get(f"https://apply.workable.com/api/v1/widget/accounts/{slug}")
    if not isinstance(d, dict) or "jobs" not in d:
        raise ValueError("not a Workable board")
    return d.get("name"), d["jobs"]


def workable_jobs(slug, name):
    nm, jobs = workable_fetch(slug)
    out = []
    for j in jobs:
        locs = j.get("locations") or []
        loc = ", ".join(x for x in [j.get("city"), j.get("state"), j.get("country")] if x)
        extra = [", ".join(str(l.get(k, "")) for k in ("city", "region", "country") if l.get(k)) for l in locs if isinstance(l, dict)]
        flag = "Remote" if j.get("telecommuting") else None
        out.append(make("Workable", j.get("title"), nm or name, j.get("url") or j.get("shortlink"), loc=loc,
                        posted=j.get("published_on") or j.get("created_at"), remote_flag=flag, extra_loc=extra))
    return out


def recruitee_fetch(slug):
    d = get(f"https://{slug}.recruitee.com/api/offers/")
    if not isinstance(d, dict) or "offers" not in d:
        raise ValueError("not a Recruitee board")
    return d["offers"]


def recruitee_jobs(slug, name):
    out = []
    for j in recruitee_fetch(slug):
        loc = j.get("location") or ", ".join(x for x in [j.get("city"), j.get("country")] if x)
        flag = "Remote" if j.get("remote") else ("Hybrid" if j.get("hybrid") else None)
        out.append(make("Recruitee", j.get("title"), j.get("company_name") or name, j.get("careers_url") or j.get("careers_apply_url"),
                        loc=loc, posted=j.get("published_at") or j.get("created_at"), remote_flag=flag,
                        extra_loc=[j.get("country_code", "") and ISO2.get(str(j.get("country_code")).lower(), "")]))
    return out


def smartrecruiters_fetch(slug):
    out, offset = [], 0
    while offset < 600:
        d = get(f"https://api.smartrecruiters.com/v1/companies/{urllib.parse.quote(slug)}/postings?limit=100&offset={offset}")
        if not isinstance(d, dict) or "content" not in d:
            raise ValueError("not a SmartRecruiters board")
        out += d["content"]
        offset += 100
        if offset >= (d.get("totalFound") or 0):
            break
        time.sleep(0.3)
    return out


def smartrecruiters_jobs(slug, name):
    out = []
    for j in smartrecruiters_fetch(slug):
        L = j.get("location") or {}
        loc = L.get("fullLocation") or ", ".join(x for x in [L.get("city"), L.get("region")] if x)
        cc = str(L.get("country") or "").lower()
        lvl = (j.get("experienceLevel") or {}).get("label", "")
        co = (j.get("company") or {})
        out.append(make("SmartRecruiters", j.get("name"), co.get("name") or name,
                        f"https://jobs.smartrecruiters.com/{co.get('identifier') or slug}/{j.get('id')}",
                        loc=loc, posted=j.get("releasedDate"), remote_flag="Remote" if L.get("remote") else None,
                        extra_loc=[ISO2.get(cc, "")], level_hint=lvl))
    return out


ATS = {
    "greenhouse": (lambda s: gh_board(s)[1], gh_jobs),
    "lever": (lambda s: lever_fetch(s), lambda s, n: lever_jobs(s, n)),
    "lever-eu": (lambda s: lever_fetch(s, True), lambda s, n: lever_jobs(s, n, True)),
    "ashby": (ashby_fetch, ashby_jobs),
    "workable": (lambda s: workable_fetch(s)[1], workable_jobs),
    "recruitee": (recruitee_fetch, recruitee_jobs),
    "smartrecruiters": (smartrecruiters_fetch, smartrecruiters_jobs),
}


def resolve_board(name, slug, guess, cache):
    """Find which ATS hosts this company's board. Cached in data/ats-boards.json."""
    c = cache.get(slug)
    if c and c.get("ats"):
        return c["ats"]
    if c and c.get("missing"):
        last = dt.datetime.fromisoformat(c["missing"])
        if (NOW - last).days < RETRY_MISSING_BOARD_DAYS:
            return None
    order = [guess] + [a for a in ATS if a != guess]
    empty_ok = None
    for a in order:
        if a not in ATS:
            continue
        try:
            res = ATS[a][0](slug)
            if isinstance(res, list) and res:
                cache[slug] = {"ats": a, "name": name, "found": NOW.isoformat(timespec="seconds")}
                return a
            if isinstance(res, list) and a == guess:
                empty_ok = a          # a real board with no openings right now
        except Exception:
            pass
        time.sleep(0.2)
    if empty_ok:
        cache[slug] = {"ats": empty_ok, "name": name, "found": NOW.isoformat(timespec="seconds")}
        return empty_ok
    cache[slug] = {"missing": NOW.isoformat(timespec="seconds"), "name": name}
    return None


def company_boards(prev_by_source):
    cfg = json.load(open(CONFIG))
    AI_NATIVE.update(norm(n) for n in cfg.get("ai_native", []))
    try:
        cache = json.load(open(BOARDS))
    except Exception:
        cache = {}
    results, status = [], []

    def work(entry):
        name, slugs, guess = (entry + [None])[:3]
        ats, slug = None, slugs.split("|")[0]
        for cand in slugs.split("|"):
            ats = resolve_board(name, cand, guess, cache)
            if ats:
                slug = cand
                break
        if not ats:
            return name, slug, None, [], "no public board found"
        try:
            jobs = [j for j in ATS[ats][1](slug, name) if j]
            for j in jobs:
                j["source"] = name
                j["via"] = {"smartrecruiters": "SmartRecruiters"}.get(ats, ats.replace("-eu", "").title())
            return name, slug, ats, jobs, ""
        except Exception as e:
            return name, slug, ats, None, f"{type(e).__name__}: {str(e)[:80]}"

    with cf.ThreadPoolExecutor(max_workers=8) as ex:
        for name, slug, ats, jobs, err in ex.map(work, cfg["companies"]):
            if jobs is None:   # board known but failed this time: keep last run's postings
                jobs = prev_by_source.get(name, [])
            results += jobs
            status.append({"name": name, "kind": "company", "ats": ats, "count": len(jobs), "error": err})
    json.dump(cache, open(BOARDS, "w"), indent=1, sort_keys=True)
    return results, status


# ───────────────────────── job boards and feeds ─────────────────────────
def src_remotive():
    # Remotive asks for at most ~4 calls a day, so MIN_GAP below calls it at most every 6 hours.
    d = get("https://remotive.com/api/remote-jobs?search=machine%20learning")
    return [make("Remotive", j.get("title"), j.get("company_name"), j.get("url"), loc=j.get("candidate_required_location", ""),
                 posted=j.get("publication_date"), remote_flag="Remote", sal=clean(j.get("salary"), 50), tags=j.get("tags") or [])
            for j in d.get("jobs", [])]


def src_remoteok():
    d = get("https://remoteok.com/api")
    out = []
    for j in d if isinstance(d, list) else []:
        if not isinstance(j, dict) or not j.get("position"):
            continue
        out.append(make("Remote OK", j.get("position"), j.get("company"), j.get("url") or j.get("apply_url"),
                        loc=j.get("location", ""), posted=j.get("date") or j.get("epoch"), remote_flag="Remote",
                        sal=salary(j.get("salary_min"), j.get("salary_max"), "USD"), tags=j.get("tags") or []))
    return out


def src_jobicy():
    out = []
    for tag in ["llm", "machine learning", "generative ai", "ai engineer", "data science"]:
        d = get("https://jobicy.com/api/jobs?count=200&tag=" + urllib.parse.quote(tag))
        for j in d.get("jobs", []):
            geo = j.get("jobGeo")
            geo = ", ".join(geo) if isinstance(geo, list) else (geo or "")
            lvl = j.get("jobLevel")
            out.append(make("Jobicy", j.get("jobTitle"), j.get("companyName"), j.get("url"), loc=geo, posted=j.get("pubDate"),
                            remote_flag="Remote", level_hint=lvl if isinstance(lvl, str) else "",
                            sal=salary(j.get("salaryMin"), j.get("salaryMax"), j.get("salaryCurrency") or "", j.get("salaryPeriod") or "")))
        time.sleep(1)
    return out


def src_himalayas():
    out = []
    for q in ["generative ai", "llm", "machine learning engineer", "ai engineer", "mlops", "data scientist"]:
        for page in (1, 2):
            d = get("https://himalayas.app/jobs/api/search?sort=recent&ai_training=hide&page=%d&q=%s" % (page, urllib.parse.quote(q)))
            jobs = d.get("jobs", []) if isinstance(d, dict) else []
            for j in jobs:
                lr = j.get("locationRestrictions") or []
                lr = [x.get("name", "") if isinstance(x, dict) else str(x) for x in lr]
                sen = j.get("seniority") or []
                sen = " ".join(sen) if isinstance(sen, list) else str(sen)
                out.append(make("Himalayas", j.get("title"), j.get("companyName"), j.get("applicationLink") or j.get("guid"),
                                loc=", ".join(lr) or "Worldwide", posted=j.get("pubDate"), remote_flag="Remote", level_hint=sen,
                                sal=salary(j.get("minSalary"), j.get("maxSalary"), j.get("currency") or "", j.get("salaryPeriod") or "")))
            if len(jobs) < 20:
                break
            time.sleep(1.5)
        time.sleep(1.5)
    return out


def src_arbeitnow():
    out = []
    for page in (1, 2, 3):
        d = get(f"https://www.arbeitnow.com/api/job-board-api?page={page}")
        for j in d.get("data", []):
            out.append(make("Arbeitnow", j.get("title"), j.get("company_name"), j.get("url"), loc=j.get("location", ""),
                            posted=j.get("created_at"), remote_flag="Remote" if j.get("remote") else None,
                            extra_loc=[], tags=(j.get("tags") or [])[:4]))
        if not (d.get("links") or {}).get("next"):
            break
        time.sleep(1)
    return out


def src_muse():
    out = []
    for cat in ["Data and Analytics", "Software Engineering", "Data Science", "Science and Engineering"]:
        for page in range(0, 6):
            try:
                d = get("https://www.themuse.com/api/public/jobs?page=%d&descending=true&category=%s" % (page, urllib.parse.quote(cat)))
            except urllib.error.HTTPError as e:
                if e.code in (400, 404):
                    break
                raise
            res = d.get("results", [])
            for j in res:
                locs = [l.get("name", "") for l in j.get("locations") or []]
                lv = " ".join(l.get("name", "") for l in j.get("levels") or [])
                out.append(make("The Muse", j.get("name"), (j.get("company") or {}).get("name"), (j.get("refs") or {}).get("landing_page"),
                                loc="; ".join(locs), posted=j.get("publication_date"), level_hint=lv,
                                remote_flag="Remote" if any("remote" in l.lower() or "flexible" in l.lower() for l in locs) and len(locs) == 1 else None))
            if not res or page + 1 >= (d.get("page_count") or 0):
                break
            time.sleep(0.5)
    return out


def src_hn():
    """Latest Hacker News 'Ask HN: Who is hiring?' thread, via the public Algolia HN API."""
    s = get("https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&hitsPerPage=10")
    story = next((h for h in s.get("hits", []) if "who is hiring" in (h.get("title") or "").lower()), None)
    if not story:
        return []
    item = get(f"https://hn.algolia.com/api/v1/items/{story['objectID']}", timeout=60)
    out = []
    for c in item.get("children") or []:
        text = c.get("text") or ""
        if not text:
            continue
        first = clean(re.split(r"<p>|\n", text)[0], 300)
        parts = [p.strip() for p in re.split(r"\s+\|\s+|\s+\|\s*|\s*\|\s+", first) if p.strip()]
        if len(parts) < 2:
            continue
        company = re.sub(r"\(.*?\)", "", parts[0]).strip()[:60]
        role = next((p for p in parts[1:] if STRONG.search(p) or (AI_WORD.search(p) and ENG_WORD.search(p))), None)
        if not role:
            continue
        locp = [p for p in parts[1:] if p is not role and (place(p)[0] or re.search(r"remote|onsite|on-site|hybrid", p, re.I))]
        out.append(make("Hacker News", role, company, f"https://news.ycombinator.com/item?id={c.get('id')}",
                        loc="; ".join(locp)[:120], posted=c.get("created_at")))
    return out


def src_workingnomads():
    d = get("https://www.workingnomads.com/api/exposed_jobs/")
    out = []
    for j in d if isinstance(d, list) else []:
        out.append(make("Working Nomads", j.get("title"), j.get("company_name"), j.get("url"), loc=j.get("location") or "",
                        posted=j.get("pub_date"), remote_flag="Remote",
                        tags=[t.strip() for t in str(j.get("tags") or "").split(",")][:4]))
    return out


def src_wwr():
    """We Work Remotely publishes RSS feeds for syndication."""
    import xml.etree.ElementTree as ET
    out = []
    for feed in ["remote-programming-jobs", "remote-full-stack-programming-jobs", "remote-back-end-programming-jobs", "all-other-remote-jobs"]:
        raw = get(f"https://weworkremotely.com/categories/{feed}.rss", want="text")
        for it in ET.fromstring(raw.encode("utf-8")).iter("item"):
            t = (it.findtext("title") or "")
            company, _, title = t.partition(": ")
            if not title:
                company, title = "", t
            out.append(make("We Work Remotely", title, company, it.findtext("link"), loc=it.findtext("region") or "",
                            posted=it.findtext("pubDate"), remote_flag="Remote"))
        time.sleep(1)
    return out


def src_adzuna():
    app_id, key = os.environ.get("ADZUNA_APP_ID"), os.environ.get("ADZUNA_APP_KEY")
    if not (app_id and key):
        return None
    out = []
    for cc in ["in", "us", "gb", "ca", "au", "de", "fr", "nl", "sg", "pl", "es", "it", "at", "ch", "be", "br", "mx", "nz", "za"]:
        for what in ["generative ai engineer", "llm engineer", "machine learning engineer"]:
            q = urllib.parse.urlencode({"app_id": app_id, "app_key": key, "results_per_page": 50, "what": what,
                                        "max_days_old": 30, "sort_by": "date", "content-type": "application/json"})
            try:
                d = get(f"https://api.adzuna.com/v1/api/jobs/{cc}/search/1?{q}")
            except Exception:
                continue
            for j in d.get("results", []):
                area = (j.get("location") or {}).get("area") or []
                out.append(make("Adzuna", j.get("title"), (j.get("company") or {}).get("display_name"), j.get("redirect_url"),
                                loc=(j.get("location") or {}).get("display_name", ""), extra_loc=[ISO2.get(cc, "")] + list(area[:1]),
                                posted=j.get("created"), sal=salary(j.get("salary_min"), j.get("salary_max"))))
            time.sleep(1)
    return out


def src_jooble():
    key = os.environ.get("JOOBLE_KEY")
    if not key:
        return None
    out = []
    for kw in ["generative ai engineer", "llm engineer", "machine learning engineer"]:
        for loc in ["", "India", "United States", "United Kingdom", "Germany", "Canada", "Singapore", "Remote"]:
            try:
                d = get(f"https://jooble.org/api/{key}", data={"keywords": kw, "location": loc, "page": "1"})
            except Exception:
                continue
            for j in d.get("jobs", []):
                out.append(make("Jooble", j.get("title"), j.get("company"), j.get("link"), loc=j.get("location", ""),
                                posted=j.get("updated"), sal=clean(j.get("salary"), 50)))
            time.sleep(1)
    return out


BOARDS_SRC = [
    ("Remotive", "https://remotive.com", src_remotive),
    ("Remote OK", "https://remoteok.com", src_remoteok),
    ("Jobicy", "https://jobicy.com", src_jobicy),
    ("Himalayas", "https://himalayas.app", src_himalayas),
    ("Arbeitnow", "https://www.arbeitnow.com", src_arbeitnow),
    ("The Muse", "https://www.themuse.com", src_muse),
    ("Hacker News", "https://news.ycombinator.com", src_hn),
    ("Working Nomads", "https://www.workingnomads.com", src_workingnomads),
    ("We Work Remotely", "https://weworkremotely.com", src_wwr),
    ("Adzuna", "https://www.adzuna.com", src_adzuna),
    ("Jooble", "https://jooble.org", src_jooble),
]


# ───────────────────────── main ─────────────────────────
def main():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    try:
        prev = json.load(open(OUT))
    except Exception:
        prev = {"jobs": []}
    prev_jobs = prev.get("jobs", [])
    first_seen = {j["id"]: j.get("first_seen") for j in prev_jobs if j.get("id")}
    prev_by_source = {}
    for j in prev_jobs:
        prev_by_source.setdefault(j.get("source"), []).append(j)

    all_jobs, status = [], []
    t0 = time.time()
    comp_jobs, comp_status = company_boards(prev_by_source)
    print(f"company boards: {len(comp_jobs)} jobs in {time.time()-t0:.0f}s", flush=True)

    times_path = os.path.join(ROOT, "data", "source-times.json")
    try:
        last_call = json.load(open(times_path))
    except Exception:
        last_call = {}

    def run(entry):
        name, home, fn = entry
        gap = MIN_GAP.get(name)
        if gap and prev_by_source.get(name) and time.time() - last_call.get(name, 0) < gap:
            return name, home, None, "reused: called less than %d h ago" % (gap // 3600)
        last_call[name] = time.time()
        try:
            res = fn()
            if res is None:
                return name, home, None, "optional: needs a free key (not set)"
            return name, home, [j for j in res if j], ""
        except Exception as e:
            return name, home, None, f"{type(e).__name__}: {str(e)[:100]}"

    with cf.ThreadPoolExecutor(max_workers=5) as ex:
        for name, home, jobs, err in ex.map(run, BOARDS_SRC):
            if jobs is None and not err.startswith("optional"):
                jobs = prev_by_source.get(name, [])
                if err.startswith("reused"):
                    SEEN[name] = len(jobs)
            jobs = jobs or []
            for j in jobs:
                j["source"], j["via"] = name, name
            all_jobs += jobs
            status.append({"name": name, "kind": "board", "url": home, "count": len(jobs), "error": err})
            print(f"{name}: kept {len(jobs)} of {SEEN.get(name, 0)} read {err}", flush=True)
    json.dump(last_call, open(times_path, "w"), indent=1, sort_keys=True)
    all_jobs += comp_jobs
    status += comp_status

    # stale + duplicates: keep the newest copy, prefer the company's own board over a job board
    cutoff = NOW - dt.timedelta(days=MAX_AGE_DAYS)
    rank = {"board": 1, "company": 0}
    kinds = {s["name"]: s["kind"] for s in status}
    best = {}
    for j in all_jobs:
        if j.get("posted"):
            try:
                if dt.datetime.fromisoformat(j["posted"]) < cutoff:
                    continue
            except Exception:
                j["posted"] = ""
        place_key = (j.get("countries") or j.get("regions") or [norm(j.get("location"))[:20]])[0]
        k = f"{norm(j['company'])}|{norm(j['title'])}|{norm(place_key)}"
        cur = best.get(k)
        if not cur:
            best[k] = j
            continue
        a, b = rank.get(kinds.get(j["source"]), 1), rank.get(kinds.get(cur["source"]), 1)
        if a < b or (a == b and (j.get("posted") or "") > (cur.get("posted") or "")):
            j.setdefault("also", []).extend([cur["source"]] + cur.get("also", []))
            best[k] = j
        else:
            cur.setdefault("also", []).append(j["source"])
    jobs = list(best.values())
    stamp = NOW.isoformat(timespec="seconds")
    for j in jobs:
        j["first_seen"] = first_seen.get(j["id"]) or stamp
        if "also" in j:
            j["also"] = sorted(set(j["also"]) - {j["source"]})[:5]
    jobs.sort(key=lambda j: (j.get("posted") or j["first_seen"]), reverse=True)
    jobs = jobs[:MAX_JOBS]

    for s in status:
        s["count"] = sum(1 for j in jobs if j["source"] == s["name"])
    out = {
        "updated": stamp,
        "max_age_days": MAX_AGE_DAYS,
        "count": len(jobs),
        "sources": sorted(status, key=lambda s: (-s["count"], s["name"])),
        "jobs": jobs,
    }
    tmp = OUT + ".tmp"
    with open(tmp, "w") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(tmp, OUT)
    live = sum(1 for s in status if s["count"])
    print(f"wrote {len(jobs)} jobs from {live} sources in {time.time()-t0:.0f}s")
    if not jobs:
        sys.exit("no jobs collected")


if __name__ == "__main__":
    main()
