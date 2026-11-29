import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getFullMetrics, restartKeepaliveService } from './adminMetrics.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// ============================================================
// CONFIGURATION & CREDENTIALS
// ============================================================
const KV_URL    = process.env.KV_REST_API_URL    || process.env.UPSTASH_REDIS_REST_URL;
const KV_TOKEN  = process.env.KV_REST_API_TOKEN  || process.env.UPSTASH_REDIS_REST_TOKEN;
const ATTENDANCE_USER        = process.env.ATTENDANCE_USER;
const ATTENDANCE_PASSWORD    = process.env.ATTENDANCE_PASSWORD;
const ATTENDANCE_EMPLOYEE_ID = process.env.ATTENDANCE_EMPLOYEE_ID;
const PORT = process.env.PORT || 3000;

// Local JSON persistence file for 100% native offline-safe storage
const DATA_DIR = path.join(__dirname, 'data');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

try {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
} catch (err) {
  console.error('[Native Storage] Could not create data directory:', err.message);
}

// ============================================================
// DATE & TIME HELPERS (Strict Asia/Kolkata IST)
// ============================================================
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const formatterIST = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit',
  hour12: false,
});

const getRandomOffset = () => Math.floor(Math.random() * 11) - 5; // ±5 min jitter

const toISTTimestamp = (date, hours, minutes) => {
  const istDate = new Date(date.getTime() + IST_OFFSET_MS);
  istDate.setUTCHours(hours, minutes, 0, 0);
  return istDate.getTime() - IST_OFFSET_MS;
};

const getISTDayOfWeek = (date) => {
  const istDate = new Date(date.getTime() + IST_OFFSET_MS);
  return istDate.getUTCDay();
};

const getFormattedIST = (date = new Date()) => {
  const parts = formatterIST.formatToParts(date);
  const getP = (t) => parts.find(p => p.type === t)?.value;
  const year = getP('year');
  const month = getP('month');
  const day = getP('day');
  const hour = getP('hour') === '24' ? '00' : getP('hour');
  const minute = getP('minute');
  const second = getP('second');
  return {
    dateStr: `${year}-${month}-${day}`,
    timeStr: `${year}-${month}-${day} ${hour}:${minute}:${second}`,
    humanIST: date.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
  };
};

// ============================================================
// SETTINGS PERSISTENCE (Local-First + Upstash Dual-Mirror)
// ============================================================
let inMemorySettings = {
  skip_today: false,
  holidays: [],
  skip_weekdays: [0, 5, 6],
  logs: [],
  base_checkin_time: "10:00",
  base_checkout_time: "20:12",
  pending_action: null,
  pending_time: null,
  pending_target_epoch: null
};

function readLocalSettings() {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const raw = fs.readFileSync(SETTINGS_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      inMemorySettings = { ...inMemorySettings, ...parsed };
      return inMemorySettings;
    }
  } catch (err) {
    console.error('[Native Storage] Error reading local settings.json:', err.message);
  }
  return null;
}

function writeLocalSettings(data) {
  try {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('[Native Storage] Error writing local settings.json:', err.message);
  }
}

async function kvGet() {
  // If we already have in-memory / local settings, return them instantly
  if (inMemorySettings.base_checkin_time) {
    return inMemorySettings;
  }
  const local = readLocalSettings();
  if (local) return local;

  // Initial bootstrap: try fetching from Upstash KV if local doesn't exist yet
  if (KV_URL && KV_TOKEN) {
    try {
      const resp = await fetch(`${KV_URL}/get/attendance_settings`, {
        headers: { Authorization: `Bearer ${KV_TOKEN}` },
      });
      const data = await resp.json();
      if (data?.result) {
        const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
        inMemorySettings = { ...inMemorySettings, ...parsed };
        writeLocalSettings(inMemorySettings);
        return inMemorySettings;
      }
    } catch (err) {
      console.warn('[Storage] Upstash KV fetch fallback failed:', err.message);
    }
  }

  writeLocalSettings(inMemorySettings);
  return inMemorySettings;
}

