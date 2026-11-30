"""Sample historical carrier reconstruction and nominal capsule coast for the Earth-return chapter."""

from hashlib import file_digest
import json
from pathlib import Path
import sys
from tempfile import gettempdir
from urllib.request import urlopen

import spiceypy as spice

archive = "https://naif.jpl.nasa.gov/pub/naif/pds/data/sdu-c-spice-6-v1.0/sdsp_1000/data/spk/"
kernels = {
    "naif0012.tls": ("https://naif.jpl.nasa.gov/pub/naif/generic_kernels/lsk/naif0012.tls",
                     "678e32bdb5a744117a467cd9601cd6b373f0e9bc9bbde1371d5eee39600a039b"),
    "sdu_s_src.bsp": (archive + "sdu_s_src.bsp", "5926b67297097e7a69f546d50703cdb89531b1615c87f5bb82f00291ca7812f4"),
    "sdu_l_2006.bsp": (archive + "sdu_l_2006.bsp", "3a6baf388181b12052bdbe2d42dada964c9e2573088996b5d06f55d1e8a6a58c"),
}
cache = Path(sys.argv[1]) if len(sys.argv)>1 else Path(gettempdir()) / "stardust-science-kernels"
cache.mkdir(parents=True, exist_ok=True)
for name, (url, expected) in kernels.items():
    path = cache / name
    if not path.exists():
        with urlopen(url, timeout=90) as response:
            path.write_bytes(response.read())
    with path.open("rb") as binary:
        if file_digest(binary, "sha256").hexdigest() != expected:
            raise ValueError(f"Check archive checksum for {name}")
    spice.furnsh(str(path))

release = "2006-01-15T05:57:00"
entry = "2006-01-15T09:56:42.300"
epoch = spice.str2et(release)
entry_s = round(spice.str2et(entry)-epoch, 1)
# Extra resolution around the Earth limb. Common epochs keep the relative positions
# meaningful when the two large geocentric position vectors nearly coincide.
times = sorted({0, 70.001, entry_s, *range(180, 13680, 180), *range(13680, 16201, 15)})
rows = []
for t in times:
    def position(target):
        vector, _ = spice.spkpos(str(target), epoch+t, "J2000", "NONE", "399")
        return [round(float(k), 6) for k in vector]
    rows.append([t, position(-29), position(-29900) if 70.001 <= t <= entry_s else None])

data = {"epochUTC": release+"Z", "entryUTC": entry+"Z", "frame": "J2000 / Earth centre / km",
        "columns": ["secondsSinceRelease", "reconstructedCarrierKm", "nominalCapsuleKm"], "rows":rows}
output = Path(__file__).resolve().parents[2] / "src/scripts/sample-missions/stardust/return-track.json"
output.parent.mkdir(parents=True, exist_ok=True)
output.write_text(json.dumps(data,separators=(",", ":"))+"\n", encoding="utf-8")
