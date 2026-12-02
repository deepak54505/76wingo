import 'dotenv/config';
import mysql from 'mysql2/promise';
import md5 from 'md5';
import fs from 'fs';
import path from 'path';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'wingo-db.json');
const TMP_DATA_FILE = '/tmp/wingo-db.json';

function buildDefaultDb() {
  const now = Date.now();
  return {
    admin: [
      {
        id: 1,
        wingo1: '-1',
        wingo3: '-1',
        wingo5: '-1',
        wingo10: '-1',
        k5d: '-1',
        k5d3: '-1',
        k5d5: '-1',
        k5d10: '-1',
        k3d: '-1',
        k3d3: '-1',
        k3d5: '-1',
        k3d10: '-1',
        bs1: '-1',
        bs3: '-1',
        bs5: '-1',
        bs10: '-1',
        win_rate: '80',
        telegram: 'https://t.me/LOTTERY_76_SUPPORT',
        cskh: 'https://t.me/LOTTERY_76_SUPPORT',
        app: '#',
        passcode_hash: '',
      },
    ],
    bank_recharge: [
      {
        id: 1,
        name_bank: 'AIRTEL PAYMENTS BANK',
        name_user: 'Account 1',
        stk: '9660350371',
        ifsc: 'AIRP0000001',
        qr_image: '',
        type: 'bank',
        time: String(now),
      },
      {
        id: 2,
        name_bank: 'STATE BANK OF INDIA (SBI)',
        name_user: 'Account 2',
        stk: '44651914563',
        ifsc: 'SBIN0031425',
        qr_image: '',
        type: 'bank',
        time: String(now),
      },
      {
        id: 3,
        name_bank: 'UPI QR 1 (Paytm / GPay / PhonePe)',
        name_user: 'Deepak Kumar Meena',
        stk: 'deepak-m371@ptyes',
        upi_id: 'deepak-m371@ptyes',
        pn: 'Deepak Kumar Meena',
        ifsc: 'UPI',
        qr_image: '/images/upi-qr-1.jpg',
        type: 'upi',
        time: String(now),
      },
      {
        id: 4,
        name_bank: 'UPI QR 2 (PhonePe / Airtel / BHIM)',
        name_user: 'Deepak Kumar Meena',
        stk: 'airtel-deepak@axl',
        upi_id: 'airtel-deepak@axl',
        pn: 'Deepak Kumar Meena',
        ifsc: 'UPI',
        qr_image: '/images/upi-qr-2.jpg',
        type: 'upi',
        time: String(now),
      },
    ],
    level: [
      { id: 1, level: 0, f1: 0.6, f2: 0.18, f3: 0.054, f4: 0.0162 },
      { id: 2, level: 1, f1: 0.7, f2: 0.21, f3: 0.063, f4: 0.0189 },
      { id: 3, level: 2, f1: 0.75, f2: 0.225, f3: 0.0675, f4: 0.0203 },
      { id: 4, level: 3, f1: 0.8, f2: 0.24, f3: 0.072, f4: 0.0216 },
      { id: 5, level: 4, f1: 0.85, f2: 0.255, f3: 0.0765, f4: 0.023 },
      { id: 6, level: 5, f1: 0.9, f2: 0.27, f3: 0.081, f4: 0.0243 },
      { id: 7, level: 6, f1: 1, f2: 0.3, f3: 0.09, f4: 0.027 },
    ],
    users: [
      {
        id: 1,
        id_user: '10001',
        phone: '9999999999',
        token: '',
        admin_token: '',
        name_user: 'DemoPlayer',
        password: md5('123456'),
        money: 5000,
        total_money: 5000,
        roses_f1: 0,
        roses_f: 0,
        roses_today: 0,
        level: 0,
        rank: 0,
        code: '123456',
        invite: 'ADMIN1',
        ctv: '',
        veri: 1,
        otp: '123456',
        time_otp: now,
        ip_address: '127.0.0.1',
        status: 1,
        time: now,
      },
      {
        id: 2,
        id_user: '10000',
        phone: '8888888888',
        token: '',
        admin_token: '',
        name_user: 'Admin',
        password: '',
        money: 100000,
        total_money: 100000,
        roses_f1: 0,
        roses_f: 0,
        roses_today: 0,
        level: 1,
        rank: 0,
        code: 'ADMIN1',
        invite: '',
        ctv: '',
        veri: 1,
        otp: '123456',
        time_otp: now,
        ip_address: '127.0.0.1',
        status: 1,
        time: now,
      },
    ],
    point_list: [
      { id: 1, phone: '9999999999', level: 0, money: 0, money_us: 0, telegram: 'https://t.me/LOTTERY_76_SUPPORT' },
      { id: 2, phone: '8888888888', level: 1, money: 0, money_us: 0, telegram: 'https://t.me/LOTTERY_76_SUPPORT' },
    ],
    wingo: [
      { id: 1, period: '2026112910000', game: 'wingo', amount: 6, status: 1, time: now - 60000 },
      { id: 2, period: '2026112910001', game: 'wingo', amount: 0, status: 0, time: now },
      { id: 3, period: '2026112910000', game: 'wingo3', amount: 3, status: 1, time: now - 180000 },
      { id: 4, period: '2026112910001', game: 'wingo3', amount: 0, status: 0, time: now },
      { id: 5, period: '2026112910000', game: 'wingo5', amount: 8, status: 1, time: now - 300000 },
      { id: 6, period: '2026112910001', game: 'wingo5', amount: 0, status: 0, time: now },
      { id: 7, period: '2026112910000', game: 'wingo10', amount: 1, status: 1, time: now - 600000 },
      { id: 8, period: '2026112910001', game: 'wingo10', amount: 0, status: 0, time: now },
    ],
    '5d': [
      { id: 1, period: '2026112910000', result: '23521', game: 1, status: 1, time: now - 60000 },
      { id: 2, period: '2026112910001', result: '0', game: 1, status: 0, time: now },
      { id: 3, period: '2026112910000', result: '54321', game: 3, status: 1, time: now - 180000 },
      { id: 4, period: '2026112910001', result: '0', game: 3, status: 0, time: now },
      { id: 5, period: '2026112910000', result: '12345', game: 5, status: 1, time: now - 300000 },
      { id: 6, period: '2026112910001', result: '0', game: 5, status: 0, time: now },
      { id: 7, period: '2026112910000', result: '98765', game: 10, status: 1, time: now - 600000 },
      { id: 8, period: '2026112910001', result: '0', game: 10, status: 0, time: now },
    ],
    k3: [
      { id: 1, period: '2026112910000', result: '235', game: 1, status: 1, time: now - 60000 },
      { id: 2, period: '2026112910001', result: '0', game: 1, status: 0, time: now },
      { id: 3, period: '2026112910000', result: '146', game: 3, status: 1, time: now - 180000 },
      { id: 4, period: '2026112910001', result: '0', game: 3, status: 0, time: now },
      { id: 5, period: '2026112910000', result: '335', game: 5, status: 1, time: now - 300000 },
      { id: 6, period: '2026112910001', result: '0', game: 5, status: 0, time: now },
      { id: 7, period: '2026112910000', result: '245', game: 10, status: 1, time: now - 600000 },
      { id: 8, period: '2026112910001', result: '0', game: 10, status: 0, time: now },
    ],
    recharge: [],
    withdraw: [],
    user_bank: [],
    minutes_1: [],
    result_5d: [],
    result_k3: [],
    roses: [],
    redenvelopes: [],
    redenvelopes_used: [],
    financial_details: [],
    turn_over: [],
    check_in: [],
  };
}

