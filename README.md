# StockRun

StockRun is a mobile Progressive Web App (PWA) designed for resellers to keep track of their stock and purchases while out shopping.

Users can scan a product's barcode, take a photo, enter the purchase price and record where it was bought. Items can then be tracked from purchase through to listing and sale.

Purchases can also be grouped into stock runs, making it easier to track spending, profit and estimated mileage. Data can be exported to CSV for record keeping.

**Live app:** https://stockrun-ten.vercel.app/

## Features

- Barcode scanning using the phone's rear camera, with the option to enter barcodes manually.
- Product photos are resized to approximately 800px and saved as JPEGs to reduce storage usage.
- Local data storage using IndexedDB, allowing the app to work offline.
- Can be installed on a mobile device as a PWA.
- Service worker caching for offline access.
- Stock runs for grouping purchases made during a shopping trip.
- Location recording and estimated mileage calculations using the Haversine formula.
- Item status tracking (bought, listed and sold).
- Statistics showing total spend, revenue, profit, ROI and unsold stock value.
- Monthly profit chart.
- CSV exports for items and stock runs.
- Ability to share stock run summaries using the Web Share API.
- Vibration feedback when scanning and saving items on supported devices.
- Demo data to test the app without manually adding items.

## Tech Stack

- React 19
- Vite
- React Router
- Dexie (IndexedDB)
- ZXing for barcode scanning
- vite-plugin-pwa (Workbox)
- GitHub Actions
- Vercel

Dexie's `useLiveQuery` is used to update the interface when data in the database changes. ZXing was chosen for barcode scanning because it supports browsers such as Safari and Firefox, where the native `BarcodeDetector` API is not widely supported.

## Prerequisites

- Node.js 22.12 or later
- npm

## Getting Started

Clone the repository and install the dependencies:

```bash
git clone <repo-url>
cd stockrun
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Testing on a Mobile Device

The camera and geolocation APIs require HTTPS or localhost to work. The easiest way to test these features on a phone is to use the deployed version of the app.

To deploy the project:

1. Create a new project on Vercel.
2. Import the GitHub repository.
3. Select Vite as the framework preset.
4. Deploy the project.

Once set up, Vercel will automatically deploy changes pushed to the repository. The deployed URL can then be opened on a mobile device.

## User Guide

### Starting a Stock Run

Start a new stock run before going shopping. Allow location access so the app can record the starting location for mileage calculations.

### Adding an Item

Scan the product's barcode using the camera or