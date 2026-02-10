"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getPermissions } from "@/lib/permissions";

interface Stats {
  totalCriminals: number;
  totalFirs: number;
  totalOperators: number;
  recentFirs: number;
}

interface User {
  role: "ADMIN" | "OPERATOR";
}

interface RecentActivity {
  id: number;
  type: "fir" | "criminal";
  title: string;
  time: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);

  useEffect(() => {
    fetchUser();
    fetchStats();
    fetchRecentActivities();
  }, []);

  async function fetchUser() {
    try {
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
    }
  }

  async function fetchStats() {
    try {
      const res = await fetch("/api/dashboard/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchRecentActivities() {
    try {
      const res = await fetch("/api/dashboard/recent");
      if (res.ok) {
        const data = await res.json();
        setRecentActivities(data);
      }
    } catch (error) {
      console.error("Failed to fetch recent activities:", error);
    }
  }

  const permissions = user ? getPermissions(user.role) : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Message */}
      <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl shadow-sm p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">
          Welcome back, {user?.role === "ADMIN" ? "Administrator" : "Operator"}!
        </h2>
        <p className="text-emerald-100">
          {user?.role === "ADMIN"
            ? "You have full access to manage the criminal management system."
            : "You can view and add criminals and FIRs."}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Criminals"
          value={stats?.totalCriminals || 0}
          icon="👤"
          color="bg-blue-500"
          href="/dashboard/criminals"
        />
        <StatCard
          title="Total FIRs"
          value={stats?.totalFirs || 0}
          icon="📄"
          color="bg-emerald-500"
          href="/dashboard/firs"
        />
        {/* Only show operators card to ADMIN */}
        {permissions?.canViewOperators && (
          <StatCard
            title="Operators"
            value={stats?.totalOperators || 0}
            icon="🛡️"
            color="bg-purple-500"
            href="/dashboard/operators"
          />
        )}
        <StatCard
          title="Recent FIRs (7 days)"
          value={stats?.recentFirs || 0}
          icon="🔔"
          color="bg-orange-500"
          href="/dashboard/firs"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {permissions?.canAddCriminal && (
            <Link
              href="/dashboard/criminals/new"
              className="flex items-center gap-3 p-4 rounded-lg border-2 border-dashed border-slate-300 hover:border-emerald-500 hover:bg-emerald-50 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-emerald-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
              </div>
              <div>
                <p className="font-medium text-slate-900">Add Criminal</p>
                <p className="text-sm text-slate-500">Register new criminal</p>
              </div>
            </Link>
          )}

          {permissions?.canAddFIR && (
            <Link
              href="/dashboard/firs/new"
              className="flex items-center gap-3 p-4 rounded-lg border-2 border-dashed border-slate-300 hover:border-blue-500 hover:bg-blue-50 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <div>
                <p className="font-medium text-slate-900">File FIR</p>
                <p className="text-sm text-slate-500">Create new FIR</p>
              </div>
            </Link>
          )}

          {/* Only show for ADMIN */}
          {permissions?.canViewOperators && (
            <Link
              href="/dashboard/operators"
              className="flex items-center gap-3 p-4 rounded-lg border-2 border-dashed border-slate-300 hover:border-purple-500 hover:bg-purple-50 transition-colors"
            >
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              </div>
              <div>
                <p className="font-medium text-slate-900">Manage Operators</p>
                <p className="text-sm text-slate-500">View all operators</p>
              </div>
            </Link>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Recent Activity
          </h2>
          <Link
            href="/dashboard/firs"
            className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
          >
            View All →
          </Link>
        </div>
        {recentActivities.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">No recent activity</p>
        ) : (
          <div className="space-y-3">
            {recentActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    activity.type === "fir" ? "bg-emerald-500" : "bg-blue-500"
                  }`}
                />
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">
                    {activity.title}
                  </p>
                  <p className="text-xs text-slate-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
  href,
}: {
  title: string;
  value: number;
  icon: string;
  color: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500 mb-1">{title}</p>
          <p className="text-3xl font-bold text-slate-900">{value}</p>
        </div>
        <div
          className={`w-12 h-12 rounded-full ${color} flex items-center justify-center text-2xl`}
        >
          {icon}
        </div>
      </div>
    </Link>
  );
}
