# Pre-KG Activities

A playful daily learning time for a **5-year-old**, about **25 minutes a day**.
Everything is **read aloud**, answers are **big picture tiles**, and he wins **stars and stickers**.
It is built the same way as the Autism Activities app: plain HTML/CSS/JS, no accounts, progress saved in the browser.

## A daily session

| # | Game | Time | What he practises |
|---|------|------|-------------------|
| 1 | 👋 Hello! | 1 min | Naming how he feels |
| 2 | 🔤 Letter Fun | 4 min | Capital letters, first sounds (“apple starts with A”), small letters, first letter of short words |
| 3 | ✏️ Trace It | 3 min | Fine motor skills: traces a big letter, its small letter and a number with his finger. The app checks that he stays on the dotted lines. One new letter each day, A to Z |
| 4 | 🔢 Number Fun | 4 min | Counting, finding numbers, more/fewer, before/after, simple adding and taking away |
| 5 | 🕺 Wiggle Break | 2 min | Animal moves (“hop like a kangaroo”) with count-along |
| 6 | 🎨 Shapes & Colours | 3 min | Shapes, colours, colour + shape, biggest/smallest, shapes in real things, counting sides |
| 7 | 🧩 Puzzle Time | 3 min | Patterns (what comes next?), odd one out, groups, what goes together |
| 8 | 📚 Story Time | 5 min | Listens to a short picture story page by page, then answers questions (who, what, where, why, feelings) |
| 9 | 🎁 Sticker Time | 1 min | Opens a present to win a sticker for his **Sticker Book** |

- **Questions are made fresh every day** for letters, numbers, shapes and puzzles, so the games never run out.
- **12 picture stories** over 3 levels, in `js/content.js`.
- **Gentle mistakes:** a wrong tap wobbles and says “Try again”, with a hint. After two tries the app shows the answer. A star is earned for each answer right on the first try and for each good tracing.
- **Adapts by itself:** each skill has 3 levels. About 8 in 10 right on the first try moves it up; under half moves it down.
- **🎮 Play one game**: on the home screen he can replay any single game as extra play. It doesn't change levels or stars.
- If he stops halfway, the session **continues where it stopped** the same day.

## Parent area
Top right of the home screen: days played, streak, minutes per day, each skill's level (with what each level covers, and you can change it), moods, stickers, settings (name, text size, voice speed, auto read-aloud on/off, sounds on/off), backup/restore, and tips.

## Run it on this Mac (and on an iPad/phone at home)
In Terminal, inside the `Pre-KG Activities` folder:

```bash
npm start
```

It opens on **http://localhost:8001** (Autism Activities uses 8000, so both can run together), and shows a QR code for other devices on the same Wi-Fi. The home screen's **📱 Other device** button shows the same QR code. Tracing works best on a tablet with a finger.

To stop it, press **Ctrl + C** or run `npm stop`.

## Online
Live at **https://himansh-goswami.pages.dev** (Cloudflare Pages, connected to the GitHub repo
`reachmgoswami/himansh-goswami`). Every push to `main` redeploys it automatically.

## Login (live site)
The live site asks for a username and password before anything loads. The check runs on Cloudflare
(`functions/_middleware.js`); the username and password are NOT in the code. Set them in Cloudflare:
Workers & Pages → himansh-goswami → Settings → Variables and Secrets → add `APP_USERNAME` (Text) and
`APP_PASSWORD` (Secret), for Production. Then redeploy (Deployments → ⋯ → Retry deployment).
To change the password later, edit `APP_PASSWORD` and redeploy. The local `npm start` version has no login.

## Good to know
- Progress is saved on the device and browser he uses. Use *Download backup* / *Load backup* to move it.
- Read-aloud uses the device's built-in voice. Chrome, Safari or Edge work best. On iPad, turn the silent switch off.
- **Adding content:** open `js/content.js`. For stories, copy an existing one and give it a new `id`. **The first answer option is always the correct one** (the app mixes the order). Stories about things he loves work best.
