<div align="center">
  <img src="public/mark.svg" width="64" alt="LifeLekka" />
  <h1>LifeLekka · లైఫ్‌లెక్క</h1>
  <p><strong>ప్రతి రూపాయి. ప్రతి మలుపు.</strong><br/>Every rupee. Every turn.</p>
  <p><a href="https://lifelekka.netlify.app/"><strong>Open LifeLekka</strong></a> · <a href="#try-the-sample-diary">Try the demo</a> · <a href="#run-locally">Run locally</a> · <a href="#privacy-and-storage">Privacy</a></p>
</div>

LifeLekka is a Telugu and English web app for two everyday questions. **Where did my money go? How do I find my way back?** Record a payment from your bank or wallet, see how much of the month’s budget remains, and save a route using landmarks you recognise.

రోజువారీ ఖర్చులు రాయండి. బ్యాంకులో ఎంత ఉందో, చేతిలో ఎంత నగదు మిగిలిందో చూడండి. కొత్త దారిలో మలుపుల దగ్గర గుర్తులు నమోదు చేస్తే, తిరుగు ప్రయాణంలో వాటిని వరుసగా వినవచ్చు.

![LifeLekka in Telugu showing bank and cash balances, the monthly budget, daily expenses and a saved route](docs/diary.jpg)

## Try the sample diary

Open [the live app](https://lifelekka.netlify.app/) and select **నమూనా డైరీ చూడండి**. No account is required. Telugu is the default. Choose **ఆంగ్లం** for English or **తెలుగు** to switch back. The browser remembers your choice. Tap the LifeLekka logo in the sample diary to return to sign-in.

| Try this | What to look for |
| --- | --- |
| Add a ₹100 cash purchase | The sample wallet falls from ₹1,700 to ₹1,600. The bank stays at ₹3,100 and the remaining budget falls to ₹1,700. |
| Move ₹500 from Bank to Wallet | A transfer changes the two balances and leaves total spending unchanged. |
| Tap a day in the chart | The diary opens with that date selected. Choose an entry to correct it or delete it. |
| Open Reports | Compare categories, check income and net spending, then print or save a PDF. |
| Open Routes → Hostel → College | Select **Take me back** to reverse the checkpoint order and swap left and right. |

## Spoken guidance · దారి సూచనలు

<table>
<tr><td width="32%"><img src="docs/welcome.jpg" alt="Telugu sign-in and demo controls on mobile" /></td>
<td width="36%" valign="top">
<h3>Listen</h3>
<p>Tap the speaker for an explanation of the current screen. Use the replay arrow to hear it again. Tap the speaker again to mute immediately. Each fresh page load starts muted.</p>
<h3>Speak</h3>
<p>While recording a route, tap a checkpoint microphone and say “Turn left at the red banner” or “ఎర్ర బ్యానర్ దగ్గర ఎడమవైపు తిరగండి”. Check the name and turn before saving.</p>
<p>సూచనలు వినడానికి స్పీకర్ నొక్కండి. శబ్దం ఆపడానికి మళ్లీ నొక్కండి.</p>
</td>
<td width="32%"><img src="docs/directions.jpg" alt="Return directions from College to Hostel in English" /></td></tr>
</table>

Voice output uses a matching language voice from the browser or operating system. Microphone input uses browser speech recognition and can involve online processing. You can always type a landmark and read directions on screen. A route is a sketch of saved turns. It has no GPS tracking, live traffic information or awareness of one-way roads. Check that the return path is safe.

## How the numbers work

LifeLekka stores money as integer paise. Both `12.50` and `౧౨.౫౦` represent ₹12.50. Account balances include the opening amount, income, refunds and incoming transfers, less expenses and outgoing transfers. The month picker filters spending and budget reports. It leaves current account balances unchanged.

The diary calculates **net spending** as expenses less refunds recorded in the selected period. You can link an entry to a route to see the cost of that trip. Entries are manual. LifeLekka does not access bank accounts, read SMS messages, request bank OTPs or move money.

## Technology

| Area | Implementation |
| --- | --- |
| Interface | React, TypeScript, Vite, responsive CSS, Lucide icons, Canvas and SVG |
| Languages and voice | [Telugu strings](src/te.json), Noto Sans Telugu, Intl date formatting, Web Speech API |
| Storage | Browser localStorage or Supabase Auth and PostgreSQL with row-level security |
| Quality checks | Node test runner, PGlite for database policies, Python Playwright for browser flows |
| Hosting | GitHub and Netlify, with the build defined in [netlify.toml](netlify.toml) |

## Run locally

Install Node.js 24 and npm. The sample diary works without a Supabase project.

```sh
git clone https://github.com/meenamahanth/LifeLekka.git
cd LifeLekka
npm ci
npm test
npm run dev
```

Open the address printed by Vite. Run `npm run build` for a production build and `npm run preview` to serve it locally. To create a portable local diary, leave both Supabase variables unset, build, and run `python scripts/standalone.py` with Python 3. Open the resulting `LifeLekka.html` in your browser.

### Connect your own Supabase project

1. Apply the [database migration](supabase/migrations/202612300001_diaries.sql) to an empty Supabase project. It creates the diaries table, grants and ownership policies.
2. Enable email and password authentication. In **Authentication → URL Configuration**, set the Site URL and add the exact production address to Redirect URLs. For a fork, update `emailRedirectTo` in [Cloud.tsx](src/Cloud.tsx) to that same address.
3. Copy [.env.example](.env.example) to `.env.local` and enter your Supabase project URL and publishable key. Restart Vite.

```dotenv
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key
```

Only browser-safe configuration belongs in Vite environment variables. Never commit a secret key, service role key, password or session link.

### Deploy to Netlify

Import your GitHub repository in Netlify. Select the `main` branch and set the same two environment variables in the Netlify project. The included configuration runs `npm test && npm run build` and publishes `dist`. Redeploy after changing build variables. Confirm that a new signup email returns to the correct site.

### Verify the browser flows

Install the optional test dependencies with `python -m pip install playwright` and `python -m playwright install chromium`. Set `CHROMIUM_PATH` to use a specific Chromium executable.

- Run `python tests/browser.py` after producing the local HTML. It exercises the expense lifecycle, route reversal, balance setup and chart filtering.
- Run `python tests/bilingual.py` after a cloud-enabled build. It serves the compiled files inside Playwright, blocks external requests and simulates English and Telugu voices. Test pronunciation and microphone input on a real device.

## Privacy and storage

**Local diary.** Entries stay in that browser profile. Clearing site data can erase them. The sample and signed-in diaries are separate. Settings exports plain-text JSON. Store the file privately. Import is not available yet.

**Signed-in diary.** Each user owns a versioned JSONB document with a 4 MB limit. PostgreSQL policies check ownership. A revision check prevents an older edit from silently overwriting a newer save. Reload to see changes from another device. Clearing the diary empties its contents and keeps the sign-in account.

**Language and voice.** Switching languages preserves personal descriptions and landmark names as entered. Spoken guidance can read route names aloud. Keep it muted in shared spaces when privacy matters.

Built by [Meena Mahanth Harinadh Madireddy](https://github.com/meenamahanth).
