"""Rebuild the public, single-device Blender scores from the licensed JSONL snapshot."""
import hashlib
import json
import math
import statistics
import zipfile
from collections import defaultdict
from pathlib import Path

root = Path(__file__).resolve().parents[1]
source = root / "data/raw/blender_open_data/opendata-latest.zip"
output = root / "data/processed/blender-scores.json"
version = "4.5.0"
scenes = {"monster", "junkshop", "classroom"}
scores = defaultdict(list)
seen = set()
with zipfile.ZipFile(source) as archive:
    if b"CC0 1.0 Universal" not in archive.read("LICENSE.txt"):
        raise ValueError("Check the archive's license before processing")
    [name] = [n for n in archive.namelist() if n.endswith(".jsonl")]
    with archive.open(name) as records:
        for line in records:
            if b'4.5.0' not in line:
                continue
            record = json.loads(line)
            rows = record.get("data") or []
            if len(rows) != 3 or record["id"] in seen:
                continue
            devices, values = set(), {}
            for row in rows:
                if row.get("blender_version", {}).get("version") != version:
                    break
                info = row["device_info"]
                if len(info["compute_devices"]) != 1:
                    break
                device = info["compute_devices"][0]
                devices.add((info["device_type"], device["name"].strip()))
                rate = row["stats"].get("samples_per_minute")
                if not isinstance(rate, (int, float)) or not math.isfinite(rate) or rate <= 0:
                    break
                values[row["scene"]["label"]] = rate
            if len(devices) == 1 and set(values) == scenes:
                scores[devices.pop()].append(math.fsum(values.values()))
                seen.add(record["id"])

groups = [{"deviceType": kind, "deviceName": device, "sampleSize": len(runs),
           "score": round(statistics.median(runs), 1)}
          for (kind, device), runs in sorted(scores.items()) if len(runs) >= 30]
if not groups:
    raise ValueError("No complete benchmark groups")
report = dict(blenderVersion=version, minimumSampleSize=30, scenes=sorted(scenes),
              metric="Median of summed samples per minute per complete submission",
              archive=name, archiveSha256=hashlib.sha256(source.read_bytes()).hexdigest(),
              url="https://opendata.blender.org/download/", license="CC0-1.0", groups=groups)
output.write_bytes((json.dumps(report, ensure_ascii=False, indent=2) + "\n").encode())
print(len(groups), "device/backend groups,", sum(g["sampleSize"] for g in groups), "submissions")
