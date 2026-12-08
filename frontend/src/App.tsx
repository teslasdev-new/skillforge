import { useRef, useState } from "react";
import AdminPage from "./pages/AdminPage";
import AdminLogin from "./pages/AdminLogin";
import { ApiError, resendConfirmation, submitRegistration, type Registration } from "./api";

function readRegistrations(): Registration[] {
  return [];
}

const exportOptions: { key: keyof Registration; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "track", label: "Learning track" },
  { key: "experience", label: "Experience" },
  { key: "registeredAt", label: "Registered at" },
];

function downloadRegistrations(registrations: Registration[], fields: (keyof Registration)[]) {
  const headers = fields.map(
    (field) => exportOptions.find((option) => option.key === field)?.label || field,
  );
  const rows = registrations.map((item) =>
    fields.map((field) =>
      field === "registeredAt" ? new Date(item[field]).toLocaleString() : item[field],
    ),
  );
  const csv = [headers, ...rows]
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  link.download = `skillforge-learners-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

type Tutor = {
  name: string;
  role: string;
  area: string;
  bio: string;
  image: string | null;
  initials: string;
  tags: string[];
  color: string;
  portfolio?: string;
  social?: string;
  github?: string;
};

const tutors: Tutor[] = [
  {
    name: "Paul Olawole",
    role: "Senior Software Engineer",
    area: "SOFTWARE DEVELOPMENT",
    bio: "With over six years building software, I help learners understand how frontend interfaces and backend services work together. We’ll turn ideas into complete, practical applications using modern web tools.",
    image: "/images/mentor-paul-olawole.jpg",
    initials: "PO",
    tags: ["Frontend", "Backend"],
    color: "#171717",
    portfolio: "https://teslasdev.com",
    social: "https://linkedin.com/in/teslasdev",
    github: "https://github.com/teslasdev",
  },
  {
    name: "Godswill Umosekhaimhe",
    role: "No-code Web Designer & Social Media Marketer",
    area: "WEB DESIGN & SOCIAL MEDIA",
    bio: "Learn to plan and create polished no-code websites that help businesses show up confidently online. We’ll also explore social content and practical marketing strategies that help the right audience discover your work.",
    image: "/images/mentor-godswill-umosekhaimhe.jpg",
    initials: "GU",
    tags: ["No-code websites", "Social media"],
    color: "#242124",
    portfolio: "https://v0-gwe-agency-website.vercel.app",
    social: "https://www.linkedin.com/in/godswill-umosekhaimhe-8036b4446",
  },
  {
    name: "Rayesomo Ayodimeji",
    role: "Graphic Designer",
    area: "GRAPHIC DESIGN",
    bio: "Build a strong visual voice through thoughtful graphic design. Explore how to turn ideas into clear, engaging creative work and develop a portfolio that showcases your style.",
    image: "/images/mentor-rayesomo-ayodimeji.png",
    initials: "RA",
    tags: ["Visual design", "Creative"],
    color: "#3d075d",
    portfolio: "https://radportfolio.vercel.app/",
    social: "https://www.linkedin.com/in/rayesomo-ayodimeji",
  },
  {
    name: "Adepitan Prosper",
    role: "AI Video Editor",
    area: "AI VIDEO EDITING",
    bio: "Explore AI-powered video editing workflows and learn how to shape raw ideas into polished video content with modern creative tools.",
    image: "/images/mentor-adepitan-prosper.png",
    initials: "AP",
    tags: ["AI video", "Editing"],
    color: "#171717",
    portfolio: "https://logicprime.bubbleapps.io/version-test",
    social: "https://www.linkedin.com/in/adepitan-prosper-588716366",
  },
  {
    name: "Akinniyi Anuoluwa",
    role: "Data Analyst",
    area: "DATA ANALYSIS",
    bio: "Build practical data analysis skills and learn how to turn datasets into clear insights that support better decisions.",
    image: "/images/mentor-akinniyi-anuoluwa.jpeg",
    initials: "AA",
    tags: ["Data analysis", "Insights"],
    color: "#e52b80",
  },
  {
    name: "Samuel Adepoju",
    role: "Product Designer",
    area: "PRODUCT DESIGN",
    bio: "Learn to shape useful, intuitive digital experiences, from understanding user needs to crafting polished product interfaces.",
    image: "/images/mentor-samuel-adepoju.jpeg",
    initials: "SA",
    tags: ["Product design", "UX/UI"],
    color: "#1466ff",
    portfolio: "https://samueloa.vercel.app/",
  },
  {
    name: "Tomiwa Monehin",
    role: "DevOps Engineer",
    area: "DEVOPS",
    bio: "Learn practical DevOps workflows for building, deploying, and maintaining reliable software, with an emphasis on automation and cloud tooling.",
    image: "/images/mentor-tomiwa-monehin.jpeg",
    initials: "TM",
    tags: ["DevOps", "Cloud & automation"],
    color: "#49382d",
  },
];

function Icon({ name, className = "" }: { name: string; className?: string }) {
  const paths: Record<string, React.ReactNode> = {
    arrow: (
      <>
        <path d="M4 12h15M13 5l7 7-7 7" />
      </>
    ),
    chevron: <path d="m9 5 7 7-7 7" />,
    check: <path d="m5 12 4 4L19 6" />,
    external: (
      <>
        <path d="M14 3h7v7M21 3l-11 11" />
        <path d="M10 3H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-6" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="4" ry="9" />
        <path d="M3 12h18" />
      </>
    ),
    star: (
      <>
        <path d="m12 2 2.8 6.2 6.7.8-5 4.6 1.4 6.8-5.9-3.5-5.9 3.5 1.4-6.8L2.5 9l6.7-.8Z" />
      </>
    ),
    message: (
      <>
        <path d="M21 11.5a9 9 0 0 1-13.5 7.8L3 21l1.7-4.5A9 9 0 1 1 21 11.5Z" />
        <path d="M8 8c0 4 4 7 7 7l2-2-3-2-1 1-2-2 1-1-2-3Z" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="3" />
        <path d="M8 10V6a4 4 0 0 1 8 0v4m-4 5v2" />
      </>
    ),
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
    chart: (
      <>
        <path d="M4 19V5M4 19h16" />
        <path d="m7 15 3-4 3 2 5-7" />
      </>
    ),
    download: (
      <>
        <path d="M12 3v12m0 0 4-4m-4 4-4-4" />
        <path d="M5 20h14" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 11a8 8 0 0 0-14.8-4L3 10" />
        <path d="M3 5v5h5M4 13a8 8 0 0 0 14.8 4L21 14" />
        <path d="M21 19v-5h-5" />
      </>
    ),
    search: (
      <>
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 5 5" />
      </>
    ),
    arrowBack: (
      <>
        <path d="M19 12H5m7 7-7-7 7-7" />
      </>
    ),
  };
  return (
    <svg
      className={`h-5 w-5 shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.arrow}
    </svg>
  );
}

