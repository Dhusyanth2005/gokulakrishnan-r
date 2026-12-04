import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createAdminClient,
  DEFAULT_ADMIN_KEY,
  isSupabaseConfigured,
  supabase,
} from "../lib/supabase";

const SESSION_KEY = "physio_admin_key";

export default function AdminWorksManagement() {
  const [storedKey, setStoredKey] = useState(() => sessionStorage.getItem(SESSION_KEY) || "");
  const [keyInput, setKeyInput] = useState("");
  const [keyError, setKeyError] = useState("");

  const isUnlocked = storedKey === DEFAULT_ADMIN_KEY;
  const adminClient = useMemo(
    () => (isUnlocked ? createAdminClient(storedKey) : null),
    [isUnlocked, storedKey]
  );

  const [tab, setTab] = useState("works");
  const [works, setWorks] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Upload modal state
  const [uploadOpen, setUploadOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const meta = document.querySelector('meta[name="robots"]');
    const prev = meta?.getAttribute("content") || "index, follow";
    if (meta) meta.setAttribute("content", "noindex, nofollow");
    return () => {
      if (meta) meta.setAttribute("content", prev);
    };
  }, []);

  const flashStatus = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(""), 3500);
  };

  useEffect(() => {
    if (!errorMsg) return;
    const t = setTimeout(() => setErrorMsg(""), 5000);
    return () => clearTimeout(t);
  }, [errorMsg]);

  const fetchAll = useCallback(async () => {
    if (!supabase || !isUnlocked) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const [worksRes, reviewsRes] = await Promise.all([
        supabase.from("works").select("*").order("created_at", { ascending: false }),
        supabase.from("reviews").select("*").order("created_at", { ascending: false }),
      ]);
      if (worksRes.error) throw worksRes.error;
      if (reviewsRes.error) throw reviewsRes.error;
      setWorks(worksRes.data || []);
      setReviews(reviewsRes.data || []);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load data from Supabase.");
    } finally {
      setLoading(false);
    }
  }, [isUnlocked]);

  useEffect(() => {
    if (isUnlocked && isSupabaseConfigured) {
      fetchAll();
    }
  }, [isUnlocked, fetchAll]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleUnlock = (e) => {
    e.preventDefault();
    if (keyInput.trim() === DEFAULT_ADMIN_KEY) {
      sessionStorage.setItem(SESSION_KEY, keyInput.trim());
      setStoredKey(keyInput.trim());
      setKeyInput("");
      setKeyError("");
    } else {
      setKeyError("Invalid security key. Please try again.");
    }
  };

  const handleLock = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setStoredKey("");
  };

  const handleFileChange = (e) => {
    const picked = e.target.files?.[0] || null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(picked);
    setPreviewUrl(picked ? URL.createObjectURL(picked) : "");
  };

  const closeUploadModal = () => {
    if (uploading) return;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl("");
    setUploadOpen(false);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!adminClient || !file) return;
    setUploading(true);
    setErrorMsg("");
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const storagePath = `gallery/${Date.now()}-${safeName}`;

      const { error: uploadErr } = await adminClient.storage
        .from("works")
        .upload(storagePath, file, { cacheControl: "3600", upsert: false });
      if (uploadErr) {
        if (/bucket not found/i.test(uploadErr.message)) {
          throw new Error("Storage bucket 'works' not found. Run supabase-setup.sql in Supabase SQL Editor (or create a public bucket named 'works' in Storage).");
        }
        throw uploadErr;
      }

      const { data: pubData } = adminClient.storage.from("works").getPublicUrl(storagePath);
      const imageUrl = pubData.publicUrl;

      const { data: inserted, error: insertErr } = await adminClient
        .from("works")
        .insert({
          image_url: imageUrl,
          storage_path: storagePath,
          alt: "Clinical physiotherapy session",
        })
        .select()
        .single();
      if (insertErr) throw insertErr;

      setWorks((prev) => [inserted, ...prev]);
      closeUploadModal();
      flashStatus("Work image uploaded.");
    } catch (err) {
      setErrorMsg(err.message || "Upload failed. Check your Supabase policies and key.");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteWork = async (work) => {
    if (!adminClient) return;
    setBusyId(work.id);
    setErrorMsg("");
    try {
      if (work.storage_path) {
        const { error: storageErr } = await adminClient.storage
          .from("works")
          .remove([work.storage_path]);
        if (storageErr && !/not found/i.test(storageErr.message)) {
          throw storageErr;
        }
      }
      const { error: dbErr } = await adminClient.from("works").delete().eq("id", work.id);
      if (dbErr) throw dbErr;

      setWorks((prev) => prev.filter((w) => w.id !== work.id));
      flashStatus("Image deleted from gallery & storage.");
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete image.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!adminClient) return;
    setBusyId(reviewId);
    setErrorMsg("");
    try {
      const { error: dbErr } = await adminClient.from("reviews").delete().eq("id", reviewId);
      if (dbErr) throw dbErr;
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      flashStatus("Review deleted.");
    } catch (err) {
      setErrorMsg(err.message || "Failed to delete review.");
    } finally {
      setBusyId(null);
    }
  };

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-[#F5FAFF] text-[#0C2340] grid place-items-center px-4">
        <div className="w-full max-w-md rounded-3xl border border-ink/10 bg-white p-7 sm:p-8 shadow-xl">
          <div>
            <span className="grid place-items-center w-11 h-11 rounded-2xl bg-[#E0F2FE] text-[#0EA5E9]">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </span>
          </div>
          <h1 className="mt-5 font-display text-3xl font-semibold">Admin access</h1>
          <p className="mt-2 text-sm text-[#0C2340]/70">
            Enter the security key to manage clinical work photos and visitor reviews.
          </p>
          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-key" className="block text-sm font-medium text-[#0C2340]/80">
                Security key
              </label>
              <input
                id="admin-key"
                type="password"
                required
                autoFocus
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Enter security key"
                className="mt-1.5 w-full rounded-xl border border-[#0C2340]/15 bg-[#F5FAFF] px-4 py-3 text-sm focus:border-[#0EA5E9] focus:outline-none"
              />
              {keyError && <p className="mt-2 text-xs font-medium text-[#F26B5B]">{keyError}</p>}
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0EA5E9] py-3 text-sm font-semibold text-white transition hover:opacity-95"
            >
              Unlock management
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5FAFF] text-[#0C2340]">
      <header className="sticky top-0 z-40 border-b border-[#0C2340]/10 bg-[#F5FAFF]/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between gap-4">
          <h1 className="font-display text-lg sm:text-xl font-semibold">Works & Review Management</h1>
          <div className="flex items-center gap-2">
            {tab === "works" && (
              <button
                type="button"
                disabled={!isSupabaseConfigured}
                onClick={() => setUploadOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0EA5E9] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-40"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Upload image
              </button>
            )}
            <button
              type="button"
              onClick={handleLock}
              className="rounded-xl border border-[#0C2340]/15 bg-white px-3.5 py-2 text-sm font-semibold text-[#0C2340]/80 hover:bg-[#E0F2FE]"
            >
              Lock
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        {!isSupabaseConfigured && (
          <div className="mb-8 rounded-2xl border border-[#F26B5B]/40 bg-[#F26B5B]/10 p-5 text-sm">
            <p className="font-semibold text-[#0C2340]">Supabase is not configured yet.</p>
            <p className="mt-1 text-[#0C2340]/80">
              Add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to a <code>.env</code> file (see <code>.env.example</code>) and run <code>supabase-setup.sql</code> in your Supabase SQL Editor.
            </p>
          </div>
        )}

        <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
          <div className="inline-flex rounded-2xl border border-[#0C2340]/10 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab("works")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === "works" ? "bg-[#0EA5E9] text-white" : "text-[#0C2340]/70 hover:text-[#0C2340]"
              }`}
            >
              Works Gallery ({works.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("reviews")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === "reviews" ? "bg-[#0EA5E9] text-white" : "text-[#0C2340]/70 hover:text-[#0C2340]"
              }`}
            >
              Reviews ({reviews.length})
            </button>
          </div>

          <button
            type="button"
            onClick={fetchAll}
            disabled={loading || !isSupabaseConfigured}
            className="rounded-xl border border-[#0C2340]/15 bg-white px-4 py-2 text-sm font-semibold text-[#0C2340]/80 hover:bg-[#E0F2FE] disabled:opacity-40"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {tab === "works" ? (
          works.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#0C2340]/20 bg-white p-12 text-center">
              <p className="font-display text-xl font-semibold">No uploaded work photos yet</p>
              <p className="mt-2 text-sm text-[#0C2340]/65">
                Click <strong>Upload image</strong> to add clinical photos to your gallery.
              </p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {works.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-col overflow-hidden rounded-3xl border border-[#0C2340]/10 bg-white shadow-sm"
                >
                  <div className="h-64 bg-[#E0F2FE]/40 overflow-hidden">
                    <img
                      src={w.image_url}
                      alt={w.alt}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="font-medium text-sm text-[#0C2340]">{w.alt}</p>
                      <p className="mt-1 text-xs text-[#0C2340]/55">
                        {new Date(w.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === w.id}
                      onClick={() => handleDeleteWork(w)}
                      className="mt-4 w-full rounded-xl border border-[#F26B5B]/35 bg-[#F26B5B]/10 py-2 text-sm font-semibold text-[#c94536] transition hover:bg-[#F26B5B] hover:text-white disabled:opacity-50"
                    >
                      {busyId === w.id ? "Deleting..." : "Delete image"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : reviews.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#0C2340]/20 bg-white p-12 text-center">
            <p className="font-display text-xl font-semibold">No visitor reviews in database yet</p>
            <p className="mt-2 text-sm text-[#0C2340]/65">
              Reviews submitted from the portfolio's <strong>Leave a review</strong> popup will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#0C2340]/10 bg-white p-5 shadow-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#0C2340]">{r.name}</span>
                    <span className="text-xs text-[#0C2340]/60">· {r.role?.trim() || "Patient"}</span>
                    <span className="rounded-full bg-[#E0F2FE] px-2.5 py-0.5 text-xs font-semibold text-[#0EA5E9]">
                      {r.rating} ★
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#0C2340]/80">“{r.quote}”</p>
                  <p className="mt-1.5 text-xs text-[#0C2340]/50">
                    {new Date(r.created_at).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => handleDeleteReview(r.id)}
                  className="shrink-0 rounded-xl border border-[#F26B5B]/35 bg-[#F26B5B]/10 px-4 py-2 text-sm font-semibold text-[#c94536] transition hover:bg-[#F26B5B] hover:text-white disabled:opacity-50"
                >
                  {busyId === r.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      {uploadOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-[#0C2340]/70 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Upload work image">
          <div className="w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-[#0C2340]/10">
              <h2 className="font-display text-2xl font-semibold">Upload work photo</h2>
              <button type="button" onClick={closeUploadModal} aria-label="Close" className="grid place-items-center w-9 h-9 rounded-full hover:bg-[#E0F2FE]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
            <form onSubmit={handleUpload} className="p-6 space-y-4">
              <div>
                <label htmlFor="work-file" className="block text-sm font-medium text-[#0C2340]/80">
                  Image file
                </label>
                <input
                  id="work-file"
                  type="file"
                  accept="image/*"
                  required
                  onChange={handleFileChange}
                  className="mt-1.5 block w-full text-sm file:mr-4 file:rounded-xl file:border-0 file:bg-[#E0F2FE] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-[#0EA5E9] hover:file:bg-[#0EA5E9] hover:file:text-white"
                />
              </div>
              {previewUrl && (
                <div className="h-48 overflow-hidden rounded-2xl border border-[#0C2340]/10 bg-[#F5FAFF]">
                  <img src={previewUrl} alt="Preview" className="h-full w-full object-cover object-top" />
                </div>
              )}
              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeUploadModal}
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-[#0C2340]/70 hover:bg-[#E0F2FE]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploading || !file}
                  className="rounded-xl bg-[#0EA5E9] px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
                >
                  {uploading ? "Uploading..." : "Upload"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {(statusMsg || errorMsg) && (
        <div className="fixed bottom-5 right-5 z-[60] flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-2.5" role="status" aria-live="polite">
          {errorMsg && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#F26B5B]/40 bg-white px-4 py-3.5 text-sm font-medium text-[#0C2340] shadow-xl">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#F26B5B]/15 text-[#c94536]">!</span>
              <p className="flex-1 leading-snug">{errorMsg}</p>
              <button type="button" onClick={() => setErrorMsg("")} aria-label="Dismiss error" className="shrink-0 text-[#0C2340]/50 hover:text-[#0C2340]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
          )}
          {statusMsg && (
            <div className="flex items-center gap-3 rounded-2xl border border-[#0EA5E9]/30 bg-[#0C2340] px-4 py-3.5 text-sm font-semibold text-white shadow-xl">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#0EA5E9] text-white">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>
              </span>
              <p className="flex-1 leading-snug">{statusMsg}</p>
              <button type="button" onClick={() => setStatusMsg("")} aria-label="Dismiss notification" className="shrink-0 text-white/60 hover:text-white">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
