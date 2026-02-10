"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getPermissions } from "@/lib/permissions";

interface Criminal {
  id: number;
  criminal_no: string;
  name: string;
  alias: string | null;
  gender: string;
  address: string;
  created_at: string;
}

interface User {
  role: "ADMIN" | "OPERATOR";
}

export default function CriminalsPage() {
  const [criminals, setCriminals] = useState<Criminal[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    fetchUser();
    fetchCriminals();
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

  async function fetchCriminals() {
    try {
      const res = await fetch("/api/criminals");
      const data = await res.json();
      setCriminals(data);
    } catch (error) {
      console.error("Failed to fetch criminals:", error);
    } finally {
      setLoading(false);
    }
  }

  const permissions = user ? getPermissions(user.role) : null;

  const filteredCriminals = criminals.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.criminal_no.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Criminals</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage all registered criminals
          </p>
        </div>
        {permissions?.canAddCriminal && (
          <Link
            href="/dashboard/criminals/add"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Criminal
          </Link>
        )}
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <input
          type="text"
          placeholder="Search by name or criminal number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Criminal No.
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Alias
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Gender
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filteredCriminals.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                  No criminals found
                </td>
              </tr>
            ) : (
              filteredCriminals.map((criminal) => (
                <tr key={criminal.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">
                    {criminal.criminal_no}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-900">
                    {criminal.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {criminal.alias || "-"}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                      {criminal.gender}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <Link
                      href={`/dashboard/criminals/${criminal.id}`}
                      className="text-emerald-600 hover:text-emerald-700 font-medium"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
