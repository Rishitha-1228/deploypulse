DeployPulse upgrade: live status page, 30-day uptime bars, dark mode, Telegram alerts.

Replaces:  server/src/app.js, server/src/routes/public.js,
           client/src/App.jsx, client/src/Status.jsx, client/src/landing.css
Adds:      server/src/alerts.js, client/src/DarkToggle.jsx
Does NOT touch Dashboard.jsx, styles.css or your .env.

Optional Telegram alerts: add these two lines to server/.env
  TELEGRAM_BOT_TOKEN=your_bot_token
  TELEGRAM_CHAT_ID=your_chat_id
