# Timekeeping System by Clarenceo

An offline desktop version of the attendance & payroll system, wrapped in
[Electron](https://www.electronjs.org/) so it installs and runs like a normal
Windows / macOS application. All data (employees, attendance, payroll) is
saved to **local storage on the device** — nothing is sent anywhere, and no
internet connection is required to use the app day-to-day.

## What's in this folder

```
index.html        <- the full app (attendance + payroll), rebranded
main.js            <- Electron entry point (creates the app window/menu)
package.json       <- app metadata + build config
assets/            <- your logo, in every icon size
build/             <- icon.ico (Windows) and icon.icns (macOS), pre-generated
vendor/            <- offline copies of the export libraries (filled in on first install)
scripts/           <- helper script that fetches the vendor libraries
.github/workflows/ <- optional: builds installers automatically in the cloud
```

## One-time internet requirement

The app uses two small JavaScript libraries for Excel/PDF export
(`jsPDF`, `SheetJS/xlsx`). They need to be downloaded **once**, either:

- automatically, when you run `npm install` (needs internet at that moment), or
- manually — download these two files and drop them into the `vendor/` folder
  with these exact names, if your build machine has no internet access:
  - `vendor/jspdf.umd.min.js` ← https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js
  - `vendor/xlsx.full.min.js` ← https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js

After that, the built app never needs the internet again.

## Option A — Build it yourself (need Node.js installed)

Install [Node.js](https://nodejs.org/) (LTS) once, then in this folder:

```bash
npm install          # downloads Electron + the two vendor libraries
npm start            # optional: try it out before building an installer

npm run dist:win     # builds a Windows .exe installer (run this ON Windows)
npm run dist:mac     # builds a macOS .dmg installer (run this ON a Mac)
```

Installers land in the `release/` folder. Electron can only reliably produce
a `.dmg` when run on a Mac and an `.exe` when run on Windows (or Linux for the
Windows build) — you don't need both machines if you use Option B instead.

## Option B — Let GitHub build both installers for you (no Mac needed)

If you don't have access to a Mac, this repo includes a ready-made GitHub
Actions workflow (`.github/workflows/build.yml`) that builds **both** the
Windows installer and the macOS installer in the cloud automatically:

1. Create a free GitHub repository and push this folder to it.
2. Go to the repo's **Actions** tab → run the "Build Desktop App" workflow
   (or just push a commit — it runs automatically).
3. When it finishes, open the run and download the `timekeeping-system-*`
   artifacts — one contains the `.exe`, the other the `.dmg`.

## Installing on end-user machines

- **Windows:** run the `.exe` installer. It adds a Start Menu + Desktop
  shortcut using your logo. No admin rights are required by default.
- **macOS:** open the `.dmg`, drag "Timekeeping System by Clarenceo" into
  Applications. On first launch, macOS may show an "unidentified developer"
  warning (because the app isn't code-signed with a paid Apple Developer
  certificate) — right-click the app → Open, once, to bypass it.

## Where your data lives

The app stores everything in the browser-storage area of its own private
app profile on the device (the same mechanism the original web version used),
so:
- Data survives closing/reopening the app and restarting the computer.
- Data is per-device — use the app's own Export/Backup buttons (already
  built in) to move data between computers.
- Uninstalling the app does **not** automatically delete this data folder;
  use the app's own export feature to keep a backup first if you plan to
  reinstall.

## What's new in this version

- **Login + auto-lock**: first launch asks you to create a username/password
  and pick an auto-lock timer (1/5/15/30/60 min or Never). After that many
  minutes of no mouse/keyboard activity, a lock screen reappears — nothing is
  lost, just hidden until you type the password again. Change your password,
  username, or the lock timing any time from the **Login & Auto-Lock** panel
  on the Attendance Dashboard. Forgot the password? "Forgot password?" on the
  lock screen removes only the login (your attendance/payroll data is
  untouched) so you can set a new one.
  - Honest note: this is a local screen lock, not encryption of the data
    file itself — it stops casual/curious use on a shared computer, not a
    determined technical user with access to the machine.
- **Biometric import now reads real Excel files correctly**: dropping the
  raw `.xls`/`.xlsx` export straight from the biometric device now goes
  through the same Excel parser used elsewhere in the app (instead of being
  misread as plain text), so it reads correctly regardless of which Excel
  version or OS produced the file. `.csv`/`.txt`/`.tsv` still work as before.
- **Night Differential hours** now show as their own column in the Employee
  Attendance Profile ledger (on-screen, PDF export, and Excel export), with
  a running total.
- Backup/Restore (`.json`) was already plain JSON text, so it was already
  fully interchangeable between Windows and Mac — nothing needed to change
  there, and it still is.

## Building the Windows version (you don't need a Windows PC)

This project includes a ready-made GitHub Actions workflow
(`.github/workflows/build.yml`) that builds the `.exe` for you in the cloud:

1. Create a free account at github.com if you don't have one.
2. Create a new repository and push this folder to it:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
   git push -u origin main
   ```
3. On GitHub, open your repo → **Actions** tab → the "Build Desktop App"
   workflow runs automatically (or click **Run workflow** to trigger it).
4. When it finishes, open the run → scroll to **Artifacts** → download
   `timekeeping-system-windows-latest`. Unzip it — that's your `.exe`
   installer, ready to send to any Windows PC.



## Rebuilding after editing index.html

If you edit `index.html` further, just re-run `npm run dist:win` /
`npm run dist:mac` (or re-run the GitHub Action) to produce updated
installers — no other changes needed.
