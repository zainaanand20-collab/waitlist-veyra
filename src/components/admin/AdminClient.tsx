"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Download,
  RotateCcw,
  ShieldCheck,
  Ban,
  CheckCircle2,
  ExternalLink,
  KeyRound,
} from "lucide-react";
import {
  ROLE_LABELS,
  type AdminLogRecord,
  type AdminMemberRow,
  type AgeGroup,
  type MemberRole,
  type MemberStatus,
} from "@/lib/domain/types";
import { demoRepo } from "@/lib/repo/demo-repo";
import { IS_DEMO_MODE } from "@/lib/repo/runtime";
import {
  Button,
  EmptyState,
  Eyebrow,
  ModalDialog,
  StatusBadge,
} from "@/components/ui/primitives";
import { useDemo } from "@/components/layout/DemoProvider";

export function AdminClient() {
  const { notify, storeTick, resetAllDemoData } = useDemo();

  if (!IS_DEMO_MODE) {
    return (
      <div className="mx-auto flex min-h-[80svh] max-w-lg flex-col justify-center px-5 pt-28 pb-20">
        <EmptyState
          title="Admin authentication required"
          description="Live waitlist management is restricted to verified administrators with two-factor authentication enabled."
          action={<Button href="/">Return home</Button>}
        />
      </div>
    );
  }

  return <AdminDemoConsole notify={notify} storeTick={storeTick} resetAllDemoData={resetAllDemoData} />;
}