async function kvSet(newSettings) {
  inMemorySettings = { ...inMemorySettings, ...newSettings };
  // 1. Immediately persist to local disk (never blocks, 100% native)
  writeLocalSettings(inMemorySettings);

  // 2. Mirror asynchronously to Upstash KV if configured
  if (KV_URL && KV_TOKEN) {
    fetch(`${KV_URL}/set/attendance_settings`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${KV_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(inMemorySettings),
    }).catch(err => console.warn('[Storage] Upstash KV mirror sync notice:', err.message));
  }
}

async function addLog(status, message, actionType = 'SYSTEM') {
  const logEntry = {
    timestamp: new Date().toISOString(),
    action: actionType,
    status,
    message
  };
  inMemorySettings.logs = [logEntry, ...(inMemorySettings.logs || [])].slice(0, 30);
  await kvSet(inMemorySettings);
  console.log(`[Native Attendance] [${actionType}] [${status}] ${message}`);
}

// ============================================================
// NATIVE AUTONOMOUS SCHEDULER ENGINE (Runs 24/7 on OCI VM)
// ============================================================
let activeSchedulerTimer = null;
let watchdogInterval = null;
let isExecutingAttendance = false;

function calculateNextCheckinMs(baseDate) {
  let nextDate = new Date(baseDate.getTime());
  nextDate.setDate(nextDate.getDate() + 1);

  while (true) {
    const { dateStr } = getFormattedIST(nextDate);
    const dow = getISTDayOfWeek(nextDate);
    const isHoliday = Array.isArray(inMemorySettings.holidays) && inMemorySettings.holidays.includes(dateStr);
    const isSkipWeekday = Array.isArray(inMemorySettings.skip_weekdays) && inMemorySettings.skip_weekdays.includes(dow);

    if (!isHoliday && !isSkipWeekday) break;
    nextDate.setDate(nextDate.getDate() + 1);
  }

  const [baseH, baseM] = (inMemorySettings.base_checkin_time || "10:00").split(':').map(Number);
  const targetMs = toISTTimestamp(nextDate, baseH, baseM);
  return targetMs + getRandomOffset() * 60 * 1000;
}

function calculateNextCheckoutMs(baseDate) {
  const [outH, outM] = (inMemorySettings.base_checkout_time || "20:12").split(':').map(Number);
  const targetMs = toISTTimestamp(baseDate, outH, outM);
  return targetMs + getRandomOffset() * 60 * 1000;
}

async function scheduleNativeEvent(nextAction, targetTimestampMs) {
  if (activeSchedulerTimer) {
    clearTimeout(activeSchedulerTimer);
    activeSchedulerTimer = null;
  }

  const actionUpper = nextAction.toUpperCase();
  const humanTime = new Date(targetTimestampMs).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  inMemorySettings.pending_action = actionUpper;
  inMemorySettings.pending_time = humanTime;
  inMemorySettings.pending_target_epoch = targetTimestampMs;
  await kvSet(inMemorySettings);

  const delayMs = Math.max(0, targetTimestampMs - Date.now());

  activeSchedulerTimer = setTimeout(async () => {
    activeSchedulerTimer = null;
    await executeAttendance(nextAction);
  }, delayMs);

  const minsRemaining = Math.round(delayMs / 60000);
  await addLog('info', `Scheduled native ${actionUpper} at ${humanTime} (in ~${minsRemaining} mins)`, actionUpper);
  console.log(`[Native Scheduler] Armed ${actionUpper} for ${humanTime} (delay: ${delayMs}ms)`);
}

