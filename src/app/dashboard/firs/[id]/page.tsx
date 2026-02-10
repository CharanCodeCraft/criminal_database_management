"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

interface FIR {
  id: number;
  fir_no: string;
  criminal_id: number | null;
  crime: string;
  address: string;
  gender: string;
  crime_date: string | null;
  aadhaar: string;
  created_at: string;
}

export default function FIRDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [fir, setFir] = useState<FIR | null>(null);
  const [loading, setLoading] = useState(true);

  const id = params.id as string;

  useEffect(() => {
    fetchFIR();
  }, [id]);

  async function fetchFIR() {
    try {
      const res = await fetch(`/api/firs/${id}`);
      const data = await res.json();
      setFir(data);
    } catch (error) {
      console.error("Failed to fetch FIR:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this FIR?")) return;

    try {
      const res = await fetch(`/api/firs/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      router.push("/dashboard/firs");
    } catch (error) {
      alert("Failed to delete FIR");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
      </div>
    );
  }

  if (!fir) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">FIR not found</p>
        <Link
          href="/dashboard/firs"
          className="text-emerald-600 hover:text-emerald-700 mt-4 inline-block"
        >
          Back to FIRs
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">FIR Details</h1>
          <p className="text-sm text-slate-500 mt-1">
            View and manage FIR information
          </p>
        </div>
        <button
          onClick={handleDelete}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
        >
          Delete FIR
        </button>
      </div>

      {/* Details */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InfoField label="FIR Number" value={fir.fir_no} />
          <InfoField label="Crime Type" value={fir.crime} />
          <InfoField label="Gender" value={fir.gender || "-"} />
          <InfoField label="Aadhaar" value={fir.aadhaar || "-"} />
          <InfoField
            label="Crime Date"
            value={fir.crime_date ? new Date(fir.crime_date).toLocaleDateString() : "-"}
          />
          <InfoField
            label="Filed On"
            value={new Date(fir.created_at).toLocaleDateString()}
          />
        </div>

        <div>
          <InfoField label="Crime Location" value={fir.address || "-"} />
        </div>

        {fir.criminal_id && (
          <div className="pt-4 border-t border-slate-200">
            <Link
              href={`/dashboard/criminals/${fir.criminal_id}`}
              className="text-emerald-600 hover:text-emerald-700 font-medium"
            >
              View Associated Criminal →
            </Link>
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
