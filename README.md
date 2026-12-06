# Kolliner — a ready-to-use developer portfolio template

A fast, good-looking portfolio website in three languages (Uzbek, English, Russian), with a working contact form and a small client portal.

![alt text](image.png)

## Why I made this

I built Kolliner as my own portfolio, but I also wanted it to be useful to other people.

If you're a developer (or just starting out) and you need a website *now* — and you don't want to spend weeks on design, translations and a contact form — this is meant to save you that time. Clone it, change the text, swap the images, and you're live.

Everything is plain HTML, CSS and JavaScript, so there's no build step and nothing hard to learn. The backend is optional and small.

## What's inside

- **Home page** — hero, stats, services, selected projects (with a scroll effect), about, comparison, testimonials, pricing, FAQ and a final call to action
- **3 languages** — Uzbek (default), English and Russian, switchable without reloading
- **Contact page** — validated form that saves messages to a database (and can ping you on Telegram)
- **Client portal** — sign up / sign in, then a simple dashboard (placeholder data for now)
- **Extra pages** — privacy policy, terms of service and a 404 page
- **Responsive and accessible** — works from phones to big screens, keyboard friendly, respects "reduce motion"

## Quick start

You only need Python installed.

### 1. Run the website

```bash
cd frontend
python -m http.server 5500
```

Open **http://localhost:5500** and you're looking at it. The whole site works at this point, except the contact form and the client portal (they need the backend).

### 2. Run the backend (optional)

In a second terminal:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # on Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env             # on Windows: copy .env.example .env
uvicorn app.main:app --reload --port 8000
```

The API is now at **http://localhost:8000** (interactive docs at `/docs`). Reload the contact page and try sending a message.

> Want to check everything works? Run `pip install -r requirements-dev.txt` and then `pytest` inside the `backend` folder.

## Make it yours

You don't need to touch much:

| I want to change… | Edit this |
|---|---|
| Any text (all three languages) | `frontend/locales/uz.json`, `en.json`, `ru.json` |
| Colors, fonts, sizes | `frontend/css/tokens.css` |
| Images | `frontend/assets/img/` |
| Prices | the `data-once` / `data-monthly` values in `frontend/index.html` |
| Telegram, Cal.com, email, phone | `frontend/contact.html` |
| Social links in the footer | `frontend/js/modules/layout.js` |

A few tips:

- When you add a new piece of text, add the same key to **all three** language files.
- Uzbek text uses the new Latin alphabet (ş, ç, ö, ğ) — please keep it that way.
- The images are simple placeholders. Replace them with your own (and check the license of any photo you download).

## Telegram notifications (optional)

Want a message on Telegram whenever someone fills in your contact form?

1. Create a bot with [@BotFather](https://t.me/BotFather) and copy its token.
2. Send your bot any message, then find your chat ID.
3. Put both in `backend/.env`:
   ```
   TELEGRAM_BOT_TOKEN=your-token
   TELEGRAM_CHAT_ID=your-chat-id
   ```

Leave them empty and messages are simply saved to the database.

## Putting it online

- **Website:** the `frontend` folder is just static files — GitHub Pages, Netlify, Vercel or any hosting will do.
- **Backend:** run it anywhere that supports Python (a small VPS, Render, Railway, etc.).
- **Connect them:** open `frontend/js/config.js` and set `API_BASE` to your backend's address, and set `CORS_ORIGINS` in `backend/.env` to your website's address.
- **Before going public**, in `backend/.env` set `ENV=production`, add a long random `JWT_SECRET`, and use `COOKIE_SECURE=true` (HTTPS). The comments in `.env.example` explain each setting.

## Project structure

```
frontend/   the website (HTML, CSS, JavaScript, translations, images, fonts)
backend/    the FastAPI app (contact form, accounts, portal) and its tests
```

## Built with

HTML, CSS and vanilla JavaScript · [GSAP](https://gsap.com) for animations · Python, FastAPI and SQLite · fonts: Inter Tight and Inter (open source)

## Credits

The layout and feel were inspired by the Nouva template on Framer. No code or images were copied from it — all the code here is written from scratch, and the images are placeholders.

## Contributing

Found a bug or have an idea? Open an issue or send a pull request — all help is welcome.

## License

Released under the MIT License. Use it, change it, share it.
