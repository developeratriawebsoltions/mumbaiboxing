"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PendingCashPayments from "@/Components/admin/PendingCashPayments";
import DashboardLayout from "@/Components/layout/DashboardLayout";
import { useRole } from "@/hooks/useRole";

export default function AdminOfflinePaymentsPage() {
  const role = useRole();

  return (
    <DashboardLayout role={role || undefined}>
      <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-[1500px] space-y-5">
          <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <Link
              href="/dashboard/admin"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-red-600"
            >
              <ArrowLeft size={14} />
              Admin dashboard
            </Link>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Offline payment requests
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Review, confirm, or reject all pending cash payment requests.
            </p>
          </header>

          <PendingCashPayments />
        </div>
      </main>
    </DashboardLayout>
  );
}
