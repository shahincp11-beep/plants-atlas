#!/usr/bin/env python3
"""Merge new jobs into data.json with duplicate fingerprints and job lifecycle dates.

Usage (from the repo root):
  python3 tools/merge.py new.json --note "short run note" [--expire URL_OR_SEEK_ID ...] [--dry]
  python3 tools/merge.py --backfill            # add fingerprints/dates to existing jobs only

new.json: a list of job objects {co, cn?, sf?, sw?, t, loc, d, u, lvl, src, sum?, jd?}.

Each job gets:
  fp  fingerprint = normalised title + employer + place + state (catches the same ad from Seek, Indeed and LinkedIn,
      and Indeed's changing short links)
  fs  first seen (YYYY-MM-DD)     ls  last seen in an alert or search
  ch  date its title, salary or location last changed (the app shows "Updated")
  x   date the ad was reported closed (the app shows "Expired"; removed 14 days later)
Prints a one-line summary plus the added jobs, for the reply.
"""
import json, re, sys, datetime, argparse, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data.json")
PURGE = re.compile(r"\b(E&I|E & I|electrical|electrician|instrument\w*|civil|structural|controls? engineer|automation|protection|high voltage)\b", re.I)
PRIORITY = {"manildra", "graincorp", "cargill", "wilmar", "aoh", "riverina", "peerless", "justbio", "southernoil", "viva", "ampol", "bp",
            "jetzero", "hamr", "licella", "wildfire", "hazer", "perdaman", "nufarm", "ixom", "orica", "coogee", "csbp", "cleanaway",
            "worley", "lycopodium", "monadelphous", "clough", "wood", "ugl", "civmec", "ldc"}
STOP = {"the", "a", "an", "and", "of", "for", "to", "in", "at", "with", "role", "position", "job", "opportunity", "permanent",
        "full", "time", "fulltime", "contract", "immediate", "start", "vic", "nsw", "qld", "wa"}
TZ = datetime.timezone(datetime.timedelta(hours=11))


def today():
    return datetime.datetime.now(TZ).date().isoformat()


def norm(s):
    return re.sub(r"[^a-z0-9]+", " ", (s or "").lower()).strip()


def state(loc):
    l = loc or ""
    for st, pat in (("vic", r"\bVIC\b|victoria"), ("nsw", r"\bNSW\b"), ("qld", r"\bQLD\b"), ("wa", r"\bWA\b"), ("sa", r"\bSA\b"),
                    ("tas", r"\bTAS\b"), ("nt", r"\bNT\b"), ("act", r"\bACT\b")):
        if re.search(pat, l, re.I):
            return st
    return "x"


def fp(j):
    words = [w for w in norm(j.get("t")).split() if w not in STOP]
    emp = norm(j.get("co")) or norm(j.get("cn"))
    place = norm(re.sub(r"\b(VIC|NSW|QLD|WA|SA|TAS|NT|ACT)\b", "", (j.get("loc") or "").split(",")[0]))
    return " ".join(words) + "|" + emp + "|" + place + "|" + state(j.get("loc"))


