# Running the app

You need Node.js 22 or later.

    npm install
    npm start

The app opens at http://localhost:5190. Keep the terminal window open while you use it.

- Your data is in `private/data/master.pnh.json`. Changes are saved there, with one backup a day in `private/data/backups`.
- `private/` and `material/` are ignored by git. Do not add them: this repository is public.
- `npm test` runs the checks. `npm run build` creates the site in `dist/`, without any project data.
- On the published site, choose **Open data file** and select a copy saved from **Data > Save a copy of all data**. It stays in that browser.
