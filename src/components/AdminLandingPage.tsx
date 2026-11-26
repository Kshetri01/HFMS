import {
  ShieldCheck,
  AlertTriangle,
  BarChart3,
  FileText,
} from 'lucide-react';
import { VerificationItem, ComplaintReport } from '../types/hfms';
import { ThreeColorTheme } from '../themes';

interface AdminLandingPageProps {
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
}

export function AdminLandingPage({
  theme,
  adminName,
  verifiedHostelsCount,
  verifications,
  onUpdateVerification,
  complaints,
  onUpdateComplaintStatus,
}: AdminLandingPageProps) {
  const pendingVerifications = verifications.filter(
    (v) => v.status === 'Pending'
  );

  return (
    <main className="flex-1" style={{ backgroundColor: theme.pageBg }}>
      {/* Admin Hero (Consistent Paper White & Ink Black Header) */}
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
              Admin Oversight · Moderation Console
            </p>
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight text-balance"
              style={{ color: theme.heroText }}
            >
              Welcome, {adminName}
            </h1>
            <p
              className="text-sm sm:text-base leading-relaxed"
              style={{ color: theme.heroMuted }}
            >
              Review pending hostel ownership documents, resolve or escalate
              student complaints, and monitor platform-wide occupancy.
            </p>
          </div>

        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Platform Health Metrics */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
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
              className="text-2xl font-bold mt-1 tabular-nums"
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
            <p className="text-2xl font-bold text-amber-600 mt-1 tabular-nums">
              {pendingVerifications.length}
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
            <p className="text-2xl font-bold text-rose-600 mt-1 tabular-nums">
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
              className="text-2xl font-bold mt-1 tabular-nums"
              style={{ color: theme.textPrimary }}
            >
              78%
            </p>
          </div>
        </section>

        {/* Priority Queues */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section
            className="rounded-xl border p-5 sm:p-6 space-y-4"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="w-5 h-5"
                style={{ color: theme.textPrimary }}
              />
              <h2 className="font-semibold" style={{ color: theme.textPrimary }}>
                Pending Hostel Verifications ({pendingVerifications.length})
              </h2>
            </div>

            {pendingVerifications.length === 0 ? (
              <p className="text-sm" style={{ color: theme.textSecondary }}>
                All submitted hostels have been reviewed!
              </p>
            ) : (
              <div className="divide-y" style={{ borderColor: theme.border }}>
                {pendingVerifications.map((v) => (
                  <div
                    key={v.id}
                    className="py-3.5 space-y-2"
                    style={{ borderColor: theme.border }}
                  >
                    <p
                      className="font-semibold text-sm"
                      style={{ color: theme.textPrimary }}
                    >
                      {v.hostelName} · {v.area} · For {v.forWhom}
                    </p>
                    <p className="text-xs" style={{ color: theme.textSecondary }}>
                      Owner: {v.ownerName} · Docs: {v.documents.join(', ')}
                    </p>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => onUpdateVerification(v.id, 'Approved')}
                        className="px-3 py-1 rounded text-xs font-semibold cursor-pointer"
                        style={{
                          backgroundColor: theme.accentBg,
                          color: theme.accentText,
                        }}
                      >
                        Approve
                      </button>
                      <button
                        onClick={() =>
                          onUpdateVerification(
                            v.id,
                            'Rejected',
                            'Incomplete documents'
                          )
                        }
                        className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section
            className="rounded-xl border p-5 sm:p-6 space-y-4"
            style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h2 className="font-semibold" style={{ color: theme.textPrimary }}>
                Recent Complaints &amp; Reports ({complaints.length})
              </h2>
            </div>

            {complaints.length === 0 ? (
              <p className="text-sm" style={{ color: theme.textSecondary }}>
                No active complaints.
              </p>
            ) : (
              <div className="divide-y" style={{ borderColor: theme.border }}>
                {complaints.map((c) => (
                  <div
                    key={c.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    style={{ borderColor: theme.border }}
                  >
                    <div>
                      <p
                        className="font-medium text-sm"
                        style={{ color: theme.textPrimary }}
                      >
                        {c.hostelName} — {c.reason}
                      </p>
                      <p className="text-xs" style={{ color: theme.textSecondary }}>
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
                      className="text-xs font-medium border rounded-md px-2 py-1 self-start sm:self-center"
                      style={{
                        backgroundColor: theme.cardBg,
                        borderColor: theme.border,
                        color: theme.textPrimary,
                      }}
                    >
                      <option value="Received">Received</option>
                      <option value="Under Review">Under Review</option>
                      <option value="Forwarded">Forwarded</option>
                      <option value="Escalated">Escalated</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
