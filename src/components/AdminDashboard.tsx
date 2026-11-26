import {
  ShieldCheck,
  AlertTriangle,
  BarChart3,
  FileText,
  ArrowLeft,
} from 'lucide-react';
import { VerificationItem, ComplaintReport } from '../types/hfms';
import { ThreeColorTheme } from '../themes';

interface AdminDashboardProps {
  theme: ThreeColorTheme;
  adminName: string;
  verifiedHostelsCount: number;
  verifications: VerificationItem[];
  onUpdateVerification: (
    id: string,
    status: 'Approved' | 'Rejected',
    reason?: string
  ) => void;
  complaints: ComplaintReport[];
  onUpdateComplaintStatus: (
    id: string,
    status: ComplaintReport['status']
  ) => void;
  onBackToConsole: () => void;
}

export function AdminDashboard({
  theme,
  adminName,
  verifiedHostelsCount,
  verifications,
  onUpdateVerification,
  complaints,
  onUpdateComplaintStatus,
  onBackToConsole,
}: AdminDashboardProps) {
  const pendingVerifications = verifications.filter(
    (v) => v.status === 'Pending'
  ).length;

  return (
    <main className="flex-1" style={{ backgroundColor: theme.pageBg }}>
      {/* Consistent Admin Header Banner (Matches AdminLandingPage) */}
      <section
        className="border-b"
        style={{
          backgroundColor: theme.heroBg,
          color: theme.heroText,
          borderColor: theme.border,
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-9 sm:py-11 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p
              className="text-xs font-medium"
              style={{ color: theme.accentSoftText }}
            >
              Admin Oversight · Moderation Dashboard
            </p>
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight text-balance"
              style={{ color: theme.heroText }}
            >
              Admin Dashboard
            </h1>
            <p
              className="text-sm sm:text-base leading-relaxed"
              style={{ color: theme.heroMuted }}
            >
              Signed in as <strong>{adminName}</strong> — verify hostel
              ownership documents, moderate complaints, and monitor platform
              analytics.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToConsole}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-semibold text-sm self-start md:self-auto cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
            style={{
              backgroundColor: theme.accentBg,
              color: theme.accentText,
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Admin Console</span>
          </button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Consistent 4-Column KPI Grid (Matches AdminLandingPage) */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div
            className="border rounded-xl p-4"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <div
              className="flex items-center justify-between text-xs"
              style={{ color: theme.textSecondary }}
            >
              <span>Verified Hostels</span>
              <ShieldCheck
                className="w-4 h-4"
                style={{ color: theme.accentSoftText }}
              />
            </div>
            <p
              className="text-2xl font-bold mt-1"
              style={{ color: theme.textPrimary }}
            >
              {verifiedHostelsCount}
            </p>
          </div>

          <div
            className="border rounded-xl p-4"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <div
              className="flex items-center justify-between text-xs"
              style={{ color: theme.textSecondary }}
            >
              <span>Pending Verifications</span>
              <FileText className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-amber-600 mt-1">
              {pendingVerifications}
            </p>
          </div>

          <div
            className="border rounded-xl p-4"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <div
              className="flex items-center justify-between text-xs"
              style={{ color: theme.textSecondary }}
            >
              <span>Active Complaints</span>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-2xl font-bold text-rose-600 mt-1">
              {complaints.length}
            </p>
          </div>

          <div
            className="border rounded-xl p-4"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <div
              className="flex items-center justify-between text-xs"
              style={{ color: theme.textSecondary }}
            >
              <span>Avg. Occupancy</span>
              <BarChart3
                className="w-4 h-4"
                style={{ color: theme.textSecondary }}
              />
            </div>
            <p
              className="text-2xl font-bold mt-1"
              style={{ color: theme.textPrimary }}
            >
              78%
            </p>
          </div>
        </section>

        {/* Verification Queue */}
        <section
          className="rounded-xl border p-5 sm:p-6 space-y-4"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck
              className="w-5 h-5"
              style={{ color: theme.textPrimary }}
            />
            <h2
              className="font-semibold text-base"
              style={{ color: theme.textPrimary }}
            >
              Hostel Verification Queue ({verifications.length})
            </h2>
          </div>

          <div className="divide-y" style={{ borderColor: theme.border }}>
            {verifications.map((v) => (
              <div
                key={v.id}
                className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                style={{ borderColor: theme.border }}
              >
                <div className="space-y-1">
                  <p
                    className="font-semibold text-sm"
                    style={{ color: theme.textPrimary }}
                  >
                    {v.hostelName} · {v.area} · For {v.forWhom}
                  </p>
                  <p className="text-xs" style={{ color: theme.textSecondary }}>
                    Owner: {v.ownerName} · Submitted: {v.submittedAt} · Docs:{' '}
                    {v.documents.join(', ')}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {v.status === 'Pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onUpdateVerification(v.id, 'Approved')}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                        style={{
                          backgroundColor: theme.accentBg,
                          color: theme.accentText,
                        }}
                      >
                        Approve Listing
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateVerification(
                            v.id,
                            'Rejected',
                            'Incomplete registration document'
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <span
                      className="text-xs font-semibold"
                      style={{
                        color:
                          v.status === 'Approved'
                            ? theme.accentSoftText
                            : '#BE123C',
                      }}
                    >
                      {v.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Complaint Queue */}
        <section
          className="rounded-xl border p-5 sm:p-6 space-y-4"
          style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
            <h2
              className="font-semibold text-base"
              style={{ color: theme.textPrimary }}
            >
              Complaint &amp; Report Queue ({complaints.length})
            </h2>
          </div>

          <div className="divide-y" style={{ borderColor: theme.border }}>
            {complaints.map((c) => (
              <div
                key={c.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{ borderColor: theme.border }}
              >
                <div>
                  <p
                    className="font-semibold text-sm"
                    style={{ color: theme.textPrimary }}
                  >
                    {c.hostelName} — {c.reason}
                  </p>
                  <p
                    className="text-xs mt-0.5 tabular-nums"
                    style={{ color: theme.textSecondary }}
                  >
                    Reported by: {c.reportedBy} · {c.createdAt}
                  </p>
                  <p
                    className="text-xs mt-1"
                    style={{ color: theme.textSecondary }}
                  >
                    {c.details}
                  </p>
                </div>

                <select
                  value={c.status}
                  onChange={(e) =>
                    onUpdateComplaintStatus(
                      c.id,
                      e.target.value as ComplaintReport['status']
                    )
                  }
                  className="text-xs font-medium border rounded-lg px-3 py-1.5 self-start sm:self-center"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.border,
                    color: theme.textPrimary,
                  }}
                >
                  <option value="Received">Received</option>
                  <option value="Under Review">Under Review</option>
                  <option value="Forwarded">Forwarded to Owner</option>
                  <option value="Escalated">Escalated to Authority</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