function AdminDemoConsole({
  notify,
  storeTick,
  resetAllDemoData,
}: {
  notify: (msg: string) => void;
  storeTick: number;
  resetAllDemoData: () => Promise<void>;
}) {

  const [tab, setTab] = useState<"members" | "logs">("members");
  const [rows, setRows] = useState<AdminMemberRow[]>([]);
  const [allRows, setAllRows] = useState<AdminMemberRow[]>([]);
  const [logs, setLogs] = useState<AdminLogRecord[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<MemberRole | "all">("all");
  const [statusFilter, setStatusFilter] = useState<MemberStatus | "all">("all");
  const [ageFilter, setAgeFilter] = useState<AgeGroup | "all">("all");
  const [selected, setSelected] = useState<AdminMemberRow | null>(null);
  const [twoFaModal, setTwoFaModal] = useState(false);

  const load = useCallback(async () => {
    const [full, filtered, logList] = await Promise.all([
      demoRepo.listAdminMembers(),
      demoRepo.listAdminMembers({
        search,
        role: roleFilter,
        status: statusFilter,
        ageGroup: ageFilter,
      }),
      demoRepo.listAdminLogs(),
    ]);
    setAllRows(full);
    setRows(filtered);
    setLogs(logList);
    setSelected((prev) =>
      prev ? full.find((r) => r.member.id === prev.member.id) ?? null : null
    );
  }, [search, roleFilter, statusFilter, ageFilter]);

  useEffect(() => {
    void load();
  }, [load, storeTick]);

  const handleToggleRevoke = async (row: AdminMemberRow) => {
    if (!row.card) return;
    const isRevoked = Boolean(row.card.revokedAt) || row.member.status === "revoked";
    await demoRepo.setCardRevoked(row.card.id, !isRevoked, "demo-founder-admin");
    await load();
    notify(
      !isRevoked
        ? `Revoked ${row.member.memberNo ?? row.member.email}. Public verify updated.`
        : `Reinstated ${row.member.memberNo ?? row.member.email}.`
    );
  };

  const handleExportCsv = async () => {
    const csv = await demoRepo.exportCsv("demo-founder-admin");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `veyra-demo-waitlist-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    await load();
    notify("Exported formula-safe synthetic CSV.");
  };

  const activeCount = allRows.filter((r) => r.member.status === "active").length;
  const revokedCount = allRows.filter((r) => r.member.status === "revoked").length;
  const minorCount = allRows.filter((r) => r.member.ageGroup === "under_18").length;

  return (
    <div className="min-h-[100svh] bg-[#0E1A20] px-5 pt-28 pb-20 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-[1360px]">
        {/* Header */}
        <div className="flex flex-col gap-5 border-b border-[#F4EFE3]/12 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Eyebrow>Admin Console</Eyebrow>
              <StatusBadge tone="demo">Synthetic Demo Dataset</StatusBadge>
            </div>
            <h1
              className="mt-2 text-[clamp(2rem,3.6vw,3rem)] font-normal text-[#F4EFE3]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Waitlist &amp; card operations.
            </h1>
            <p className="mt-1 text-xs text-[#C8C2B4]">
              Local sample database only — counts below reflect synthetic demo rows, not live business traction.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="ghost" size="sm" onClick={() => setTwoFaModal(true)}>
              <KeyRound className="h-3.5 w-3.5" /> 2FA Spec
            </Button>
            <Button variant="ghost" size="sm" onClick={() => void handleExportCsv()}>
              <Download className="h-3.5 w-3.5" /> Export CSV
            </Button>
            <Button variant="danger" size="sm" onClick={() => void resetAllDemoData()}>
              <RotateCcw className="h-3.5 w-3.5" /> Reset Demo
            </Button>
          </div>
        </div>

        {/* Minimal operational counters (no fake growth charts!) */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: "Total Demo Rows", value: allRows.length },
            { label: "Active Cards", value: activeCount },
            { label: "Revoked Cards", value: revokedCount },
            { label: "Under-18 (Pending 2027)", value: minorCount },
          ].map((stat) => (
            <div key={stat.label} className="veyra-lg-vessel rounded-[20px] px-5 py-4 border border-[#F4EFE3]/10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D2CCBE]">
                {stat.label}
              </p>
              <p
                className="mt-1.5 text-3xl font-normal text-[#F4EFE3] tabular-nums"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="mt-8 flex items-center gap-6 border-b border-[#F4EFE3]/12">
          <button
            type="button"
            onClick={() => setTab("members")}
            className={`min-h-[44px] border-b-2 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer ${
              tab === "members"
                ? "border-[#C9A96B] text-[#EBE0A0]"
                : "border-transparent text-[#C8C2B4] hover:text-[#F4EFE3]"
            }`}
          >
            Waitlist Members ({rows.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("logs")}
            className={`min-h-[44px] border-b-2 text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer ${
              tab === "logs"
                ? "border-[#C9A96B] text-[#EBE0A0]"
                : "border-transparent text-[#C8C2B4] hover:text-[#F4EFE3]"
            }`}
          >
            Activity Log ({logs.length})
          </button>
        </div>

        {tab === "members" ? (
          <>
            {/* Filters */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 font-sans">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C8C2B4]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email, VYR-…"
                  aria-label="Search members"
                  className="min-h-[44px] w-full rounded-full border border-[#F4EFE3]/18 bg-[#13232B]/85 pl-10 pr-4 text-sm text-[#F4EFE3] placeholder:text-[#A9B4B8]/70 focus:border-[#C9A96B] focus:outline-none"
                />
              </div>
              <select
                aria-label="Filter by role"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as MemberRole | "all")}
                className="min-h-[44px] rounded-full border border-[#F4EFE3]/18 bg-[#13232B]/85 px-4 text-sm text-[#F4EFE3] focus:border-[#C9A96B] focus:outline-none"
              >
                <option value="all">All roles</option>
                <option value="professional">Professional</option>
                <option value="student">Student</option>
                <option value="founder">Founder</option>
                <option value="small_business">Small Business</option>
              </select>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as MemberStatus | "all")}
                className="min-h-[44px] rounded-full border border-[#F4EFE3]/18 bg-[#13232B]/85 px-4 text-sm text-[#F4EFE3] focus:border-[#C9A96B] focus:outline-none"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="revoked">Revoked</option>
              </select>
              <select
                aria-label="Filter by age group"
                value={ageFilter}
                onChange={(e) => setAgeFilter(e.target.value as AgeGroup | "all")}
                className="min-h-[44px] rounded-full border border-[#F4EFE3]/18 bg-[#13232B]/85 px-4 text-sm text-[#F4EFE3] focus:border-[#C9A96B] focus:outline-none"
              >
                <option value="all">All age groups</option>
                <option value="18_plus">18+</option>
                <option value="under_18">Under 18</option>
              </select>
            </div>

            {/* Table */}
            <div className="mt-6">
              {rows.length === 0 ? (
                <EmptyState
                  title="No matching demo members"
                  description="Adjust your search or filters to view synthetic waitlist entries."
                  action={
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSearch("");
                        setRoleFilter("all");
                        setStatusFilter("all");
                        setAgeFilter("all");
                      }}
                    >
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <div className="overflow-x-auto rounded-[20px] border border-[#F4EFE3]/12 bg-[#0E1A20]/90">
                  <table className="w-full min-w-[760px] text-left font-sans text-sm">
                    <thead className="border-b border-[#F4EFE3]/12 bg-[#13232B] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C8C2B4]">
                      <tr>
                        <th className="px-4 py-3.5">Member</th>
                        <th className="px-4 py-3.5">Number</th>
                        <th className="px-4 py-3.5">Role</th>
                        <th className="px-4 py-3.5">City</th>
                        <th className="px-4 py-3.5">Age / Consent</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F4EFE3]/8 bg-[#0E1A20]">
                      {rows.map((row) => {
                        const isRevoked =
                          Boolean(row.card?.revokedAt) || row.member.status === "revoked";
                        const mktOn =
                          Boolean(row.marketingConsent) &&
                          !row.marketingConsent?.withdrawnAt;
                        return (
                          <tr
                            key={row.member.id}
                            className="hover:bg-[#13232B]/70 transition-colors"
                          >
                            <td className="px-4 py-3.5">
                              <button
                                type="button"
                                onClick={() => setSelected(row)}
                                className="text-left font-medium text-[#F4EFE3] hover:text-[#EBE0A0] cursor-pointer"
                              >
                                {row.member.name}
                              </button>
                              <p className="text-xs text-[#C8C2B4]">{row.member.email}</p>
                            </td>
                            <td className="px-4 py-3.5 tabular-nums text-[#EBE0A0]">
                              {row.member.memberNo ?? "Pending"}
                            </td>
                            <td className="px-4 py-3.5 text-[#F4EFE3]/90">
                              {ROLE_LABELS[row.member.role]}
                            </td>
                            <td className="px-4 py-3.5 text-[#C8C2B4]">
                              {row.member.city}
                            </td>
                            <td className="px-4 py-3.5 text-xs text-[#C8C2B4]">
                              <div>
                                {row.member.ageGroup === "under_18"
                                  ? "Under 18 · 2027 consent"
                                  : "18+"}
                              </div>
                              <div className="text-[11px] opacity-80">
                                Privacy ✓ · Mkt {mktOn ? "On" : "Off"}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <StatusBadge
                                tone={
                                  isRevoked
                                    ? "revoked"
                                    : row.member.status === "active"
                                      ? "active"
                                      : "pending"
                                }
                              >
                                {isRevoked ? "Revoked" : row.member.status}
                              </StatusBadge>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <div className="inline-flex items-center gap-2">
                                {row.card && (
                                  <button
                                    type="button"
                                    onClick={() => void handleToggleRevoke(row)}
                                    className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-[#F4EFE3]/18 px-3 text-xs text-[#F4EFE3] hover:border-[#C9A96B] cursor-pointer"
                                  >
                                    {isRevoked ? (
                                      <>
                                        <CheckCircle2 className="h-3.5 w-3.5 text-[#8EC5B6]" /> Reinstate
                                      </>
                                    ) : (
                                      <>
                                        <Ban className="h-3.5 w-3.5 text-[#E08E79]" /> Revoke
                                      </>
                                    )}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setSelected(row)}
                                  className="inline-flex min-h-[38px] items-center rounded-full border border-[#F4EFE3]/18 px-3 text-xs text-[#EBE0A0] hover:border-[#C9A96B] cursor-pointer"
                                >
                                  Details
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="mt-6 divide-y divide-[#F4EFE3]/10 rounded-[20px] border border-[#F4EFE3]/12 bg-[#13232B]/45">
            {logs.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#C8C2B4]">
                No activity recorded yet.
              </p>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <StatusBadge tone="neutral">{log.action.replace("_", " ")}</StatusBadge>
                    <p className="mt-1.5 text-sm text-[#F4EFE3]">{log.note}</p>
                  </div>
                  <span className="text-xs text-[#C8C2B4] tabular-nums">
                    {new Date(log.at).toLocaleString()}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Member Detail Modal */}
      <ModalDialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.member.name ?? "Member Details"}
        subtitle={
          selected
            ? `${selected.member.memberNo ?? "Pending"} · ${ROLE_LABELS[selected.member.role]} · ${selected.member.ageGroup === "under_18" ? "Under 18" : "18+"}`
            : undefined
        }
      >
        {selected && (
          <div className="space-y-4 font-sans text-sm text-[#C8C2B4]">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em]">Email</dt>
                <dd className="mt-0.5 text-[#F4EFE3] break-all">{selected.member.email}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em]">Location</dt>
                <dd className="mt-0.5 text-[#F4EFE3]">
                  {selected.member.city}, {selected.member.country}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em]">Skills Tags</dt>
                <dd className="mt-0.5 text-[#F4EFE3]">
                  {selected.member.skillsTags.join(", ") || "—"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.14em]">Parental Consent</dt>
                <dd className="mt-0.5 text-[#EBE0A0]">
                  {selected.member.parentalConsentStatus}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[11px] uppercase tracking-[0.14em]">Note</dt>
                <dd className="mt-0.5 text-[#F4EFE3]">{selected.member.skillsNote}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-3 border-t border-[#F4EFE3]/12 pt-5">
              {selected.card && (
                <>
                  <Button
                    size="sm"
                    variant={selected.card.revokedAt ? "teal" : "danger"}
                    onClick={() => void handleToggleRevoke(selected)}
                  >
                    {selected.card.revokedAt ? "Reinstate card" : "Revoke card"}
                  </Button>
                  <Link
                    href={`/verify/${selected.card.qrToken}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[2px] border border-[#F4EFE3]/20 px-4 text-xs uppercase tracking-[0.14em] text-[#EBE0A0] hover:border-[#C9A96B]"
                  >
                    Public verify <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Production 2FA Gate Spec Preview */}
      <ModalDialog
        open={twoFaModal}
        onClose={() => setTwoFaModal(false)}
        title="Production Admin 2FA Architecture"
        subtitle="Simulated preview only — no live auth required during founder demo."
      >
        <div className="flex items-start gap-3 text-sm leading-relaxed text-[#C8C2B4]">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#8EC5B6]" />
          <div>
            <p className="text-[#F4EFE3]">
              In production, <code className="text-[#EBE0A0]">public.is_veyra_admin()</code> inside{" "}
              <code className="text-[#EBE0A0]">0001_veyra_init.sql</code> enforces both{" "}
              <code>role = &apos;veyra_admin&apos;</code> and Supabase Auth{" "}
              <strong>AAL2 (two-factor authentication)</strong> before allowing member queries, CSV exports, or card revocations.
            </p>
            <p className="mt-3 text-xs">
              All service-role keys remain strictly server-side behind Next.js Server Actions, with daily automated backups and restore verification before launch.
            </p>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
