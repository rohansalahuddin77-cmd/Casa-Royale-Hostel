# Casa Royale Hostel - Hostel Information and Enquiry Website

Course project for **CSC-114 Introduction to ICT**, Bahria University Islamabad (Fall 2026), Phase 3 (final).
Team: **Team Nexus** - Rohan Salahuddin (01-134262-131), Hassam Bin Idrees (01-134262-031). Instructor: Ms. Nadia Kalsoom.

> Casa Royale Hostel is a case study. The address, prices, availability and rules are **sample details**, and this is not an official Bahria University website.

## What it is
A static, 8-page website for a student hostel in F-8, Islamabad: rooms and prices, facilities and gallery, a **360-degree virtual tour** of every space, a cost estimator, rules and FAQs, a validated enquiry form, and contact details with a Google Map.

## How to run
* **Easiest:** double-click `index.html` (works from a folder or USB drive, including the 360 tour).
* **Local server (optional):** `python -m http.server 8000` in this folder, then open http://localhost:8000
* **Online:** GitHub Pages - upload the *contents* of this folder to the repository root (so `index.html` is in the top folder), then Settings > Pages > Deploy from branch `main` / root.

## Pages
`index.html` Home - `about.html` About + floor plan - `rooms.html` Rooms, filters, comparison table, cost estimator - `facilities.html` Facilities + gallery - `tour.html` 360 tour - `rules.html` Rules and FAQs - `enquiry.html` Enquiry form - `contact.html` Contact + map

## Interactive features (JavaScript, `js/`)
Form validation (`form.js`), cost estimator (`calculator.js`), room filter and sort (`rooms.js`), 360 viewer in plain WebGL (`tour.js`, `tour-data.js`), interactive floor plan (`floorplan.js`), gallery filter and lightbox (`gallery.js`), FAQ search (`faq.js`), dark mode, mobile menu, copy buttons and counters (`main.js`).

## Folder structure
`css/style.css` one style sheet - `js/` scripts - `fonts/` Lora and DM Sans (SIL OFL) - `images/` renders, logo - `panos/` 8 panoramas (2048x1024), `panos/data/` base64 copies used only when opened from disk.

## Credits
Images are 3D renders created by the team with their own path-tracing program (not photographs). Fonts: Lora, DM Sans (SIL Open Font Licence). Icons: Feather (MIT). Code and text prepared with the help of an AI assistant (Claude, Anthropic) and adapted by the team, as stated in the report.
