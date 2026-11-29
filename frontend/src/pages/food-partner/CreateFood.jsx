import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { foodApi, getErrorMessage, getFieldErrors } from "../../lib/api";
import { useToast } from "../../contexts/ToastContext";
import { Field, FormError, TextArea } from "../../components/Form";
import { Icon } from "../../components/ui";

const MAX_MB = 100;
const SUGGESTED = ["Burgers", "Pizza", "Biryani", "Desserts", "Street food", "Healthy", "Drinks"];

export default function CreateFood() {
  const navigate = useNavigate();
  const toast = useToast();
  const fileInputRef = useRef(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", category: "" });
  const [videoFile, setVideoFile] = useState(null);
  const [videoURL, setVideoURL] = useState("");
  const [dragging, setDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!videoFile) {
      setVideoURL("");
      return;
    }
    const url = URL.createObjectURL(videoFile);
    setVideoURL(url);
    return () => URL.revokeObjectURL(url);
  }, [videoFile]);

  // Warn before leaving mid-upload
  useEffect(() => {
    if (!submitting) return;
    const onBeforeUnload = (e) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [submitting]);

  const pickFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setErrors((e) => ({ ...e, video: "Please choose a video file (MP4, WebM or MOV)." }));
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setErrors((e) => ({ ...e, video: `Video must be smaller than ${MAX_MB}MB.` }));
      return;
    }
    setErrors((e) => ({ ...e, video: undefined }));
    setVideoFile(file);
    if (!form.name) {
      const guess = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim().slice(0, 80);
      if (guess.length >= 2) setForm((f) => ({ ...f, name: guess.charAt(0).toUpperCase() + guess.slice(1) }));
    }
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!videoFile) nextErrors.video = "Add a video of your dish.";
    if (form.name.trim().length < 2) nextErrors.name = "Name must be at least 2 characters.";
    if (form.price !== "" && Number(form.price) < 0) nextErrors.price = "Price can't be negative.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    setFormError("");
    setProgress(0);
    try {
      const fd = new FormData();
      fd.append("name", form.name.trim());
      fd.append("description", form.description.trim());
      if (form.price !== "") fd.append("price", form.price);
      if (form.category.trim()) fd.append("category", form.category.trim());
      fd.append("video", videoFile);
      const { data } = await foodApi.create(fd, (evt) => {
        if (evt.total) setProgress(Math.round((evt.loaded / evt.total) * 100));
      });
      toast.success("Your video is live!");
      navigate(`/watch/${data.food._id}`);
    } catch (err) {
      setErrors(getFieldErrors(err));
      setFormError(getErrorMessage(err, "Upload failed. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <Link to="/dashboard" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-white">
        <Icon name="back" size={16} /> Dashboard
      </Link>
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Upload a dish</h1>
      <p className="mt-1 text-sm text-muted">Short vertical clips (under 60 seconds) perform best.</p>

      <form onSubmit={onSubmit} className="mt-6 grid gap-6 md:grid-cols-[minmax(0,280px)_1fr]" noValidate>
        {/* Video picker */}
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={(e) => {
              pickFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {videoURL ? (
            <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-line bg-black">
              <video src={videoURL} className="h-full w-full object-cover" controls playsInline muted loop autoPlay />
              {!submitting && (
                <div className="absolute inset-x-0 top-0 flex justify-end gap-2 p-2">
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="rounded-full bg-black/60 px-3 py-1.5 text-xs font-semibold backdrop-blur-md hover:bg-black/80">
                    Replace
                  </button>
                  <button type="button" onClick={() => setVideoFile(null)} className="rounded-full bg-black/60 p-1.5 backdrop-blur-md hover:bg-black/80" aria-label="Remove video">
                    <Icon name="close" size={16} />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), fileInputRef.current?.click())}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pickFile(e.dataTransfer?.files?.[0]);
              }}
              className={`flex aspect-[9/16] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${
                errors.video ? "border-red-500/60 bg-red-500/5" : dragging ? "border-primary bg-primary/10" : "border-line bg-surface hover:border-white/25"
              }`}
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                <Icon name="upload" size={26} />
              </span>
              <p className="font-semibold">Select a video</p>
              <p className="text-xs text-muted">or drag and drop<br />MP4, WebM, MOV · up to {MAX_MB}MB</p>
            </div>
          )}
          {errors.video && <p className="mt-2 text-xs font-medium text-red-300" role="alert">{errors.video}</p>}
          {videoFile && (
            <p className="mt-2 truncate text-xs text-muted">
              {videoFile.name} · {(videoFile.size / 1024 / 1024).toFixed(1)} MB
            </p>
          )}
        </div>

        {/* Details */}
        <div className="card space-y-5 p-5 sm:p-6">
          <FormError message={formError} />
          <Field label="Dish name" placeholder="e.g. Spicy Paneer Wrap" value={form.name} onChange={set("name")} error={errors.name} required maxLength={80} disabled={submitting} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Price" hint="optional" type="number" inputMode="decimal" min="0" step="0.01" placeholder="149" value={form.price} onChange={set("price")} error={errors.price} disabled={submitting} />
            <Field label="Category" hint="optional" placeholder="e.g. Wraps" value={form.category} onChange={set("category")} error={errors.category} maxLength={30} list="category-suggestions" disabled={submitting} />
            <datalist id="category-suggestions">
              {SUGGESTED.map((c) => <option key={c} value={c} />)}
            </datalist>
          </div>
          <TextArea
            label="Description"
            hint="optional"
            rows={4}
            placeholder="Ingredients, taste, spice level, portion size…"
            value={form.description}
            onChange={set("description")}
            error={errors.description}
            maxLength={500}
            disabled={submitting}
          />

          {submitting && (
            <div aria-live="polite">
              <div className="mb-1.5 flex justify-between text-xs font-medium">
                <span>{progress < 100 ? "Uploading…" : "Processing…"}</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-[width] duration-200" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5">
            {submitting ? "Publishing…" : <><Icon name="upload" size={18} /> Publish video</>}
          </button>
        </div>
      </form>
    </div>
  );
}
