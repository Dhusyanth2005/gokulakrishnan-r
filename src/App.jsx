import { useEffect, useRef, useState } from "react";
import { Route, Routes } from "react-router-dom";
import "@google/model-viewer";
import { supabase } from "./lib/supabase";
import AdminWorksManagement from "./pages/AdminWorksManagement";
import muscleFigureModel from "./assets/human-muscle-figure.glb";
import whoCertPdf from "./assets/WHO certificate f965d5ee-b922-451a-ae98-14a27a1d346d.pdf";
import cervicalSpineImg from "./assets/primephysio-cervical-spine.png";
import generalFitnessImg from "./assets/physio-certificate-1.jpeg";
import supplementsWorkshopImg from "./assets/anticlock-supplements-workshop.jpeg";
import cardiacRehabImg from "./assets/physio-certificate-3.jpeg";
import aboutPhoto from "./assets/gokulakrishnan-about.jpg";
import skillAssessmentIcon from "./assets/skills/skill-assessment.png";
import skillTreatmentIcon from "./assets/skills/skill-treatment.png";
import skillEvidenceIcon from "./assets/skills/skill-evidence.png";
import skillEducationIcon from "./assets/skills/skill-education.png";
import skillProblemSolvingIcon from "./assets/skills/skill-problem-solving.png";
import skillTeamworkIcon from "./assets/skills/skill-teamwork.png";
import glitterTexture from "./assets/glitter-texture.svg";
import logoImg from "./assets/logo.png";
import ReviewCarousel from "./components/ReviewCarousel";
import DepthCarousel from "./components/DepthCarousel";

/* ---------- Content (from Gokulakrishnan_R_CV) ---------- */
const PROFILE = {
  name: "Gokulakrishnan R",
  role: "Physiotherapist",
  phone: "+91 9942832886",
  email: "krishnankinetic@gmail.com",
  linkedin: "https://www.linkedin.com/in/gokulakrishnan-r-377737406",
  objective:
    "I want to work in a progressive healthcare organization where I can apply my physiotherapy knowledge, clinical skills and evidence-based practice to improve patient outcomes, while continuing to build my professional competence.",
};

const EXPERIENCE = [
  { role: "Trainee", org: "Meenakshi Multi-speciality Hospital", place: "Thanjavur", when: "Sep 2024" },
  { role: "Trainee", org: "Vinodagan Memorial Hospital", place: "Thanjavur", when: "Oct 2024" },
  { role: "Trainee", org: "Dr. Sankar's Ortho Clinic", place: "Thanjavur", when: "Nov 2024" },
  { role: "Trainee", org: "Sri Kamatchi Multi-speciality Hospital", place: "Thanjavur", when: "Dec 2024" },
  { role: "Intern", org: "Shree Sivaa Hospital", place: "Coimbatore", when: "Apr 2026" },
  { role: "Intern", org: "Pro Care Physiotherapy and Rehabilitation Center", place: "Coimbatore", when: "May 2026" },
  { role: "Intern", org: "Omandurar Government Multi-Super Speciality Hospital", place: "Chennai", when: "Jul – Oct 2026" },
];

const SKILLS = [
  {
    t: "Patient assessment & clinical examination",
    d: "Structured history, movement and posture screening, joint range-of-motion and muscle strength testing to pinpoint the root cause of pain or functional limitation.",
    icon: skillAssessmentIcon,
    rgb: "34, 199, 232",
    bg1: "#07222B",
    bg2: "#0D3744",
  },
  {
    t: "Treatment planning & application",
    d: "Goal-based rehabilitation plans built around the patient's clinical findings—combining therapeutic exercise, manual mobilization, and functional training for steady recovery.",
    icon: skillTreatmentIcon,
    rgb: "242, 111, 41",
    bg1: "#2B1308",
    bg2: "#421E0E",
  },
  {
    t: "Evidence-based practice",
    d: "Choosing clinical techniques, exercise progressions, and outcome measures that current physiotherapy research supports rather than relying on routine alone.",
    icon: skillEvidenceIcon,
    rgb: "56, 189, 248",
    bg1: "#091E32",
    bg2: "#102F4C",
  },
  {
    t: "Patient education & counseling",
    d: "Explaining the 'why' behind every movement, posture cue, and precaution in clear everyday language so patients stay confident and home exercise actually happens.",
    icon: skillEducationIcon,
    rgb: "14, 165, 233",
    bg1: "#08262B",
    bg2: "#0E3C42",
  },
  {
    t: "Problem-solving",
    d: "Re-evaluating symptoms session by session and adapting load, technique, or progression promptly whenever a patient's response or recovery pace changes.",
    icon: skillProblemSolvingIcon,
    rgb: "245, 184, 46",
    bg1: "#271D07",
    bg2: "#3C2D0C",
  },
  {
    t: "Teamwork",
    d: "Working closely alongside doctors, nurses, and fellow physiotherapists across wards and outpatient clinics to coordinate safe, seamless patient care.",
    icon: skillTeamworkIcon,
    rgb: "234, 179, 8",
    bg1: "#1F1D08",
    bg2: "#322E0D",
  },
];

