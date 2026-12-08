import { useEffect, useState } from "react";
import { fetchRegistrations, type Registration } from "../api";

const fields: { key: keyof Registration; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "track", label: "Learning track" },
  { key: "experience", label: "Experience" },
  { key: "registeredAt", label: "Registered at" },
];

function Icon({
  name,
  className = "",
}: {
  name: "dashboard" | "users" | "refresh" | "download" | "search";
  className?: string;
}) {
  const paths = {
    dashboard: (
      <>
        <rect x="4" y="4" width="6" height="6" rx="1" />
        <rect x="14" y="4" width="6" height="6" rx="1" />
        <rect x="4" y="14" width="6" height="6" rx="1" />
        <rect x="14" y="14" width="6" height="6" rx="1" />
      </>
    ),
    users: (
      <>
        <path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20" />
        <circle cx="10" cy="7" r="3" />
        <path d="M17 11a3 3 0 1 0-1.1-5.8M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.4" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 11a8 8 0 0 0-14.8-4L3 10" />
        <path d="M3 5v5h5M4 13a8 8 0 0 0 14.8 4L21 14" />
        <path d="M21 19v-5h-5" />
      </>
    ),
    download: (
      <>
        <path d="M12 3v12m0 0 4-4m-4 4-4-4" />
        <path d="M5 20h14" />
      </>
    ),
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 5 5" />
      </>
    ),
  };
  return (
    <svg
      className={`h-4 w-4 shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function downloadCsv(rows: Registration[], selected: (keyof Registration)[]) {
  const toCell = (value: string) => {
    const safeValue = /^[\u0000-\u0020\uFEFF]*[=+\-@]/.test(value) ? `'${value}` : value;
    return `"${safeValue.replace(/"/g, '""')}"`;
  };
  const csv = [
    selected.map((key) => fields.find((field) => field.key === key)?.label || key),
    ...rows.map((row) =>
      selected.map((key) =>
        key === "registeredAt" ? new Date(row[key]).toLocaleString() : row[key],
      ),
    ),
  ]
    .map((row) => row.map((value) => toCell(String(value))).join(","))
    .join("\n");
  const link = document.createElement("a");
  const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
  link.href = url;
  link.download = `skillforge-learners-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function AdminPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All tracks");
  const [experienceFilter, setExperienceFilter] = useState("All experience levels");
  const [pageSize, setPageSize] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [exportOpen, setExportOpen] = useState(false);
  const [selected, setSelected] = useState<(keyof Registration)[]>(
    fields.map((field) => field.key),
  );
  const learnersPage = window.location.pathname === "/admin/learners";
  const [error, setError] = useState("");
  const token = sessionStorage.getItem("skillforge-admin-token");
  async function refresh() {
    if (!token) {
      window.location.href = "/admin/login";
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await fetchRegistrations(token);
      setRegistrations(result.registrations);
      setLastUpdated(new Date());
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Unable to load registrations.",
      );
      if (requestError instanceof Error && requestError.message.includes("Session expired")) {
        sessionStorage.removeItem("skillforge-admin-token");
        window.location.href = "/admin/login";
      }
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  const tracks = [...new Set(registrations.map((item) => item.track))];
  const experiences = [...new Set(registrations.map((item) => item.experience).filter(Boolean))];
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = registrations.filter((item) => {
    const searchable =
      `${item.name} ${item.email} ${item.track} ${item.experience} ${new Date(item.registeredAt).toLocaleDateString()}`.toLowerCase();
    return (
      (!normalizedQuery || searchable.includes(normalizedQuery)) &&
      (filter === "All tracks" || item.track === filter) &&
      (experienceFilter === "All experience levels" || item.experience === experienceFilter)
    );
  });
  const hasFilters =
    Boolean(normalizedQuery) ||
    filter !== "All tracks" ||
    experienceFilter !== "All experience levels";
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visiblePage = Math.min(currentPage, pageCount);
  const pageRows = filtered.slice((visiblePage - 1) * pageSize, visiblePage * pageSize);
  const firstVisible = filtered.length ? (visiblePage - 1) * pageSize + 1 : 0;
  const lastVisible = Math.min(visiblePage * pageSize, filtered.length);
  function clearFilters() {
    setQuery("");
    setFilter("All tracks");
    setExperienceFilter("All experience levels");
    setCurrentPage(1);
  }
  const trackSummary = tracks
    .map((track) => ({
      track,
      count: registrations.filter((item) => item.track === track).length,
    }))
    .sort((a, b) => b.count - a.count);
  const recentDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - 6 + index);
    return {
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      count: registrations.filter((item) => {
        const created = new Date(item.registeredAt);
        created.setHours(0, 0, 0, 0);
        return created.getTime() === date.getTime();
      }).length,
    };
  });
  const maxRecent = Math.max(...recentDays.map((day) => day.count), 1);
  return (
    <div className="h-screen overflow-hidden bg-[#f4f7fc] text-[#182338]">
      <div className="flex h-full w-full">
        <aside className="hidden h-screen w-64 shrink-0 flex-col bg-[#092b79] px-5 py-7 text-white md:flex">
          <a href="/" className="px-3 text-xl font-semibold">
            Skill Forge
          </a>
          <p className="px-3 pt-1 text-xs text-[#a7c5ff]">ADMIN WORKSPACE</p>
          <nav className="mt-10 space-y-2">
            <a
              href="/admin"
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm ${!learnersPage ? "bg-white/15 font-medium" : "text-[#c8dcff]"}`}
            >
              <Icon name="dashboard" /> Overview
            </a>
            <a
              href="/admin/learners"
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm ${learnersPage ? "bg-white/15 font-medium" : "text-[#c8dcff]"}`}
            >
              <Icon name="users" /> Learners
            </a>
          </nav>
          <a href="/" className="mt-5 px-3 text-sm text-[#c8dcff]">
            ← Back to site
          </a>
        </aside>
        <main className="min-w-0 flex-1 overflow-y-auto px-4 py-5 sm:px-7 md:px-10 md:py-8">
          <div className="mx-auto w-full">
            <div className="mb-6 flex items-center justify-between md:hidden">
              <a href="/" className="font-semibold text-[#1455c7]">
                Skill Forge
              </a>
              <a href="/" className="text-sm text-[#1455c7]">
                ← Back
              </a>
            </div>
            <p className="text-sm text-[#626167]">
              Workspace / {learnersPage ? "Learners" : "Overview"}
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-[-1px] md:text-4xl">
              {learnersPage ? "Learner directory." : "Good morning, admin."}
            </h1>
            <p className="mt-2 text-sm text-[#626167]">
              {learnersPage
                ? "Search, filter, and export your registration data."
                : "Here’s what’s happening with your learning community."}
            </p>
            <p className="mt-2 text-xs text-[#626167]">
              {lastUpdated
                ? `Last refreshed ${lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                : "Registration data has not been loaded yet."}
            </p>
            <section
              id="dashboard"
              className="mt-7 rounded-[26px] border border-[#dce5f5] bg-[#f7faff] p-5 shadow-[0_20px_60px_-30px_#001641] md:p-8"
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold tracking-[1.5px] text-[#1455c7]">
                    ADMIN DASHBOARD
                  </p>
                  <h2 className="mt-2 text-3xl font-medium">
                    {learnersPage ? "Your learner list." : "Community overview."}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => void refresh()}
                    disabled={loading}
                    className="flex min-h-11 items-center gap-2 rounded-lg border border-[#b9d2ff] bg-white px-4 text-sm font-medium text-[#1455c7] disabled:cursor-wait disabled:opacity-60"
                  >
                    <Icon name="refresh" /> {loading ? "Loading…" : "Refresh"}
                  </button>
                  <button
                    onClick={() => setExportOpen(true)}
                    disabled={!filtered.length || loading}
                    className="flex min-h-11 items-center gap-2 rounded-lg bg-[#1466ff] px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Icon name="download" /> Export CSV ({filtered.length})
                  </button>
                </div>
              </div>
              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-[#dce5f5] bg-white p-4">
                  <p className="text-xs text-[#626167]">Total learners</p>
                  <p className="mt-1 text-2xl font-semibold">{registrations.length}</p>
                </div>
                <div className="rounded-xl border border-[#dce5f5] bg-white p-4">
                  <p className="text-xs text-[#626167]">Learning paths</p>
                  <p className="mt-1 text-2xl font-semibold">{tracks.length}</p>
                </div>
                <div className="rounded-xl border border-[#dce5f5] bg-white p-4">
                  <p className="text-xs text-[#626167]">Showing</p>
                  <p className="mt-1 text-2xl font-semibold">{filtered.length}</p>
                </div>
              </div>
              {!learnersPage && (
                <div className="mt-6 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
                  <section className="rounded-xl border border-[#dce5f5] bg-white p-5">
                    <h3 className="font-semibold">Registration activity</h3>
                    <p className="mt-1 text-xs text-[#626167]">New learners over the last 7 days</p>
                    <div className="mt-6 flex h-40 items-end gap-2 sm:gap-4">
                      {recentDays.map((day) => (
                        <div
                          key={day.label}
                          className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                        >
                          <span className="text-xs font-semibold text-[#1455c7]">
                            {day.count || ""}
                          </span>
                          <div
                            className="w-full rounded-t-md bg-[#1466ff]"
                            style={{
                              height: `${Math.max((day.count / maxRecent) * 100, day.count ? 12 : 3)}%`,
                            }}
                          />
                          <span className="text-xs text-[#626167]">{day.label}</span>
                        </div>
                      ))}
                    </div>
                  </section>
                  <section className="rounded-xl border border-[#dce5f5] bg-white p-5">
                    <h3 className="font-semibold">Popular paths</h3>
                    <p className="mt-1 text-xs text-[#626167]">Learner interest by track</p>
                    <div className="mt-5 space-y-4">
                      {trackSummary.length ? (
                        trackSummary.map((item) => (
                          <div key={item.track}>
                            <div className="mb-1 flex justify-between gap-3 text-xs">
                              <span className="truncate">{item.track}</span>
                              <span className="font-semibold text-[#1455c7]">{item.count}</span>
                            </div>
                            <div className="h-2 rounded-full bg-[#edf4ff]">
                              <div
                                className="h-2 rounded-full bg-[#7daeff]"
                                style={{
                                  width: `${(item.count / registrations.length) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-[#626167]">No registration data yet.</p>
                      )}
                    </div>
                  </section>
                </div>
              )}
              {learnersPage && (
                <>
                  <div className="mt-6 flex flex-col gap-3 md:flex-row">
                    <label className="relative flex-1">
                      <Icon
                        name="search"
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#626167]"
                      />
                      <input
                        value={query}
                        onChange={(event) => {
                          setQuery(event.target.value);
                          setCurrentPage(1);
                        }}
                        placeholder="Search name, email, path, or experience"
                        aria-label="Search all learner fields"
                        className="min-h-11 w-full rounded-lg border border-[#dce5f5] bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-[#1466ff]"
                      />
                    </label>
                    <select
                      value={filter}
                      onChange={(event) => {
                        setFilter(event.target.value);
                        setCurrentPage(1);
                      }}
                      aria-label="Filter by learning track"
                      className="min-h-11 rounded-lg border border-[#dce5f5] bg-white px-3 text-sm"
                    >
                      <option>All tracks</option>
                      {tracks.map((track) => (
                        <option key={track}>{track}</option>
                      ))}
                    </select>
                    <select
                      value={experienceFilter}
                      onChange={(event) => {
                        setExperienceFilter(event.target.value);
                        setCurrentPage(1);
                      }}
                      aria-label="Filter by experience level"
                      className="min-h-11 rounded-lg border border-[#dce5f5] bg-white px-3 text-sm"
                    >
                      <option>All experience levels</option>
                      {experiences.map((experience) => (
                        <option key={experience}>{experience}</option>
                      ))}
                    </select>
                    {hasFilters && (
                      <button
                        onClick={clearFilters}
                        className="min-h-11 rounded-lg border border-[#dce5f5] bg-white px-3 text-sm text-[#1455c7]"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                  <p className="mt-3 text-xs text-[#626167]" role="status" aria-live="polite">
                    {loading
                      ? "Loading learner records…"
                      : `Showing ${firstVisible}–${lastVisible} of ${filtered.length} matching learners (${registrations.length} total)`}
                  </p>
                  <div className="mt-3 max-h-[520px] overflow-auto rounded-xl border border-[#dce5f5] bg-white">
                    <table className="w-full min-w-[720px] text-left text-sm">
                      <thead className="border-b border-[#dce5f5] bg-[#edf4ff] text-xs text-[#626167]">
                        <tr>
                          {["Learner", "Email", "Learning path", "Experience", "Registered"].map(
                            (label) => (
                              <th key={label} className="px-4 py-3 font-semibold">
                                {label}
                              </th>
                            ),
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {pageRows.map((item) => (
                          <tr key={item.id} className="border-b border-[#eeecf0]">
                            <td className="px-4 py-3 font-medium">{item.name}</td>
                            <td className="px-4 py-3 text-[#626167]">{item.email}</td>
                            <td className="px-4 py-3">{item.track}</td>
                            <td className="px-4 py-3 text-[#626167]">{item.experience}</td>
                            <td className="px-4 py-3 text-[#626167]">
                              {new Date(item.registeredAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {!loading && !error && !filtered.length && (
                      <p className="p-8 text-center text-sm text-[#626167]">
                        No registrations match your filters.
                      </p>
                    )}
                    {!loading && error && !registrations.length && (
                      <p className="p-8 text-center text-sm text-[#626167]">
                        Registration data couldn’t be loaded. Try refreshing.
                      </p>
                    )}
                    {loading && (
                      <p className="p-8 text-center text-sm text-[#626167]">
                        Loading learner records…
                      </p>
                    )}
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-2 text-xs text-[#626167]">
                      Rows per page
                      <select
                        value={pageSize}
                        onChange={(event) => {
                          setPageSize(Number(event.target.value));
                          setCurrentPage(1);
                        }}
                        className="min-h-9 rounded-lg border border-[#dce5f5] bg-white px-2 text-sm text-[#182338]"
                      >
                        {[25, 50, 100].map((size) => (
                          <option key={size} value={size}>
                            {size}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCurrentPage(Math.max(1, visiblePage - 1))}
                        disabled={visiblePage <= 1 || loading}
                        className="min-h-9 rounded-lg border border-[#dce5f5] bg-white px-3 text-sm disabled:opacity-50"
                      >
                        Previous
                      </button>
                      <span className="text-xs text-[#626167]" aria-live="polite">
                        Page {visiblePage} of {pageCount}
                      </span>
                      <button
                        onClick={() => setCurrentPage(Math.min(pageCount, visiblePage + 1))}
                        disabled={visiblePage >= pageCount || loading}
                        className="min-h-9 rounded-lg border border-[#dce5f5] bg-white px-3 text-sm disabled:opacity-50"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </>
              )}
              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700"
                >
                  {error}
                </p>
              )}
              <p className="mt-4 text-xs leading-5 text-[#626167]">
                Registrations are loaded securely from Supabase through the authenticated API.
              </p>
            </section>
          </div>
        </main>
      </div>
      {exportOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#071b4b]/50 p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h3 id="export-title" className="text-2xl font-semibold">
              Choose what to export
            </h3>
            <p className="mt-2 text-sm text-[#626167]">
              Select columns for {filtered.length} matching learner records.
            </p>
            <div className="mt-5 space-y-2">
              {fields.map((field) => (
                <label
                  key={field.key}
                  className="flex min-h-11 items-center gap-3 rounded-lg border border-[#dce5f5] px-3 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(field.key)}
                    onChange={() =>
                      setSelected((current) =>
                        current.includes(field.key)
                          ? current.filter((key) => key !== field.key)
                          : [...current, field.key],
                      )
                    }
                    className="h-4 w-4 accent-[#1466ff]"
                  />
                  {field.label}
                </label>
              ))}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setExportOpen(false)}
                className="min-h-11 rounded-lg border border-[#dce5f5] px-4 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  downloadCsv(filtered, selected);
                  setExportOpen(false);
                }}
                disabled={!selected.length}
                className="min-h-11 rounded-lg bg-[#1466ff] px-4 text-sm font-semibold text-white disabled:opacity-50"
              >
                Download CSV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
