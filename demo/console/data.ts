// Simulated data. The same target and tick always give the same numbers.
export type Tone = "ok" | "warning" | "critical";
export const WAIT_CLASSES = ["CPU", "User I/O", "Commit", "Lock", "Network"] as const;
export type WaitClass = (typeof WAIT_CLASSES)[number];
export const CORES = 32;
export const SAMPLE_SECONDS = 15;

const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
/** Stable pseudo-random number from 0 to 1. */
export const rnd = (key: string) => {
  let t = (hash(key) + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = <T,>(list: readonly T[], key: string) => list[Math.floor(rnd(key) * list.length)];
const wave = (key: string, i: number, base: number, swing: number, noise: number) => {
  const p = rnd(key) * 6.28;
  return Math.max(0, base + swing * (Math.sin(i / 23 + p) * 0.6 + Math.sin(i / 7.3 + p * 2) * 0.25) + (rnd(`${key}:${i}`) - 0.5) * noise * 0.55);
};

export const TREE: { group: string; items: { name: string; tone: Tone }[] }[] = [
  { group: "Production", items: [["ERP-PROD-01", "critical"], ["ERP-PROD-02", "ok"], ["CRM-PROD-01", "ok"], ["CRM-PROD-02", "ok"], ["HCM-PROD-01", "warning"], ["BILL-PROD-01", "ok"], ["BILL-PROD-02", "ok"], ["DWH-PROD-01", "warning"], ["DWH-PROD-02", "ok"], ["AUTH-PROD-01", "ok"]] },
  { group: "Disaster recovery", items: [["ERP-DR-01", "ok"], ["CRM-DR-01", "ok"], ["HCM-DR-01", "ok"], ["BILL-DR-01", "warning"], ["DWH-DR-01", "ok"]] },
  { group: "Staging", items: [["ERP-STG-01", "ok"], ["CRM-STG-01", "ok"], ["HCM-STG-01", "ok"], ["BILL-STG-01", "ok"], ["DWH-STG-01", "critical"]] },
  { group: "Development", items: [["ERP-DEV-01", "ok"], ["ERP-DEV-02", "ok"], ["CRM-DEV-01", "ok"], ["HCM-DEV-01", "ok"], ["BILL-DEV-01", "ok"], ["DWH-DEV-01", "ok"], ["SANDBOX-01", "ok"], ["SANDBOX-02", "ok"]] },
].map((g) => ({ group: g.group, items: g.items.map(([name, tone]) => ({ name, tone: tone as Tone })) }));
export const toneOf = (target: string) => TREE.flatMap((g) => g.items).find((i) => i.name === target)!.tone;

const WAITS: { event: string; cls: WaitClass }[] = [
  { event: "on cpu", cls: "CPU" }, { event: "data file random read", cls: "User I/O" }, { event: "data file scattered read", cls: "User I/O" },
  { event: "direct path read temp", cls: "User I/O" }, { event: "log file sync", cls: "Commit" }, { event: "row lock contention", cls: "Lock" },
  { event: "index block split", cls: "Lock" }, { event: "client message", cls: "Network" }, { event: "dblink round trip", cls: "Network" },
  { event: "direct path write temp", cls: "User I/O" }, { event: "large object read", cls: "User I/O" }, { event: "log buffer space", cls: "Commit" }, { event: "standby acknowledge", cls: "Commit" },
  { event: "table lock contention", cls: "Lock" }, { event: "sequence cache wait", cls: "Lock" }, { event: "client more data", cls: "Network" },
  { event: "buffer busy wait", cls: "User I/O" }, { event: "temp file write", cls: "User I/O" }, { event: "redo synch wait", cls: "Commit" }, { event: "network send", cls: "Network" },
];
const USERS = ["ERP_APP", "ERP_BATCH", "GL_POST", "AP_USER", "AR_USER", "INV_SVC", "REPORT_RO", "ETL_LOAD", "HR_APP", "MONITOR"];
const PROGRAMS = ["erp-web", "erp-worker", "gl-poster", "report-srv", "etl-runner", "psql", "jdbc-pool", "inv-sync"];
const MODULES = ["GL.Journal", "AP.Invoice", "AR.Receipt", "INV.Onhand", "PO.Approve", "FA.Depr", "HR.Payroll", "RPT.Aging", "ETL.Orders"];
const VERBS = ["SELECT gl_balances", "UPDATE inv_onhand", "INSERT ap_invoice_lines", "SELECT ar_aging_v", "MERGE stg_orders", "SELECT po_headers JOIN po_lines", "DELETE wf_queue", "UPDATE gl_period_status", "SELECT hr_payroll_run", "INSERT audit_trail", "SELECT inv_txn_hist", "UPDATE ar_receipts", "SELECT fa_deprn_detail", "CALL post_journals()", "SELECT wf_item_status", "UPDATE po_approval", "SELECT po_vendors", "MERGE gl_interface", "DELETE audit_stage", "SELECT ap_holds"];
const sqlId = (key: string) => Array.from({ length: 13 }, (_, i) => "0123456789abcdfghjkmnpqrstuvwxyz"[Math.floor(rnd(`${key}#${i}`) * 32)]).join("");

export function load(target: string, tick: number, samples: number) {
  const size = target.includes("PROD") ? 1 : target.includes("DR") ? 0.45 : 0.25;
  const at = (fn: (i: number) => number) => Array.from({ length: samples }, (_, k) => fn(tick + 1000 - samples + 1 + k));
  const series = (key: string, base: number, swing: number, noise: number) => at((i) => wave(target + key, i, base, swing, noise));

  const bases: Record<WaitClass, [number, number, number]> = { CPU: [11, 6, 2.5], "User I/O": [7, 5, 2], Commit: [2.6, 1.6, 1], Lock: [2, 2.4, 1.2], Network: [1.3, 0.8, 0.6] };
  const activity = WAIT_CLASSES.map((name) => ({ name, values: series(name, ...(bases[name].map((v) => v * size) as [number, number, number])) }));
  const now = activity.map((s) => Math.round(s.values[samples - 1]));
  const read = series("read", 620 * size, 380 * size, 160 * size);
  const write = series("write", 240 * size, 150 * size, 90 * size);
  const p95 = series("p95", 7.5, 4, 2);
  const tps = series("tps", 1450 * size, 700 * size, 260 * size);
  const cpu = series("cpu%", 58 * (size + 0.2), 24 * size, 9).map((v) => Math.min(99, v));

  const active = now.flatMap((n, c) => Array<WaitClass>(n).fill(WAIT_CLASSES[c]));
  const total = Math.max(active.length + 12, Math.round(118 * size));
  const sessions = Array.from({ length: total }, (_, i) => {
    const k = `${target}s${i}`;
    const cls = active[i];
    const wait = cls ? pick(WAITS.filter((w) => w.cls === cls), k + "w").event : "idle";
    const secs = Math.floor(rnd(k + "t") ** 3 * (cls ? 900 : 7200));
    return {
      sid: 100 + Math.floor(rnd(k + "sid") * 40) + i * 41, serial: 1000 + Math.floor(rnd(k + "ser") * 60000), user: pick(USERS, k + "u"),
      status: cls === "Lock" ? "BLOCKED" : cls ? "ACTIVE" : "INACTIVE", program: pick(PROGRAMS, k + "p"), machine: `app-${String(1 + Math.floor(rnd(k + "m") * 24)).padStart(2, "0")}.corp`,
      module: pick(MODULES, k + "mo"), sql: cls ? sqlId(`${target}q${Math.floor(rnd(k + "q") * 16)}`) : "", wait, cls: cls ?? "", secs,
      cpu: cls === "CPU" ? 20 + rnd(k + tick) * 78 : cls ? rnd(k + tick) * 12 : 0, reads: Math.floor(rnd(k + "r") ** 3 * 4.2e6), phys: Math.floor(rnd(k + "ph") ** 4 * 380000), mem: 2 + rnd(k + "pga") ** 3 * 420,
    };
  });

  const topSql = VERBS.map((text, i) => {
    const k = `${target}q${i}`;
    const load = (0.35 + rnd(k)) * Math.exp(-i / 5) * 100;
    const avg = 0.004 + rnd(k + "e") ** 4 * 14;
    return { id: sqlId(k), text, load, avg, execs: Math.ceil((load * 90) / avg), rows: Math.floor(rnd(k + "ro") ** 2 * 900000), cls: pick(WAIT_CLASSES, k + "c"), change: rnd(k + "ch") < 0.2 };
  });
  const sumLoad = topSql.reduce((s, q) => s + q.load, 0);
  topSql.forEach((q) => (q.load = (q.load / sumLoad) * 100));
  topSql.sort((a, b) => b.load - a.load);

  const waits = WAITS.map((w) => {
    const share = activity.find((s) => s.name === w.cls)!.values.reduce((a, b) => a + b, 0);
    const time = share * SAMPLE_SECONDS * (0.4 + rnd(target + w.event)) / WAITS.filter((x) => x.cls === w.cls).length;
    const avg = w.cls === "CPU" ? null : 0.2 + rnd(target + w.event + "a") ** 2 * 38;
    return { ...w, time, avg, waits: avg === null ? null : Math.round((time * 1000) / avg) };
  }).sort((a, b) => b.time - a.time);
  const waitTotal = waits.reduce((s, w) => s + w.time, 0);

  const hosts = Array.from({ length: 8 }, (_, i) => {
    const k = `${target}h${i}`;
    const trend = Array.from({ length: 30 }, (_, j) => Math.min(99, wave(k, tick + j, 28 + rnd(k + "b") * 50, 22, 10)));
    return { name: `${target.split("-")[0].toLowerCase()}-node-${String(i + 1).padStart(2, "0")}`, trend, cpu: trend[29], mem: 38 + rnd(k + "m") * 55, load: trend[29] / 100 * CORES * 1.1, net: rnd(k + "n") * 940, disk: 0.3 + rnd(k + "d") ** 2 * 18 };
  });
  const tone = toneOf(target);
  const top = tone === "ok" ? 57 : 68;
  const spaces = ["SYSTEM", "SYSAUX", "TEMP", "UNDO", "GL_DATA", "GL_INDEX", "AP_DATA", "AR_DATA", "INV_DATA", "INV_INDEX", "HR_DATA", "WF_DATA", "AUDIT", "STAGING"].map((name) => {
    const k = target + name;
    const sizeGb = Math.round(24 + rnd(k) ** 2 * 1900 * size);
    const pct = tone === "critical" && name === "GL_INDEX" ? 97.4 : 22 + rnd(k + "p") * top;
    return { name, size: sizeGb, used: (sizeGb * pct) / 100, pct, growth: rnd(k + "g") ** 2 * 9, days: pct > 60 ? Math.round((100 - pct) / (0.05 + rnd(k + "g") ** 2)) : null };
  }).sort((a, b) => b.pct - a.pct);
  const groups = ["DATA", "RECO", "REDO", "FLASH", "ARCH", "BACKUP"].map((name) => ({ name, total: [48, 24, 4, 12, 16, 96][["DATA", "RECO", "REDO", "FLASH", "ARCH", "BACKUP"].indexOf(name)], pct: 30 + rnd(target + name + "dg") * 62, disks: 6 + Math.floor(rnd(target + name) * 18) }));

  const waiting = sessions.filter((s) => s.status === "BLOCKED").length;
  const alerts: { tone: Tone; at: string; text: string }[] = [
    ...(tone === "critical" ? [
      { tone: "critical" as const, at: "09:41", text: `${spaces[0].name} is ${spaces[0].pct.toFixed(1)}% full` },
      { tone: "critical" as const, at: "09:38", text: `${waiting} sessions blocked by a lock` },
    ] : []),
    ...(tone !== "ok" ? [
      { tone: "warning" as const, at: "09:33", text: "Commit latency p95 over 20 ms" },
      { tone: "warning" as const, at: "09:12", text: `Host ${hosts[2].name} memory pressure` },
      { tone: "warning" as const, at: "08:57", text: "Standby apply lag 42 s" },
    ] : []),
    { tone: "warning", at: "08:20", text: `Plan changed for SQL ${topSql[2].id}` },
    { tone: "ok", at: "07:58", text: "Listener restarted, all services up" },
    { tone: "ok", at: "06:30", text: "Statistics gathered, 412 objects" },
    { tone: "ok", at: "05:02", text: "Incremental backup verified" },
    { tone: "ok", at: "04:10", text: "Archive log purge, 86 GB freed" },
    { tone: "ok", at: "03:44", text: "Index GL_BAL_N3 rebuilt online" },
    { tone: "ok", at: "03:20", text: "Standby switchover test passed" },
    { tone: "ok", at: "02:51", text: "Redo log group 4 resized" },
    { tone: "ok", at: "02:15", text: "Patch readiness check passed" },
    { tone: "ok", at: "01:40", text: "Password rotated for ETL_LOAD" },
    { tone: "ok", at: "00:30", text: "Audit trail archived, 12 GB" },
    { tone: "ok", at: "00:05", text: "Daily health check passed" },
    { tone: "ok", at: "00:04", text: "Listener log rotated" },
    { tone: "ok", at: "00:03", text: "Certificate check, 41 days left" },
    { tone: "ok", at: "00:02", text: "Optimizer statistics locked, 3 tables" },
    { tone: "ok", at: "00:01", text: "Control file backup verified" },
  ];
  const jobs = [["GL_POST_DAILY", "RUNNING"], ["AR_AGING_RPT", "RUNNING"], ["STATS_GATHER", "DONE"], ["ETL_ORDERS", tone === "ok" ? "DONE" : "FAILED"], ["BACKUP_INCR", "DONE"], ["AUDIT_PURGE", "WAITING"], ["INV_RECON", "WAITING"], ["WF_CLEANUP", "DONE"], ["INDEX_REBUILD", "WAITING"]].map(([name, state], i) => ({ name, state, i, mins: Math.floor(1 + rnd(target + name) * 88) }))
    .map(({ i, ...j }) => { const at = j.state === "RUNNING" ? 9 * 60 + 42 - j.mins : (j.state === "WAITING" ? 13 * 60 : 60) + i * 47; return { ...j, start: `${String(Math.floor(at / 60)).padStart(2, "0")}:${String(at % 60).padStart(2, "0")}` }; });

  return { activity, read, write, p95, tps, cpu, sessions, topSql, waits: waits.map((w) => ({ ...w, pct: (w.time / waitTotal) * 100 })), hosts, spaces, groups, alerts, jobs };
}
export type Data = ReturnType<typeof load>;

export const PARAMETERS = [["buffer_cache_size", "96 GB", "32 GB", "yes"], ["shared_pool_size", "24 GB", "8 GB", "yes"], ["max_connections", "1200", "500", "no"], ["parallel_workers", "64", "16", "yes"], ["log_buffer", "256 MB", "64 MB", "no"], ["undo_retention", "10800 s", "900 s", "yes"], ["optimizer_mode", "ALL_ROWS", "ALL_ROWS", "yes"], ["commit_wait", "on", "on", "yes"], ["archive_lag_target", "900 s", "0 s", "yes"], ["sort_area_size", "512 MB", "64 MB", "yes"], ["deadlock_timeout", "1 s", "1 s", "yes"], ["statement_timeout", "0", "0", "yes"], ["encryption_at_rest", "on", "off", "no"], ["audit_level", "extended", "none", "no"]];