const CERTS = [
  { t: "Basic Emergency Care", by: "World Health Organization (WHO Academy)", when: "Oct 2026", file: whoCertPdf, type: "pdf" },
  { t: "Dietary Supplements & Evidence-Based Science and Wearable Technology & Data Tracking", by: "AntiClock Sports Health & Fitness Academy · Workshop", when: "22 Nov 2026", file: supplementsWorkshopImg, type: "image" },
  { t: "Certificate in General Fitness Training", by: "AntiClock Sports Health & Fitness · A+ grade", when: "Nov 2026", file: generalFitnessImg, type: "image" },
  { t: 'Cervical Spine Myelopathy "Small Wins Approach"', by: "PRIMEPHYSIO Training UK · 8 CPD hours", when: "Sep 2026", file: cervicalSpineImg, type: "image" },
  { t: "Healing Beyond the Heart: The Transformative Impact of Cardiac Rehabilitation", by: "Academy of Government Physiotherapy Professionals · Webinar", when: "15 Aug 2026", file: cardiacRehabImg, type: "image" },
  { t: "National Physiotherapy Conference: to keep body and mind in dynamic state", by: "saaarcs-forum", when: "2025" },
  { t: "Physiotherapy Frontier: Insights and Innovations", by: "Tamil Nadu Government Physiotherapist Association · World Physiotherapy Day", when: "2025" },
  { t: "Workshop on Ergonomics: Pain Free Work Spaces, Role of Professionals", by: "Workshop", when: "Jun 2025" },
  { t: "Customer Care Management", by: "Meenakshi Hospital", when: "Sep 2024" },
  { t: "International Physiotherapy Conference Physiotroops 2k23", by: "Christian College of Physiotherapy, Colachel", when: "2023" },
];

function CertModal({ cert, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  const src = cert.file;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center p-2.5 sm:p-4 modal-fade" role="dialog" aria-modal="true" aria-label={cert.t}>
      <button className="absolute inset-0 bg-ink/70 backdrop-blur-sm cursor-default" aria-label="Close certificate" onClick={onClose} />
      <div className="relative modal-pop w-full max-w-4xl max-h-[90dvh] flex flex-col rounded-2xl sm:rounded-3xl bg-white shadow-2xl overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 p-4 sm:p-5 border-b border-ink/10">
          <div className="flex items-start justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <p className="font-display text-base sm:text-lg font-semibold leading-snug">{cert.t}</p>
              <p className="mt-0.5 text-xs sm:text-sm text-ink/60">{cert.by}</p>
            </div>
            <button onClick={onClose} aria-label="Close" className="sm:hidden shrink-0 grid place-items-center w-9 h-9 rounded-full bg-mint/60 hover:bg-mint">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={src}
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto text-center rounded-xl bg-mint/70 sm:bg-transparent px-3.5 py-2 text-xs sm:text-sm font-semibold text-teal hover:bg-mint transition"
            >
              Open in new tab
            </a>
            <button onClick={onClose} aria-label="Close" className="hidden sm:grid place-items-center w-10 h-10 rounded-full hover:bg-mint">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-mint/40 p-2.5 sm:p-5">
          {cert.type === "pdf" ? (
            <>
              <iframe src={src} title={cert.t} className="hidden sm:block w-full h-[70vh] rounded-xl bg-white" />
              <div className="sm:hidden flex flex-col items-center justify-center text-center rounded-2xl bg-white p-6 py-10 shadow-sm">
                <span className="grid place-items-center w-14 h-14 rounded-2xl bg-mint text-teal">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                </span>
                <p className="mt-4 font-display text-lg font-semibold text-ink">PDF Certificate</p>
                <p className="mt-1 text-xs text-ink/65">Tap below to view or download this PDF on your phone.</p>
                <div className="mt-5 flex w-full flex-col gap-2.5">
                  <a
                    href={src}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full rounded-xl bg-teal py-2.5 text-sm font-semibold text-white"
                  >
                    View PDF
                  </a>
                  <a
                    href={src}
                    download
                    className="w-full rounded-xl border border-ink/15 py-2.5 text-sm font-semibold text-ink"
                  >
                    Download PDF
                  </a>
                </div>
              </div>
            </>
          ) : (
            <img src={src} alt={`Certificate: ${cert.t}`} className="mx-auto max-h-[72dvh] w-auto max-w-full rounded-xl shadow" />
          )}
        </div>
      </div>
    </div>
  );
}

const MAX_REVIEW_WORDS = 25;
const MAX_REVIEW_CHARS = 180;

