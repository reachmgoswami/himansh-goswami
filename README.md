# Pre-KG Activities

A playful daily learning time for a **5-year-old**, about **25 to 30 minutes a round**.
Everything is **read aloud**, answers are **big picture tiles**, and he wins **stars and stickers**.
It is built the same way as the Autism Activities app: plain HTML/CSS/JS, with progress saved in the browser and online.

## A daily session

| # | Game | Time | What he practises |
|---|------|------|-------------------|
| 1 | 👋 Hello! | 1 min | Naming how he feels |
| 2 | 🔤 Letter Fun | 4 min | Capital letters, first sounds (“apple starts with A”), small letters, rhymes, reading short words. The letter's **sound** is said in every letter question |
| 3 | ✏️ Trace It | 3 min | Fine motor skills: traces a big letter, its small letter and a number with his finger. The app checks the tracing by itself when he lifts his finger. A new letter each round, A to Z |
| 4 | 🔢 Number Fun | 4 min | Counting (to 20 at level 3), finding numbers, more/fewer, before/after, simple adding and taking away |
| 5 | 🕺 Wiggle Break | 2 min | An animated child shows each move. A 5-second countdown, then the app counts along |
| 6 | 🎨 Shapes & Colours | 3 min | Shapes, colours, colour + shape, biggest/smallest, shapes in real things, counting sides |
| 7 | 🧩 Puzzle Time | 3 min | Patterns (what comes next?), odd one out, groups, what goes together |
| 8 | 🔗 Match It | 3 min | Draws a line between things that go together: hen and egg, letter and picture, number and group, opposites, rhymes (tapping one and then the other works too) |
| 9 | 📚 Story Time | 5 min | Listens to a short picture story page by page, then answers questions (who, what, where, why, feelings). **🔄 Different story** changes to one he has not heard. In the questions, **📖 Look at the story** opens the pages again and then goes back to the same question |
| 10 | 🎁 Sticker Time | 1 min | Opens a present to win a sticker for his **Sticker Book** |

- **No “Next” button:** each game goes on by itself when the voice has finished. In a story he can press ⏸ Wait.
- **Fits the screen:** the games shrink to fit any tablet or phone, so there is no scrolling.
- **More than one round a day:** after a round he can press **Play another round**, with new questions, stars and a sticker.
- **Nothing repeats until everything has been used.** Each game has a fixed list of questions (`DECKS` in `js/app.js`). The
  app remembers what he has seen, on every device, and starts a list again only when all of it has been used. Questions
  come from his level and easier ones, never from harder levels. All stories are used before one comes again.
- **24 picture stories** over 3 levels, in `js/content.js`. The Wiggle Break animations are in `js/moves.js`.
- **Gentle mistakes:** a wrong tap wobbles and says “Try again”, with a hint. After two tries the app shows the answer. A star is earned for each answer right on the first try and for each good tracing.
- **Adapts by itself:** each skill has 3 levels. About 8 in 10 right on the first try moves it up; under half moves it down.
- **🎮 Play one game**: on the home screen he can replay any single game as extra play. It doesn't change levels or stars.
- If he stops halfway, the session **continues where it stopped** the same day.

## Parent area
Top right of the home screen: days played, streak, minutes per day, each skill's level (with what each level covers, and you can change it), moods, stickers, settings (name, text size, voice speed, auto read-aloud on/off, sounds on/off), family pictures, and tips. **Sessions → Details** shows every question, what he chose and how it went (for the newest 100 sessions; older ones keep their scores). It opens with the parent password.

## Run it on this Mac (and on an iPad/phone at home)
In Terminal, inside the `Pre-KG Activities` folder:

```bash
npm start
```

It opens on **http://localhost:8001** (Autism Activities uses 8000, so both can run together), and shows a QR code in Terminal for other devices on the same Wi-Fi. Tracing works best on a tablet with a finger.

To stop it, press **Ctrl + C** or run `npm stop`.

## Online
Live at **https://himansh-goswami.pages.dev** (Cloudflare Pages, connected to the GitHub repo
`reachmgoswami/himansh-goswami`). Every push to `main` redeploys it automatically.

## Login (live site)
The live site opens with a login page. After logging in, the device stays logged in for 60 days (there is a
**Log out** link on the home screen and in the Parent area). The check runs on Cloudflare
(`functions/_middleware.js`); the username and password are NOT in the code. Set them in Cloudflare:
Workers & Pages → himansh-goswami → Settings → Variables and Secrets → add `APP_USERNAME` (Text) and
`APP_PASSWORD` (Secret), for Production. Then redeploy (Deployments → ⋯ → Retry deployment).
To change the password later, edit `APP_PASSWORD` and redeploy; this logs every device out.
The local `npm start` version has no login.

## Parent password
The Parent area asks for its own password, and locks again as soon as you leave it.
- **Live site:** in the same Variables and Secrets page, add `PARENT_PASSWORD` (Secret), then redeploy.
- **`npm start`:** copy `.env.example` to `.env` and put the password after `PARENT_PASSWORD=`.

Until it is set, the Parent area opens without a password and shows a note about it.

## Progress on every device (online storage)
Progress is saved in the browser **and** online, so stars, stickers, levels and an unfinished session are the same on
every device where he logs in. The same storage also holds the family pictures. One-time setup in Cloudflare:
1. **Storage & Databases → KV → Create** a namespace, for example `himansh-progress`.
2. **Workers & Pages → himansh-goswami → Settings → Bindings → Add → KV namespace**:
   variable name `PROGRESS`, namespace `himansh-progress` (for Production).
3. Redeploy. The Parent area then says “Progress is saved online”.

Until this is set up, the app still works and saves on each device. Afterwards, open the app once on each device he
used before: its progress goes online by itself. If two devices were used at different times, the finished sessions of
both are kept (`js/merge.js`). Without internet the app keeps saving on the device and goes online later.
With `npm start`, the devices at home share progress through `.data/` on that computer, separate from the live site.

## Family pictures
In the Parent area, **Pictures → 📷 Upload pictures** adds photos (several at once is fine). Tick where each one
shows: **Login screen**, **Home screen**, **Wiggle Break** and the **“Well done” screen**. When a place has several
pictures, a different one is picked each time. You can change the ticks or delete a picture at any time.

Pictures need the online storage described above.

- **Size:** the app makes each photo smaller before uploading (up to 1600 pixels, usually 200–450 KB). This also
  removes hidden details such as where the photo was taken. Up to 300 pictures.
- **Privacy:** pictures for the **Login screen** can be seen by anyone who has the site's address, because that screen
  shows before logging in. All other pictures are only sent to logged-in devices. Pictures are never put in GitHub.
- A new or deleted picture can take about a minute to change on other devices.
- iPhone photos in HEIC format: choose them on the iPhone or iPad itself, or save them as JPG first.
- With `npm start`, pictures are kept in `.data/` on that computer, separate from the live site.

## Good to know
- **Reset all progress** in the Parent area deletes it on every device.
- Read-aloud uses the device's built-in voice. Chrome, Safari or Edge work best. On iPad, turn the silent switch off.
- **Letter sounds** (`SOUNDS` in `js/app.js`) are spoken by the same voice, so they are syllables (“buh”, “muh”). Some spellings go wrong: “mmm” is read as letter names. Listen on his device after changing one.
- **Adding content:** open `js/content.js`. For stories, copy an existing one and give it a new `id`. **The first answer option is always the correct one** (the app mixes the order). Stories about things he loves work best.