def seek_id(u):
    m = re.search(r"seek\.com\.au/(?:job|expiredjob)/(\d+)", u or "")
    return m.group(1) if m else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("new", nargs="?")
    ap.add_argument("--note", default="")
    ap.add_argument("--expire", nargs="*", default=[])
    ap.add_argument("--backfill", action="store_true")
    ap.add_argument("--dry", action="store_true")
    a = ap.parse_args()
    d = json.load(open(DATA))
    now_d = today()
    jobs = d.get("jobs", [])
    watch = {c.get("k") for c in d.get("companies", []) if c.get("watch")}
    for j in jobs:
        j["fp"] = fp(j)
        j.setdefault("fs", j.get("d") or now_d)
    # collapse duplicates already in the file (keep the first, fill gaps from the rest)
    seen, uniq, dup0 = {}, [], 0
    for j in jobs:
        k = j["fp"]
        if k in seen:
            keep = seen[k]
            for f in ("jd", "sum", "cn", "sf", "sw"):
                if f not in keep and f in j:
                    keep[f] = j[f]
            keep["fs"] = min(keep.get("fs", now_d), j.get("fs", now_d))
            dup0 += 1
            continue
        seen[k] = j
        uniq.append(j)
    jobs = uniq
    by_url = {j["u"]: j for j in jobs}
    by_seek = {seek_id(j["u"]): j for j in jobs if seek_id(j["u"])}
    added, updated, refreshed = [], 0, 0
    new = json.load(open(a.new)) if a.new else []
    for n in new:
        if not n.get("t") or not n.get("u") or not n.get("loc"):
            continue
        n["fp"] = fp(n)
        old = by_url.get(n["u"]) or by_seek.get(seek_id(n["u"]) or "-") or seen.get(n["fp"])
        if old:
            changed = any(n.get(f) and n.get(f) != old.get(f) for f in ("t", "loc")) or \
                ((n.get("sum") or {}).get("sal") and (n.get("sum") or {}).get("sal") != (old.get("sum") or {}).get("sal"))
            if changed:
                old["ch"] = now_d
                for f in ("t", "loc"):
                    if n.get(f):
                        old[f] = n[f]
                if (n.get("sum") or {}).get("sal"):
                    old.setdefault("sum", {})["sal"] = n["sum"]["sal"]
                updated += 1
            for f in ("jd", "cn", "sf", "sw"):
                if f in n and f not in old:
                    old[f] = n[f]
            if n.get("sum") and not old.get("sum"):
                old["sum"] = n["sum"]
            old["ls"] = now_d
            old.pop("x", None)
            refreshed += 1
            continue
        n["fs"] = n["ls"] = now_d
        jobs.insert(0, n)
        added.append(n)
        seen[n["fp"]] = by_url[n["u"]] = n
    for e in a.expire:
        sid = seek_id(e) or (e if e.isdigit() else None)
        j = by_url.get(e) or (by_seek.get(sid) if sid else None)
        if j:
            j["x"] = j.get("x") or now_d
    cut = (datetime.date.fromisoformat(now_d) - datetime.timedelta(days=45)).isoformat()
    xcut = (datetime.date.fromisoformat(now_d) - datetime.timedelta(days=14)).isoformat()
    before = len(jobs)
    jobs = [j for j in jobs if not PURGE.search(j["t"]) and max(j.get("d", ""), j.get("ls", "")) >= cut and not (j.get("x") and j["x"] < xcut)]
    if len(jobs) > 160:
        newset = {id(x) for x in added}
        rest = [j for j in jobs if id(j) not in newset]
        rest.sort(key=lambda j: (j["co"] in PRIORITY or j["co"] in watch, j.get("sf") or 15, j.get("d", "")), reverse=True)
        jobs = added + rest[:160 - len(added)]
    removed = before - len(jobs)
    d["jobs"] = jobs
    if not a.backfill:
        at = datetime.datetime.now(TZ).isoformat(timespec="seconds")
        d["updated"] = at
        d["runs"] = [{"at": at, "added": len(added), "seek": sum(j.get("src") == "Seek" for j in added),
                      "indeed": sum(j.get("src") == "Indeed" for j in added), "removed": removed + dup0, "news": 0,
                      "jd": sum(1 for j in jobs if j.get("jd")), "github": "ok", "note": a.note}] + d.get("runs", [])[:19]
    if not a.dry:
        json.dump(d, open(DATA, "w"), indent=1, ensure_ascii=False)
        json.load(open(DATA))
    print(f"added {len(added)}, refreshed {refreshed}, updated {updated}, removed {removed}, duplicates merged {dup0}, total {len(jobs)}")
    for j in added:
        print(f"+ {j['t']} — {j.get('cn') or j['co']}, {j['loc']} ({j.get('src', '')})")


if __name__ == "__main__":
    main()
