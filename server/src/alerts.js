// Sends a Telegram message when a service goes down or recovers.
// It only watches the "status" field of each service, so it does not touch your checker.
import { Service } from './models/index.js';

const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;

async function send(text) {
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    if (!r.ok) console.error('Telegram alert failed:', r.status);
  } catch (err) {
    console.error('Telegram alert failed:', err.message);
  }
}

export function startAlerts() {
  if (!token || !chatId) {
    console.log('Alerts off (add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to .env to turn them on)');
    return;
  }
  const last = new Map();
  let first = true;

  async function tick() {
    try {
      const services = await Service.find({}, 'name status').lean();
      for (const s of services) {
        const id = String(s._id);
        const before = last.get(id);
        // the first round only remembers the current state, so restarting does not spam you
        if (!first && before && before !== s.status) {
          if (s.status === 'down') await send(`🔴 ${s.name} is DOWN`);
          else if (s.status === 'up') await send(`🟢 ${s.name} is back UP`);
        }
        last.set(id, s.status);
      }
      first = false;
    } catch (err) {
      console.error('Alert check failed:', err.message);
    }
  }

  tick();
  setInterval(tick, 15000).unref();
  console.log('Telegram alerts on');
}
