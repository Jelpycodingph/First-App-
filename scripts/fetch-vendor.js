// Runs automatically via "postinstall". Downloads the two small libraries the
// app uses for Excel/PDF export so they can be loaded from disk (vendor/) at
// runtime with zero internet connection required afterwards.
//
// If you have no internet access on this machine, download the two files
// below manually on any computer and drop them into the vendor/ folder with
// these exact names, then skip this script:
//   vendor/jspdf.umd.min.js  <- https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js
//   vendor/xlsx.full.min.js  <- https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js

const https = require('https');
const fs = require('fs');
const path = require('path');

const files = [
  {
    url: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
    out: path.join(__dirname, '..', 'vendor', 'jspdf.umd.min.js'),
  },
  {
    url: 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js',
    out: path.join(__dirname, '..', 'vendor', 'xlsx.full.min.js'),
  },
];

function download(url, dest, redirects = 0) {
  return new Promise((resolve, reject) => {
    if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) {
      console.log(`[vendor] already present: ${path.basename(dest)}`);
      return resolve();
    }
    https.get(url, (res) => {
      if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location && redirects < 5) {
        return resolve(download(res.headers.location, dest, redirects + 1));
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', reject);
  });
}

(async () => {
  fs.mkdirSync(path.join(__dirname, '..', 'vendor'), { recursive: true });
  for (const f of files) {
    try {
      await download(f.url, f.out);
      console.log(`[vendor] downloaded ${path.basename(f.out)}`);
    } catch (err) {
      console.warn(`[vendor] COULD NOT DOWNLOAD ${path.basename(f.out)} automatically (${err.message}).`);
      console.warn(`[vendor] Please download it manually from:\n  ${f.url}\nand save it as:\n  ${f.out}`);
    }
  }
})();
