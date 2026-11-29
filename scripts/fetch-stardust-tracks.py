"""Generate the chapter vectors with Python 3 and SpiceyPy. Cached kernels stay outside the site."""

from datetime import datetime, timedelta
from hashlib import file_digest, sha256
import json
from math import dist, hypot
import os
from pathlib import Path
import tempfile
from urllib.request import urlopen

import spiceypy as spice


ARCHIVE = "https://naif.jpl.nasa.gov/pub/naif/pds/data/sdu-c-spice-6-v1.0/sdsp_1000/"
SPK = ARCHIVE + "data/spk/"
CATALOG = ARCHIVE + "catalog/mission.cat"
KERNELS = {
    "naif0012.tls": (
        "https://naif.jpl.nasa.gov/pub/naif/generic_kernels/lsk/naif0012.tls",
        "678e32bdb5a744117a467cd9601cd6b373f0e9bc9bbde1371d5eee39600a039b",
    ),
    "sdu_l_2001.bsp": (SPK + "sdu_l_2001.bsp", "fcd48d2f56fa6dc979d831ac51e3167cbdd2335741e4b8f9a6319ae7dd0e82bf"),
    "sdu_w2_opnav.bsp": (SPK + "sdu_w2_opnav.bsp", "9553b1011d5ad6d6cf870b2ce293cb66e9d8d67c7376d0d3ed02300aede8b23d"),
}
CACHE = Path(os.environ.get("STARDUST_SPICE_CACHE", Path(tempfile.gettempdir()) / "stardust-science-kernels"))
OUTPUT = Path(__file__).resolve().parents[1] / "public/assets/data/missions/stardust/tracks.json"


def load_kernel(name):
    url, expected_hash = KERNELS[name]
    path = CACHE / name
    if not path.exists():
        CACHE.mkdir(exist_ok=True, parents=True)
        with urlopen(url, timeout=120) as source:
            data = source.read()
        if sha256(data).hexdigest() != expected_hash:
            raise ValueError(f"Unexpected download checksum for {name}")
        path.write_bytes(data)
    with path.open("rb") as source:
        if file_digest(source, "sha256").hexdigest() != expected_hash:
            raise ValueError(f"Unexpected cached checksum for {name}")
    spice.furnsh(str(path))


def state(target, center, et):
    return spice.spkezr(target, et, "J2000", "NONE", center)[0]


def build_track(kernel, center, label, midpoint, half_span, cadence, reported):
    spice.kclear()
    load_kernel("naif0012.tls")
    load_kernel(kernel)
    middle = datetime.fromisoformat(midpoint)
    times = [middle + timedelta(seconds=offset) for offset in range(-half_span, half_span + 1, cadence)]
    ets = [spice.str2et(t.isoformat()) for t in times]
    coverage = spice.spkcov(str(CACHE / kernel), -29)
    if not spice.wnincd(ets[0], ets[-1], coverage):
        raise ValueError(f"Spacecraft coverage gap in {kernel}")
    samples = []
    for time, et in zip(times, ets):
        vector = state("-29", center, et)
        sample = {
            "time": time.isoformat() + "Z",
            "position": vector[:3].round(6).tolist(),
            "velocity": vector[3:].round(10).tolist(),
        }
        if center == "399":
            earth = state("399", "10", et)
            direct_solar = state("-29", "10", et)
            if dist((vector + earth)[:3], direct_solar[:3]) > 1e-5 or dist((vector + earth)[3:], direct_solar[3:]) > 1e-9:
                raise ValueError("Earth and spacecraft vectors do not reproduce the heliocentric state")
            sample["earthPosition"] = earth[:3].round(6).tolist()
            sample["earthVelocity"] = earth[3:].round(10).tolist()
        samples.append(sample)

    # Compare the browser's cubic-Hermite midpoint to an independent SPICE evaluation.
    max_error = 0
    for i, (a, b) in enumerate(zip(samples, samples[1:])):
        position = [(x + y) / 2 + cadence * (vx - vy) / 8
                    for x, y, vx, vy in zip(a["position"], b["position"], a["velocity"], b["velocity"])]
        direct = state("-29", center, (ets[i] + ets[i + 1]) / 2)
        max_error = max(max_error, dist(position, direct[:3]))
    if max_error > 0.01:
        raise ValueError(f"Position discontinuity or inadequate sampling in {kernel}: {max_error} km")

    # Find the zero of r dot v, the radial turning point, in the continuous SPICE solution.
    lo, hi = ets[0], ets[-1]
    inbound, outbound = state("-29", center, lo), state("-29", center, hi)
    if not (inbound[:3] @ inbound[3:] < 0 < outbound[:3] @ outbound[3:]):
        raise ValueError(f"Closest approach is outside the selected interval in {kernel}")
    for _ in range(45):
        et = (lo + hi) / 2
        vec = state("-29", center, et)
        if vec[:3] @ vec[3:] < 0:
            lo = et
        else:
            hi = et
    ca = (lo + hi) / 2
    vector = state("-29", center, ca)
    sun = state("10", center, ca)[:3]
    return {
        "source": SPK + kernel.replace(".bsp", ".lbl"),
        "sourceFiles": [KERNELS[kernel][0], KERNELS["naif0012.tls"][0]],
        "sourceLabel": label, "dataKind": "reconstructed", "target": "-29", "center": center,
        "frame": "J2000", "aberrationCorrection": "NONE", "timeScale": "UTC",
        "units": "km", "velocityUnits": "km/s", "stepSeconds": cadence,
        "reportedClosestApproach": {**reported, "source": CATALOG},
        "reconstructedClosestApproach": {
            "time": spice.et2utc(ca, "ISOC", 3) + "Z",
            "rangeKm": round(hypot(*vector[:3]), 6), "speedKmS": round(hypot(*vector[3:]), 8),
        },
        "sunDirectionAtClosestApproach": (sun / hypot(*sun)).round(9).tolist(),
        "maxMidpointPositionErrorKm": round(max_error, 9), "samples": samples,
    }


if __name__ == "__main__":
    earth = build_track("sdu_l_2001.bsp", "399", "JPL Stardust Navigation · OD s01025",
                        "2001-01-15T11:14:28", 10800, 60,
                        {"time": "2001-01-15T11:14:28Z", "altitudeKm": 6008})
    comet = build_track("sdu_w2_opnav.bsp", "1000107", "JPL Stardust Optical Navigation · Wild 2 flyby",
                        "2004-01-02T19:21:32", 360, 2,
                        {"time": "2004-01-02T19:21:28Z", "rangeKm": 237, "uncertaintyKm": 1, "speedKmS": 6.1})
    data = {"schemaVersion": 1, "earthFlyby": earth, "cometFlyby": comet}
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_bytes((json.dumps(data, ensure_ascii=False, separators=(",", ":"), allow_nan=False) + "\n").encode())
    for name, track in [("Earth", earth), ("Wild 2", comet)]:
        print(name, track["reconstructedClosestApproach"], "max midpoint error (km)", track["maxMidpointPositionErrorKm"])