async function executeAttendance(action, isManualTrigger = false) {
  if (isExecutingAttendance) {
    console.warn('[Native Attendance] Already executing an attendance action. Skipping duplicate.');
    return { skipped: true, reason: 'Already executing' };
  }
  isExecutingAttendance = true;

  try {
    const actionUpper = action.toUpperCase();
    const logType = actionUpper === 'IN' ? 'IN' : (actionUpper === 'OUT' ? 'OUT' : 'SYSTEM');
    const now = new Date();
    const { dateStr, timeStr } = getFormattedIST(now);
    const dayOfWeek = getISTDayOfWeek(now);

    const isHoliday = Array.isArray(inMemorySettings.holidays) && inMemorySettings.holidays.includes(dateStr);
    const isSkipWeekday = Array.isArray(inMemorySettings.skip_weekdays) && inMemorySettings.skip_weekdays.includes(dayOfWeek);

    // Skip evaluations (only apply to automated runs, allow manual test if requested)
    if (!isManualTrigger && (inMemorySettings.skip_today || isHoliday || isSkipWeekday)) {
      const reason = inMemorySettings.skip_today ? "Skip Today is active" : (isHoliday ? "Holiday" : "Skipped Weekday");
      if (inMemorySettings.skip_today) inMemorySettings.skip_today = false;

      await addLog('skipped', `Skipped attendance: ${reason}`, logType);

      // Auto-schedule next day check-in
      const nextCheckinMs = calculateNextCheckinMs(now);
      await scheduleNativeEvent('in', nextCheckinMs);
      return { skipped: true, reason };
    }

    // --- Frappe Cloud Authentication ---
    const loginResponse = await fetch('https://smb360.m.frappe.cloud/api/method/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        usr: ATTENDANCE_USER,
        pwd: ATTENDANCE_PASSWORD,
      }),
    });

    if (!loginResponse.ok) {
      const msg = `Failed to authenticate with Frappe Cloud (HTTP ${loginResponse.status})`;
      await addLog('error', msg, logType);
      // Retry in 5 minutes
      if (!isManualTrigger) {
        scheduleNativeEvent(action, Date.now() + 5 * 60 * 1000);
      }
      return { error: msg };
    }

    const setCookieHeader = loginResponse.headers.get('set-cookie');
    let sidCookie = '';
    if (setCookieHeader) {
      const match = setCookieHeader.match(/sid=([^;]+)/);
      if (match) sidCookie = `sid=${match[1]}`;
    }

    if (!sidCookie) {
      const msg = 'Could not extract session sid cookie from Frappe login';
      await addLog('error', msg, logType);
      return { error: msg };
    }

    // --- Frappe Employee Checkin Insert ---
    const insertResponse = await fetch('https://smb360.m.frappe.cloud/api/method/frappe.client.insert', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': sidCookie,
      },
      body: JSON.stringify({
        doc: {
          doctype: "Employee Checkin",
          employee: ATTENDANCE_EMPLOYEE_ID,
          log_type: logType,
          time: timeStr,
        }
      }),
    });

    const insertData = await insertResponse.json();

    if (!insertResponse.ok) {
      const msg = `Frappe Insert Failed: ${JSON.stringify(insertData)}`;
      await addLog('error', msg, logType);
      // Retry in 5 minutes if automated
      if (!isManualTrigger) {
        scheduleNativeEvent(action, Date.now() + 5 * 60 * 1000);
      }
      return { error: msg, details: insertData };
    }

    await addLog('success', `Logged ${logType} successfully at ${timeStr} (${insertData?.message?.name || 'ok'})`, logType);

    // --- Autonomous Chain: Schedule Next Event ---
    if (action.toLowerCase() === 'in') {
      // After IN, schedule today's OUT
      const checkoutMs = calculateNextCheckoutMs(now);
      await scheduleNativeEvent('out', checkoutMs);
    } else if (action.toLowerCase() === 'out') {
      // After OUT, schedule next working day's IN
      const nextCheckinMs = calculateNextCheckinMs(now);
      await scheduleNativeEvent('in', nextCheckinMs);
    }

    return { success: true, log_type: logType, time: timeStr, data: insertData };
  } catch (err) {
    console.error('[Native Attendance] Unexpected execution error:', err);
    await addLog('error', `Execution error: ${err.message}`, action.toUpperCase());
    return { error: err.message };
  } finally {
    isExecutingAttendance = false;
  }
}

