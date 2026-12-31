# EarlyMates frontend

Next.js with TypeScript. Needs Node.js 20.9 or newer.

```powershell
npm install
npm run dev
```

Then open http://localhost:3000. Start the backend too, or login won't work.

The browser only talks to this site. Everything under `/api` goes on to the backend at http://localhost:5196. To use another address, set `BACKEND_URL`.

## Where things are

- `app/login`: the login page.
- `app/sign-up`: the sign-up page.
- `app/sign-up/google`: where new people finish their account after Google.
- `app/account-type`: choose tester, publisher or both.
- `app/devices`: the devices a tester can test with.
- `app/verify-email`, `app/forgot-password` and `app/reset-password`: the pages for the emails.
- `lib`: sending to and reading from the backend, and the list of countries.
- `components`: parts that several pages use, such as the theme button, the moving shapes and the look of forms.
- `app/globals.css`: the colours of the two themes, Sky (default) and Midnight. Pages use these names (`--button`, `--text`...) and never fixed blues.
