# Deployment

```bash
npm ci
npm test
npm run build
```

Upload the contents of `dist/` to any static host. Asset paths are relative and routing uses the URL hash, so no rewrite rules or environment variables are needed.

- **Vercel / Netlify:** framework preset "Vite", build `npm run build`, output `dist`.
- **GitHub Pages:** publish `dist/`.
- **Any web server:** serve `dist/` as static files over HTTPS.

The only outbound request the app makes is the optional Crossref search on the Sources page. If you set a Content Security Policy, allow `https://api.crossref.org` in `connect-src`.

If you add an AI or database service later, keep its keys on a server you control. Nothing in `dist/` is secret.
