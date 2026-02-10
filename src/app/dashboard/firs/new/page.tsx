"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface Criminal {
  id: number;
  name: string;
  criminal_no: string;
}

export default function NewFIRPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [criminals, setCriminals] = useState<Criminal[]>([]);
  const [loadingCriminals, setLoadingCriminals] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    fir_no: "",
    criminal_id: "",
    crime: "",
    address: "",
    crime_date: "",
    gender: "MALE",
    aadhaar: "",
  });

  useEffect(() => {
    fetchCriminals();
  }, []);

  async function fetchCriminals() {
    try {
      const res = await fetch("/api/criminals");
      if (!res.ok) throw new Error("Failed to fetch criminals");
      const data = await res.json();
      setCriminals(data);
    } catch (error: any) {
      console.error("Failed to fetch criminals:", error);
      setError("Failed to load criminals list");
    } finally {
      setLoadingCriminals(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/firs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          criminal_id: formData.criminal_id ? parseInt(formData.criminal_id) : null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to create FIR");
      }

      router.push("/dashboard/firs");
    } catch (error: any) {
      setError(error.message || "Failed to file FIR");
    } finally {
      setLoading(false);
    }
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">File New FIR</h1>
        <p className="text-sm text-slate-500 mt-1">
          Fill in the details to register a new First Information Report
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* FIR Number */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              FIR Number <span className="text-red-500">*</span>
            </label>
            <input
              required
              name="fir_no"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={formData.fir_no}
              onChange={handleChange}
              placeholder="FIR-001"
            />
          </div>

          {/* Associated Criminal */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Associated Criminal
            </label>
            {loadingCriminals ? (
              <div className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-500">
                Loading criminals...
              </div>
            ) : (
              <select
                name="criminal_id"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={formData.criminal_id}
                onChange={handleChange}
              >
                <option value="">-- Select Criminal (Optional) --</option>
                {criminals.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.criminal_no})
                  </option>
                ))}
              </select>
            )}
            <p className="text-xs text-slate-500 mt-1">
              Optional: Link this FIR to an existing criminal
            </p>
          </div>

          {/* Crime Type */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Crime Type <span className="text-red-500">*</span>
            </label>
            <input
              required
              name="crime"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={formData.crime}
              onChange={handleChange}
              placeholder="e.g., Theft, Robbery, Assault"
            />
          </div>

          {/* Crime Date */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Crime Date
            </label>
            <input
              type="date"
              name="crime_date"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={formData.crime_date}
              onChange={handleChange}
            />
          </div>

          {/* Gender */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Suspect Gender
            </label>
            <select
              name="gender"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          {/* Aadhaar Number */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Aadhaar Number
            </label>
            <input
              name="aadhaar"
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              value={formData.aadhaar}
              onChange={handleChange}
              placeholder="XXXX-XXXX-XXXX"
              maxLength={12}
              pattern="[0-9]{12}"
            />
            <p className="text-xs text-slate-500 mt-1">
              12-digit Aadhaar number (optional)
            </p>
          </div>
        </div>

        {/* Crime Location */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Crime Location
          </label>
          <textarea
            name="address"
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            rows={3}
            value={formData.address}
            onChange={handleChange}
            placeholder="Enter detailed crime location/address"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-4 border-t border-slate-200">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Filing FIR...
              </>
            ) : (
              <>
                <svg
                  className="w-5 h-5"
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
                File FIR
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            disabled={loading}
            className="px-6 py-2 bg-slate-200 hover:bg-slate-300 disabled:bg-slate-100 text-slate-700 rounded-lg font-medium transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>

      {/* Help Text */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex gap-3">
          <svg
            className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <div>
            <h3 className="text-sm font-medium text-blue-900">Filing Tips</h3>
            <ul className="text-sm text-blue-700 mt-2 space-y-1">
              <li>• FIR number must be unique</li>
              <li>• You can link this FIR to an existing criminal or leave it unlinked</li>
              <li>• Crime type and FIR number are mandatory fields</li>
              <li>• Add as much detail as possible in the crime location field</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
