"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getPermissions } from "@/lib/permissions";

interface Criminal {
  id: number;
  criminal_no: string;
  name: string;
  alias: string | null;
  gender: string;
  address: string;
  aadhaar: string;
  image_url: string | null;
  created_at: string;
}

interface FIR {
  id: number;
  fir_no: string;
  crime: string;
  crime_date: string | null;
  address: string;
  created_at: string;
}

interface User {
  role: "ADMIN" | "OPERATOR";
}

export default function CriminalDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [criminal, setCriminal] = useState<Criminal | null>(null);
  const [firs, setFirs] = useState<FIR[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingFirs, setLoadingFirs] = useState(true);
  const [user, setUser] = useState<User | null>(null);

  const id = params.id as string;

  useEffect(() => {
    fetchUser();
    fetchCriminal();
    fetchRelatedFirs();
  }, [id]);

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

  async function fetchCriminal() {
    try {
      const res = await fetch(`/api/criminals/${id}`);
      const data = await res.json();
      setCriminal(data);
    } catch (error) {
      console.error("Failed to fetch criminal:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchRelatedFirs() {
    try {
      const res = await fetch(`/api/criminals/${id}/firs`);
      if (res.ok) {
        const data = await res.json();
        setFirs(data);
      }
    } catch (error) {
      console.error("Failed to fetch FIRs:", error);
    } finally {
      setLoadingFirs(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this criminal?")) return;

    try {
      const res = await fetch(`/api/criminals/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      router.push("/dashboard/criminals");
    } catch (error) {
      alert("Failed to delete criminal");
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

  if (!criminal) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">Criminal not found</p>
        <Link
          href="/dashboard/criminals"
          className="text-emerald-600 hover:text-emerald-700 mt-4 inline-block"
        >
          Back to Criminals
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Criminal Details
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View criminal information
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/dashboard/criminals"
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-medium transition-colors"
          >
            Back
          </Link>
          {permissions?.canDeleteCriminal && (
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InfoField label="Criminal Number" value={criminal.criminal_no} />
            <InfoField label="Full Name" value={criminal.name} />
            <InfoField label="Alias" value={criminal.alias || "-"} />
            <InfoField label="Gender" value={criminal.gender} />
            <InfoField label="Aadhaar" value={criminal.aadhaar || "-"} />
            <InfoField
              label="Registered On"
              value={new Date(criminal.created_at).toLocaleDateString()}
            />
          </div>

          <div>
            <InfoField label="Address" value={criminal.address || "-"} />
          </div>

          {!permissions?.canEditCriminal && !permissions?.canDeleteCriminal && (
            <div className="pt-4 border-t border-slate-200">
              <p className="text-sm text-slate-500 italic">
                You have view-only access to this criminal record.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Related FIRs */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Related FIRs ({firs.length})
          </h2>
          {permissions?.canAddFIR && (
            <Link
              href={`/dashboard/firs/new?criminal_id=${id}`}
              className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
            >
              + Add FIR
            </Link>
          )}
        </div>

        {loadingFirs ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600" />
          </div>
        ) : firs.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">
            No FIRs associated with this criminal yet.
          </p>
        ) : (
          <div className="space-y-3">
            {firs.map((fir) => (
              <Link
                key={fir.id}
                href={`/dashboard/firs/${fir.id}`}
                className="block p-4 rounded-lg border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {fir.fir_no}
                      </span>
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
                        {fir.crime}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 mb-1">
                      📍 {fir.address || "Location not specified"}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      {fir.crime_date && (
                        <span>
                          Crime Date: {new Date(fir.crime_date).toLocaleDateString()}
                        </span>
                      )}
                      <span>
                        Filed: {new Date(fir.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <svg
                    className="w-5 h-5 text-slate-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-500 mb-1">
        {label}
      </label>
      <p className="text-sm text-slate-900">{value}</p>
    </div>
  );
}