// Native Watchdog ticker: verifies every 30s that timers haven't drifted and executes due events
function startWatchdog() {
  if (watchdogInterval) clearInterval(watchdogInterval);

  watchdogInterval = setInterval(async () => {
    const epoch = inMemorySettings.pending_target_epoch;
    const action = inMemorySettings.pending_action?.toLowerCase();

    if (epoch && action && !isExecutingAttendance) {
      const now = Date.now();
      // If due or overdue by up to 2 hours
      if (now >= epoch && (now - epoch) < (2 * 60 * 60 * 1000)) {
        console.log(`[Watchdog] Pending event ${action.toUpperCase()} is due (${Math.round((now - epoch) / 1000)}s past target). Firing native execution...`);
        if (activeSchedulerTimer) {
          clearTimeout(activeSchedulerTimer);
          activeSchedulerTimer = null;
        }
        await executeAttendance(action);
      } else if (now < epoch && !activeSchedulerTimer) {
        // Re-arm timer if missing
        const delayMs = epoch - now;
        activeSchedulerTimer = setTimeout(async () => {
          activeSchedulerTimer = null;
          await executeAttendance(action);
        }, delayMs);
        console.log(`[Watchdog] Re-armed timer for ${inMemorySettings.pending_action} in ${Math.round(delayMs / 1000)}s`);
      }
    }
  }, 30000);
}

// Bootstrap Native Scheduler on server startup
async function initNativeScheduler() {
  await kvGet(); // Load settings into memory

  console.log('[Native Scheduler] Initializing autonomous on-box scheduler...');

  const now = Date.now();
  const epoch = inMemorySettings.pending_target_epoch;
  const action = inMemorySettings.pending_action?.toLowerCase();

  if (epoch && epoch > now && action) {
    // Resume existing pending schedule
    const delayMs = epoch - now;
    activeSchedulerTimer = setTimeout(async () => {
      activeSchedulerTimer = null;
      await executeAttendance(action);
    }, delayMs);
    console.log(`[Native Scheduler] Resumed pending ${action.toUpperCase()} at ${inMemorySettings.pending_time} (in ~${Math.round(delayMs / 60000)} mins)`);
  } else {
    // No valid future schedule in memory, calculate appropriate next event for current time of day
    const nowDate = new Date();
    const [outH, outM] = (inMemorySettings.base_checkout_time || "20:12").split(':').map(Number);
    const checkoutMs = toISTTimestamp(nowDate, outH, outM);

    if (now < checkoutMs) {
      // Still before today's checkout time -> schedule tonight's OUT
      console.log("[Native Scheduler] Scheduling today's checkout...");
      await scheduleNativeEvent('out', checkoutMs + getRandomOffset() * 60 * 1000);
    } else {
      // Past checkout time -> schedule next working day's IN
      console.log("[Native Scheduler] Scheduling next working day check-in...");
      const nextCheckinMs = calculateNextCheckinMs(nowDate);
      await scheduleNativeEvent('in', nextCheckinMs);
    }
  }

  startWatchdog();
}

// ============================================================
// API ROUTES
// ============================================================