function countWords(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function clampReviewWords(text) {
  const words = text.trim().split(/\s+/);
  if (words.length <= MAX_REVIEW_WORDS) return text;
  return words.slice(0, MAX_REVIEW_WORDS).join(" ");
}

function ReviewModal({ form, setForm, onSubmit, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center p-4 modal-fade" role="dialog" aria-modal="true" aria-label="Leave a review">
      <button className="absolute inset-0 bg-ink/70 backdrop-blur-sm cursor-default" aria-label="Close review form" onClick={onClose} />
      <div className="relative modal-pop w-full max-w-lg rounded-3xl bg-white shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between gap-4 p-6 border-b border-ink/10">
          <div>
            <h3 className="font-display text-2xl font-semibold text-ink">Share your feedback</h3>
            <p className="mt-1 text-sm text-ink/65">Worked with me as a patient, colleague, or supervisor?</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="grid place-items-center w-10 h-10 shrink-0 rounded-full hover:bg-mint">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <span className="block text-sm font-medium text-ink/80">Rating</span>
            <div className="mt-1.5 flex items-center gap-1.5" role="group" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, rating: star }))}
                  aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                  aria-pressed={form.rating === star}
                  className={`p-1 rounded-lg transition hover:scale-110 ${
                    star <= form.rating ? "text-coral" : "text-ink/20"
                  }`}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="review-name" className="block text-sm font-medium text-ink/80">Your name</label>
            <input
              id="review-name"
              type="text"
              required
              autoFocus
              maxLength={50}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Dr. Ramesh K. or Priya M."
              className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-4 py-2.5 text-sm text-ink placeholder:text-ink/40 focus:border-teal focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="review-role" className="block text-sm font-medium text-ink/80">Role or city (optional)</label>
            <input
              id="review-role"
              type="text"
              maxLength={60}
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              placeholder="e.g. Outpatient Patient · Chennai"
              className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-4 py-2.5 text-sm text-ink placeholder:text-ink/40 focus:border-teal focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="review-quote" className="block text-sm font-medium text-ink/80">Your review</label>
              <span className={`text-xs font-medium ${countWords(form.quote) >= MAX_REVIEW_WORDS ? "text-coral" : "text-ink/50"}`}>
                {countWords(form.quote)} / {MAX_REVIEW_WORDS} words
              </span>
            </div>
            <textarea
              id="review-quote"
              rows={3}
              required
              maxLength={MAX_REVIEW_CHARS}
              value={form.quote}
              onChange={(e) => {
                const val = e.target.value;
                const next = countWords(val) > MAX_REVIEW_WORDS ? clampReviewWords(val) : val;
                setForm((f) => ({ ...f, quote: next }));
              }}
              placeholder="Share your experience (up to 25 words)..."
              className="mt-1.5 w-full rounded-xl border border-ink/15 bg-paper px-4 py-2.5 text-sm text-ink placeholder:text-ink/40 focus:border-teal focus:outline-none resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-ink/70 hover:bg-mint/60"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-teal px-6 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:shadow-md"
            >
              Submit review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const NAV = [
  ["about", "About"],
  ["works", "Works"],
  ["experience", "Experience"],
  ["skills", "Skills"],
  ["research", "Research"],
  ["learning", "Learning"],
  ["reviews", "Reviews"],
  ["contact", "Contact"],
];

/* ---------- Helpers ---------- */
function useReveal() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) return setShown(true);
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && (setShown(true), io.disconnect()),
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, shown];
}

