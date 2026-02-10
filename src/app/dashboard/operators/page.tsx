"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Operator {
  id: string;
  username: string;
  display_name: string;
  image_url: string | null;
  created_at: string;
}

export default function OperatorsPage() {
  const router = useRouter();
  const [operators, setOperators] = useState<Operator[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOperators();
  }, []);

  async function fetchOperators() {
    try {
      const res = await fetch("/api/operators");
      
      if (res.status === 403) {
        setError("You don't have permission to view operators");
        setLoading(false);
        return;
      }

      if (!res.ok) throw new Error("Failed to fetch operators");
      
      const data = await res.json();
      setOperators(data);
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string, username: string) {
    if (!confirm(`Are you sure you want to delete operator "${username}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/operators/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete operator");

      // Refresh list
      setOperators(operators.filter((op) => op.id !== id));
      alert("Operator deleted successfully");
    } catch (error: any) {
      alert(error.message || "Failed to delete operator");
    }
  }

  const filteredOperators = operators.filter(
    (op) =>
      op.username.toLowerCase().includes(search.toLowerCase()) ||
      op.display_name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">{error}</p>
        <Link
          href="/dashboard"
          className="text-emerald-600 hover:text-emerald-700"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Operators</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage system operators and their access
          </p>
        </div>
        <Link
          href="/dashboard/operators/new"
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Operator
        </Link>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
        <input
          type="text"
          placeholder="Search by username or display name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Grid View */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOperators.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white rounded-xl border border-slate-200">
            <p className="text-slate-500">No operators found</p>
          </div>
        ) : (
          filteredOperators.map((operator) => (
            <div
              key={operator.id}
              className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center text-lg font-bold text-purple-600">
                    {operator.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">
                      {operator.display_name}
                    </h3>
                    <p className="text-sm text-slate-500">@{operator.username}</p>
                  </div>
                </div>
                <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                  OPERATOR
                </span>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Joined {new Date(operator.created_at).toLocaleDateString()}
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <Link
                  href={`/dashboard/operators/${operator.id}`}
                  className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium text-center transition-colors"
                >
                  View Details
                </Link>
                <button
                  onClick={() => handleDelete(operator.id, operator.username)}
                  className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-sm font-medium transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
