<p align="center"><img src="docs/banner.svg" alt="Renewly: every subscription, one calm view" width="100%"></p>

# Renewly

Renewly keeps track of everything you pay for again and again: streaming, music, phone, internet, the gym, cloud storage, insurance, rent. It shows what renews next, what it all costs per month and per year, and warns you before a free trial turns into a charge. No account, no server, no tracking: your data stays in your browser and the app works offline.

## Why

Small monthly payments are easy to forget. A few of them add up to a real amount each year, and a free trial you meant to cancel quietly becomes one more. Renewly puts them all on one page, so you can see the total, spot what you don't use any more, and cancel on time.

## Features

- **Overview.** Cost per month, per year and per day, what will actually be charged in the next 30 days, and how many plans are running.
- **Coming up.** Every charge in the next two weeks, soonest first, with "today", "tomorrow" or "in 3 days".
- **Free trial alerts.** Mark a plan as a trial and Renewly warns you before the first paid charge.
- **Where it goes.** A category chart and your five biggest costs, so the expensive ones stand out.
- **Calendar.** A month view with every charge on its day and the month's total. Tap a day to see what is billed.
- **Any billing cycle.** Every N days, weeks, months or years. A plan billed on the 31st lands on the last day of shorter months and goes back to the 31st after, like real billing.
- **Many currencies.** Pick your main currency and enter your own exchange rates for the others. Renewly never goes online, so it never guesses a rate.
- **Pause, cancel, undo.** Pause a plan, mark it as cancelled (it ends before the next charge), or delete it with an undo.
- **Export.** Back up and restore everything as JSON, export a spreadsheet (CSV), or add all renewals to Google Calendar, Outlook or Apple Calendar with an `.ics` file, reminders included.
- **Notifications.** Optional browser notifications when you open the app and something renews soon.
- **Three languages.** English, Français and العربية, with a full right-to-left layout for Arabic and correct plural forms.
- **Light and dark.** Follows your system, or pick one.
- **Installable and offline.** A small service worker caches the app, so it works with no connection and can be installed as an app.

## Use it

Open `index.html` in a browser. There is no build step and no dependency.

To serve it locally (needed for offline mode and installing it as an app):

```bash
npm start            # python3 -m http.server 8000
# then open http://localhost:8000
```

It is a static site, so GitHub Pages can host it as it is.

### Keyboard

| Key | Action |
| --- | --- |
| <kbd>N</kbd> | Add a subscription |
| <kbd>/</kbd> | Search |
| <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> | Overview, Subscriptions, Calendar |
| <kbd>←</kbd> <kbd>→</kbd> | Previous or next month in the calendar |
| <kbd>Esc</kbd> | Close a window or menu |

## How the numbers work

- **Per month** is an average: a yearly plan of 120 counts as 10 per month, a weekly plan as 52.18 weeks a year divided by 12.
- **Next 30 days** is not an average. It adds up the charges that really fall in the next 30 days.
- Plans in another currency are converted with the rate you enter in Settings. Until you enter one, Renewly leaves them out of the totals and says so.
- Dates are handled as whole calendar days, so a renewal never moves because of time zones or daylight saving time.

## Project layout

| File | What it does |
| --- | --- |
| `core.js` | Billing dates, cycles, costs and totals. Pure functions, no DOM. |
| `io.js` | JSON backup and restore with validation, CSV and iCalendar export. |
| `i18n.js` | English, French and Arabic text, plurals, money and date formatting. |
| `app.js` | The interface: views, the add and edit form, settings, events. |
| `styles.css` | Layout, light and dark themes, right-to-left support. |
| `sw.js`, `manifest.webmanifest` | Offline cache and install support. |
| `test/` | Tests for the engine, import and export, and translations. |

## Tests

```bash
npm test
```

The tests use Node's built-in test runner (Node 18 or newer) and cover billing dates (month ends, leap years, every unit), totals and currency conversion, reminders and trials, backup validation, CSV escaping, calendar rules and line folding, and that every language has every string.

## Privacy

Everything is stored in your browser's `localStorage`. Nothing is sent anywhere, there are no analytics, and the app loads no outside fonts or scripts. Clearing your browser data erases it, so make a backup from Settings now and then.

## License

[MIT](LICENSE)