function Reveal({ children, delay = 0, className = "", fall = false }) {
  const [ref, shown] = useReveal();
  return (
    <div
      ref={ref}
      className={`${fall ? "reveal-fall" : "reveal"} ${shown ? "reveal-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function SectionHead({ title, note }) {
  return (
    <Reveal className="mb-12 max-w-2xl">
      <h2 className="font-display text-4xl sm:text-5xl text-ink leading-tight">{title}</h2>
      {note && <p className="mt-4 text-lg text-ink/70 leading-relaxed">{note}</p>}
    </Reveal>
  );
}

/* ---------- Hero visuals ---------- */
function Pulse() {
  return (
    <svg viewBox="0 0 800 120" className="w-full h-24 sm:h-28" aria-hidden="true" preserveAspectRatio="none">
      <path
        className="ecg"
        d="M0 60 H180 L205 60 L225 20 L250 100 L272 6 L295 60 H430 L450 60 L468 38 L486 60 H620 L640 60 L660 24 L682 96 L702 60 H800"
        fill="none"
        stroke="#F26B5B"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ---------- Page ---------- */
function PortfolioPage() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [cert, setCert] = useState(null);
  const [works, setWorks] = useState([]);
  const [workLayouts, setWorkLayouts] = useState({});
  const [reviews, setReviews] = useState([]);
  const [reviewForm, setReviewForm] = useState({ name: "", role: "", rating: 5, quote: "" });
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewSent, setReviewSent] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const modelRef = useRef(null);

  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    (async () => {
      const [worksRes, reviewsRes] = await Promise.all([
        supabase.from("works").select("id, image_url, alt").order("created_at", { ascending: false }),
        supabase.from("reviews").select("id, name, role, rating, quote").order("created_at", { ascending: false }),
      ]);
      if (cancelled) return;
      if (!worksRes.error && worksRes.data) {
        setWorks(worksRes.data.map((w) => ({ id: w.id, image: w.image_url, alt: w.alt })));
      }
      if (!reviewsRes.error && reviewsRes.data) {
        setReviews(reviewsRes.data);
        setReviewIndex(reviewsRes.data.length >= 3 ? 1 : 0);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const name = reviewForm.name.trim().slice(0, 50);
    const quote = clampReviewWords(reviewForm.quote.trim()).slice(0, MAX_REVIEW_CHARS);
    const role = reviewForm.role.trim().slice(0, 60);
    if (!name || !quote) return;
    const nextReview = { name, role, rating: reviewForm.rating, quote };

    if (supabase) {
      const { data, error } = await supabase.from("reviews").insert(nextReview).select().single();
      setReviews((prev) => [error || !data ? nextReview : data, ...prev]);
    } else {
      setReviews((prev) => [nextReview, ...prev]);
    }

    setReviewIndex(0);
    setReviewForm({ name: "", role: "", rating: 5, quote: "" });
    setReviewOpen(false);
    setReviewSent(true);
    setTimeout(() => setReviewSent(false), 4000);
  };

  useEffect(() => {
    const el = modelRef.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now) => {
      const t = (now - start) / 1000;
      const deg = Math.sin(t * 0.55) * 80;
      el.cameraOrbit = `${deg.toFixed(2)}deg 80deg 95%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const els = NAV.map(([id]) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(hover: none), (max-width: 767px)");
    if (!mq.matches || !("IntersectionObserver" in window)) return;
    const cards = Array.from(document.querySelectorAll(".glitter-card"));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          e.target.classList.toggle("is-shining", e.isIntersecting);
        });
      },
      { threshold: 0.45, rootMargin: "-10% 0px -10% 0px" }
    );
    cards.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="bg-paper text-ink font-body antialiased overflow-x-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Figtree:wght@400;500;600;700&display=swap');
        :root{--ink:#0C2340;--teal:#0EA5E9;--mint:#E0F2FE;--paper:#F5FAFF;--coral:#F26B5B}
        html{scroll-behavior:smooth}
        .font-display{font-family:'Fraunces',Georgia,serif;font-optical-sizing:auto}
        .font-body{font-family:'Figtree',system-ui,sans-serif}
        .bg-paper{background:var(--paper)} .text-ink{color:var(--ink)} .bg-ink{background:var(--ink)}
        .text-teal{color:var(--teal)} .bg-teal{background:var(--teal)} .bg-mint{background:var(--mint)}
        .text-coral{color:var(--coral)} .bg-coral{background:var(--coral)} .border-teal{border-color:var(--teal)}
        .reveal{opacity:0;transform:translateY(18px);transition:opacity .7s ease,transform .7s cubic-bezier(.2,.7,.2,1)}
        .reveal-fall{opacity:0;transform:translateY(-52px) scale(.94) rotate(-1.5deg);transition:opacity .75s ease,transform .85s cubic-bezier(.22,1.15,.36,1)}
        .reveal-in,.reveal-fall.reveal-in{opacity:1;transform:none}
        .ecg{stroke-dasharray:1400;stroke-dashoffset:1400;animation:draw 2.6s .3s cubic-bezier(.4,0,.2,1) forwards,beat 3.2s 3s ease-in-out infinite}
        @keyframes draw{to{stroke-dashoffset:0}}
        @keyframes beat{0%,100%{opacity:1}50%{opacity:.55}}
        .vertebra{animation:sway 5s ease-in-out infinite alternate}
        @keyframes sway{from{transform:rotate(-3deg) translateX(-3px)}to{transform:rotate(3deg) translateX(3px)}}
        .pulse-dot{animation:ping 1.8s ease-in-out infinite}
        @keyframes ping{0%,100%{transform:scale(1)}50%{transform:scale(1.8)}}
        .hero-in{opacity:0;transform:translateY(24px);animation:heroIn .9s cubic-bezier(.2,.7,.2,1) forwards}
        @keyframes heroIn{to{opacity:1;transform:none}}
        .grid-bg{background-image:linear-gradient(rgba(14,165,233,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(14,165,233,.07) 1px,transparent 1px);background-size:36px 36px}
        .modal-fade{animation:mfade .25s ease both}.modal-pop{animation:mpop .35s cubic-bezier(.2,.8,.2,1) both}
        @keyframes mfade{from{opacity:0}to{opacity:1}}@keyframes mpop{from{opacity:0;transform:translateY(20px) scale(.96)}to{opacity:1;transform:none}}
        .tl-line{background:linear-gradient(var(--teal),rgba(14,165,233,.1))}
        .glitter-card{position:relative;overflow:hidden}
        .glitter-card::after{content:"";position:absolute;inset:-40% -20%;pointer-events:none;background:linear-gradient(115deg,transparent 38%,rgba(255,255,255,.18) 50%,transparent 62%);transform:translateX(-65%);transition:transform .9s ease}
        .glitter-card:hover::after,.glitter-card.is-shining::after{transform:translateX(65%)}
        a:focus-visible,button:focus-visible{outline:3px solid var(--coral);outline-offset:3px;border-radius:8px}
        @media (prefers-reduced-motion:reduce){
          html{scroll-behavior:auto}
          .reveal,.reveal-fall,.hero-in{opacity:1;transform:none;animation:none;transition:none}
          .ecg{animation:none;stroke-dashoffset:0}.vertebra,.pulse-dot,.modal-fade,.modal-pop{animation:none}
        }
      `}</style>

      {/* Header */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          scrolled ? "bg-paper/85 backdrop-blur-md shadow-[0_1px_0_rgba(11,46,58,.08)]" : ""
        }`}
      >
        <nav className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between">
          <a href="#top" className="flex items-center gap-2.5 font-display text-lg font-semibold">
            <img src={logoImg} alt="Gokulakrishnan R logo" className="h-9 w-auto object-contain" />
            {PROFILE.name}
          </a>
          <ul className="hidden md:flex items-center gap-1">
            {NAV.map(([id, label]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active === id ? "bg-mint text-teal" : "text-ink/70 hover:text-ink"
                  }`}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <button
            className="md:hidden p-2 rounded-lg"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </nav>
        {open && (
          <ul className="md:hidden bg-paper border-t border-ink/10 px-5 py-3">
            {NAV.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} onClick={() => setOpen(false)} className="block py-3 font-medium">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </header>

      {/* Hero */}
      <section id="top" className="relative pt-24 pb-10 grid-bg">
        <div className="mx-auto max-w-6xl px-5 grid lg:grid-cols-[1.1fr_.9fr] gap-8 items-center">
          <div>
            <p className="hero-in inline-flex items-center gap-2 rounded-full bg-mint px-4 py-1.5 text-sm font-semibold text-teal" style={{ animationDelay: ".1s" }}>
              <span className="w-2 h-2 rounded-full bg-coral pulse-dot" /> Bachelor of Physiotherapy · Open to roles
            </p>
            <h1 className="hero-in font-display mt-6 text-5xl sm:text-6xl lg:text-7xl font-semibold leading-[1.05]" style={{ animationDelay: ".25s" }}>
              Helping people move well, <span className="text-teal">one session at a time.</span>
            </h1>
            <p className="hero-in mt-6 max-w-xl text-lg text-ink/70 leading-relaxed" style={{ animationDelay: ".4s" }}>
              I'm {PROFILE.name}, a physiotherapist who has trained across hospitals and rehabilitation centers in Tamil Nadu.
            </p>
            <div className="hero-in mt-8 flex flex-col sm:inline-grid sm:grid-cols-2 gap-3" style={{ animationDelay: ".55s" }}>
              <a href="#contact" className="text-center rounded-xl bg-teal px-6 py-3 font-semibold text-white whitespace-nowrap transition hover:-translate-y-0.5 hover:shadow-lg">
                Get in touch
              </a>
              <a href="#experience" className="text-center rounded-xl border border-ink/20 px-6 py-3 font-semibold whitespace-nowrap transition hover:bg-mint">
                View experience
              </a>
            </div>
          </div>
          <div className="hero-in relative h-[340px] sm:h-[420px] lg:h-[540px]" style={{ animationDelay: ".4s" }}>
            <div
              className="pointer-events-none absolute inset-4 rounded-full"
              style={{ background: "radial-gradient(circle, rgba(14,165,233,0.22) 0%, rgba(14,165,233,0.06) 48%, transparent 72%)" }}
              aria-hidden="true"
            />
            <model-viewer
              ref={modelRef}
              src={muscleFigureModel}
              alt="3D human muscle figure"
              camera-orbit="0deg 80deg 95%"
              field-of-view="28deg"
              interaction-prompt="none"
              disable-zoom
              disable-pan
              exposure="1"
              shadow-intensity="0"
              aria-hidden="true"
              className="relative w-full h-full pointer-events-none select-none"
              style={{
                backgroundColor: "transparent",
                border: "none",
                outline: "none",
                filter: "drop-shadow(0 14px 28px rgba(11, 46, 58, 0.24))",
              }}
            />
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-5 mt-10">
          <Pulse />
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-24">
        <div className="mx-auto max-w-6xl px-5 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <SectionHead title="About me" />
            <Reveal delay={60}>
              <div className="overflow-hidden rounded-3xl border border-ink/10 bg-mint/40 shadow-sm max-w-sm">
                <img
                  src={aboutPhoto}
                  alt={`${PROFILE.name}, Physiotherapist`}
                  className="w-full h-auto object-cover object-top"
                />
              </div>
            </Reveal>
          </div>
          <Reveal delay={100} className="md:mt-8">
            <p className="text-xl leading-relaxed text-ink/80">{PROFILE.objective}</p>
            <dl className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {[
                [EXPERIENCE.length, "clinical rotations"],
                [3, "cities"],
                [CERTS.length, "courses & conferences"],
              ].map(([n, l]) => (
                <div key={l} className="rounded-2xl bg-mint p-4 sm:p-5 flex items-baseline justify-between gap-3 sm:block">
                  <dt className="font-display text-3xl sm:text-4xl font-semibold text-teal">{n}</dt>
                  <dd className="sm:mt-1 text-sm text-ink/70 text-right sm:text-left">{l}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 rounded-2xl border border-ink/10 bg-white p-5">
              <p className="font-semibold">Sir Issac Newton College of Physiotherapy</p>
              <p className="text-ink/70">Bachelor of Physiotherapy (BPT) · Nagapattinam · 2021 – 2025</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Works */}
      <section id="works" className="py-24 border-t border-ink/5">
        <div className="mx-auto max-w-6xl px-5">
          <SectionHead
            title="Clinical works"
            note="Moments from hands-on patient rehabilitation, exercise supervision, and community physiotherapy sessions."
          />
          {works.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink/20 bg-white/80 p-10 text-center">
              <p className="font-display text-2xl font-semibold text-ink">No clinical works uploaded yet</p>
              <p className="mt-2 text-sm text-ink/65">
                Photos uploaded from the admin gallery will appear here.
              </p>
            </div>
          ) : (
            <>
              {/* Mobile: DepthCarousel */}
              <div className="md:hidden pb-4" style={{ height: "520px", position: "relative" }}>
                <DepthCarousel
                  items={works}
                  depth={220}
                  spread={90}
                  tilt={22}
                  tiltDirection="right"
                  perspective={1400}
                  visibleCards={4}
                  falloff={0.2}
                  blur={6}
                  autoplay={false}
                  loop
                  cardWidth={310}
                  cardHeight={400}
                  radius={18}
                  tint="#05060a"
                  duration={700}
                  ease="power3.out"
                  autoplayDelay={3200}
                  showControls
                  showIndicators
                />
              </div>

              {/* Desktop: Flowing gallery */}
              <div className="hidden md:grid md:grid-cols-12 md:grid-flow-dense gap-5">
                {works.map((w, i) => {
                  const key = w.id || w.image;
                  const isHorizontal = workLayouts[key] === "horizontal";
                  return (
                    <Reveal
                      key={key}
                      delay={i * 110}
                      fall
                      className={isHorizontal ? "md:col-span-6" : "md:col-span-3"}
                    >
                      <figure className="group relative h-80 overflow-hidden rounded-3xl border border-ink/10 bg-mint/30 shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl">
                        <img
                          src={w.image}
                          alt={w.alt}
                          loading="lazy"
                          onLoad={(e) => {
                            const { naturalWidth, naturalHeight } = e.currentTarget;
                            const next = naturalWidth > naturalHeight * 1.05 ? "horizontal" : "vertical";
                            setWorkLayouts((prev) => (prev[key] === next ? prev : { ...prev, [key]: next }));
                          }}
                          className="h-full w-full object-cover object-top transition duration-700 ease-out group-hover:scale-105"
                        />
                      </figure>
                    </Reveal>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Experience */}
      <section id="experience" className="py-24 bg-mint/50">
        <div className="mx-auto max-w-6xl px-5">
          <SectionHead title="Clinical experience" note="Rotations across general hospitals, an orthopaedic clinic and a government super-speciality hospital." />
          <ol className="relative ml-3 sm:ml-4 pl-8 sm:pl-10">
            <span className="tl-line absolute left-0 top-2 bottom-2 w-0.5" aria-hidden="true" />
            {EXPERIENCE.map((e, i) => (
              <li key={e.org} className="relative pb-8 last:pb-0">
                <span className="absolute -left-[41px] sm:-left-[49px] top-5 w-4 h-4 rounded-full bg-paper border-4 border-teal" aria-hidden="true" />
                <Reveal delay={i * 40}>
                  <div className="group rounded-2xl bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <p className="font-display text-xl font-semibold">{e.org}</p>
                      <p className="text-ink/70">{e.role} · {e.place}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-mint px-3 py-1 text-sm font-semibold text-teal">{e.when}</span>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Skills */}
      <section id="skills" className="py-24">
        <div className="mx-auto max-w-6xl px-5">
          <SectionHead title="What I bring to the clinic" />
          <div className="flex flex-col gap-6">
            {SKILLS.map((s, i) => (
              <Reveal key={s.t} delay={i * 70}>
                <div
                  className="glitter-card group w-full flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-8 rounded-3xl p-6 sm:p-8 text-white transition duration-300 hover:-translate-y-0.5 hover:shadow-2xl"
                  style={{
                    background: `radial-gradient(circle at 12% 20%, rgba(${s.rgb}, 0.24), transparent 55%), radial-gradient(circle at 88% 85%, rgba(${s.rgb}, 0.16), transparent 50%), linear-gradient(135deg, ${s.bg1} 0%, ${s.bg2} 100%)`,
                    border: `1px solid rgba(${s.rgb}, 0.35)`,
                    boxShadow: `0 12px 32px -12px rgba(${s.rgb}, 0.35)`,
                  }}
                >
                  <div
                    className="pointer-events-none absolute inset-0 opacity-95 mix-blend-screen"
                    style={{ backgroundImage: `url(${glitterTexture})`, backgroundSize: "240px 240px" }}
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 opacity-50 mix-blend-screen"
                    style={{ backgroundImage: `url(${glitterTexture})`, backgroundSize: "173px 173px", backgroundPosition: "67px 91px" }}
                    aria-hidden="true"
                  />
                  <div className="relative z-10 shrink-0 grid place-items-center w-20 h-20 sm:w-24 sm:h-24 transition duration-300 group-hover:scale-105">
                    <img
                      src={s.icon}
                      alt={s.t}
                      className="w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.45)]"
                    />
                  </div>
                  <div className="relative z-10 min-w-0 flex-1">
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white">{s.t}</h3>
                    <p className="mt-2 text-base sm:text-lg text-white/80 leading-relaxed">{s.d}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Research */}
      <section id="research" className="py-24 bg-gradient-to-br from-[#075985] via-[#0369A1] to-[#0284C7] text-white">
        <div className="mx-auto max-w-6xl px-5 grid lg:grid-cols-[.8fr_1.2fr] gap-12 items-center">
          <Reveal>
            <h2 className="font-display text-4xl sm:text-5xl leading-tight">Research project</h2>
            <p className="mt-4 text-white/70 text-lg">Studied during my Bachelor of Physiotherapy.</p>
          </Reveal>
          <Reveal delay={120}>
            <div className="rounded-3xl bg-white/10 ring-1 ring-white/20 p-8 backdrop-blur-sm">
              <h3 className="font-display text-2xl sm:text-3xl leading-snug">
                Effect of McKenzie extension exercise along with Williams flexion exercise to improve the thoracolumbar mobility among college students
              </h3>
              <p className="mt-5 text-white/75 leading-relaxed">
                Studied and evaluated how McKenzie extension exercise combined with Williams flexion exercise affects thoracolumbar mobility among college students.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {["McKenzie extension", "Williams flexion", "Thoracolumbar mobility"].map((t) => (
                  <span key={t} className="rounded-full bg-white/10 px-3 py-1 text-sm">{t}</span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Learning */}
      <section id="learning" className="py-24">
        <div className="mx-auto max-w-6xl px-5">
          <SectionHead title="Courses, workshops & conferences" note="Continuing education across emergency care, spine, cardiac rehabilitation, fitness training and ergonomics. Use the link icon to view a certificate." />
          <div className="grid md:grid-cols-2 gap-4">
            {CERTS.map((c, i) => (
              <Reveal key={c.t} delay={(i % 2) * 80}>
                <div className="h-full flex gap-4 rounded-2xl border border-ink/10 bg-white p-5 transition duration-300 hover:shadow-lg hover:-translate-y-0.5">
                  <span className="mt-1 grid place-items-center w-9 h-9 shrink-0 rounded-full bg-teal text-white">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug">{c.t}</p>
                    <p className="mt-1 text-sm text-ink/70">{c.by}</p>
                    <p className="mt-2 text-sm font-semibold text-teal">{c.when}</p>
                  </div>
                  {c.file && (
                    <button
                      onClick={() => setCert(c)}
                      title="View certificate"
                      aria-label={`View certificate: ${c.t}`}
                      className="ml-auto self-start shrink-0 grid place-items-center w-10 h-10 rounded-full bg-mint text-teal transition hover:bg-teal hover:text-white hover:scale-110"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                      </svg>
                    </button>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="py-24 bg-mint/50">
        <div className="mx-auto max-w-6xl px-5">
          <div className="relative z-20 mb-20 sm:mb-16 md:mb-14 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <Reveal className="max-w-2xl">
              <h2 className="font-display text-4xl sm:text-5xl text-ink leading-tight">Clinical & patient feedback</h2>
              <p className="mt-4 text-lg text-ink/70 leading-relaxed">
                Words from supervisors, colleagues, and patients I've worked with during my clinical rotations.
              </p>
            </Reveal>
            <Reveal delay={80} className="flex flex-wrap items-center gap-3 shrink-0">
              {reviewSent && (
                <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-teal shadow-sm">
                  Thank you! Review added.
                </span>
              )}
              <button
                type="button"
                onClick={() => setReviewOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Leave a review
              </button>
            </Reveal>
          </div>
          {reviews.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-ink/20 bg-white/80 p-10 text-center">
              <p className="font-display text-2xl font-semibold text-ink">No reviews yet</p>
              <p className="mt-2 text-sm text-ink/65">
                Be the first patient, colleague, or supervisor to share feedback.
              </p>
            </div>
          ) : (
            <ReviewCarousel
              items={reviews}
              activeIndex={reviewIndex}
              onChangeIndex={setReviewIndex}
              scale={0.8}
              renderItem={(r, { isCenter }) => (
                <figure
                  className={`flex flex-col justify-between rounded-3xl bg-white p-6 sm:p-7 transition-shadow duration-300 ${
                    isCenter
                      ? "min-h-[300px] sm:min-h-[285px] border border-teal/25 shadow-xl ring-1 ring-inset ring-teal/15"
                      : "min-h-[245px] border border-ink/10 shadow-sm cursor-pointer hover:border-teal/30"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1 text-coral" aria-label={`${r.rating ?? 5} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, starIdx) => (
                        <svg
                          key={starIdx}
                          width={isCenter ? "17" : "15"}
                          height={isCenter ? "17" : "15"}
                          viewBox="0 0 24 24"
                          fill={starIdx < (r.rating ?? 5) ? "currentColor" : "none"}
                          stroke="currentColor"
                          strokeWidth="1.5"
                          aria-hidden="true"
                        >
                          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                        </svg>
                      ))}
                    </div>
                    <blockquote className={`mt-3.5 text-ink/85 leading-relaxed ${isCenter ? "text-base" : "text-sm line-clamp-4"}`}>
                      “{r.quote}”
                    </blockquote>
                  </div>
                  <figcaption className="mt-5 pt-4 border-t border-ink/10 flex items-center gap-3">
                    <span className="grid place-items-center w-10 h-10 shrink-0 rounded-full bg-mint font-display font-semibold text-teal text-sm">
                      {r.name.split(" ").filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0]).join("") || "R"}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-ink truncate">{r.name}</p>
                      <p className="text-xs text-ink/60 truncate">{r.role?.trim() || "Patient"}</p>
                    </div>
                  </figcaption>
                </figure>
              )}
            />
          )}
        </div>
      </section>

      {/* Footer & Contact */}
      <footer id="contact" className="relative overflow-hidden bg-gradient-to-br from-[#075985] via-[#0369A1] to-[#0284C7] text-white">
        <div
          className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full opacity-60"
          style={{ background: "radial-gradient(circle, rgba(14,165,233,0.28) 0%, transparent 70%)" }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-5 pt-20 pb-10">
          <div className="grid lg:grid-cols-[1.2fr_.8fr] gap-12 items-start">
            <Reveal>
              <div className="flex items-center gap-2.5 font-display text-lg font-semibold">
                <img src={logoImg} alt="Gokulakrishnan R logo" className="h-10 w-auto object-contain" />
                <span>{PROFILE.name}</span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-body font-medium text-white/75">BPT</span>
              </div>
              <h2 className="font-display mt-5 text-3xl sm:text-4xl lg:text-5xl leading-tight">
                Looking for a physiotherapist to join your team?
              </h2>
              <p className="mt-4 max-w-xl text-white/70 text-base sm:text-lg leading-relaxed">
                Call, email, or connect on LinkedIn — I'd be glad to discuss clinical roles and rehabilitation opportunities.
              </p>
            </Reveal>

            <Reveal delay={90} className="lg:justify-self-end">
              <p className="text-xs font-semibold uppercase tracking-wider text-white/50">Explore</p>
              <ul className="mt-4 grid grid-cols-2 gap-x-10 gap-y-2.5 text-sm">
                {NAV.filter(([id]) => id !== "contact").map(([id, label]) => (
                  <li key={id}>
                    <a href={`#${id}`} className="text-white/75 transition hover:text-white">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <Reveal delay={140}>
            <div className="mt-12 grid sm:grid-cols-3 gap-4">
              {[
                {
                  l: "Phone",
                  v: PROFILE.phone,
                  href: `tel:${PROFILE.phone.replace(/\s/g, "")}`,
                  icon: (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z" />
                    </svg>
                  ),
                },
                {
                  l: "Email",
                  v: PROFILE.email,
                  href: `mailto:${PROFILE.email}`,
                  icon: (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  ),
                },
                {
                  l: "LinkedIn",
                  v: "gokulakrishnan-r-377737406",
                  href: PROFILE.linkedin,
                  external: true,
                  icon: (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                  ),
                },
              ].map(({ l, v, href, external, icon }) => (
                <a
                  key={l}
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  className="group flex items-start gap-3.5 rounded-2xl bg-white/10 ring-1 ring-white/20 p-5 transition duration-300 hover:-translate-y-0.5 hover:bg-white/15 hover:ring-white/40"
                >
                  <span className="grid place-items-center w-10 h-10 shrink-0 rounded-xl bg-white/15 text-[#BAE6FD] transition-colors group-hover:bg-white group-hover:text-[#0369A1]">
                    {icon}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs uppercase tracking-wider text-white/55 flex items-center gap-1">
                      {l}
                      {external && (
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#BAE6FD]">
                          <path d="M14 4h6v6M20 4l-9 9" />
                        </svg>
                      )}
                    </p>
                    <p className="mt-1 font-semibold text-white break-all">{v}</p>
                  </div>
                </a>
              ))}
            </div>
          </Reveal>

          <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/55">
            <p>© {new Date().getFullYear()} {PROFILE.name} · Physiotherapist (BPT)</p>
            <div className="flex items-center gap-4">
              <span>Mannargudi, Thiruvarur</span>
              <a href="#top" className="font-semibold text-white/80 hover:text-white transition">
                Back to top ↑
              </a>
            </div>
          </div>
        </div>
      </footer>

      {cert && <CertModal cert={cert} onClose={() => setCert(null)} />}
      {reviewOpen && (
        <ReviewModal
          form={reviewForm}
          setForm={setReviewForm}
          onSubmit={handleReviewSubmit}
          onClose={() => setReviewOpen(false)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PortfolioPage />} />
      <Route path="/admin-works-managements" element={<AdminWorksManagement />} />
    </Routes>
  );
}