function Portrait({
  image,
  name,
  initials,
  className = "",
}: {
  image: string | null;
  name: string;
  initials: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return !image || failed ? (
    <svg viewBox="0 0 400 440" role="img" aria-label={name} className={className}>
      <rect width="400" height="440" fill="#c6c4dc" />
      <circle cx="200" cy="160" r="80" fill="#9994b1" />
      <ellipse cx="200" cy="430" rx="155" ry="170" fill="#9994b1" />
      <text x="200" y="400" textAnchor="middle" fill="#292335" fontSize="42">
        {initials}
      </text>
    </svg>
  ) : (
    <img src={image} alt={name} onError={() => setFailed(true)} className={className} />
  );
}

function AdminDashboard({
  registrations,
  onRefresh,
  showLearners = false,
}: {
  registrations: Registration[];
  onRefresh: () => void;
  showLearners?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [trackFilter, setTrackFilter] = useState("All tracks");
  const [exportOpen, setExportOpen] = useState(false);
  const [selectedFields, setSelectedFields] = useState<(keyof Registration)[]>([
    "name",
    "email",
    "track",
    "experience",
    "registeredAt",
  ]);
  const filtered = registrations.filter((item) => {
    const matchesQuery = `${item.name} ${item.email}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (trackFilter === "All tracks" || item.track === trackFilter);
  });
  const tracks = [...new Set(registrations.map((item) => item.track))];
  const trackSummary = tracks
    .map((trackName) => ({
      name: trackName,
      count: registrations.filter((item) => item.track === trackName).length,
    }))
    .sort((a, b) => b.count - a.count);
  const recentDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    return {
      label: date.toLocaleDateString(undefined, { weekday: "short" }),
      count: registrations.filter((item) => {
        const created = new Date(item.registeredAt);
        created.setHours(0, 0, 0, 0);
        return created.getTime() === date.getTime();
      }).length,
    };
  });
  const maxRecent = Math.max(...recentDays.map((item) => item.count), 1);
  return (
    <section
      id="admin-dashboard"
      className="scroll-mt-6 rounded-[26px] border border-[#dce5f5] bg-[#f7faff] p-5 shadow-[0_20px_60px_-30px_#001641] md:p-8"
    >
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[1.5px] text-[#1455c7]">ADMIN DASHBOARD</p>
          <h2 className="mt-2 text-3xl font-medium tracking-[-1px]">
            {showLearners ? "Your learner list." : "Community overview."}
          </h2>
          <p className="mt-2 text-sm text-[#626167]">
            {showLearners
              ? "Review registrations and export a clean list for follow-up or email marketing."
              : "Track registrations and understand what your learners want to study."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={onRefresh}
            className="flex min-h-11 items-center gap-2 rounded-lg border border-[#b9d2ff] bg-white px-4 text-sm font-medium text-[#1455c7]"
          >
            <Icon name="refresh" className="!h-4 !w-4" /> Refresh
          </button>
          {showLearners && (
            <button
              onClick={() => setExportOpen(true)}
              disabled={!filtered.length}
              className="flex min-h-11 items-center gap-2 rounded-lg bg-[#1466ff] px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Icon name="download" className="!h-4 !w-4" /> Export CSV ({filtered.length})
            </button>
          )}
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
          <p className="mt-1 text-xs text-[#626167]">matching current filters</p>
        </div>
      </div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="rounded-xl border border-[#dce5f5] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Registration activity</h3>
              <p className="mt-1 text-xs text-[#626167]">New learners over the last 7 days</p>
            </div>
            <span className="rounded-full bg-[#edf4ff] px-3 py-1 text-xs font-medium text-[#1455c7]">
              Live
            </span>
          </div>
          <div className="mt-6 flex h-40 items-end gap-2 sm:gap-4">
            {recentDays.map((day) => (
              <div
                key={day.label}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-xs font-semibold text-[#1455c7]">{day.count || ""}</span>
                <div
                  className="w-full rounded-t-md bg-[#1466ff] transition-all"
                  style={{
                    height: `${Math.max((day.count / maxRecent) * 100, day.count ? 12 : 3)}%`,
                  }}
                />
                <span className="text-xs text-[#626167]">{day.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-[#dce5f5] bg-white p-5">
          <h3 className="font-semibold">Popular paths</h3>
          <p className="mt-1 text-xs text-[#626167]">Learner interest by track</p>
          <div className="mt-5 space-y-4">
            {trackSummary.length ? (
              trackSummary.map((item) => (
                <div key={item.name}>
                  <div className="mb-1 flex justify-between gap-3 text-xs">
                    <span className="truncate">{item.name}</span>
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
              <p className="text-sm text-[#626167]">
                Your path breakdown will appear after the first registration.
              </p>
            )}
          </div>
        </div>
      </div>
      {showLearners && (
        <div className="mt-6 flex flex-col gap-3 md:flex-row">
          <label className="relative flex-1">
            <Icon name="search" className="absolute left-3 top-3.5 !h-4 !w-4 text-[#626167]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name or email"
              aria-label="Search learners"
              className="min-h-11 w-full rounded-lg border border-[#dce5f5] bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-[#1466ff]"
            />
          </label>
          <select
            value={trackFilter}
            onChange={(event) => setTrackFilter(event.target.value)}
            aria-label="Filter by learning track"
            className="min-h-11 rounded-lg border border-[#dce5f5] bg-white px-3 text-sm outline-none focus:border-[#1466ff]"
          >
            <option>All tracks</option>
            {tracks.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
      )}
      {showLearners && (
        <div
          id="learner-table"
          className="mt-5 max-h-[420px] overflow-auto rounded-xl border border-[#dce5f5] bg-white"
        >
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-[#dce5f5] bg-[#edf4ff] text-xs text-[#626167]">
              <tr>
                <th className="px-4 py-3 font-semibold">Learner</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Learning path</th>
                <th className="px-4 py-3 font-semibold">Experience</th>
                <th className="px-4 py-3 font-semibold">Registered</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} className="border-b border-[#eeecf0] last:border-0">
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
          {!filtered.length && (
            <p className="p-8 text-center text-sm text-[#626167]">
              No registrations match your filters yet.
            </p>
          )}
        </div>
      )}
      <p className="mt-4 text-xs leading-5 text-[#626167]">
        Data is currently stored in this browser only. Connect this dashboard to a database and add
        admin authentication before using it with real campaign data.
      </p>
      {exportOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#071b4b]/50 p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="export-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[1.5px] text-[#1455c7]">EXPORT DATA</p>
                <h3 id="export-title" className="mt-2 text-2xl font-semibold">
                  Choose what to export
                </h3>
                <p className="mt-2 text-sm text-[#626167]">
                  {filtered.length} filtered learner records will be included.
                </p>
              </div>
              <button
                onClick={() => setExportOpen(false)}
                aria-label="Close export dialog"
                className="text-2xl leading-none text-[#626167]"
              >
                ×
              </button>
            </div>
            <div className="mt-6 space-y-3">
              {exportOptions
                .filter((option) => option.key !== "id")
                .map((option) => (
                  <label
                    key={option.key}
                    className="flex min-h-11 items-center gap-3 rounded-lg border border-[#dce5f5] px-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={selectedFields.includes(option.key)}
                      onChange={() =>
                        setSelectedFields((current) =>
                          current.includes(option.key)
                            ? current.filter((field) => field !== option.key)
                            : [...current, option.key],
                        )
                      }
                      className="h-4 w-4 accent-[#1466ff]"
                    />
                    {option.label}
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
                  downloadRegistrations(filtered, selectedFields);
                  setExportOpen(false);
                }}
                disabled={!selectedFields.length}
                className="min-h-11 rounded-lg bg-[#1466ff] px-4 text-sm font-semibold text-white disabled:opacity-50"
              >
                Download CSV
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function LegacyAdminPage() {
  const [registrations, setRegistrations] = useState<Registration[]>(() => readRegistrations());
  const [lastUpdated, setLastUpdated] = useState(() => new Date());
  const learnersPage = window.location.pathname === "/admin/learners";
  function refresh() {
    setRegistrations(readRegistrations());
    setLastUpdated(new Date());
  }
  return (
    <div className="h-screen overflow-hidden bg-[#f4f7fc] text-[#182338]">
      <div className="flex h-full w-full">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-[#092b79] px-5 py-7 text-white md:flex">
          <a href="/" className="px-3 text-xl font-semibold tracking-[-0.5px]">
            Skill Forge
          </a>
          <p className="px-3 pt-1 text-xs text-[#a7c5ff]">ADMIN WORKSPACE</p>
          <nav className="mt-10 space-y-2" aria-label="Admin navigation">
            <a
              href="/admin"
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm ${!learnersPage ? "bg-white/15 font-medium" : "text-[#c8dcff] hover:bg-white/10"}`}
            >
              <Icon name="dashboard" className="!h-4 !w-4" /> Overview
            </a>
            <a
              href="/admin/learners"
              className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm ${learnersPage ? "bg-white/15 font-medium" : "text-[#c8dcff] hover:bg-white/10"}`}
            >
              <Icon name="users" className="!h-4 !w-4" /> Learners
            </a>
          </nav>
          <a href="/" className="mt-5 flex min-h-11 items-center px-3 text-sm text-[#c8dcff]">
            ← Back to site
          </a>
        </aside>
        <main className="min-w-0 flex-1 overflow-y-auto px-4 py-5 sm:px-7 md:px-10 md:py-8">
          <div className="mb-6 flex items-center justify-between md:hidden">
            <a href="/" className="font-semibold text-[#1455c7]">
              Skill Forge
            </a>
            <a href="/" className="text-sm text-[#1455c7]">
              ← Back
            </a>
          </div>
          <div id="dashboard" className="mx-auto w-full">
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
              Last refreshed{" "}
              {lastUpdated.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <div className="mx-auto mt-7 w-full">
            <AdminDashboard
              registrations={registrations}
              onRefresh={refresh}
              showLearners={learnersPage}
            />
          </div>
        </main>
      </div>
    </div>
  );
}

function App() {
  const [logoFailed, setLogoFailed] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const [submitted, setSubmitted] = useState<{
    name: string;
    track: string;
  } | null>(null);
  const [savingNote, setSavingNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [duplicateEmail, setDuplicateEmail] = useState<string | null>(null);
  const [resendStatus, setResendStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [track, setTrack] = useState("");
  const [about, setAbout] = useState(false);
  const touch = useRef<number | null>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const tutor = tutors[active];
  function changeTutor(delta: number) {
    setDirection(delta);
    setActive((previous) => (previous + delta + tutors.length) % tutors.length);
  }
  async function register(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    const data = new FormData(event.currentTarget);
    const input = {
      name: String(data.get("name")).trim(),
      email: String(data.get("email")).trim(),
      track,
      experience: String(data.get("experience")),
    };
    try {
      const { registration, emailSent } = await submitRegistration(input);
      setSubmitted(registration);
      setSavingNote(
        emailSent
          ? "You’re in. Your registration has been saved and a confirmation email is on its way."
          : "You’re in. Your registration has been saved. Email delivery is being configured.",
      );
      setTimeout(() => successRef.current?.focus(), 0);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setDuplicateEmail(input.email);
        setResendStatus("idle");
      }
      setSavingNote(
        error instanceof Error
          ? error.message
          : "We couldn’t save your registration. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }
  async function resendEmail() {
    if (!duplicateEmail) return;
    setResendStatus("sending");
    try {
      await resendConfirmation(duplicateEmail);
      setResendStatus("sent");
    } catch {
      setResendStatus("error");
    }
  }
  const focus =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1466ff] focus-visible:ring-offset-4";
  if (window.location.pathname === "/admin/login") return <AdminLogin />;
  if (window.location.pathname === "/admin/superadmin") {
    window.location.replace("/admin");
    return null;
  }
  if (window.location.pathname === "/admin" || window.location.pathname === "/admin/learners")
    return <AdminPage />;
  return (
    <div
      className={`relative isolate min-h-screen overflow-x-hidden bg-[#0b3a9d] bg-[linear-gradient(135deg,#092b79_0%,#1053d2_48%,#1466ff_78%,#093ba3_100%)] font-sans text-[#182338] selection:bg-[#c9dcff] ${motionPaused ? "[&_*]:[animation-play-state:paused]" : ""}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-48 top-24 h-[650px] w-[650px] rounded-full bg-[radial-gradient(circle,#2f83ff_0%,transparent_68%)] motion-safe:animate-[blue-drift_14s_ease-in-out_infinite_alternate]" />
        <div className="absolute -right-48 top-[450px] h-[700px] w-[700px] rounded-full border border-[#5796ff] motion-safe:animate-[blue-drift_18s_ease-in-out_infinite_alternate-reverse]" />
        <div className="absolute -right-24 top-[550px] h-[500px] w-[500px] rounded-full border border-[#5796ff]" />
        <div className="absolute left-[44%] top-48 h-16 w-16 rotate-12 rounded-2xl border border-[#77acff] bg-[#286fe5] motion-safe:animate-[blue-float_7s_ease-in-out_infinite]" />
        <div className="absolute bottom-24 left-8 h-32 w-32 rounded-full border border-[#77acff] motion-safe:animate-[blue-float_9s_ease-in-out_infinite_reverse]" />
      </div>
      <header className="relative mx-3 mt-3 flex max-w-[1434px] flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/70 bg-white px-4 py-3 shadow-[0_12px_35px_-22px_#001641] md:mx-6 md:mt-6 md:px-8 md:py-4 lg:mx-auto lg:px-10">
        <a
          href="#"
          aria-label="Skillforge with Devub home"
          className={`flex min-h-11 min-w-0 items-center ${focus}`}
        >
          {logoFailed ? (
            <svg
              viewBox="0 0 240 84"
              role="img"
              aria-label="Skillforge with Devub"
              className="h-auto w-[120px] md:w-[150px]"
            >
              <text
                x="0"
                y="35"
                fill="#1466ff"
                fontFamily="sans-serif"
                fontSize="34"
                fontWeight="700"
              >
                skillforge
              </text>
              <text
                x="0"
                y="69"
                fill="#1466ff"
                fontFamily="sans-serif"
                fontSize="28"
                fontWeight="700"
              >
                with devub
              </text>
            </svg>
          ) : (
            <img
              src="/images/skillforge-devub-logo.png"
              alt="Skillforge with Devub"
              width={1157}
              height={406}
              onError={() => setLogoFailed(true)}
              className="h-auto w-[120px] object-contain md:w-[150px]"
            />
          )}
        </a>
        <nav aria-label="Main navigation" className="flex items-center gap-5 md:gap-9">
          <button
            onClick={() => setMotionPaused((previous) => !previous)}
            aria-pressed={motionPaused}
            aria-label={motionPaused ? "Resume page animations" : "Pause page animations"}
            className={`hidden min-h-11 items-center gap-2 text-sm text-[#1455c7] lg:flex ${focus}`}
          >
            <span aria-hidden="true">{motionPaused ? "▷" : "Ⅱ"}</span>
            {motionPaused ? "Play motion" : "Pause motion"}
          </button>
          <a href="#mentors" className={`hidden min-h-11 items-center text-sm md:flex ${focus}`}>
            Meet your mentors
          </a>
          <a href="#journey" className={`hidden min-h-11 items-center text-sm md:flex ${focus}`}>
            How it works
          </a>
          <a
            href="#register"
            className={`flex min-h-11 items-center gap-2 rounded-full border border-[#c9dcff] bg-[#edf4ff] px-3 text-sm font-medium text-[#1455c7] md:px-5 ${focus}`}
          >
            <span className="md:hidden">Get started</span>
            <span className="hidden md:inline">Let’s get started</span>
            <Icon name="arrow" className="!h-4 !w-4" />
          </a>
        </nav>
      </header>

      <main className="relative mx-auto max-w-[1440px] px-5 pt-9 md:px-12 md:pt-14 lg:px-16">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-2 md:mb-9">
          <p className="flex items-center gap-2 text-xs font-semibold tracking-[1.2px] text-white">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#a7d3ff]" /> YOUR NEXT CHAPTER STARTS
            HERE
          </p>
          <button
            onClick={() => setMotionPaused((previous) => !previous)}
            aria-pressed={motionPaused}
            className="min-h-11 rounded-full border border-[#83b0ff] px-4 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:hidden"
          >
            {motionPaused ? "▷ Play motion" : "Ⅱ Pause motion"}
          </button>
        </div>
        <section className="grid items-start gap-12 lg:grid-cols-[1.13fr_0.87fr] lg:gap-16 xl:gap-24">
          <div className="min-w-0 motion-safe:animate-[rise-in_650ms_ease-out_both]">
            <h1 className="max-w-[680px] text-[clamp(42px,5.1vw,72px)] font-medium leading-[1.1] tracking-[-2px] text-white md:tracking-[-3px]">
              Big ambitions.
              <br />
              Real skills.{" "}
              <span className="relative inline-block text-[#bbdcff]">
                Your future.
                <svg
                  viewBox="0 0 340 15"
                  className="absolute -bottom-3 left-0 h-4 w-full"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 10Q152-4 335 8M35 14Q175 1 299 11"
                    stroke="#8eb8ff"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="mt-8 max-w-[465px] text-base leading-7 text-[#e0ecff]">
              You don’t have to figure tech out alone. Learn from people who’ve been there, build
              things that matter, and find your people along the way.
            </p>
            <a
              href="#register"
              className={`mt-6 flex min-h-12 items-center justify-center gap-3 rounded-xl bg-white px-5 text-sm font-semibold text-[#1455c7] transition-transform motion-safe:hover:-translate-y-1 lg:hidden ${focus}`}
            >
              Find my path <Icon name="arrow" />
            </a>
            <div className="mt-7 flex items-center gap-3">
              <div className="flex -space-x-2.5">
                {tutors.slice(0, 3).map((person) => (
                  <Portrait
                    key={person.name}
                    {...person}
                    className="h-9 w-9 rounded-full border-[3px] border-[#f8f7f3] object-cover"
                  />
                ))}
              </div>
              <p className="text-sm text-white">
                <span className="font-bold">Good people. Great possibilities.</span>
                <br />
                <span className="text-xs text-[#e0ecff]">
                  A community built for your next step.
                </span>
              </p>
            </div>

            <section
              id="mentors"
              className="mt-9 scroll-mt-6 rounded-[26px] border border-[#d6e5ff] bg-[#f2f7ff] p-4 shadow-[0_20px_60px_-30px_#001641] md:p-6"
            >
              <div className="mb-6 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#1466ff]" />
                  <h2 className="text-xs font-semibold tracking-[1px]">
                    MEET YOUR UNFAIR ADVANTAGE
                  </h2>
                </div>
                <span className="text-xs text-[#66636c]">
                  0{active + 1} <span className="mx-1">/</span> 0{tutors.length}
                </span>
              </div>
              <div
                className="relative isolate mx-1"
                onTouchStart={(event) => {
                  touch.current = event.touches[0].clientX;
                }}
                onTouchEnd={(event) => {
                  if (touch.current === null) return;
                  const delta = touch.current - event.changedTouches[0].clientX;
                  if (Math.abs(delta) > 40) changeTutor(delta > 0 ? 1 : -1);
                  touch.current = null;
                }}
              >
                <div className="absolute inset-0 -z-10 translate-x-1 rotate-[1.5deg] rounded-[22px] border border-[#9fc0ff] bg-[#dbe8ff]" />
                <article
                  key={active}
                  className="grid min-h-[280px] grid-cols-1 overflow-hidden rounded-[20px] border border-[#dce5f5] bg-white motion-safe:animate-[card-enter_400ms_ease-out] md:grid-cols-[0.9fr_1.1fr]"
                  style={{ "--slide": `${direction * 20}px` } as React.CSSProperties}
                  aria-live="polite"
                >
                  <div
                    className="relative h-64 min-w-0 md:h-auto"
                    style={{ backgroundColor: tutor.color }}
                  >
                    <Portrait
                      {...tutor}
                      className="absolute h-full w-full object-cover object-[50%_35%]"
                    />
                    <span className="absolute bottom-4 left-3 rounded-full bg-[#f8f7f3] px-3 py-1.5 text-xs font-medium">
                      Your future mentor ↗
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-col p-5 md:p-6">
                    <span className="text-xs font-semibold tracking-[1.2px] text-[#1455c7]">
                      {tutor.area}
                    </span>
                    <h3 className="mt-3 text-[25px] font-semibold tracking-[-0.8px]">
                      {tutor.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#626167]">{tutor.role}</p>
                    <p className="mt-4 text-sm leading-[1.65] text-[#626167]">{tutor.bio}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {tutor.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-[#edf4ff] px-2 py-1 text-xs text-[#1455c7]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    {(tutor.portfolio || tutor.social || tutor.github) && (
                      <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#eeecf0] pt-1">
                        {tutor.portfolio && (
                          <a
                            href={tutor.portfolio}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${tutor.name} portfolio`}
                            className={`flex min-h-11 items-center gap-1.5 text-xs font-medium ${focus}`}
                          >
                            <Icon name="globe" className="!h-4 !w-4" /> Portfolio{" "}
                            <Icon name="external" className="!h-3 !w-3" />
                          </a>
                        )}
                        {tutor.social && (
                          <a
                            href={tutor.social}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${tutor.name} on LinkedIn`}
                            className={`flex min-h-11 items-center text-sm font-bold ${focus}`}
                          >
                            in <Icon name="external" className="ml-1 !h-3 !w-3" />
                          </a>
                        )}
                        {tutor.github && (
                          <a
                            href={tutor.github}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${tutor.name} on GitHub`}
                            className={`flex min-h-11 items-center gap-1.5 text-xs font-medium ${focus}`}
                          >
                            GitHub <Icon name="external" className="!h-3 !w-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <p className="flex items-center gap-2 text-xs text-[#69656d]">
                  <span className="text-lg">↔</span> Swipe to meet your mentors
                </p>
                <div className="flex gap-2">
                  {[-1, 1].map((delta) => (
                    <button
                      key={delta}
                      onClick={() => changeTutor(delta)}
                      aria-label={delta === -1 ? "Previous mentor" : "Next mentor"}
                      className={`grid h-11 w-11 place-items-center rounded-full border border-[#b7d0ff] text-[#1455c7] transition-colors hover:bg-[#dbe8ff] ${focus}`}
                    >
                      <Icon name="arrow" className={delta === -1 ? "rotate-180" : ""} />
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-1 text-xs text-[#69656d]">
                Explore their work, connect, and find a guide for your next step.
              </p>
            </section>
          </div>

          <section
            id="register"
            className="relative mt-2 min-w-0 scroll-mt-9 rounded-[24px] border border-[#dce5f5] bg-white p-5 shadow-[0_24px_80px_-25px_#001b66] motion-safe:animate-[rise-in_850ms_ease-out_both] [&_input:not([type=checkbox])]:text-base [&_select]:text-base md:p-9 lg:mt-1"
          >
            <div className="absolute -top-5 right-5 flex h-11 rotate-[4deg] items-center gap-2 rounded-lg bg-[#dbe8ff] px-4 text-xs font-semibold text-[#1455c7] shadow-sm motion-safe:animate-[badge-bob_6s_ease-in-out_infinite]">
              <Icon name="star" className="!h-4 !w-4" /> Made for your next move
            </div>
            {submitted ? (
              <div className="flex min-h-[590px] flex-col justify-center py-8">
                <span className="mb-7 grid h-16 w-16 place-items-center rounded-full bg-[#dbe8ff] text-[#1455c7]">
                  <Icon name="check" className="!h-8 !w-8" />
                </span>
                <p className="text-xs font-semibold tracking-[1.6px] text-[#1455c7]">
                  YOUR NEXT CHAPTER
                </p>
                <h2
                  ref={successRef}
                  tabIndex={-1}
                  className="mt-4 text-4xl font-medium tracking-[-1.5px]"
                >
                  You’re on your way,
                  <br />
                  {submitted.name.split(" ")[0]}.
                </h2>
                <p className="mt-5 text-base leading-7 text-[#626167]">
                  You’ve taken the first step toward {submitted.track.toLowerCase()}. Kindly check
                  your email for more information and next steps.
                </p>
                <p
                  role="status"
                  className="mt-8 rounded-xl bg-[#edf4ff] p-4 text-sm leading-6 text-[#425575]"
                >
                  {savingNote || "Your registration is being prepared."}
                </p>
                <button
                  onClick={() => {
                    setSubmitted(null);
                  }}
                  className={`mt-4 min-h-11 self-start text-sm underline underline-offset-4 ${focus}`}
                >
                  Register another learner
                </button>
              </div>
            ) : (
              <>
                <div className="mb-6 mt-3 flex items-center gap-2 text-xs font-semibold tracking-[1.5px] text-[#1455c7]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1466ff]" /> A LITTLE ABOUT YOU
                </div>
                <h2 className="text-[32px] font-medium leading-tight tracking-[-1px]">
                  Let’s build your next chapter.
                </h2>
                <p className="mt-3 text-sm leading-6 text-[#626167]">
                  Big things start with a small first step. Take yours.
                </p>
                <form onSubmit={register} className="mt-7 space-y-5">
                  <label className="block text-sm font-medium">
                    Full name <span className="text-[#7856a7]">*</span>
                    <input
                      name="name"
                      aria-label="Full name"
                      autoComplete="name"
                      required
                      maxLength={100}
                      placeholder="What should we call you?"
                      className={`mt-2 min-h-12 w-full rounded-lg border border-[#dfdde2] bg-[#fdfdfc] px-4 text-sm placeholder:text-[#77727c] ${focus}`}
                    />
                  </label>
                  <label className="block text-sm font-medium">
                    Email address <span className="text-[#7856a7]">*</span>
                    <input
                      name="email"
                      aria-label="Email address"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="you@example.com"
                      className={`mt-2 min-h-12 w-full rounded-lg border border-[#dfdde2] bg-[#fdfdfc] px-4 text-sm placeholder:text-[#77727c] ${focus}`}
                    />
                  </label>
                  <label className="block text-sm font-medium">
                    What would you like to learn? <span className="text-[#7856a7]">*</span>
                    <select
                      aria-label="Learning track"
                      required
                      value={track}
                      onChange={(event) => setTrack(event.target.value)}
                      className={`mt-2 min-h-12 w-full rounded-lg border border-[#dfdde2] bg-[#fdfdfc] px-3 text-sm ${!track ? "text-[#77727c]" : ""} ${focus}`}
                    >
                      <option value="" disabled>
                        Choose your path
                      </option>
                      {[
                        "Software Development (Frontend and Backend)",
                        "UI/UX",
                        "Graphics",
                        "Web Designing (No Coding)",
                        "Data Analysis",
                        "DevOps",
                        "AI Video Editing",
                        "Social Media Marketing",
                      ].map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm font-medium">
                    Where are you in your journey?
                    <select
                      name="experience"
                      aria-label="Experience level"
                      defaultValue=""
                      required
                      className={`mt-2 min-h-12 w-full rounded-lg border border-[#dfdde2] bg-[#fdfdfc] px-3 text-sm ${focus}`}
                    >
                      <option value="" disabled>
                        Select your experience level
                      </option>
                      <option>Just getting started</option>
                      <option>I know the basics</option>
                      <option>Ready to level up</option>
                    </select>
                  </label>
                  <label className="flex min-h-11 cursor-pointer items-start gap-3 pt-1 text-sm leading-6 text-[#626167]">
                    <input
                      type="checkbox"
                      required
                      aria-label="Agree to local preview data storage"
                      className="mt-1 h-5 w-5 shrink-0 accent-[#1466ff]"
                    />
                    <span>
                      I agree to submit my registration and receive occasional updates from Skill
                      Forge.
                    </span>
                  </label>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`flex min-h-14 w-full items-center justify-center gap-6 rounded-lg bg-[#1466ff] px-4 text-sm font-semibold text-white transition hover:bg-[#0e51cc] active:scale-[0.99] ${focus}`}
                  >
                    {isSubmitting ? (
                      <>
                        <span
                          className="h-5 w-5 animate-spin rounded-full border-2 border-white/35 border-t-white"
                          aria-hidden="true"
                        />
                        <span>Starting your journey…</span>
                      </>
                    ) : (
                      <>
                        Start my journey <Icon name="arrow" className="!h-4 !w-4" />
                      </>
                    )}
                  </button>
                  <p className="flex items-center justify-center gap-1.5 text-xs text-[#6d6773]">
                    <Icon name="lock" className="!h-3.5 !w-3.5" /> Your ambition is safe here. So is
                    your inbox.
                  </p>
                </form>
              </>
            )}
          </section>
        </section>

        <section
          id="journey"
          className="mb-10 mt-14 grid scroll-mt-6 gap-7 rounded-[24px] border border-[#b9d2ff] bg-[#edf4ff] p-6 md:grid-cols-3 md:gap-8 md:p-8"
        >
          {[
            ["01", "Learn from the doers.", "Real mentors. Real-world experience."],
            ["02", "Build, don’t just watch.", "Hands-on projects you’ll be proud of."],
            ["03", "Find your kind of people.", "A community that grows with you."],
          ].map(([number, title, description]) => (
            <div key={number} className="flex items-start gap-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#ddd6e5] text-xs text-[#755897]">
                {number}
              </span>
              <div>
                <h3 className="text-sm font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-[#67636c]">{description}</p>
              </div>
            </div>
          ))}
        </section>
        <footer className="flex flex-col justify-between gap-4 pb-7 text-xs text-white sm:flex-row">
          <p>© {new Date().getFullYear()} Skill Forge. Built for what’s next.</p>
          <button
            onClick={() => setAbout(!about)}
            aria-expanded={about}
            className="min-h-11 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:-mt-3"
          >
            A little curiosity can change everything. ↗
          </button>
        </footer>
        {about && (
          <p className="mb-8 max-w-xl rounded-xl bg-[#edf4ff] p-5 text-sm leading-6 text-[#425575]">
            Skill Forge is a concept learning community for the next generation in tech. Explore
            sample mentors, pick a learning path, and take your first step. Profiles and
            registration are for demonstration.
          </p>
        )}
        {duplicateEmail && (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-[#071b4b]/50 p-5"
            role="dialog"
            aria-modal="true"
            aria-labelledby="duplicate-email-title"
          >
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl md:p-8">
              <div className="grid h-12 w-12 place-items-center rounded-full bg-[#edf4ff] text-[#1466ff]">
                <Icon name="message" />
              </div>
              <h2
                id="duplicate-email-title"
                className="mt-5 text-2xl font-semibold tracking-[-0.5px]"
              >
                You’re already registered.
              </h2>
              <p className="mt-3 text-sm leading-6 text-[#626167]">
                We already have a registration for{" "}
                <span className="font-semibold text-[#182338]">{duplicateEmail}</span>. Check your
                inbox for the confirmation email.
              </p>
              {resendStatus === "sent" ? (
                <p
                  role="status"
                  className="mt-5 rounded-xl bg-[#eaf8ef] p-4 text-sm leading-6 text-[#21733c]"
                >
                  Confirmation email sent. Please check your inbox and spam folder.
                </p>
              ) : (
                <>
                  {resendStatus === "error" && (
                    <p role="alert" className="mt-5 text-sm text-red-600">
                      We couldn’t resend the email. Please try again.
                    </p>
                  )}
                  <button
                    onClick={() => void resendEmail()}
                    disabled={resendStatus === "sending"}
                    className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#1466ff] px-4 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {resendStatus === "sending" ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />{" "}
                        Sending email…
                      </>
                    ) : (
                      "Resend confirmation email"
                    )}
                  </button>
                </>
              )}
              <button
                onClick={() => setDuplicateEmail(null)}
                className="mt-4 min-h-11 w-full text-sm font-medium text-[#1455c7]"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
