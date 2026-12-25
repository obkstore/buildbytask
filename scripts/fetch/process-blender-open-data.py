"""Create a small, reproducible summary from the downloaded Blender snapshot.

The archive is CC0 and the source JSONL is intentionally kept out of the public
site. This script reads one Blender version at a time and emits only medians and
sample counts for groups with at least 30 observations.
"""

from __future__ import annotations

import json
import statistics
import sys
import zipfile
from collections import defaultdict
from pathlib import Path


VERSION = "4.5.0"
MIN_SAMPLE = 30


def first_device_name(record: dict, device_type: str) -> str | None:
    info = record.get("device_info") or {}
    for device in info.get("compute_devices") or []:
        if isinstance(device, dict) and device.get("name"):
            return device["name"]
    for device in (record.get("system_info") or {}).get("devices") or []:
        if not isinstance(device, dict):
            continue
        if device_type == "CPU" and device.get("type") == "CPU" and device.get("name"):
            return device["name"]
        if device_type != "CPU" and device.get("type") in {"CUDA", "OPTIX", "HIP", "ONEAPI", "METAL"} and device.get("name"):
            return device["name"]
    return None


def main() -> None:
    root = Path(__file__).resolve().parents[2]
    archive = root / "data" / "raw" / "blender_open_data" / "opendata-latest.zip"
    output = root / "data" / "processed" / "blender_open_data_4_5_0.json"
    if not archive.exists():
        raise SystemExit(f"Missing archive: {archive}")

    groups: dict[tuple[str, str, str], list[float]] = defaultdict(list)
    with zipfile.ZipFile(archive) as bundle:
        jsonl_name = next(name for name in bundle.namelist() if name.endswith(".jsonl"))
        with bundle.open(jsonl_name) as stream:
            for raw in stream:
                try:
                    envelope = json.loads(raw)
                except json.JSONDecodeError:
                    continue
                for record in envelope.get("data") or []:
                    if not isinstance(record, dict):
                        continue
                    version = (record.get("blender_version") or {}).get("label")
                    if version != VERSION:
                        continue
                    stats = record.get("stats") or {}
                    render_time = stats.get("total_render_time")
                    if not isinstance(render_time, (int, float)):
                        continue
                    device_type = (record.get("device_info") or {}).get("device_type") or "unknown"
                    if device_type == "unknown":
                        continue
                    scene = (record.get("scene") or {}).get("label") or "unknown"
                    device_name = first_device_name(record, device_type) or "Unknown device"
                    groups[(device_type, device_name, scene)].append(float(render_time))

    rows = []
    for (device_type, device_name, scene), values in groups.items():
        if len(values) < MIN_SAMPLE:
            continue
        rows.append(
            {
                "deviceType": device_type,
                "deviceName": device_name,
                "scene": scene,
                "sampleSize": len(values),
                "medianRenderSeconds": round(statistics.median(values), 3),
            }
        )

    result = {
        "blenderVersion": VERSION,
        "minimumSampleSize": MIN_SAMPLE,
        "metric": "Median total_render_time in seconds",
        "groups": sorted(rows, key=lambda row: (row["deviceType"], row["deviceName"], row["scene"])),
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"output": str(output), "groups": len(rows), "cpu": sum(r["deviceType"] == "CPU" for r in rows), "gpu": sum(r["deviceType"] != "CPU" for r in rows)}))


if __name__ == "__main__":
    main()
