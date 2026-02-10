"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

interface Operator {
  id: string;
  username: string;
  display_name: string;
  image_url: string | null;
  created_at: string;
}

export default function OperatorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [operator, setOperator] = useState<Operator | null>(null);
  const [loading, setLoading] = useState(true);

  const id = params.id as string;

  useEffect(() => {
    fetchOperator();
  }, [id]);

  async function fetchOperator() {
    try {
      const res = await fetch(`/api/operators/${id}`);
      if (!res.ok) throw new Error("Failed to fetch operator");
      const data = await res.json();
      setOperator(data);
    } catch (error) {
      console.error("Failed to fetch operator:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Are you sure you want to delete operator "${operator?.username}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/operators/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete operator");

      router.push("/dashboard/operators");
    } catch (error: any) {
      alert(error.message || "Failed to delete operator");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600" />
      </div>
    );
  }

  if (!operator) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">Operator not found</p>
        <Link
          href="/dashboard/operators"
          className="text-emerald-600 hover:text-emerald-700 mt-4 inline-block"
        >
          Back to Operators
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Operator Details
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            View operator information and permissions
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/dashboard/operators"
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-medium transition-colors"
          >
            Back
          </Link>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-full bg-purple-100 flex items-center justify-center text-2xl font-bold text-purple-600">
            {operator.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              {operator.display_name}
            </h2>
            <p className="text-sm text-slate-500">@{operator.username}</p>
            <span className="inline-block mt-1 px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
              OPERATOR
            </span>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-200 space-y-4">
          <InfoField label="Username" value={operator.username} />
          <InfoField label="Display Name" value={operator.display_name} />
          <InfoField
            label="Account Created"
            value={new Date(operator.created_at).toLocaleDateString()}
          />
        </div>
      </div>

      {/* Permissions Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          Permissions & Access
        </h2>
        <div className="space-y-3">
          <PermissionItem allowed={true} text="View and add criminals" />
          <PermissionItem allowed={true} text="View and file FIRs" />
          <PermissionItem allowed={true} text="Access dashboard statistics" />
          <PermissionItem allowed={false} text="Edit existing records" />
          <PermissionItem allowed={false} text="Delete records" />
          <PermissionItem allowed={false} text="Manage operators" />
        </div>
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

function PermissionItem({ allowed, text }: { allowed: boolean; text: string }) {
  return (
    <div className="flex items-center gap-3">
      {allowed ? (
        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      ) : (
        <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      )}
      <span className={`text-sm ${allowed ? "text-slate-700" : "text-slate-500"}`}>
        {text}
      </span>
    </div>
  );
}