function normalizeDb(parsed) {
  const def = buildDefaultDb();
  const db = { ...def, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
  for (const key of Object.keys(def)) {
    if (!Array.isArray(db[key])) db[key] = def[key];
  }
  if (db.admin.length === 0) db.admin = def.admin;
  if (db.level.length === 0) db.level = def.level;
  if (db.bank_recharge.length === 0) db.bank_recharge = def.bank_recharge;
  if (db.wingo.length === 0) db.wingo = def.wingo;
  if (db['5d'].length === 0) db['5d'] = def['5d'];
  if (db.k3.length === 0) db.k3 = def.k3;

  const a = db.admin[0];
  for (const k of ['wingo1', 'wingo3', 'wingo5', 'wingo10', 'k5d', 'k5d3', 'k5d5', 'k5d10', 'k3d', 'k3d3', 'k3d5', 'k3d10']) {
    if (a[k] === undefined || a[k] === null || a[k] === '') a[k] = '-1';
  }

  db.bank_recharge = db.bank_recharge.map((b) => {
    if (b && b.type === 'upi' && b.id === 3) {
      return { ...b, name_user: b.name_user || 'Deepak Kumar Meena', stk: b.stk || 'deepak-m371@ptyes', upi_id: b.upi_id || b.stk || 'deepak-m371@ptyes', pn: b.pn || 'Deepak Kumar Meena', qr_image: b.qr_image || '/images/upi-qr-1.jpg' };
    }
    if (b && b.type === 'upi' && b.id === 4) {
      return { ...b, name_user: b.name_user || 'Deepak Kumar Meena', stk: b.stk || 'airtel-deepak@axl', upi_id: b.upi_id || b.stk || 'airtel-deepak@axl', pn: b.pn || 'Deepak Kumar Meena', qr_image: b.qr_image || '/images/upi-qr-2.jpg' };
    }
    return b;
  });

  if (!db.users.some((u) => u && Number(u.level) === 1)) {
    db.users.push(def.users[1]);
  }
  return db;
}

function createPersistentStorePool() {
  const rtdbRawUrl = (process.env.FIREBASE_RTDB_URL || '').trim().replace(/\/+$/, '');
  const rtdbAuth = (process.env.FIREBASE_RTDB_AUTH || '').trim();
  const upstashUrl = (process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '');
  const upstashToken = (process.env.UPSTASH_REDIS_REST_TOKEN || '').trim();

  const useRtdb = Boolean(rtdbRawUrl);
  const useUpstash = !useRtdb && Boolean(upstashUrl && upstashToken);

  const rtdbEndpoint = () => {
    const base = `${rtdbRawUrl}/wingo_db.json`;
    return rtdbAuth ? `${base}?auth=${encodeURIComponent(rtdbAuth)}` : base;
  };

  let db = null;
  let lastSyncAt = 0;
  let writeQueue = Promise.resolve();

  function loadLocalSnapshot() {
    for (const file of [DATA_FILE, TMP_DATA_FILE]) {
      try {
        if (fs.existsSync(file)) {
          const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
          return normalizeDb(parsed);
        }
      } catch {}
    }
    return buildDefaultDb();
  }

  function saveLocalSnapshot(snapshot) {
    const payload = JSON.stringify(snapshot);
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const tmp = `${DATA_FILE}.tmp`;
      fs.writeFileSync(tmp, payload, 'utf8');
      fs.renameSync(tmp, DATA_FILE);
      return;
    } catch {}
    try {
      fs.writeFileSync(TMP_DATA_FILE, payload, 'utf8');
    } catch {}
  }

  async function ensureLoaded(forceRemote = false) {
    const now = Date.now();
    const isRemote = useRtdb || useUpstash;
    if (db && (!isRemote || (!forceRemote && now - lastSyncAt < 1200))) {
      return db;
    }

    if (useRtdb) {
      try {
        const resp = await fetch(rtdbEndpoint(), { method: 'GET' });
        if (resp.ok) {
          const remote = await resp.json();
          if (remote && typeof remote === 'object') {
            db = normalizeDb(remote);
            lastSyncAt = Date.now();
            return db;
          }
          const initial = db || loadLocalSnapshot();
          await persistRemote(initial);
          db = initial;
          lastSyncAt = Date.now();
          return db;
        } else {
          console.warn(`[DB] Firebase RTDB GET returned HTTP ${resp.status} (check RTDB rules or FIREBASE_RTDB_AUTH)`);
        }
      } catch (err) {
        console.warn('[DB] Firebase RTDB read fallback:', err.message);
      }
    } else if (useUpstash) {
      try {
        const resp = await fetch(`${upstashUrl}/get/wingo_db`, {
          headers: { Authorization: `Bearer ${upstashToken}` },
        });
        if (resp.ok) {
          const body = await resp.json();
          if (body && body.result) {
            db = normalizeDb(JSON.parse(body.result));
            lastSyncAt = Date.now();
            return db;
          }
          const initial = db || loadLocalSnapshot();
          await persistRemote(initial);
          db = initial;
          lastSyncAt = Date.now();
          return db;
        }
      } catch (err) {
        console.warn('[DB] Upstash read fallback:', err.message);
      }
    }

    if (!db) {
      db = loadLocalSnapshot();
      saveLocalSnapshot(db);
    }
    lastSyncAt = Date.now();
    return db;
  }

  async function persistRemote(snapshot) {
    if (useRtdb) {
      const resp = await fetch(rtdbEndpoint(), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(snapshot),
      });
      if (!resp.ok) {
        throw new Error(`RTDB PUT failed: ${resp.status}`);
      }
      lastSyncAt = Date.now();
      return;
    }
    if (useUpstash) {
      const resp = await fetch(`${upstashUrl}/set/wingo_db`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(JSON.stringify(snapshot)),
      });
      if (!resp.ok) {
        throw new Error(`Upstash SET failed: ${resp.status}`);
      }
      lastSyncAt = Date.now();
      return;
    }
    saveLocalSnapshot(snapshot);
  }

  function schedulePersist() {
    const snapshot = db;
    const task = writeQueue.then(() => persistRemote(snapshot)).catch((err) => {
      console.warn('[DB] Persist error:', err.message);
      saveLocalSnapshot(snapshot);
    });
    writeQueue = task;
    return task;
  }

  const nextId = (table) => {
    const rows = db[table] || [];
    return rows.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1;
  };

  const ensureTable = (name) => {
    const key = cleanIdent(name);
    if (!db[key]) db[key] = [];
    return db[key];
  };

  function cleanIdent(str) {
    return String(str || '').trim().replace(/^[`"']+|[`"']+$/g, '');
  }

  function substituteParams(sql, params = []) {
    const tokens = [];
    let i = 0;
    let pIdx = 0;
    let inSingle = false;
    let inDouble = false;
    let inBacktick = false;
    let out = '';

    while (i < sql.length) {
      const ch = sql[i];
      if (ch === "'" && !inDouble && !inBacktick) {
        inSingle = !inSingle;
        out += ch;
      } else if (ch === '"' && !inSingle && !inBacktick) {
        inDouble = !inDouble;
        out += ch;
      } else if (ch === '`' && !inSingle && !inDouble) {
        inBacktick = !inBacktick;
        out += ch;
      } else if (ch === '?' && !inSingle && !inDouble && !inBacktick) {
        const val = params[pIdx++];
        const token = `__PARAM_${tokens.length}__`;
        tokens.push(val);
        out += token;
      } else {
        out += ch;
      }
      i++;
    }
    return { sql: out, tokens };
  }

  function resolveValue(raw, tokens) {
    const s = String(raw || '').trim();
    const m = s.match(/^__PARAM_(\d+)__$/);
    if (m) return tokens[Number(m[1])];
    if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
      return s.slice(1, -1);
    }
    if (s.toUpperCase() === 'NULL') return null;
    if (s !== '' && !isNaN(Number(s))) return Number(s);
    return s;
  }

  function splitTopLevel(str, sepRegex) {
    const parts = [];
    let cur = '';
    let inSingle = false;
    let inDouble = false;
    let inBacktick = false;
    let depth = 0;
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === "'" && !inDouble && !inBacktick) inSingle = !inSingle;
      else if (ch === '"' && !inSingle && !inBacktick) inDouble = !inDouble;
      else if (ch === '`' && !inSingle && !inDouble) inBacktick = !inBacktick;
      else if (!inSingle && !inDouble && !inBacktick) {
        if (ch === '(') depth++;
        else if (ch === ')') depth = Math.max(0, depth - 1);
      }
      if (!inSingle && !inDouble && !inBacktick && depth === 0) {
        const rest = str.slice(i);
        const match = rest.match(sepRegex);
        if (match && match.index === 0) {
          parts.push(cur.trim());
          cur = '';
          i += match[0].length - 1;
          continue;
        }
      }
      cur += ch;
    }
    if (cur.trim()) parts.push(cur.trim());
    return parts;
  }

  function stripOuterParens(str) {
    let s = str.trim();
    while (s.startsWith('(') && s.endsWith(')')) {
      let depth = 0;
      let inSingle = false;
      let inDouble = false;
      let matchedAtEnd = true;
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === "'" && !inDouble) inSingle = !inSingle;
        else if (ch === '"' && !inSingle) inDouble = !inDouble;
        else if (!inSingle && !inDouble) {
          if (ch === '(') depth++;
          else if (ch === ')') {
            depth--;
            if (depth === 0 && i < s.length - 1) {
              matchedAtEnd = false;
              break;
            }
          }
        }
      }
      if (!matchedAtEnd || depth !== 0) break;
      s = s.slice(1, -1).trim();
    }
    return s;
  }

  function matchesWhere(row, whereClause, tokens) {
    const cleanWhere = stripOuterParens(String(whereClause || ''));
    if (!cleanWhere) return true;
    const orParts = splitTopLevel(cleanWhere, /^\s+OR\s+/i);
    if (orParts.length > 1) {
      return orParts.some((orPart) => matchesWhere(row, orPart, tokens));
    }
    const andParts = splitTopLevel(cleanWhere, /^\s+AND\s+/i);
    if (andParts.length > 1) {
      return andParts.every((andPart) => matchesWhere(row, andPart, tokens));
    }
    const c = stripOuterParens(cleanWhere);
    if (c !== cleanWhere) {
      return matchesWhere(row, c, tokens);
    }
    const m = c.match(/^(`?[\w.]+`?)\s*(!=|<>|>=|<=|=|>|<|LIKE)\s*(.+)$/i);
    if (!m) return true;
    const col = cleanIdent(m[1]);
    const op = m[2].toUpperCase();
    const target = resolveValue(m[3], tokens);
    const actual = row[col];
    if (op === '=') return String(actual ?? '') === String(target ?? '');
    if (op === '!=' || op === '<>') return String(actual ?? '') !== String(target ?? '');
    if (op === '>') return Number(actual) > Number(target);
    if (op === '<') return Number(actual) < Number(target);
    if (op === '>=') return Number(actual) >= Number(target);
    if (op === '<=') return Number(actual) <= Number(target);
    if (op === 'LIKE') {
      const pattern = String(target).replace(/%/g, '.*');
      return new RegExp(`^${pattern}$`, 'i').test(String(actual ?? ''));
    }
    return true;
  }

  function applyAssignments(row, assignStr, tokens) {
    const parts = splitTopLevel(assignStr, /^\s*,\s*/);
    for (const part of parts) {
      const eqIdx = part.indexOf('=');
      if (eqIdx === -1) continue;
      const col = cleanIdent(part.slice(0, eqIdx));
      const expr = part.slice(eqIdx + 1).trim();
      const arithMatch = expr.match(/^(`?[\w]+`?)\s*([+\-])\s*(.+)$/);
      if (arithMatch && cleanIdent(arithMatch[1]) === col) {
        const delta = Number(resolveValue(arithMatch[3], tokens)) || 0;
        const cur = Number(row[col]) || 0;
        row[col] = arithMatch[2] === '+' ? cur + delta : cur - delta;
      } else {
        row[col] = resolveValue(expr, tokens);
      }
    }
  }

  async function runSql(rawSql, params = []) {
    await ensureLoaded(false);
    const normalized = rawSql.replace(/\s+/g, ' ').trim();
    const { sql, tokens } = substituteParams(normalized, params);

    if (/^SELECT\s+/i.test(sql)) {
      const m = sql.match(/^SELECT\s+(.+?)\s+FROM\s+(`?[\w-]+`?)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+(.+?))?(?:\s+LIMIT\s+(.+?))?$/i);
      if (!m) return [[], []];
      const selectCols = m[1].trim();
      const tableName = cleanIdent(m[2]);
      const whereClause = m[3] || '';
      const orderBy = m[4] || '';
      const limitClause = m[5] || '';

      let rows = [...ensureTable(tableName)];
      if (whereClause) {
        rows = rows.filter((r) => matchesWhere(r, whereClause, tokens));
      }

      if (/^(SUM|COUNT)\(/i.test(selectCols)) {
        const aggMatch = selectCols.match(/^(SUM|COUNT)\(([^)]+)\)(?:\s+as\s+(`?[\w]+`?))?/i);
        if (aggMatch) {
          const fn = aggMatch[1].toUpperCase();
          const arg = cleanIdent(aggMatch[2]);
          const alias = aggMatch[3] ? cleanIdent(aggMatch[3]) : selectCols;
          if (fn === 'COUNT') {
            return [[{ [alias]: rows.length }], []];
          }
          const sum = rows.reduce((acc, r) => acc + (Number(r[arg]) || 0), 0);
          return [[{ [alias]: rows.length ? sum : null }], []];
        }
      }

      if (orderBy) {
        const om = orderBy.trim().match(/^(`?[\w]+`?)(?:\s+(ASC|DESC))?/i);
        if (om) {
          const oCol = cleanIdent(om[1]);
          const dir = (om[2] || 'ASC').toUpperCase();
          rows.sort((a, b) => {
            const av = a[oCol];
            const bv = b[oCol];
            if (typeof av === 'number' && typeof bv === 'number') {
              return dir === 'DESC' ? bv - av : av - bv;
            }
            return dir === 'DESC'
              ? String(bv ?? '').localeCompare(String(av ?? ''))
              : String(av ?? '').localeCompare(String(bv ?? ''));
          });
        }
      }

      if (limitClause) {
        const lm = limitClause.trim().match(/^(__PARAM_\d+__|\d+)(?:\s*,\s*(__PARAM_\d+__|\d+))?$/);
        if (lm) {
          const v1 = Number(resolveValue(lm[1], tokens));
          if (lm[2] !== undefined) {
            const v2 = Number(resolveValue(lm[2], tokens));
            rows = rows.slice(v1, v1 + v2);
          } else {
            rows = rows.slice(0, v1);
          }
        }
      }

      if (selectCols !== '*') {
        const cols = splitTopLevel(selectCols, /^\s*,\s*/).map((c) => cleanIdent(c));
        rows = rows.map((r) => {
          const obj = {};
          for (const c of cols) obj[c] = r[c];
          return obj;
        });
      } else {
        rows = rows.map((r) => ({ ...r }));
      }
      return [rows, []];
    }

    if (/^INSERT\s+INTO\s+/i.test(sql)) {
      const setMatch = sql.match(/^INSERT\s+INTO\s+(`?[\w-]+`?)\s+SET\s+(.+)$/i);
      if (setMatch) {
        const tableName = cleanIdent(setMatch[1]);
        const table = ensureTable(tableName);
        const newRow = { id: nextId(tableName) };
        applyAssignments(newRow, setMatch[2], tokens);
        if (!newRow.id) newRow.id = nextId(tableName);
        table.push(newRow);
        await schedulePersist();
        return [{ insertId: newRow.id, affectedRows: 1 }, []];
      }
      const valMatch = sql.match(/^INSERT\s+INTO\s+(`?[\w-]+`?)\s*\(([^)]+)\)\s+VALUES\s*\((.+)\)$/i);
      if (valMatch) {
        const tableName = cleanIdent(valMatch[1]);
        const table = ensureTable(tableName);
        const cols = splitTopLevel(valMatch[2], /^\s*,\s*/).map((c) => cleanIdent(c));
        const vals = splitTopLevel(valMatch[3], /^\s*,\s*/).map((v) => resolveValue(v, tokens));
        const newRow = { id: nextId(tableName) };
        cols.forEach((c, idx) => {
          if (c === 'id' && (vals[idx] === null || vals[idx] === undefined)) return;
          newRow[c] = vals[idx];
        });
        table.push(newRow);
        await schedulePersist();
        return [{ insertId: newRow.id, affectedRows: 1 }, []];
      }
      return [{ affectedRows: 0 }, []];
    }

    if (/^UPDATE\s+/i.test(sql)) {
      const um = sql.match(/^UPDATE\s+(`?[\w-]+`?)\s+SET\s+(.+?)(?:\s+WHERE\s+(.+))?$/i);
      if (!um) return [{ affectedRows: 0 }, []];
      const tableName = cleanIdent(um[1]);
      const table = ensureTable(tableName);
      const assignStr = um[2];
      const whereClause = um[3] || '';
      let count = 0;
      for (const row of table) {
        if (!whereClause || matchesWhere(row, whereClause, tokens)) {
          applyAssignments(row, assignStr, tokens);
          count++;
        }
      }
      if (count > 0) await schedulePersist();
      return [{ affectedRows: count }, []];
    }

    if (/^DELETE\s+FROM\s+/i.test(sql)) {
      const dm = sql.match(/^DELETE\s+FROM\s+(`?[\w-]+`?)(?:\s+WHERE\s+(.+))?$/i);
      if (!dm) return [{ affectedRows: 0 }, []];
      const tableName = cleanIdent(dm[1]);
      const table = ensureTable(tableName);
      const whereClause = dm[2] || '';
      if (!whereClause) {
        const n = table.length;
        db[tableName] = [];
        if (n > 0) await schedulePersist();
        return [{ affectedRows: n }, []];
      }
      const before = table.length;
      db[tableName] = table.filter((r) => !matchesWhere(r, whereClause, tokens));
      const deleted = before - db[tableName].length;
      if (deleted > 0) await schedulePersist();
      return [{ affectedRows: deleted }, []];
    }

    return [[], []];
  }

  const mode = useRtdb
    ? 'Firebase Realtime Database REST (Free Tier)'
    : useUpstash
      ? 'Upstash Redis REST (Free Tier)'
      : 'Local snapshot store (.data/wingo-db.json)';
  console.log(`[DB] Storage backend: ${mode}`);

  return {
    query: (sql, params) => runSql(sql, params),
    execute: (sql, params) => runSql(sql, params),
  };
}