// /api/settings (GET + POST)
app.get('/api/settings', async (req, res) => {
  try {
    if (req.headers.authorization !== 'Bearer 1234') {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const settings = await kvGet();
    return res.json(settings);
  } catch (err) {
    console.error('Error fetching settings:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

app.post('/api/settings', async (req, res) => {
  try {
    if (req.headers.authorization !== 'Bearer 1234') {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { skip_today, holidays, skip_weekdays, base_checkin_time, base_checkout_time, clear_logs } = req.body;
    const existing = await kvGet();

    const payload = {
      ...existing,
      skip_today: !!skip_today,
      holidays: Array.isArray(holidays) ? holidays : [],
      skip_weekdays: Array.isArray(skip_weekdays) ? skip_weekdays : [],
      logs: clear_logs ? [] : (existing.logs || []),
      base_checkin_time: base_checkin_time || "10:00",
      base_checkout_time: base_checkout_time || "20:12",
    };

    await kvSet(payload);
    return res.json({ message: 'Settings updated successfully', data: payload });
  } catch (err) {
    console.error('Error updating settings:', err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// /api/attendance (GET + POST)
app.all('/api/attendance', async (req, res) => {
  try {
    const action = req.query.action || req.body?.action;

    if (!['in', 'out', 'kickstart', 'reschedule_out', 'diagnose'].includes(action)) {
      return res.status(400).json({ error: 'Invalid action' });
    }

    const authHeader = req.headers.authorization;
    const isAuthorizedAdmin = authHeader === 'Bearer 1234' || authHeader === 'Bearer Smb@2026';
    const isCronAuthorized = authHeader === `Bearer ${process.env.CRON_SECRET || 'ghost_protocol_cron_secret_2026'}`;

    if (!isAuthorizedAdmin && !isCronAuthorized) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const now = new Date();

    if (action === 'diagnose') {
      const nowEpoch = Date.now();
      const targetEpoch = inMemorySettings.pending_target_epoch;
      const secsRemaining = targetEpoch ? Math.round((targetEpoch - nowEpoch) / 1000) : null;

      const diagnostics = {
        scheduler_engine: 'native-autonomous-on-box (OCI VM)',
        scheduler_timer_active: !!activeSchedulerTimer,
        scheduler_watchdog_active: !!watchdogInterval,
        pending_action: inMemorySettings.pending_action,
        pending_time: inMemorySettings.pending_time,
        pending_target_epoch: targetEpoch,
        seconds_remaining: secsRemaining,
        storage_mode: 'local-json-primary + upstash-kv-mirror',
        server_time_utc: now.toISOString(),
        server_time_ist: now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        base_checkin_time: inMemorySettings.base_checkin_time,
        base_checkout_time: inMemorySettings.base_checkout_time,
        frappe_employee_id: ATTENDANCE_EMPLOYEE_ID,
        frappe_user: ATTENDANCE_USER,
        external_qstash_dependency: false
      };

      await addLog('info', `Diagnostics run: Native scheduler active. Next ${inMemorySettings.pending_action} at ${inMemorySettings.pending_time}`, 'DIAG');
      return res.json({ diagnostics });
    }

    if (action === 'kickstart') {
      const nextMs = calculateNextCheckinMs(now);
      await scheduleNativeEvent('in', nextMs);
      return res.json({ message: `Native schedule armed: Next IN scheduled for ${inMemorySettings.pending_time}` });
    }

    if (action === 'reschedule_out') {
      const [outH, outM] = (inMemorySettings.base_checkout_time || "20:12").split(':').map(Number);
      let checkoutMs = toISTTimestamp(now, outH, outM) + getRandomOffset() * 60 * 1000;

      if (checkoutMs <= now.getTime()) {
        await addLog('error', `Check-Out time ${outH}:${String(outM).padStart(2, '0')} IST has already passed for today.`, 'RESCHEDULE');
        return res.status(400).json({ error: 'This check-out time has already passed for today. Update the time and try again.' });
      }

      await scheduleNativeEvent('out', checkoutMs);
      return res.json({ message: `Successfully scheduled today's native check-out at ${inMemorySettings.pending_time}` });
    }

    // Direct manual execution of 'in' or 'out'
    const result = await executeAttendance(action, true);
    return res.json(result);

  } catch (error) {
    console.error('Error in attendance handler:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

// /api/health
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    scheduler: 'native-autonomous',
    pending_action: inMemorySettings.pending_action,
    pending_time: inMemorySettings.pending_time,
    is_timer_active: !!activeSchedulerTimer
  });
});

// /api/admin/*
const verifyAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const adminKey = req.headers['x-admin-key'];
  if (authHeader === 'Bearer Smb@2026' || authHeader === 'Bearer 1234' || adminKey === 'Smb@2026' || adminKey === '1234') {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized: Invalid Admin Credentials' });
};

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body || {};
  if (password === 'Smb@2026' || password === '1234') {
    return res.json({ success: true, token: password });
  }
  return res.status(401).json({ error: 'Access Denied: Invalid Security Key or Password' });
});

app.get('/api/admin/metrics', verifyAdmin, async (_req, res) => {
  try {
    const data = await getFullMetrics(kvGet);
    return res.json(data);
  } catch (err) {
    console.error('Error in /api/admin/metrics:', err);
    return res.status(500).json({ error: 'Failed to collect system metrics', details: err.message });
  }
});

app.post('/api/admin/restart-keepalive', verifyAdmin, (_req, res) => {
  try {
    const result = restartKeepaliveService();
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// ============================================================
// START SERVER & INITIALIZE SCHEDULER
// ============================================================
app.listen(PORT, async () => {
  console.log(`====================================================`);
  console.log(` Ghost Protocol Native Autonomous Server on Port ${PORT}`);
  console.log(` Zero QStash dependencies. 100% on-box execution.`);
  console.log(`====================================================`);
  await initNativeScheduler();
});
