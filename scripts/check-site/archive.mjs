// check-site/archive.mjs (owner WP6): the Research Log stays retired. The owner took it off the site on 2026-12-04 (its
// records and their original images live offline with the thesis work), so the protected page, the public front door,
// the encrypted payload, the public Mission Log images, the lock, passkey, index and viewer scripts and the publisher
// must not come back. The two old addresses remain as noindex stubs that send readers on to Research. The research
// atlas, the other WP6 piece, left Research on 2026-12-08: the style contract keeps its rules out and
// check-site/research.mjs its markup.
import fs from "node:fs";
import path from "node:path";

export default async function checkArchive({ root, distDir, publicDir, fail, readDistPage, collectFiles }) {
  for (const page of ["research-log.html", "research-graduation.html"]) {
    const html = readDistPage(page);
    if (!html) continue;
    if (!/<meta name="robots" content="noindex">/.test(html) || !/<meta http-equiv="refresh" content="0; url=research\.html">/.test(html) || !/<link rel="canonical" href="https:\/\/erdwmads\.github\.io\/research\.html">/.test(html)) {
      fail(`${page}: the retired Research Log address must be a noindex stub that refreshes to research.html with Research as its canonical`);
    }
    if (/<script\b/i.test(html) || /assets\/(js|css|data|img)\//.test(html) || /data-research-lock|data-passkey|mission-log/i.test(html)) {
      fail(`${page}: the retired Research Log stub must carry no scripts, styles, assets or archive markup`);
    }
  }

  const retired = [
    "public/assets/data/mission-log.enc.json",
    "public/assets/data/mission-log.json",
    "public/assets/img/mission-log",
    "public/assets/img/thumbs/mission-log",
    "public/assets/js/research-lock.js",
    "public/assets/js/research-passkey.js",
    "public/assets/js/mission-index.js",
    "public/assets/js/mission-lightbox.js",
    "src/components/MissionLogShell.astro",
    "scripts/publish-mission-log.ps1",
    "scripts/publish-protected-mission-log.mjs"
  ];
  for (const file of retired) {
    if (fs.existsSync(path.join(root, file))) fail(`${file}: retired with the Research Log (2026-12-04); the Mission Log is not published on the site`);
  }

  // No Mission Log route or file under src, public or dist, plaintext or encrypted.
  for (const dir of [path.join(root, "src"), publicDir, distDir]) {
    for (const file of collectFiles(dir)) {
      if (/mission-log/i.test(path.relative(root, file))) fail(`${path.relative(root, file).replace(/\\/g, "/")}: no Mission Log file may be published (retired 2026-12-04)`);
    }
  }

  // Nothing on the site links to the retired addresses any more; only the stubs answer at them.
  for (const file of collectFiles(distDir).filter((name) => /\.(html|xml)$/.test(name))) {
    const name = path.relative(distDir, file).replace(/\\/g, "/");
    if (name === "research-log.html" || name === "research-graduation.html") continue;
    if (/(href|src)="[^"]*research-(log|graduation)\.html|<loc>[^<]*research-(log|graduation)\.html/.test(fs.readFileSync(file, "utf8"))) {
      fail(`${name}: links to a retired Research Log address`);
    }
  }
}