function createMysqlPool() {
  const poolConfig = {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'wingo_club',
    waitForConnections: true,
    connectionLimit: 5,
  };
  if (String(process.env.DB_SSL || '').toLowerCase() === 'true') {
    poolConfig.ssl = { minVersion: 'TLSv1.2', rejectUnauthorized: true };
  }
  const pool = mysql.createPool(poolConfig);

  let schemaReadyPromise = null;
  async function ensureMysqlSchema() {
    if (schemaReadyPromise) return schemaReadyPromise;
    schemaReadyPromise = (async () => {
      const ddls = [
        `CREATE TABLE IF NOT EXISTS users (id INT AUTO_INCREMENT PRIMARY KEY, id_user VARCHAR(50), phone VARCHAR(120), email VARCHAR(120), token TEXT, admin_token TEXT, name_user VARCHAR(120), password VARCHAR(255), money DOUBLE DEFAULT 0, total_money DOUBLE DEFAULT 0, roses_f1 DOUBLE DEFAULT 0, roses_f DOUBLE DEFAULT 0, roses_today DOUBLE DEFAULT 0, level INT DEFAULT 0, \`rank\` INT DEFAULT 0, code VARCHAR(64), invite VARCHAR(64), ctv VARCHAR(64), veri INT DEFAULT 1, otp VARCHAR(32), time_otp BIGINT DEFAULT 0, ip_address VARCHAR(64), status INT DEFAULT 1, time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS admin (id INT AUTO_INCREMENT PRIMARY KEY, wingo1 VARCHAR(64) DEFAULT '-1', wingo3 VARCHAR(64) DEFAULT '-1', wingo5 VARCHAR(64) DEFAULT '-1', wingo10 VARCHAR(64) DEFAULT '-1', k5d VARCHAR(64) DEFAULT '-1', k5d3 VARCHAR(64) DEFAULT '-1', k5d5 VARCHAR(64) DEFAULT '-1', k5d10 VARCHAR(64) DEFAULT '-1', k3d VARCHAR(64) DEFAULT '-1', k3d3 VARCHAR(64) DEFAULT '-1', k3d5 VARCHAR(64) DEFAULT '-1', k3d10 VARCHAR(64) DEFAULT '-1', bs1 VARCHAR(64) DEFAULT '-1', bs3 VARCHAR(64) DEFAULT '-1', bs5 VARCHAR(64) DEFAULT '-1', bs10 VARCHAR(64) DEFAULT '-1', win_rate VARCHAR(16) DEFAULT '80', telegram VARCHAR(255), cskh VARCHAR(255), app VARCHAR(255), passcode_hash TEXT)`,
        `CREATE TABLE IF NOT EXISTS bank_recharge (id INT AUTO_INCREMENT PRIMARY KEY, name_bank VARCHAR(120), name_user VARCHAR(120), stk VARCHAR(120), upi_id VARCHAR(120), pn VARCHAR(120), ifsc VARCHAR(64), qr_image TEXT, type VARCHAR(32), time VARCHAR(64))`,
        `CREATE TABLE IF NOT EXISTS level (id INT AUTO_INCREMENT PRIMARY KEY, level INT, f1 DOUBLE, f2 DOUBLE, f3 DOUBLE, f4 DOUBLE)`,
        `CREATE TABLE IF NOT EXISTS point_list (id INT AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(120), level INT DEFAULT 0, money DOUBLE DEFAULT 0, money_us DOUBLE DEFAULT 0, telegram VARCHAR(255))`,
        `CREATE TABLE IF NOT EXISTS wingo (id INT AUTO_INCREMENT PRIMARY KEY, period VARCHAR(64), game VARCHAR(32), amount INT DEFAULT 0, status INT DEFAULT 0, time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS \`5d\` (id INT AUTO_INCREMENT PRIMARY KEY, period VARCHAR(64), result VARCHAR(32), game INT DEFAULT 1, status INT DEFAULT 0, time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS k3 (id INT AUTO_INCREMENT PRIMARY KEY, period VARCHAR(64), result VARCHAR(32), game INT DEFAULT 1, status INT DEFAULT 0, time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS recharge (id INT AUTO_INCREMENT PRIMARY KEY, id_order VARCHAR(120), transaction_id VARCHAR(120), utr VARCHAR(120), phone VARCHAR(120), money DOUBLE DEFAULT 0, type VARCHAR(32), status INT DEFAULT 0, today VARCHAR(32), url TEXT, time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS withdraw (id INT AUTO_INCREMENT PRIMARY KEY, id_order VARCHAR(120), phone VARCHAR(120), money DOUBLE DEFAULT 0, stk VARCHAR(120), name_bank VARCHAR(120), name_user VARCHAR(120), ifsc VARCHAR(64), status INT DEFAULT 0, today VARCHAR(32), time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS user_bank (id INT AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(120), name_bank VARCHAR(120), name_user VARCHAR(120), stk VARCHAR(120), email VARCHAR(120), sdt VARCHAR(64), tinh VARCHAR(64), chi_nhanh VARCHAR(120), time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS minutes_1 (id INT AUTO_INCREMENT PRIMARY KEY, id_product VARCHAR(120), phone VARCHAR(120), code VARCHAR(64), invite VARCHAR(64), stage VARCHAR(64), level INT DEFAULT 0, money DOUBLE DEFAULT 0, amount DOUBLE DEFAULT 0, fee DOUBLE DEFAULT 0, \`get\` DOUBLE DEFAULT 0, result VARCHAR(32), game VARCHAR(32), bet VARCHAR(32), status INT DEFAULT 0, today VARCHAR(32), time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS result_5d (id INT AUTO_INCREMENT PRIMARY KEY, id_product VARCHAR(120), phone VARCHAR(120), code VARCHAR(64), invite VARCHAR(64), stage VARCHAR(64), level INT DEFAULT 0, money DOUBLE DEFAULT 0, price DOUBLE DEFAULT 0, amount DOUBLE DEFAULT 0, fee DOUBLE DEFAULT 0, \`get\` DOUBLE DEFAULT 0, result VARCHAR(32), game INT DEFAULT 1, join_bet VARCHAR(32), bet VARCHAR(64), status INT DEFAULT 0, time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS result_k3 (id INT AUTO_INCREMENT PRIMARY KEY, id_product VARCHAR(120), phone VARCHAR(120), code VARCHAR(64), invite VARCHAR(64), stage VARCHAR(64), level INT DEFAULT 0, money DOUBLE DEFAULT 0, price DOUBLE DEFAULT 0, amount DOUBLE DEFAULT 0, fee DOUBLE DEFAULT 0, \`get\` DOUBLE DEFAULT 0, result VARCHAR(32), game INT DEFAULT 1, typeGame VARCHAR(32), join_bet VARCHAR(32), bet TEXT, status INT DEFAULT 0, time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS roses (id INT AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(120), code VARCHAR(64), invite VARCHAR(64), f1 DOUBLE DEFAULT 0, f2 DOUBLE DEFAULT 0, f3 DOUBLE DEFAULT 0, f4 DOUBLE DEFAULT 0, time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS redenvelopes (id INT AUTO_INCREMENT PRIMARY KEY, id_redenvelope VARCHAR(120), phone VARCHAR(120), money DOUBLE DEFAULT 0, used INT DEFAULT 1, amount INT DEFAULT 1, status INT DEFAULT 0, time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS redenvelopes_used (id INT AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(120), phone_used VARCHAR(120), id_redenvelops VARCHAR(120), money DOUBLE DEFAULT 0, time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS financial_details (id INT AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(120), phone_used VARCHAR(120), money DOUBLE DEFAULT 0, type VARCHAR(32), time BIGINT DEFAULT 0)`,
        `CREATE TABLE IF NOT EXISTS turn_over (id INT AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(120), code VARCHAR(64), invite VARCHAR(64), daily_turn_over DOUBLE DEFAULT 0, total_turn_over DOUBLE DEFAULT 0, date_time VARCHAR(64))`,
        `CREATE TABLE IF NOT EXISTS check_in (id INT AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(120), money DOUBLE DEFAULT 0, time VARCHAR(64))`,
      ];
      for (const ddl of ddls) {
        await pool.query(ddl);
      }

      const def = buildDefaultDb();
      const [admRows] = await pool.query('SELECT id FROM admin LIMIT 1');
      if (!admRows || admRows.length === 0) {
        const a = def.admin[0];
        await pool.query(
          'INSERT INTO admin (wingo1, wingo3, wingo5, wingo10, k5d, k5d3, k5d5, k5d10, k3d, k3d3, k3d5, k3d10, bs1, bs3, bs5, bs10, win_rate, telegram, cskh, app, passcode_hash) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
          [a.wingo1, a.wingo3, a.wingo5, a.wingo10, a.k5d, a.k5d3, a.k5d5, a.k5d10, a.k3d, a.k3d3, a.k3d5, a.k3d10, a.bs1, a.bs3, a.bs5, a.bs10, a.win_rate, a.telegram, a.cskh, a.app, '']
        );
      }
      const [lvlRows] = await pool.query('SELECT id FROM level LIMIT 1');
      if (!lvlRows || lvlRows.length === 0) {
        for (const l of def.level) {
          await pool.query('INSERT INTO level (level, f1, f2, f3, f4) VALUES (?,?,?,?,?)', [l.level, l.f1, l.f2, l.f3, l.f4]);
        }
      }
      const [bankRows] = await pool.query('SELECT id FROM bank_recharge LIMIT 1');
      if (!bankRows || bankRows.length === 0) {
        for (const b of def.bank_recharge) {
          await pool.query('INSERT INTO bank_recharge (name_bank, name_user, stk, upi_id, pn, ifsc, qr_image, type, time) VALUES (?,?,?,?,?,?,?,?,?)', [b.name_bank, b.name_user, b.stk, b.upi_id || '', b.pn || '', b.ifsc, b.qr_image, b.type, b.time]);
        }
      }
      const [wgRows] = await pool.query('SELECT id FROM wingo LIMIT 1');
      if (!wgRows || wgRows.length === 0) {
        for (const w of def.wingo) {
          await pool.query('INSERT INTO wingo (period, game, amount, status, time) VALUES (?,?,?,?,?)', [w.period, w.game, w.amount, w.status, w.time]);
        }
      }
      const [d5Rows] = await pool.query('SELECT id FROM `5d` LIMIT 1');
      if (!d5Rows || d5Rows.length === 0) {
        for (const d of def['5d']) {
          await pool.query('INSERT INTO `5d` (period, result, game, status, time) VALUES (?,?,?,?,?)', [d.period, d.result, d.game, d.status, d.time]);
        }
      }
      const [k3Rows] = await pool.query('SELECT id FROM k3 LIMIT 1');
      if (!k3Rows || k3Rows.length === 0) {
        for (const k of def.k3) {
          await pool.query('INSERT INTO k3 (period, result, game, status, time) VALUES (?,?,?,?,?)', [k.period, k.result, k.game, k.status, k.time]);
        }
      }
      const [uRows] = await pool.query('SELECT id FROM users WHERE level = 1 LIMIT 1');
      if (!uRows || uRows.length === 0) {
        for (const u of def.users) {
          await pool.query(
            'INSERT INTO users (id_user, phone, token, admin_token, name_user, password, money, total_money, level, code, invite, veri, status, time) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
            [u.id_user, u.phone, '', '', u.name_user, u.password, u.money, u.total_money, u.level, u.code, u.invite, 1, 1, u.time]
          );
        }
      }
    })();
    return schemaReadyPromise;
  }

  console.log('[DB] Storage backend: Cloud MySQL (' + process.env.DB_HOST + ')');
  return {
    query: async (sql, params) => {
      await ensureMysqlSchema();
      return pool.query(sql, params);
    },
    execute: async (sql, params) => {
      await ensureMysqlSchema();
      return pool.execute(sql, params);
    },
  };
}

const connection = process.env.DB_HOST ? createMysqlPool() : createPersistentStorePool();

export default connection;