// One log entry, opened up: the raw facts a networking report asks for —
// record id, user id, exact timestamp, originating IP, the browser's user
// agent string and the origin the request came from.
function exactStamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export default function AccessLogDetails({ entry }) {
  const rows = [
    ["Log ID", entry.id],
    ["User ID", entry.user_id || "—"],
    ["Timestamp", exactStamp(entry.created_date)],
    ["IP address", entry.ip_address || "unknown"],
    ["User agent", entry.device || "unknown"],
    ["Origin", entry.origin || "—"],
    [
      "Request",
      entry.request_method || entry.request_path
        ? `${entry.request_method || "POST"} ${entry.request_path || "/functions/logAccess"}`
        : "—",
    ],
    ["Status", entry.status_code ? `HTTP ${entry.status_code}` : "—"],
    ["Round trip", entry.latency_ms != null ? `${entry.latency_ms} ms` : "—"],
    ["Transport", entry.protocol ? `${String(entry.protocol).toUpperCase()} · TLS` : "—"],
    ["Role", entry.role || "—"],
    ["Full description", entry.detail || "—"],
  ];

  return (
    <dl className="grid gap-x-6 gap-y-2.5 border-t border-[#3a2a24]/10 pt-3 sm:grid-cols-2">
      {rows.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#9a8271]">
            {label}
          </dt>
          <dd className="mt-0.5 break-words font-mono text-[11px] leading-relaxed text-[#5c4438]">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}