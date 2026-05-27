
import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area,
  ScatterChart, Scatter, ZAxis, Cell,
  LabelList, PieChart, Pie, RadarChart, Radar, PolarGrid, PolarAngleAxis
} from "recharts";

// ── Premium Design Tokens ─────────────────────────────────────────────────────
const TEAL      = "#4ECDC4";
const TEAL_DARK = "#38B8B0";
const TEAL_DIM  = "rgba(78,205,196,0.10)";
const TEAL_MUTED = "rgba(78,205,196,0.10)"; // alias kept for compat
const BG        = "#0A0A0B";
const CARD      = "#131316";
const CARD2     = "#1C1C1F";
const CARD3     = "#242428";   // tooltips / highest elevation
const BORDER    = "rgba(255,255,255,0.07)";
const BORDER2   = "rgba(255,255,255,0.13)";
const TEXT      = "#F0F0F2";
const TEXT2     = "#A1A1AA";
const MUTED     = "#71717A";
const RED       = "#EF4444";
const ORANGE    = "#F59E0B";
const GREEN     = "#22C55E";

// ── Données hardcodées Doctolib ──────────────────────────────────────────────
const kpis = [
  { label: "Avg. Time to Hire", value: "34d", delta: "-8d", good: true, sub: "vs 42d last quarter" },
  { label: "Real Cost per Hire", value: "€3,200", delta: "-18%", good: true, sub: "vs €3,900 estimated" },
  { label: "Offer Acceptance Rate", value: "74%", delta: "+6%", good: true, sub: "vs 78% target" },
  { label: "Hire Quality Score", value: "7.8/10", delta: "+0.9", good: true, sub: "based on 6-month post-hire data" },
];

const funnelData = [
  { name: "Sourced", value: 1240, fill: TEAL },
  { name: "Positive Reply", value: 387, fill: TEAL },
  { name: "HR Screen", value: 218, fill: TEAL },
  { name: "Tech Interview", value: 112, fill: TEAL },
  { name: "Final Round", value: 54, fill: TEAL },
  { name: "Offer", value: 41, fill: TEAL },
  { name: "Hired", value: 31, fill: TEAL },
];

const funnelRates = [
  { stage: "Sourced → Reply", rate: 31.2, benchmark: 28 },
  { stage: "Reply → Screen", rate: 56.3, benchmark: 52 },
  { stage: "Screen → Tech", rate: 51.4, benchmark: 48 },
  { stage: "Tech → Final", rate: 48.2, benchmark: 45 },
  { stage: "Final → Offer", rate: 75.9, benchmark: 68 },
  { stage: "Offer → Hire", rate: 75.6, benchmark: 72 },
];

const timeToHireByRole = [
  { role: "Software Engineer", predicted: 28, actual: 31, target: 30 },
  { role: "Product Manager", predicted: 38, actual: 36, target: 35 },
  { role: "Data Scientist", predicted: 45, actual: 42, target: 40 },
  { role: "Sales AE", predicted: 22, actual: 24, target: 25 },
  { role: "Customer Success", predicted: 19, actual: 21, target: 20 },
  { role: "DevOps Engineer", predicted: 52, actual: 49, target: 45 },
];

const sourceRoi = [
  { source: "LinkedIn Direct", hires: 14, cost: 4200, quality: 8.1, cph: 4200 },
  { source: "Referral", hires: 9, cost: 400, quality: 9.2, cph: 400 },
  { source: "Welcome to the Jungle", hires: 4, cost: 1800, quality: 7.3, cph: 1800 },
  { source: "Inbound Careers", hires: 8, cost: 0, quality: 7.8, cph: 0 },
  { source: "Ashby Sequences", hires: 11, cost: 2100, quality: 8.6, cph: 2100 },
  { source: "Cabinet", hires: 2, cost: 12000, quality: 7.9, cph: 12000 },
];

const hireQualitySignals = [
  { signal: "Avg. scorecard score ≥ 3.2", impact: 92, type: "ashby" },
  { signal: "Interviewer alignment (gap < 0.8)", impact: 87, type: "ashby" },
  { signal: "Source = Referral", impact: 84, type: "ashby" },
  { signal: "Time to Hire < 35 days", impact: 78, type: "ashby" },
  { signal: "Interview rounds ≤ 4", impact: 74, type: "ashby" },
  { signal: "6-month performance score ≥ 4/5", impact: 95, type: "workday" },
  { signal: "Retained > 12 months", impact: 89, type: "workday" },
  { signal: "Salary progression at 6 months", impact: 71, type: "workday" },
];

const dropOffRisk = [
  { name: "Léa Moreau", role: "Data Scientist", stage: "Final Round", risk: 82, signal: "LinkedIn updated 3 days ago · 2 follow-ups unanswered" },
  { name: "Thomas Girard", role: "Software Engineer", stage: "Offer Sent", risk: 68, signal: "Salary gap +12% vs offer · no reply for 5 days" },
  { name: "Camille Dupuis", role: "Product Manager", stage: "Tech Interview", risk: 54, signal: "Rescheduled 2x · response time increasing" },
  { name: "Maxime Bernard", role: "DevOps Engineer", stage: "HR Screen", risk: 41, signal: "Screening email opened but no reply for 72h" },
];

const ashbyFields = [
  { category: "Candidate", fields: ["Parsed profile (title, experience, education)", "Source + source type", "Company history", "Structured location", "Custom tags", "Outreach status (opens, replies, clicks)"] },
  { category: "Application", fields: ["Current stage + history", "Scorecard score (0–4)", "Interviewer recommendation", "Time per stage", "Archive reason", "AI criteria evaluations"] },
  { category: "Interview", fields: ["Panel composition", "Feedback submission delay", "Interviewer alignment score", "Number of rounds", "Per-interviewer results", "Reschedule count"] },
  { category: "Offer", fields: ["Offer amount vs. job range", "Acceptance delay", "Status (accepted/declined)", "Decline reason", "Compensation tokens", "Approval chain"] },
  { category: "Sequences", fields: ["Open rate per sequence", "Reply rate", "Click rate", "Conversion to candidate", "Channel type (Email/LinkedIn)", "Sender performance"] },
];

const workdayFields = [
  { category: "Performance", fields: ["6-month evaluation score (1–5)", "12-month evaluation score", "Goals achieved (%)", "Structured manager feedback", "Progression level"] },
  { category: "Retention", fields: ["Still employed (boolean)", "Departure date", "Departure type (voluntary/involuntary)", "Actual vs. expected tenure", "Promoted within 18 months"] },
  { category: "Compensation", fields: ["Actual salary vs. initial offer", "Salary revision at 6 months", "Equity granted", "Market comparison"] },
];

const interviewerCalibration = [
  { name: "Antoine R.", score_given: 3.1, quality_outcome: 8.2, bias_flag: false },
  { name: "Sophie M.", score_given: 2.8, quality_outcome: 8.5, bias_flag: true },
  { name: "Lucas P.", score_given: 3.4, quality_outcome: 7.9, bias_flag: false },
  { name: "Marie F.", score_given: 3.0, quality_outcome: 8.8, bias_flag: false },
  { name: "Julien K.", score_given: 2.4, quality_outcome: 8.1, bias_flag: true },
  { name: "Clara T.", score_given: 3.6, quality_outcome: 8.3, bias_flag: false },
];

const monthlyTrend = [
  { month: "Sep 25", tth: 48, cph: 4800, oar: 65 },
  { month: "Oct 25", tth: 45, cph: 4500, oar: 67 },
  { month: "Nov 25", tth: 42, cph: 4200, oar: 69 },
  { month: "Dec 25", tth: 44, cph: 4100, oar: 68 },
  { month: "Jan 26", tth: 39, cph: 3800, oar: 71 },
  { month: "Feb 26", tth: 36, cph: 3500, oar: 73 },
  { month: "Mar 26", tth: 34, cph: 3200, oar: 74 },
];

const openRoles = [
  { role: "Senior Software Engineer", dept: "Tech", country: "🇫🇷 Paris", daysOpen: 23, targetDays: 30, hired: 1, needed: 3, blocker: "—", status: "on-track", recruiter: "Marie C.", activeInPipeline: 12 },
  { role: "Product Manager - Growth", dept: "Product", country: "🇫🇷 Paris", daysOpen: 41, targetDays: 35, hired: 0, needed: 1, blocker: "HM delaying feedback for 5+ days", status: "at-risk", recruiter: "Julien T.", activeInPipeline: 4 },
  { role: "Data Scientist", dept: "Data", country: "🇩🇪 Berlin", daysOpen: 58, targetDays: 45, hired: 0, needed: 2, blocker: "Insufficient sourcing — only 3 active candidates", status: "critical", recruiter: "Sophie K.", activeInPipeline: 3 },
  { role: "Sales AE - Enterprise", dept: "Sales", country: "🇮🇹 Milan", daysOpen: 17, targetDays: 25, hired: 0, needed: 2, blocker: "—", status: "on-track", recruiter: "Luca M.", activeInPipeline: 9 },
  { role: "DevOps Engineer", dept: "Tech", country: "🇫🇷 Paris", daysOpen: 67, targetDays: 40, hired: 0, needed: 1, blocker: "Comp. -15% vs market · 2 declined offers", status: "critical", recruiter: "Antoine R.", activeInPipeline: 2 },
  { role: "Customer Success Manager", dept: "CS", country: "🇩🇪 Berlin", daysOpen: 12, targetDays: 20, hired: 1, needed: 3, blocker: "—", status: "on-track", recruiter: "Meike D.", activeInPipeline: 14 },
  { role: "Head of Legal", dept: "Legal", country: "🇫🇷 Paris", daysOpen: 89, targetDays: 60, hired: 0, needed: 1, blocker: "2 declined offers · compensation needs escalation", status: "critical", recruiter: "Clara T.", activeInPipeline: 1 },
  { role: "ML Engineer", dept: "Data", country: "🇫🇷 Paris", daysOpen: 34, targetDays: 40, hired: 0, needed: 2, blocker: "2 candidates in final round", status: "on-track", recruiter: "Marie C.", activeInPipeline: 7 },
];

const forecastWeekly = [
  { week: "S1", target: 4, actual: 3, projected: null },
  { week: "S2", target: 8, actual: 6, projected: null },
  { week: "S3", target: 12, actual: 9, projected: null },
  { week: "S4", target: 16, actual: 13, projected: null },
  { week: "S5", target: 20, actual: 17, projected: null },
  { week: "S6", target: 24, actual: 21, projected: null },
  { week: "S7", target: 28, actual: 25, projected: null },
  { week: "S8", target: 32, actual: 31, projected: null },
  { week: "S9 →", target: 36, actual: null, projected: 33 },
  { week: "S10 →", target: 40, actual: null, projected: 35 },
  { week: "S11 →", target: 43, actual: null, projected: 37 },
  { week: "S12 →", target: 45, actual: null, projected: 38 },
];

const forecastByDept = [
  { dept: "Tech", target: 18, predicted: 14, gap: -4 },
  { dept: "Product", target: 8, predicted: 8, gap: 0 },
  { dept: "Sales", target: 10, predicted: 9, gap: -1 },
  { dept: "Data", target: 5, predicted: 4, gap: -1 },
  { dept: "CS", target: 4, predicted: 3, gap: -1 },
];

const recruiterPerf = [
  { name: "Marie C.", active: 8, hires: 7, avgTTH: 28, replyRate: 34, qualityScore: 8.4, stale: 1, flag: false },
  { name: "Julien T.", active: 6, hires: 4, avgTTH: 41, replyRate: 22, qualityScore: 7.6, stale: 3, flag: true },
  { name: "Sophie K.", active: 5, hires: 3, avgTTH: 52, replyRate: 18, qualityScore: 7.2, stale: 4, flag: true },
  { name: "Antoine R.", active: 7, hires: 5, avgTTH: 38, replyRate: 28, qualityScore: 7.9, stale: 2, flag: false },
  { name: "Clara T.", active: 4, hires: 2, avgTTH: 67, replyRate: 15, qualityScore: 6.8, stale: 5, flag: true },
  { name: "Meike D.", active: 9, hires: 8, avgTTH: 24, replyRate: 38, qualityScore: 8.7, stale: 0, flag: false },
];

const cnpsByStage = [
  { stage: "Post HR Screen", nps: 42, responses: 87, benchmark: 35 },
  { stage: "Post Tech Interview", nps: 38, responses: 64, benchmark: 32 },
  { stage: "Post Final Round", nps: 31, responses: 42, benchmark: 28 },
  { stage: "Post Declined Offer", nps: -12, responses: 18, benchmark: -5 },
  { stage: "Hired Day +7", nps: 84, responses: 28, benchmark: 75 },
];

const cnpsByRecruiter = [
  { name: "Marie C.", overall: 67, declined: 22, hired: 91 },
  { name: "Julien T.", overall: 41, declined: -8, hired: 78 },
  { name: "Sophie K.", overall: 38, declined: -15, hired: 72 },
  { name: "Antoine R.", overall: 53, declined: 5, hired: 86 },
  { name: "Clara T.", overall: 29, declined: -22, hired: 68 },
  { name: "Meike D.", overall: 71, declined: 28, hired: 93 },
];

// ── Talent Pool (Silver Medalists) ───────────────────────────────────────────
const silverMedalists = [
  { id: "sm1", name: "Julien Favre", role: "Data Scientist", lastStage: "Final Round", stageScore: 3.4, rejectionReason: "Offer declined — comp", daysAgo: 47, matchingRoles: ["Data Scientist Berlin", "ML Engineer Paris"], matchScore: 94, source: "LinkedIn Sequence", company: "Criteo", exp: "4 ans" },
  { id: "sm2", name: "Anaïs Bertrand", role: "Product Manager", lastStage: "Final Round", stageScore: 3.1, rejectionReason: "Rejected by candidate — timing", daysAgo: 89, matchingRoles: ["Product Manager - Growth"], matchScore: 88, source: "Referral", company: "Blablacar", exp: "5 ans" },
  { id: "sm3", name: "Nicolas Perrin", role: "DevOps Engineer", lastStage: "Tech Interview", stageScore: 3.6, rejectionReason: "Offer declined — competing offer", daysAgo: 31, matchingRoles: ["DevOps Engineer Paris"], matchScore: 97, source: "Ashby Sequence", company: "OVHcloud", exp: "6 ans" },
  { id: "sm4", name: "Laura Schmitt", role: "Software Engineer", lastStage: "Final Round", stageScore: 3.2, rejectionReason: "Rejected by candidate — relocation", daysAgo: 62, matchingRoles: ["Senior Software Engineer Paris"], matchScore: 82, source: "LinkedIn Direct", company: "Datadog", exp: "3 ans" },
  { id: "sm5", name: "Marco Ricci", role: "Sales AE", lastStage: "Final Round", stageScore: 3.8, rejectionReason: "Offer declined — comp", daysAgo: 18, matchingRoles: ["Sales AE - Enterprise Milan"], matchScore: 99, source: "Inbound", company: "Salesforce Italy", exp: "7 ans" },
  { id: "sm6", name: "Céline Dupont", role: "Customer Success Manager", lastStage: "Tech Interview", stageScore: 2.9, rejectionReason: "Rejected by org — skills gap", daysAgo: 120, matchingRoles: [], matchScore: 0, source: "Welcome to the Jungle", company: "HubSpot", exp: "2 ans" },
];

const talentPoolStats = { total: 847, highScore: 124, last90days: 67, reactivationRate: 23 };

// ── AI Inbound Screening ──────────────────────────────────────────────────────
const inboundQueue = [
  { id: "ib1", name: "Thomas Mercier", role: "Data Scientist", appliedAgo: "2h", aiScore: 0.91, criteria: { resumeMatch: true, yearsExp: true, locationOk: true, salaryOk: null }, aiReason: "Strong match: 4 years DS at scale-up, Python/SQL/MLflow stack, Paris-based. Salary expectation not provided.", recommendation: "Priority Screen", timeToReview: 45 },
  { id: "ib2", name: "Sara Benflis", role: "Data Scientist", appliedAgo: "3h", aiScore: 0.84, criteria: { resumeMatch: true, yearsExp: true, locationOk: true, salaryOk: true }, aiReason: "Good match: PhD candidate, research background. Less industry experience but strong fundamentals.", recommendation: "Screen", timeToReview: 45 },
  { id: "ib3", name: "Kevin Walsh", role: "Data Scientist", appliedAgo: "5h", aiScore: 0.61, criteria: { resumeMatch: true, yearsExp: false, locationOk: false, salaryOk: false }, aiReason: "Partial match: relevant skills but only 1 year experience (min. 3 required). Based in London, relocation unclear. Salary expectation above range.", recommendation: "Low Priority", timeToReview: 45 },
  { id: "ib4", name: "Marie-Claire Fontaine", role: "Product Manager", appliedAgo: "1h", aiScore: 0.96, criteria: { resumeMatch: true, yearsExp: true, locationOk: true, salaryOk: true }, aiReason: "Excellent match: 6 years PM at Doctolib-comparable scale, health sector experience, Paris. All criteria met.", recommendation: "Priority Screen", timeToReview: 30 },
  { id: "ib5", name: "Romain Blanc", role: "Product Manager", appliedAgo: "6h", aiScore: 0.38, criteria: { resumeMatch: false, yearsExp: false, locationOk: true, salaryOk: null }, aiReason: "Poor match: profile is primarily technical (developer background), no PM experience. Career change application.", recommendation: "Auto-Reject", timeToReview: 0 },
  { id: "ib6", name: "Yuki Tanaka", role: "DevOps Engineer", appliedAgo: "4h", aiScore: 0.88, criteria: { resumeMatch: true, yearsExp: true, locationOk: true, salaryOk: true }, aiReason: "Strong match: Kubernetes, Terraform, AWS certified, 5 years DevOps. Comp expectations within range.", recommendation: "Priority Screen", timeToReview: 45 },
  { id: "ib7", name: "Paul Girard", role: "DevOps Engineer", appliedAgo: "7h", aiScore: 0.44, criteria: { resumeMatch: true, yearsExp: false, locationOk: false, salaryOk: false }, aiReason: "Below threshold: 1.5 years experience, mainly sysadmin background. Salary +30% above range.", recommendation: "Auto-Reject", timeToReview: 0 },
  { id: "ib8", name: "Isabelle Renard", role: "Software Engineer", appliedAgo: "8h", aiScore: 0.77, criteria: { resumeMatch: true, yearsExp: true, locationOk: true, salaryOk: true }, aiReason: "Good match: 3 years backend (Python/Go), fintech background transferable. Slightly below on system design.", recommendation: "Screen", timeToReview: 45 },
];

const screeningStats = { totalToday: 47, autoPriority: 12, autoReject: 18, manualReview: 17, timeSavedMins: 382 };

// ── Hiring Manager View ───────────────────────────────────────────────────────
const hmData = {
  name: "Sarah Chen",
  dept: "Engineering",
  openRoles: [
    { role: "Senior Software Engineer", daysOpen: 23, candidates: 12, awaitingHMFeedback: 2, nextInterview: "Today 14:00", status: "on-track" },
    { role: "ML Engineer", daysOpen: 34, candidates: 7, awaitingHMFeedback: 0, nextInterview: "Thu 10:00", status: "on-track" },
  ],
  pendingActions: [
    { type: "feedback", candidate: "Inès B.", role: "Software Engineer", deadline: "Today", urgency: "high", detail: "Scorecard pending since 36h — Thomas G. already submitted" },
    { type: "feedback", candidate: "Paul V.", role: "ML Engineer", deadline: "Tomorrow", urgency: "medium", detail: "Final round completed yesterday" },
    { type: "decision", candidate: "Léa M.", role: "Data Scientist", deadline: "Today", urgency: "high", detail: "Panel aligned (3.2 avg) — waiting for your go/no-go before offer" },
  ],
  recentHires: [
    { name: "Thomas G.", role: "Software Engineer", hiredDaysAgo: 45, perfScore: null, status: "onboarding" },
    { name: "Camille R.", role: "Backend Engineer", hiredDaysAgo: 180, perfScore: 4.2, status: "performing" },
    { name: "Alex M.", role: "SWE", hiredDaysAgo: 365, perfScore: 4.7, status: "promoted" },
  ],
  hmMetrics: { avgFeedbackDelay: 2.1, teamBenchmark: 1.4, offerAcceptRate: 82, avgTTH: 29 },
};

const candidateModalKeys: Record<string, string> = {
  "Léa Moreau": "lea", "Thomas Girard": "thomas", "Camille Dupuis": "camille", "Maxime Bernard": "maxime"
};
const recruiterModalKeys: Record<string, string> = {
  "Marie C.": "marie", "Julien T.": "julien", "Clara T.": "clara", "Meike D.": "meike",
  "Sophie K.": "sophie", "Antoine R.": "antoine"
};

const candidateData: Record<string, any> = {
  lea: {
    name: "Léa Moreau", role: "Data Scientist", location: "Paris 🇫🇷", company: "BlaBlaCar", exp: "5 ans",
    edu: "Master Data Science · CentraleSupélec 2019", stage: "Final Round", daysInStage: 8,
    risk: 82, recruiter: "Sophie K.", hm: "Thomas Veil", source: "LinkedIn Sequence (Sophie K.)",
    salaryExpected: "62–68K€", offerRange: "58–65K€",
    timeline: [
      { stage: "Sourcée", date: "15 Mar", daysSpent: 4, done: true },
      { stage: "Réponse positive", date: "19 Mar", daysSpent: 7, done: true },
      { stage: "Screen RH", date: "26 Mar", daysSpent: 13, done: true },
      { stage: "Entretien Tech", date: "8 Avr", daysSpent: 10, done: true },
      { stage: "Final Round", date: "18 Avr", daysSpent: null, done: false },
    ],
    scorecards: [
      { interviewer: "Antoine R.", score: 3.5, reco: "Strong Yes", domain: "Data Lead" },
      { interviewer: "Marie F.", score: 3.0, reco: "Yes", domain: "Senior DS" },
      { interviewer: "Sophie K.", score: 2.8, reco: "Yes", domain: "Recruiter Screen" },
    ],
    riskSignals: ["Profil LinkedIn mis à jour il y a 3 jours", "2 relances sans réponse (dernier contact J−6)", "Process concurrent identifié chez Dataiku (stade identique)"],
    action: "Appeler Léa aujourd'hui. Clarifier le package + explorer equity. Risque de contre-offre BlaBlaCar estimé à 80%.",
  },
  thomas: {
    name: "Thomas Girard", role: "Software Engineer", location: "Paris 🇫🇷", company: "Criteo", exp: "4 ans",
    edu: "Ingénieur · EPITA 2020", stage: "Offre envoyée", daysInStage: 5,
    risk: 68, recruiter: "Julien T.", hm: "Sarah Chen", source: "Referral (Martin B.)",
    salaryExpected: "80–85K€", offerRange: "70–78K€",
    timeline: [
      { stage: "Referral entrant", date: "2 Avr", daysSpent: 5, done: true },
      { stage: "Screen RH", date: "7 Avr", daysSpent: 7, done: true },
      { stage: "Entretien Tech", date: "14 Avr", daysSpent: 8, done: true },
      { stage: "Final Round", date: "22 Avr", daysSpent: 9, done: true },
      { stage: "Offre envoyée", date: "1 Mai", daysSpent: null, done: false },
    ],
    scorecards: [
      { interviewer: "Lucas P.", score: 3.8, reco: "Strong Yes", domain: "Tech Lead" },
      { interviewer: "Clara T.", score: 3.2, reco: "Yes", domain: "Senior SWE" },
      { interviewer: "Julien T.", score: 3.0, reco: "Yes", domain: "Recruiter Screen" },
    ],
    riskSignals: ["Offre à 72K€ vs attentes 80–85K€ — gap +12%", "Silence depuis 5 jours post-envoi offre", "Referral Martin B. : process parallèle chez Alan confirmé"],
    action: "Appel 15 min pour explorer leviers non-monétaires (equity, remote 3j/semaine). Peut aller jusqu'à 78K€ max. Escalader Salomé si nécessaire.",
  },
  camille: {
    name: "Camille Dupuis", role: "Product Manager", location: "Paris 🇫🇷", company: "Leboncoin", exp: "6 ans",
    edu: "MBA · HEC Paris 2018", stage: "Entretien Tech", daysInStage: 12,
    risk: 54, recruiter: "Julien T.", hm: "Mael Rouquette", source: "Inbound (Careers page)",
    salaryExpected: "75K€", offerRange: "72–80K€",
    timeline: [
      { stage: "Candidature inbound", date: "20 Mar", daysSpent: 8, done: true },
      { stage: "Screen RH", date: "28 Mar", daysSpent: 13, done: true },
      { stage: "PM Case Study", date: "10 Avr", daysSpent: 12, done: true },
      { stage: "Entretien Tech", date: "22 Avr", daysSpent: null, done: false },
    ],
    scorecards: [
      { interviewer: "Julien T.", score: 3.5, reco: "Strong Yes", domain: "Recruiter Screen" },
      { interviewer: "Mael R.", score: 3.0, reco: "Yes", domain: "VP Product" },
    ],
    riskSignals: ["2 reschedules côté candidat", "Délai de réponse croissant : 4h → 48h"],
    action: "Proposer un créneau cette semaine. Partager le feedback positif du case study pour ré-engager.",
  },
  maxime: {
    name: "Maxime Bernard", role: "DevOps Engineer", location: "Paris 🇫🇷", company: "OVHcloud", exp: "3 ans",
    edu: "BTS SIO + autodidacte DevOps/Kubernetes", stage: "Screen RH", daysInStage: 3,
    risk: 41, recruiter: "Antoine R.", hm: "Pierre Lefranc", source: "Ashby Sequence (Antoine R.)",
    salaryExpected: "55–60K€", offerRange: "52–62K€",
    timeline: [
      { stage: "Sourcé (LinkedIn)", date: "20 Mai", daysSpent: 3, done: true },
      { stage: "Screen RH", date: "23 Mai", daysSpent: null, done: false },
    ],
    scorecards: [],
    riskSignals: ["Ouverture email screening > 72h (seul signal)"],
    action: "Faible risque. Personnaliser l'email de relance en mentionnant la stack Kubernetes/Terraform Doctolib.",
  },
};

const recruiterData: Record<string, any> = {
  marie: {
    name: "Marie C.", fullName: "Marie Christophe", title: "Senior Recruiter — Tech & Data", tenure: "2.5 ans",
    status: "top", metrics: { hires: 7, avgTTH: 28, replyRate: 34, qualityScore: 8.4, stale: 1 },
    strengths: ["Sourcing technique très ciblé", "Alignement HM rapide (avg 2j)", "Conversion Final→Offre : 82%"],
    watchpoints: ["Coverage ML Engineer insuffisante (3 candidats actifs seulement)"],
    pipeline: [
      { name: "Léa M.", role: "Data Scientist", stage: "Final Round", risk: 82 },
      { name: "Paul V.", role: "ML Engineer", stage: "Tech Interview", risk: 28 },
      { name: "Inès B.", role: "SWE", stage: "Screen RH", risk: 15 },
    ],
    note: "Top performer. À impliquer dans le coaching des nouveaux recruiters.",
    trend: [22, 26, 29, 32, 34],
  },
  julien: {
    name: "Julien T.", fullName: "Julien Tessier", title: "Recruiter — Product & Sales", tenure: "1.2 ans",
    status: "attention", metrics: { hires: 4, avgTTH: 41, replyRate: 22, qualityScore: 7.6, stale: 3 },
    strengths: ["Bonne connaissance marché Product FR"],
    watchpoints: ["3 candidats bloqués > 7j", "Reply rate 22% (moy. 26%)", "Gap comp Thomas Girard (+12%) non anticipé"],
    pipeline: [
      { name: "Thomas G.", role: "Software Engineer", stage: "Offre envoyée", risk: 68 },
      { name: "Camille D.", role: "Product Manager", stage: "Entretien Tech", risk: 54 },
      { name: "Noa P.", role: "Sales AE", stage: "Screen RH", risk: 22 },
    ],
    note: "Coaching recommandé : templates LinkedIn + process de validation comp AVANT envoi offre.",
    trend: [28, 26, 24, 23, 22],
  },
  clara: {
    name: "Clara T.", fullName: "Clara Thévenot", title: "Recruiter — Legal & Executive", tenure: "8 mois",
    status: "attention", metrics: { hires: 2, avgTTH: 67, replyRate: 15, qualityScore: 6.8, stale: 5 },
    strengths: ["Expertise réseau legal parisien"],
    watchpoints: ["Reply rate 15% — plus bas de l'équipe", "5 candidats bloqués", "Head of Legal : 89j, 2 offres refusées (comp)"],
    pipeline: [
      { name: "Arnaud L.", role: "Head of Legal", stage: "3e offre", risk: 71 },
      { name: "Sarah K.", role: "Head of Legal", stage: "Final Round", risk: 44 },
    ],
    note: "PRIORITÉ : réunion 1:1 + coaching séquences. Escalader Head of Legal à Salomé pour débloquer le sujet comp.",
    trend: [18, 17, 17, 15, 15],
  },
  meike: {
    name: "Meike D.", fullName: "Meike Dietzel", title: "Senior Recruiter — Germany & CS", tenure: "3 ans",
    status: "top", metrics: { hires: 8, avgTTH: 24, replyRate: 38, qualityScore: 8.7, stale: 0 },
    strengths: ["Meilleur reply rate équipe (38%)", "0 candidat bloqué", "Maîtrise parfaite marché Berlin", "TTH 24j — record équipe"],
    watchpoints: [],
    pipeline: [
      { name: "Leon S.", role: "CSM Berlin", stage: "Offre envoyée", risk: 18 },
      { name: "Hana K.", role: "CSM Berlin", stage: "Final Round", risk: 12 },
    ],
    note: "Modèle de référence. Impliquer dans la formation des nouveaux recruiters.",
    trend: [30, 33, 35, 37, 38],
  },
  sophie: {
    name: "Sophie K.", fullName: "Sophie Klein", title: "Recruiter — Data & Berlin", tenure: "1.5 ans",
    status: "attention", metrics: { hires: 3, avgTTH: 52, replyRate: 18, qualityScore: 7.2, stale: 4 },
    strengths: ["Connaissance marché Data Berlin"],
    watchpoints: ["TTH 52j — Data Scientist Berlin bloqué depuis 58j", "Reply rate 18% — sourcing insuffisant", "4 candidats bloqués en pipeline"],
    pipeline: [
      { name: "Léa M.", role: "Data Scientist (Paris)", stage: "Final Round", risk: 82 },
      { name: "Franz B.", role: "Data Scientist (Berlin)", stage: "Screen RH", risk: 35 },
    ],
    note: "Coaching sourcing recommandé. Manque de volume sur le pipeline Data Berlin.",
    trend: [24, 21, 20, 19, 18],
  },
  antoine: {
    name: "Antoine R.", fullName: "Antoine Renard", title: "Recruiter — Tech & DevOps", tenure: "1.8 ans",
    status: "ok", metrics: { hires: 5, avgTTH: 38, replyRate: 28, qualityScore: 7.9, stale: 2 },
    strengths: ["Bon taux de conversion screening", "Profil technique crédible auprès des ingénieurs"],
    watchpoints: ["DevOps Engineer bloqué depuis 67j (problème comp)", "2 candidats stale"],
    pipeline: [
      { name: "Maxime B.", role: "DevOps Engineer", stage: "Screen RH", risk: 41 },
      { name: "Théo M.", role: "Backend Engineer", stage: "Tech Interview", risk: 22 },
    ],
    note: "Performance correcte. Débloquer le sujet comp DevOps avec le HM cette semaine.",
    trend: [24, 25, 27, 28, 28],
  },
};

const chatIntents = [
  { keywords: ["risque","drop","ghost","abandon","à risque","qui risque"], response: () => ({ text: "4 candidats sont à risque cette semaine. 🔴 **Léa Moreau** (Data Scientist, 82%) — profil LinkedIn mis à jour il y a 3j, 2 relances sans réponse. 🟠 **Thomas Girard** (SWE, 68%) — gap comp +12% sur l'offre, silence depuis 5j. Actions recommandées dans la vue Drop-off Risk.", nav: "risk" }) },
  { keywords: ["time to hire","tth","durée","combien de temps","délai"], response: () => ({ text: "TTH moyen : **34 jours** ce trimestre (−8j vs Q4 2025). Plus rapide : Customer Success (19j), Sales AE (22j). Plus lent : DevOps (49j). Mon modèle prédit 42j pour votre prochain Data Scientist et 28j pour le prochain SWE.", nav: "predictor" }) },
  { keywords: ["objectif","forecast","fin de trimestre","q2","atteindre","plan","embauche"], response: () => ({ text: "Vous êtes à **31/45 embauches** pour Q2. Projection : **38 fin de trimestre** — gap de 7. Pour fermer ce gap : 87 candidats à sourcer maintenant + 4 postes critiques à débloquer (Data Scientist Berlin, DevOps Paris, Head of Legal, PM Growth).", nav: "forecast" }) },
  { keywords: ["léa","lea moreau","data scientist"], response: () => ({ text: "**Léa Moreau** · Data Scientist · Final Round depuis 8 jours. Score moyen scorecard : 3.1/4. RISQUE 82% : LinkedIn mis à jour il y a 3j, process chez Dataiku identifié. Action : appel direct aujourd'hui, clarifier equity, gap comp ~5K€.", candidateId: "lea" }) },
  { keywords: ["thomas girard","thomas","offre refusée","offre en attente"], response: () => ({ text: "**Thomas Girard** · SWE · Offre envoyée il y a 5 jours. Gap comp : offre 72K€ vs attente 80–85K€ (+12%). Concurrent chez Alan confirmé. Recommandation : appel 15 min, explorer télétravail 3j + ajuster à 78K€ max.", candidateId: "thomas" }) },
  { keywords: ["recruiter","recruteur","équipe","equipe","performance","meilleur","coaching"], response: () => ({ text: "**Top performers** : Meike D. (8 hires, 24j TTH, 38% reply) et Marie C. (7 hires, 8.4 quality). **Besoin de coaching** : Clara T. (15% reply, 5 bloqués, Head of Legal depuis 89j) et Sophie K. (18% reply, TTH 52j). Recommandation : 1:1 Clara T. cette semaine.", nav: "recruiter" }) },
  { keywords: ["source","linkedin","canal","roi","coût","budget","canal"], response: () => ({ text: "**Meilleur ROI** : Referral à 400€/hire (Quality 9.2/10). LinkedIn Direct : 4 200€/hire (Quality 8.1). **À réduire** : Cabinet à 12 000€/hire pour seulement 2 embauches. Recommandation : +30% budget Referral programme, −50% dépendance cabinet.", nav: "source" }) },
  { keywords: ["nps","expérience candidat","satisfaction","ressenti"], response: () => ({ text: "cNPS global : **49** (benchmark healthtech : 32). Point critique : NPS post-offre déclinée = **−12** (3 candidats mentionnent 'absence de feedback'). Risque brand employeur Glassdoor. Meilleur recruiter NPS : Meike D. (71). À améliorer : Clara T. (29).", nav: "cnps" }) },
  { keywords: ["postes ouverts","portfolio","portefeuille","bloqué","critique","ouvert","opening"], response: () => ({ text: "**3 postes critiques** : Data Scientist Berlin (58j, sourcing insuffisant), DevOps Paris (67j, comp −15% marché), Head of Legal Paris (89j, 2 offres refusées). **2 à risque** dont PM Growth (HM delay feedback +5j). **3 on-track** dont SWE Paris et CSM Berlin.", nav: "portfolio" }) },
  { keywords: ["qualité","quality","hire quality","performance post","workday"], response: () => ({ text: "Hire Quality Score : **7.8/10** (Q2 2026, +0.9 vs Q4). Signaux les plus prédictifs : scorecard ≥ 3.2 (impact 92%), alignement interviewers (87%), source Referral (84%). Les hires Referral avec panel aligné atteignent **9.1/10** en moyenne.", nav: "quality" }) },
  { keywords: ["calibr","interview","panel","biais","interviewer"], response: () => ({ text: "2 interviewers avec biais de sévérité détectés. **Sophie M.** : score 0.6 pts sous la moyenne, mais ses hires performent à 8.5/10 — elle sous-score à tort. **Julien K.** : faible corrélation score/outcome. **Marie F.** est la mieux calibrée (corrélation 0.91).", nav: "calibration" }) },
  { keywords: ["talent pool", "silver", "réactiver", "reactivate", "anciens candidats", "base candidats", "passé"], response: () => ({ text: "**847 profils** dans votre Talent Pool. **124 ont un score ≥ 3.2** — des profils solides archivés. 5 silver medalists matchent des rôles ouverts aujourd'hui avec ≥ 85% de compatibilité. Le plus urgent : **Nicolas Perrin** (DevOps, 97% match, offer declined il y a 31 jours pour competing offer). À recontacter immédiatement.", nav: "talentpool" }) },
  { keywords: ["cv", "screening", "inbound", "candidatures", "screener", "trier", "application"], response: () => ({ text: "**47 applications** reçues aujourd'hui. L'IA a déjà **auto-rejeté 18** (sous le seuil), **flaggé 12 en priorité** (score ≥ 0.85). Vous avez économisé **6h22 de screening aujourd'hui**. Priorité absolue : Marie-Claire Fontaine (PM, score 0.96, tous critères validés).", nav: "screening" }) },
  { keywords: ["hiring manager", "hm", "manager", "feedback", "sarah"], response: () => ({ text: "Sarah Chen (Engineering) a **2 actions urgentes aujourd'hui** : scorecard Inès B. en attente depuis 36h, et décision go/no-go sur Léa M. (panel aligné, prête pour offre). Son délai moyen de feedback est de **2.1j vs 1.4j** pour l'équipe — point à adresser.", nav: "hmview" }) },
];

let _setModal: Function = () => {};
const openModal = (type: string, id: string) => _setModal({ type, id });

// ── Components ───────────────────────────────────────────────────────────────
const Sidebar = ({ active, setActive }: { active: string; setActive: (s: string) => void }) => {
  const groups = [
    { label: "Analytics", items: [
      { id: "overview",     label: "Overview",          icon: "◈" },
      { id: "pipeline",     label: "Pipeline Funnel",   icon: "⬡" },
      { id: "predictor",    label: "Time to Hire AI",   icon: "◎" },
      { id: "quality",      label: "Hire Quality",      icon: "✦" },
      { id: "source",       label: "Source ROI",        icon: "⬘" },
    ]},
    { label: "Actions", items: [
      { id: "risk",         label: "Drop-off Risk",     icon: "⚠" },
      { id: "portfolio",    label: "Open Roles",        icon: "⊟" },
      { id: "forecast",     label: "Forecast & Goals",  icon: "◐" },
    ]},
    { label: "Team", items: [
      { id: "recruiter",    label: "Recruiter Perf.",   icon: "⊕" },
      { id: "calibration",  label: "Interview Panel",   icon: "⊞" },
      { id: "cnps",         label: "Candidate NPS",     icon: "♡" },
    ]},
    { label: "From Interview", items: [
      { id: "talentpool",   label: "Talent Pool",       icon: "◑" },
      { id: "screening",    label: "AI Screening",      icon: "⊘" },
      { id: "hmview",       label: "HM View",           icon: "◻" },
    ]},
    { label: "Settings", items: [
      { id: "data",         label: "Data Sources",      icon: "⊹" },
      { id: "proof",        label: "Technical Proof",   icon: "⌗" },
      { id: "assistant",    label: "Ask AI",            icon: "✦" },
    ]},
  ];
  return (
    <div style={{ width: 216, background: "#0D0D10", borderRight: `1px solid ${BORDER}`, height: "100%", display: "flex", flexDirection: "column", flexShrink: 0 }}>
      <div style={{ padding: "18px 16px 14px", borderBottom: `1px solid ${BORDER}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{ width: 30, height: 30, borderRadius: 9, background: `linear-gradient(135deg, ${TEAL} 0%, #6366f1 100%)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: "#fff", boxShadow: `0 2px 8px rgba(78,205,196,0.3)` }}>R</div>
          <div>
            <div style={{ color: TEXT, fontWeight: 700, fontSize: 14, letterSpacing: "-0.4px", fontFamily: "'Geist', sans-serif" }}>RecOps</div>
            <div style={{ fontSize: 10, color: MUTED, marginTop: 1, fontFamily: "'Geist Mono', monospace" }}>Doctolib workspace</div>
          </div>
        </div>
      </div>
      <nav style={{ padding: "8px", flex: 1, overflowY: "auto" }}>
        {groups.map((group, gi) => (
          <div key={gi} style={{ marginBottom: 4 }}>
            <div style={{ fontSize: 10, color: MUTED, fontWeight: 600, letterSpacing: "0.7px", textTransform: "uppercase", padding: "8px 10px 4px", fontFamily: "'Geist', sans-serif" }}>
              {group.label}
            </div>
            {group.items.map(item => {
              const isActive = active === item.id;
              return (
                <button key={item.id} onClick={() => setActive(item.id)} style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 9,
                  padding: "8px 10px", borderRadius: 7,
                  background: isActive ? TEAL_DIM : "transparent",
                  border: isActive ? `1px solid rgba(78,205,196,0.16)` : "1px solid transparent",
                  cursor: "pointer", marginBottom: 1, textAlign: "left",
                  transition: "background 0.12s ease, color 0.12s ease",
                }}
                  onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}
                  onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLElement).style.background = "transparent"; }}
                >
                  <span style={{ fontSize: 13, color: isActive ? TEAL : MUTED, width: 16, textAlign: "center" }}>{item.icon}</span>
                  <span style={{ fontSize: 12.5, color: isActive ? TEXT : TEXT2, fontWeight: isActive ? 600 : 400, fontFamily: "'Geist', sans-serif" }}>{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      <div style={{ padding: "12px 14px", borderTop: `1px solid ${BORDER}` }}>
        <div style={{ fontSize: 10, color: MUTED, marginBottom: 6, letterSpacing: "0.4px", textTransform: "uppercase" }}>Connected</div>
        <div style={{ display: "flex", gap: 6 }}>
          <span style={{ fontSize: 10, background: TEAL_DIM, color: TEAL, padding: "3px 7px", borderRadius: 4, fontWeight: 600, border: `1px solid rgba(78,205,196,0.18)`, fontFamily: "'Geist Mono', monospace" }}>Ashby</span>
          <span style={{ fontSize: 10, background: "rgba(99,102,241,0.1)", color: "#818cf8", padding: "3px 7px", borderRadius: 4, fontWeight: 600, border: `1px solid rgba(99,102,241,0.18)`, fontFamily: "'Geist Mono', monospace" }}>Workday</span>
        </div>
      </div>
    </div>
  );
};

const Card = ({ children, style = {}, hover = false, onClick }: { children: React.ReactNode; style?: React.CSSProperties; hover?: boolean; onClick?: () => void }) => (
  <div
    onClick={onClick}
    style={{
      background: CARD,
      border: `1px solid ${BORDER}`,
      borderTop: "1px solid rgba(255,255,255,0.11)",
      borderRadius: 10,
      padding: "20px 24px",
      boxShadow: "0 1px 4px rgba(0,0,0,0.45), 0 1px 2px rgba(0,0,0,0.3)",
      transition: hover ? "transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease" : undefined,
      cursor: onClick ? "pointer" : undefined,
      ...style,
    }}
    onMouseEnter={hover && onClick ? (e) => {
      (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)";
      (e.currentTarget as HTMLElement).style.boxShadow = "0 4px 20px rgba(0,0,0,0.5)";
      (e.currentTarget as HTMLElement).style.borderColor = "rgba(255,255,255,0.13)";
    } : undefined}
    onMouseLeave={hover && onClick ? (e) => {
      (e.currentTarget as HTMLElement).style.transform = "";
      (e.currentTarget as HTMLElement).style.boxShadow = "0 1px 4px rgba(0,0,0,0.45), 0 1px 2px rgba(0,0,0,0.3)";
      (e.currentTarget as HTMLElement).style.borderColor = BORDER;
    } : undefined}
  >
    {children}
  </div>
);

// Premium custom tooltip for all Recharts charts
const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: CARD3, border: `1px solid ${BORDER2}`,
      borderTop: "1px solid rgba(255,255,255,0.15)",
      borderRadius: 8, padding: "10px 14px",
      boxShadow: "0 8px 24px rgba(0,0,0,0.6)",
      fontSize: 12, minWidth: 130,
    }}>
      {label && <div style={{ color: MUTED, marginBottom: 6, fontSize: 11, fontVariantNumeric: "tabular-nums" }}>{label}</div>}
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 14, marginBottom: i < payload.length - 1 ? 4 : 0 }}>
          <span style={{ color: TEXT2, display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: p.color || p.fill || TEAL, display: "inline-block", flexShrink: 0 }} />
            {p.name}
          </span>
          <span style={{ fontVariantNumeric: "tabular-nums", fontWeight: 600, color: TEXT }}>
            {typeof p.value === "number" && p.value >= 1000 ? `€${p.value.toLocaleString()}` : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

// Badge system
type BV = "critical" | "warning" | "success" | "info" | "neutral";
const Badge = ({ label, variant = "neutral" }: { label: string; variant?: BV }) => {
  const s: Record<BV, { c: string; bg: string; b: string }> = {
    critical: { c: "#EF4444", bg: "rgba(239,68,68,0.1)",  b: "rgba(239,68,68,0.2)" },
    warning:  { c: "#F59E0B", bg: "rgba(245,158,11,0.1)", b: "rgba(245,158,11,0.2)" },
    success:  { c: "#22C55E", bg: "rgba(34,197,94,0.1)",  b: "rgba(34,197,94,0.2)" },
    info:     { c: "#4ECDC4", bg: "rgba(78,205,196,0.1)", b: "rgba(78,205,196,0.2)" },
    neutral:  { c: "#A1A1AA", bg: "rgba(161,161,170,0.08)", b: "rgba(161,161,170,0.15)" },
  };
  return (
    <span style={{ fontSize: 11, fontWeight: 600, color: s[variant].c, background: s[variant].bg, border: `1px solid ${s[variant].b}`, padding: "2px 8px", borderRadius: 5 }}>
      {label}
    </span>
  );
};

const Tag = ({ label, type }: { label: string; type: "ashby" | "workday" | "computed" }) => {
  const colors: Record<string, string> = { ashby: TEAL, workday: "#818cf8", computed: ORANGE };
  const bgs: Record<string, string> = { ashby: "rgba(78,205,196,0.1)", workday: "rgba(99,102,241,0.1)", computed: "rgba(255,170,68,0.1)" };
  return (
    <span style={{ fontSize: 10, background: bgs[type], color: colors[type], padding: "2px 7px", borderRadius: 4, fontWeight: 600, border: `1px solid ${colors[type]}22`, marginRight: 4, marginBottom: 4, display: "inline-block" }}>
      {type === "ashby" ? "⬡ " : type === "workday" ? "◈ " : "⊹ "}{label}
    </span>
  );
};

const SectionHeader = ({ title, subtitle, badge }: { title: string; subtitle?: string; badge?: { label: string; variant?: BV } }) => (
  <div style={{ marginBottom: 24 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 3 }}>
      <h2 style={{ margin: 0, color: TEXT, fontSize: 20, fontWeight: 700, letterSpacing: "-0.6px", fontFamily: "'Geist', sans-serif" }}>{title}</h2>
      {badge && <Badge label={badge.label} variant={badge.variant || "info"} />}
    </div>
    {subtitle && <p style={{ margin: 0, color: MUTED, fontSize: 12, lineHeight: 1.5 }}>{subtitle}</p>}
  </div>
);

const RiskBadge = ({ score }: { score: number }) => {
  const variant: BV = score >= 70 ? "critical" : score >= 50 ? "warning" : "success";
  const label = score >= 70 ? `High Risk · ${score}%` : score >= 50 ? `Medium Risk · ${score}%` : `Low Risk · ${score}%`;
  return <Badge label={label} variant={variant} />;
};

// ── Pages ────────────────────────────────────────────────────────────────────
const OverviewPage = () => (
  <div>
    <SectionHeader title="Business Overview" subtitle="Doctolib Recruiting · Q1 2026 · Live data" />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
      {kpis.map((k, i) => (
        <div key={i} className="c-enter" style={{ "--i": i } as any}>
          <Card>
            <div style={{ fontSize: 10, color: MUTED, fontWeight: 600, letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 10, fontFamily: "'Geist', sans-serif" }}>{k.label}</div>
            <div className="kpi-enter" style={{ "--i": i } as any}>
              <div style={{ fontSize: 34, fontWeight: 800, color: TEXT, letterSpacing: "-1.5px", lineHeight: 1, marginBottom: 10, fontFamily: "'Geist Mono', monospace", fontVariantNumeric: "tabular-nums" }}>{k.value}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: k.good ? GREEN : RED, background: k.good ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", padding: "2px 6px", borderRadius: 4, fontFamily: "'Geist Mono', monospace" }}>{k.delta}</span>
              <span style={{ fontSize: 11, color: MUTED }}>{k.sub}</span>
            </div>
          </Card>
        </div>
      ))}
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16, marginBottom: 16 }}>
      <Card>
        <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>KPI Trends · Last 7 months</div>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={monthlyTrend} margin={{ top: 8, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="gradTTH" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={TEAL}    stopOpacity={0.2} />
                <stop offset="95%" stopColor={TEAL}    stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradOAR" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#818cf8" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4 4" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: MUTED, fontSize: 10, fontFamily: "'Geist Mono', monospace" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: MUTED, fontSize: 10, fontFamily: "'Geist Mono', monospace" }} axisLine={false} tickLine={false} />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: "rgba(255,255,255,0.06)", strokeWidth: 1 }} />
            <Area type="monotone" dataKey="tth" stroke={TEAL} strokeWidth={2} fill="url(#gradTTH)" dot={false} name="Time to Hire (d)" />
            <Area type="monotone" dataKey="oar" stroke="#818cf8" strokeWidth={2} fill="url(#gradOAR)" dot={false} name="Acceptance (%)" />
          </AreaChart>
        </ResponsiveContainer>
        <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: MUTED }}><span style={{ width: 12, height: 2, background: TEAL, display: "inline-block", borderRadius: 1 }} />Time to Hire</span>
          <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: MUTED }}><span style={{ width: 12, height: 2, background: "#818cf8", display: "inline-block", borderRadius: 1 }} />Offer Acceptance Rate</span>
        </div>
      </Card>
      <Card>
        <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>Cost per Hire by Channel</div>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={sourceRoi} layout="vertical" margin={{ top: 0, right: 10, left: 70, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={BORDER} horizontal={false} />
            <XAxis type="number" tick={{ fill: MUTED, fontSize: 10 }} tickFormatter={v => `${(v/1000).toFixed(0)}k€`} />
            <YAxis type="category" dataKey="source" tick={{ fill: MUTED, fontSize: 10 }} width={70} />
            <Tooltip contentStyle={{ background: CARD2, border: `1px solid ${BORDER}`, borderRadius: 8, color: TEXT, fontSize: 12 }} formatter={(v: number) => [`${v.toLocaleString()}€`, "Coût par hire"]} />
            <Bar dataKey="cph" radius={[0, 4, 4, 0]}>
              {sourceRoi.map((entry, i) => <Cell key={i} fill={entry.cph < 1000 ? GREEN : entry.cph > 5000 ? RED : TEAL} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>

    <Card>
      <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 4 }}>Data sources powering this view</div>
      <div style={{ fontSize: 11, color: MUTED, marginBottom: 12 }}>Ashby + Workday fields used to compute these KPIs</div>
      <div style={{ display: "flex", flexWrap: "wrap" }}>
        <Tag label="Stage transitions" type="ashby" />
        <Tag label="Source attribution" type="ashby" />
        <Tag label="Offer data" type="ashby" />
        <Tag label="Job postings" type="ashby" />
        <Tag label="Scorecard scores" type="ashby" />
        <Tag label="Outreach sequences" type="ashby" />
        <Tag label="Perf score 6 mois" type="workday" />
        <Tag label="Rétention 12 mois" type="workday" />
        <Tag label="Salaire réel" type="workday" />
        <Tag label="Cost per Hire réel" type="computed" />
        <Tag label="Quality Score" type="computed" />
      </div>
    </Card>
  </div>
);

const PipelinePage = () => (
  <div>
    <SectionHeader title="Pipeline Funnel" subtitle="Stage-by-stage conversion rates · benchmarked against healthtech market" />
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
      <Card>
        <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>Hiring Funnel · Q1 2026</div>
        {funnelData.map((item, i) => {
          const pct = Math.round((item.value / funnelData[0].value) * 100);
          return (
            <div key={i} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, color: TEXT }}>{item.name}</span>
                <span style={{ fontSize: 12, color: TEAL, fontWeight: 700 }}>{item.value.toLocaleString()}</span>
              </div>
              <div style={{ height: 8, borderRadius: 4, background: BORDER, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${TEAL_DARK}, ${TEAL})`, borderRadius: 4, transition: "width 0.6s ease" }} />
              </div>
            </div>
          );
        })}
      </Card>
      <Card>
        <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 4 }}>Conversion Rates vs. Benchmark</div>
        <div style={{ fontSize: 11, color: MUTED, marginBottom: 14 }}>Green = above benchmark · Red = below benchmark</div>
        {funnelRates.map((item, i) => {
          const delta = item.rate - item.benchmark;
          const color = delta >= 0 ? GREEN : RED;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, padding: "8px 10px", background: CARD2, borderRadius: 8 }}>
              <div style={{ flex: 1, fontSize: 12, color: TEXT }}>{item.stage}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: TEAL, width: 45, textAlign: "right" }}>{item.rate}%</div>
              <div style={{ fontSize: 11, fontWeight: 600, color, width: 45, textAlign: "right" }}>{delta > 0 ? "+" : ""}{delta.toFixed(1)}pp</div>
            </div>
          );
        })}
      </Card>
    </div>
    <Card>
      <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 4 }}>Données Ashby utilisées pour le calcul du funnel</div>
      <div style={{ fontSize: 11, color: MUTED, marginBottom: 10 }}>Chaque ligne du funnel est calculée depuis les objets Ashby suivants</div>
      <div style={{ display: "flex", flexWrap: "wrap" }}>
        <Tag label="Job Consideration stages" type="ashby" />
        <Tag label="Stage transition timestamps" type="ashby" />
        <Tag label="Archive reason" type="ashby" />
        <Tag label="Rejection type (org/candidate)" type="ashby" />
        <Tag label="Interview stage groups" type="ashby" />
        <Tag label="Days in stage" type="ashby" />
        <Tag label="Passthrough rate calculé" type="computed" />
        <Tag label="Benchmark externe healthtech FR" type="computed" />
      </div>
    </Card>
  </div>
);

const PredictorPage = () => (
  <div>
    <SectionHeader title="Time to Hire Predictor" subtitle="ML-powered duration estimate for each role · updated at every stage transition" />
    <Card style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 4 }}>Model Accuracy</div>
      <div style={{ display: "flex", gap: 24, marginBottom: 14 }}>
        <div><div style={{ fontSize: 22, fontWeight: 800, color: TEAL }}>±4.2d</div><div style={{ fontSize: 11, color: MUTED }}>Avg. prediction error</div></div>
        <div><div style={{ fontSize: 22, fontWeight: 800, color: TEXT }}>89%</div><div style={{ fontSize: 11, color: MUTED }}>Accuracy within ±7 days</div></div>
        <div><div style={{ fontSize: 22, fontWeight: 800, color: TEXT }}>248</div><div style={{ fontSize: 11, color: MUTED }}>Hires in training dataset</div></div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={timeToHireByRole} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
          <XAxis dataKey="role" tick={{ fill: MUTED, fontSize: 10 }} />
          <YAxis tick={{ fill: MUTED, fontSize: 10 }} />
          <Tooltip contentStyle={{ background: CARD2, border: `1px solid ${BORDER}`, borderRadius: 8, color: TEXT, fontSize: 12 }} />
          <Bar dataKey="predicted" fill={TEAL} name="Prédit (j)" radius={[3, 3, 0, 0]} opacity={0.9} />
          <Bar dataKey="actual" fill="#818cf8" name="Réel (j)" radius={[3, 3, 0, 0]} opacity={0.8} />
          <Bar dataKey="target" fill={ORANGE} name="Objectif (j)" radius={[3, 3, 0, 0]} opacity={0.6} />
        </BarChart>
      </ResponsiveContainer>
      <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: MUTED }}><span style={{ width: 10, height: 10, background: TEAL, display: "inline-block", borderRadius: 2 }} />Prédit par le modèle</span>
        <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: MUTED }}><span style={{ width: 10, height: 10, background: "#818cf8", display: "inline-block", borderRadius: 2 }} />Réel observé</span>
        <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: MUTED }}><span style={{ width: 10, height: 10, background: ORANGE, display: "inline-block", borderRadius: 2 }} />Objectif cible</span>
      </div>
    </Card>
    <Card>
      <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 4 }}>ML Model Features</div>
      <div style={{ fontSize: 11, color: MUTED, marginBottom: 12 }}>Input variables used by the prediction model (XGBoost)</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ padding: "12px 14px", background: CARD2, borderRadius: 8, border: `1px solid ${BORDER}` }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: TEAL, marginBottom: 8 }}>⬡ Ashby inputs</div>
          {["Job title + department", "Seniority level", "Job location", "Compensation range", "Interview panel size", "HM historical fill rate", "Concurrent open roles"].map((f, i) => (
            <div key={i} style={{ fontSize: 11, color: TEXT, padding: "3px 0", borderBottom: i < 6 ? `1px solid ${BORDER}` : "none" }}>→ {f}</div>
          ))}
        </div>
        <div style={{ padding: "12px 14px", background: CARD2, borderRadius: 8, border: `1px solid ${BORDER}` }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: ORANGE, marginBottom: 8 }}>⊹ Computed contextual variables</div>
          {["Season (Q1 to Q4)", "Role market tension (external)", "Historical candidate pool size", "Recruiter avg. screening delay", "Interviewer calendar availability", "Role difficulty score"].map((f, i) => (
            <div key={i} style={{ fontSize: 11, color: TEXT, padding: "3px 0", borderBottom: i < 5 ? `1px solid ${BORDER}` : "none" }}>→ {f}</div>
          ))}
        </div>
      </div>
    </Card>
  </div>
);

const QualityPage = () => (
  <div>
    <SectionHeader title="Hire Quality Score" subtitle="Ashby × Workday · predicts 12-month performance and retention before you hire" />
    <div style={{ padding: "12px 16px", background: "rgba(78,205,196,0.08)", border: `1px solid rgba(78,205,196,0.2)`, borderRadius: 10, marginBottom: 16 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: TEAL, marginBottom: 4 }}>How does the Hire Quality Score work?</div>
      <div style={{ fontSize: 12, color: TEXT, lineHeight: 1.6 }}>
        For each past hire, we cross-reference <strong style={{ color: TEAL }}>Ashby signals at the time of hiring</strong> (scorecard scores, source, timelines, panel) with <strong style={{ color: "#818cf8" }}>real Workday performance at 6 and 12 months</strong>. The model learns which recruiting signals predict the best outcomes at Doctolib.
      </div>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
      <Card>
        <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>Signal impact on hire quality</div>
        {hireQualitySignals.map((s, i) => (
          <div key={i} style={{ marginBottom: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontSize: 10, color: s.type === "ashby" ? TEAL : "#818cf8", fontWeight: 700 }}>{s.type === "ashby" ? "⬡" : "◈"}</span>
                <span style={{ fontSize: 12, color: TEXT }}>{s.signal}</span>
              </div>
              <span style={{ fontSize: 12, color: s.impact >= 85 ? GREEN : TEAL, fontWeight: 700 }}>{s.impact}%</span>
            </div>
            <div style={{ height: 6, borderRadius: 3, background: BORDER }}>
              <div style={{ height: "100%", width: `${s.impact}%`, background: s.type === "ashby" ? `linear-gradient(90deg, ${TEAL_DARK}, ${TEAL})` : "linear-gradient(90deg, #6366f1, #818cf8)", borderRadius: 3 }} />
            </div>
          </div>
        ))}
      </Card>
      <Card>
        <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>Quality Score Distribution · Q1 2026 Hires</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={[
            { range: "4-5", count: 3, label: "Faible" },
            { range: "5-6", count: 5, label: "Moyen" },
            { range: "6-7", count: 8, label: "Bon" },
            { range: "7-8", count: 11, label: "Très bon" },
            { range: "8-9", count: 7, label: "Excellent" },
            { range: "9-10", count: 4, label: "Top" },
          ]} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
            <XAxis dataKey="range" tick={{ fill: MUTED, fontSize: 11 }} />
            <YAxis tick={{ fill: MUTED, fontSize: 11 }} />
            <Tooltip contentStyle={{ background: CARD2, border: `1px solid ${BORDER}`, borderRadius: 8, color: TEXT, fontSize: 12 }} />
            <Bar dataKey="count" name="Nb hires" radius={[4, 4, 0, 0]}>
              {[3,5,8,11,7,4].map((v, i) => <Cell key={i} fill={i < 2 ? RED : i < 3 ? ORANGE : TEAL} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div style={{ marginTop: 10, padding: "10px 12px", background: CARD2, borderRadius: 8 }}>
          <div style={{ fontSize: 11, color: MUTED, marginBottom: 3 }}>ML Insight</div>
          <div style={{ fontSize: 12, color: TEXT }}>Hires via <span style={{ color: TEAL, fontWeight: 700 }}>Referral with aligned panel (gap ≤ 0.8)</span> average <span style={{ color: GREEN, fontWeight: 700 }}>9.1/10</span> vs 7.1 for all other channels.</div>
        </div>
      </Card>
    </div>
    <Card>
      <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 4 }}>Données croisées Ashby × Workday</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
        <div>
          <div style={{ fontSize: 12, color: TEAL, fontWeight: 700, marginBottom: 8 }}>⬡ Input au moment du recrutement (Ashby)</div>
          <div style={{ display: "flex", flexWrap: "wrap" }}>
            <Tag label="Scorecard scores" type="ashby" />
            <Tag label="Interviewer alignment score" type="ashby" />
            <Tag label="Source canal" type="ashby" />
            <Tag label="Nb rounds" type="ashby" />
            <Tag label="Time to Hire" type="ashby" />
            <Tag label="Offre vs fourchette" type="ashby" />
          </div>
        </div>
        <div>
          <div style={{ fontSize: 12, color: "#818cf8", fontWeight: 700, marginBottom: 8 }}>◈ Label post-hire (Workday)</div>
          <div style={{ display: "flex", flexWrap: "wrap" }}>
            <Tag label="Perf score 6 mois" type="workday" />
            <Tag label="Perf score 12 mois" type="workday" />
            <Tag label="Rétention 12 mois" type="workday" />
            <Tag label="Promotion J+18" type="workday" />
            <Tag label="Type départ (si applicable)" type="workday" />
          </div>
        </div>
      </div>
    </Card>
  </div>
);

const SourcePage = () => (
  <div>
    <SectionHeader title="Source ROI" subtitle="Real cost per quality hire · broken down by sourcing channel" />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 16 }}>
      {sourceRoi.map((s, i) => (
        <Card key={i}>
          <div style={{ fontSize: 12, fontWeight: 700, color: TEXT, marginBottom: 10 }}>{s.source}</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div><div style={{ fontSize: 10, color: MUTED }}>Hires</div><div style={{ fontSize: 18, fontWeight: 800, color: TEAL }}>{s.hires}</div></div>
            <div><div style={{ fontSize: 10, color: MUTED }}>Coût/hire</div><div style={{ fontSize: 18, fontWeight: 800, color: s.cph === 0 ? GREEN : s.cph > 5000 ? RED : TEXT }}>{s.cph === 0 ? "0€" : `${s.cph.toLocaleString()}€`}</div></div>
          </div>
          <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6 }}>
            <div style={{ fontSize: 10, color: MUTED }}>Quality Score</div>
            <div style={{ flex: 1, height: 4, borderRadius: 2, background: BORDER }}>
              <div style={{ height: "100%", width: `${(s.quality / 10) * 100}%`, background: TEAL, borderRadius: 2 }} />
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, color: TEXT }}>{s.quality}/10</div>
          </div>
        </Card>
      ))}
    </div>
    <Card>
      <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 4 }}>ROI Matrix: Cost vs. Quality</div>
      <div style={{ fontSize: 11, color: MUTED, marginBottom: 14 }}>Ideal bubble = bottom-right (low cost, high quality)</div>
      <ResponsiveContainer width="100%" height={220}>
        <ScatterChart margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
          <XAxis type="number" dataKey="cph" name="Coût par hire" tick={{ fill: MUTED, fontSize: 10 }} tickFormatter={v => `${(v/1000).toFixed(0)}k€`} label={{ value: "Coût par hire", position: "insideBottom", fill: MUTED, fontSize: 11, offset: -5 }} />
          <YAxis type="number" dataKey="quality" name="Quality Score" domain={[7, 10]} tick={{ fill: MUTED, fontSize: 10 }} label={{ value: "Quality Score", angle: -90, position: "insideLeft", fill: MUTED, fontSize: 11 }} />
          <ZAxis type="number" dataKey="hires" range={[60, 400]} />
          <Tooltip contentStyle={{ background: CARD2, border: `1px solid ${BORDER}`, borderRadius: 8, color: TEXT, fontSize: 12 }} formatter={(v: number, name: string) => [name === "cph" ? `${v.toLocaleString()}€` : v, name === "quality" ? "Quality Score" : name === "cph" ? "Coût par hire" : "Hires"]} />
          <Scatter data={sourceRoi} fill={TEAL} opacity={0.85} />
        </ScatterChart>
      </ResponsiveContainer>
      <div style={{ marginTop: 10 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: TEAL, marginBottom: 4 }}>Données Ashby utilisées</div>
        <div style={{ display: "flex", flexWrap: "wrap" }}>
          <Tag label="Source + type (par application)" type="ashby" />
          <Tag label="Séquences outreach" type="ashby" />
          <Tag label="Taux de conversion par source" type="ashby" />
          <Tag label="Budget LinkedIn/job boards (manuel)" type="computed" />
          <Tag label="Fees cabinet (import)" type="computed" />
          <Tag label="Quality Score (Workday croisé)" type="workday" />
        </div>
      </div>
    </Card>
  </div>
);

const RiskPage = () => (
  <div>
    <SectionHeader title="Drop-off Risk" subtitle="Candidates at risk of ghosting this week · updated daily · click any card for full profile" />
    <div style={{ marginBottom: 16 }}>
      {dropOffRisk.map((c, i) => (
        <Card key={i} style={{ marginBottom: 10, cursor: "pointer", transition: "border-color 0.15s" }} >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div onClick={() => openModal("candidate", candidateModalKeys[c.name] || "")} style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: TEAL_MUTED, border: `1px solid ${TEAL}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: TEAL, fontWeight: 800 }}>{c.name.charAt(0)}</div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: TEXT }}>{c.name} <span style={{ fontSize: 11, color: TEAL }}>→ voir profil</span></div>
                  <div style={{ fontSize: 11, color: MUTED }}>{c.role} · {c.stage}</div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: MUTED, marginLeft: 40 }}>⚡ {c.signal}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <RiskBadge score={c.risk} />
              <div style={{ marginTop: 8 }}>
                <button onClick={() => openModal("candidate", candidateModalKeys[c.name] || "")} style={{ fontSize: 11, background: TEAL_MUTED, color: TEAL, border: `1px solid ${TEAL}44`, padding: "5px 12px", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>Voir le profil complet</button>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
    <Card>
      <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 4 }}>Signals powering the risk prediction</div>
      <div style={{ fontSize: 11, color: MUTED, marginBottom: 12 }}>The model combines Ashby behavioral signals with contextual enrichment data</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <div style={{ fontSize: 12, color: TEAL, fontWeight: 700, marginBottom: 8 }}>⬡ Ashby signals</div>
          {["Candidate email response delay", "Reschedule count for this candidate", "Ashby email open status", "Days since last contact", "Current stage vs. historical avg."].map((f, i) => (
            <div key={i} style={{ fontSize: 11, color: TEXT, padding: "4px 0", borderBottom: i < 4 ? `1px solid ${BORDER}` : "none" }}>→ {f}</div>
          ))}
        </div>
        <div>
          <div style={{ fontSize: 12, color: ORANGE, fontWeight: 700, marginBottom: 8 }}>⊹ External enrichment signals</div>
          {["Candidate LinkedIn activity (profile updated)", "Salary offer delta vs. estimated expectation", "Estimated active processes (market)", "Role market tension score"].map((f, i) => (
            <div key={i} style={{ fontSize: 11, color: TEXT, padding: "4px 0", borderBottom: i < 3 ? `1px solid ${BORDER}` : "none" }}>→ {f}</div>
          ))}
        </div>
      </div>
    </Card>
  </div>
);

const CalibrationPage = () => (
  <div>
    <SectionHeader title="Interview Panel Intelligence" subtitle="Interviewer calibration · who actually predicts good hires?" />
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
      <Card>
        <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>Score given vs. actual hire quality</div>
        <div style={{ fontSize: 11, color: MUTED, marginBottom: 12 }}>A well-calibrated interviewer's scores correlate with real performance</div>
        {interviewerCalibration.map((iv, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, padding: "8px 10px", background: CARD2, borderRadius: 8, border: iv.bias_flag ? `1px solid ${RED}33` : `1px solid ${BORDER}` }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: iv.bias_flag ? "rgba(255,92,92,0.1)" : TEAL_MUTED, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: iv.bias_flag ? RED : TEAL, fontWeight: 700 }}>{iv.name.charAt(0)}</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: 12, color: TEXT, fontWeight: 600 }}>{iv.name}</span>
                {iv.bias_flag && <span style={{ fontSize: 10, color: RED, fontWeight: 700, background: "rgba(255,92,92,0.1)", padding: "2px 6px", borderRadius: 4 }}>⚠ Sévérité détectée</span>}
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 3 }}>
                <span style={{ fontSize: 11, color: MUTED }}>Score moyen donné : <span style={{ color: TEXT }}>{iv.score_given}/4</span></span>
                <span style={{ fontSize: 11, color: MUTED }}>Qualité réelle des hires : <span style={{ color: TEAL }}>{iv.quality_outcome}/10</span></span>
              </div>
            </div>
          </div>
        ))}
      </Card>
      <Card>
        <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>Calibration Insights</div>
        <div style={{ padding: "12px 14px", background: "rgba(255,92,92,0.06)", border: `1px solid ${RED}22`, borderRadius: 8, marginBottom: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: RED, marginBottom: 4 }}>⚠ Sophie M. — Severity bias detected</div>
          <div style={{ fontSize: 11, color: TEXT, lineHeight: 1.5 }}>Scores 0.6 points below team average, yet candidates she approved average <span style={{ color: GREEN }}>8.5/10</span> in performance. Her hires are being under-scored.</div>
        </div>
        <div style={{ padding: "12px 14px", background: "rgba(255,92,92,0.06)", border: `1px solid ${RED}22`, borderRadius: 8, marginBottom: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: RED, marginBottom: 4 }}>⚠ Julien K. — Poor calibration</div>
          <div style={{ fontSize: 11, color: TEXT, lineHeight: 1.5 }}>Very low avg. score (2.4/4) but hire quality at 8.1 — strong inconsistency. Recommended: re-calibration session with scoring rubric.</div>
        </div>
        <div style={{ padding: "12px 14px", background: `${TEAL_MUTED}`, border: `1px solid ${TEAL}22`, borderRadius: 8 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: TEAL, marginBottom: 4 }}>✓ Marie F. — Best calibration</div>
          <div style={{ fontSize: 11, color: TEXT, lineHeight: 1.5 }}>Score-to-outcome correlation: <span style={{ color: TEAL }}>0.91</span>. Ideal reference for calibrating other interviewers.</div>
        </div>
      </Card>
    </div>
    <Card>
      <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 4 }}>Données croisées utilisées</div>
      <div style={{ display: "flex", flexWrap: "wrap", marginTop: 8 }}>
        <Tag label="Feedback form scores (0-4)" type="ashby" />
        <Tag label="Recommandation par interviewer" type="ashby" />
        <Tag label="Délai soumission feedback" type="ashby" />
        <Tag label="Historique panels par interviewer" type="ashby" />
        <Tag label="Perf score 6-12 mois" type="workday" />
        <Tag label="Rétention du hire évalué" type="workday" />
        <Tag label="Corrélation score/outcome" type="computed" />
        <Tag label="Biais de sévérité détecté" type="computed" />
      </div>
    </Card>
  </div>
);

const DataPage = () => (
  <div>
    <SectionHeader title="Sources de données" subtitle="Tous les champs mappés depuis Ashby et Workday · base du produit" />
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <span style={{ fontSize: 16, color: TEAL }}>⬡</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: TEXT }}>Données Ashby</span>
          <span style={{ fontSize: 10, background: TEAL_MUTED, color: TEAL, padding: "2px 7px", borderRadius: 4, fontWeight: 600, border: `1px solid ${TEAL}33` }}>API REST + Webhooks</span>
        </div>
        {ashbyFields.map((cat, i) => (
          <Card key={i} style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: TEAL, marginBottom: 8 }}>{cat.category}</div>
            {cat.fields.map((f, j) => (
              <div key={j} style={{ fontSize: 11, color: TEXT, padding: "3px 0", borderBottom: j < cat.fields.length - 1 ? `1px solid ${BORDER}` : "none", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: TEAL, fontSize: 10 }}>→</span>{f}
              </div>
            ))}
          </Card>
        ))}
      </div>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <span style={{ fontSize: 16, color: "#818cf8" }}>◈</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: TEXT }}>Données Workday</span>
          <span style={{ fontSize: 10, background: "rgba(129,140,248,0.1)", color: "#818cf8", padding: "2px 7px", borderRadius: 4, fontWeight: 600, border: "1px solid rgba(129,140,248,0.3)" }}>API HRIS</span>
        </div>
        {workdayFields.map((cat, i) => (
          <Card key={i} style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#818cf8", marginBottom: 8 }}>{cat.category}</div>
            {cat.fields.map((f, j) => (
              <div key={j} style={{ fontSize: 11, color: TEXT, padding: "3px 0", borderBottom: j < cat.fields.length - 1 ? `1px solid ${BORDER}` : "none", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: "#818cf8", fontSize: 10 }}>→</span>{f}
              </div>
            ))}
          </Card>
        ))}
        <Card>
          <div style={{ fontSize: 12, fontWeight: 700, color: ORANGE, marginBottom: 8 }}>⊹ Champs calculés</div>
          {["Cost per Hire réel (Ashby source × budget canal)", "Hire Quality Score (régression Ashby × Workday)", "Interviewer calibration score (corrélation score/perf)", "Drop-off risk score (ML comportemental)", "Time to Hire prédit (XGBoost)", "Source ROI (coût × quality score)"].map((f, j) => (
            <div key={j} style={{ fontSize: 11, color: TEXT, padding: "3px 0", borderBottom: j < 5 ? `1px solid ${BORDER}` : "none", display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ color: ORANGE, fontSize: 10 }}>→</span>{f}
            </div>
          ))}
        </Card>
      </div>
    </div>
  </div>
);

// ── Modal & Chat Components ────────────────────────────────────────────────────
const CandidateModal = ({ id, onClose, onNavigate }: { id: string; onClose: () => void; onNavigate: (p: string) => void }) => {
  const c = candidateData[id];
  if (!c) return null;
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.75)" }} onClick={onClose} />
      <div style={{ position: "relative", width: 680, maxHeight: "88vh", overflowY: "auto", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 28 }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "transparent", border: "none", color: MUTED, fontSize: 20, cursor: "pointer" }}>✕</button>
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 20 }}>
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: `linear-gradient(135deg, ${TEAL}, #6366f1)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, color: "#fff", fontWeight: 800, flexShrink: 0 }}>{c.name.charAt(0)}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 20, fontWeight: 800, color: TEXT }}>{c.name}</span>
              <RiskBadge score={c.risk} />
            </div>
            <div style={{ fontSize: 13, color: MUTED, marginTop: 2 }}>{c.role} · {c.company} · {c.exp} d'expérience</div>
            <div style={{ fontSize: 12, color: MUTED }}>{c.edu} · {c.location}</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginBottom: 20 }}>
          {[{ l: "Stade actuel", v: c.stage, color: TEAL }, { l: "Recruiter", v: c.recruiter, color: TEXT }, { l: "Hiring Manager", v: c.hm, color: TEXT }, { l: "Source", v: c.source, color: TEXT }].map((item, i) => (
            <div key={i} style={{ padding: "10px 12px", background: CARD2, borderRadius: 8 }}>
              <div style={{ fontSize: 10, color: MUTED, marginBottom: 3 }}>{item.l}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: item.color }}>{item.v}</div>
            </div>
          ))}
        </div>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: TEXT, marginBottom: 10 }}>Parcours dans le process</div>
          <div style={{ display: "flex", gap: 0, alignItems: "center" }}>
            {c.timeline.map((t: any, i: number) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
                <div style={{ width: "100%", height: 2, background: t.done ? TEAL : BORDER, position: "absolute", top: 10, left: i === 0 ? "50%" : 0, right: i === c.timeline.length - 1 ? "50%" : 0 }} />
                <div style={{ width: 20, height: 20, borderRadius: "50%", background: !t.done ? CARD2 : TEAL, border: `2px solid ${t.done ? TEAL : BORDER}`, zIndex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {t.done && <span style={{ fontSize: 10, color: "#000", fontWeight: 800 }}>✓</span>}
                </div>
                <div style={{ fontSize: 9, color: t.done ? TEXT : MUTED, marginTop: 4, textAlign: "center", lineHeight: 1.3 }}>{t.stage}</div>
                <div style={{ fontSize: 9, color: MUTED }}>{t.date}{t.daysSpent ? ` · ${t.daysSpent}j` : ""}</div>
              </div>
            ))}
          </div>
        </div>
        {c.scorecards.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: TEXT, marginBottom: 10 }}>Scorecards interviewers</div>
            {c.scorecards.map((s: any, i: number) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 12px", background: CARD2, borderRadius: 8, marginBottom: 4 }}>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: TEAL_MUTED, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: TEAL, fontWeight: 700 }}>{s.interviewer.charAt(0)}</div>
                <div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 600, color: TEXT }}>{s.interviewer}</div><div style={{ fontSize: 11, color: MUTED }}>{s.domain}</div></div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 3 }}>
                    {[1,2,3,4].map(dot => <div key={dot} style={{ width: 8, height: 8, borderRadius: "50%", background: dot <= s.score ? TEAL : BORDER }} />)}
                  </div>
                  <span style={{ fontSize: 12, fontWeight: 700, color: TEAL }}>{s.score}/4</span>
                  <span style={{ fontSize: 11, color: s.reco.includes("Strong") ? GREEN : TEXT, fontWeight: 600 }}>{s.reco}</span>
                </div>
              </div>
            ))}
          </div>
        )}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: TEXT, marginBottom: 8 }}>Signaux de risque détectés</div>
          {c.riskSignals.map((s: string, i: number) => (
            <div key={i} style={{ display: "flex", gap: 8, padding: "6px 10px", background: "rgba(255,170,68,0.06)", border: `1px solid ${ORANGE}22`, borderRadius: 6, marginBottom: 4 }}>
              <span style={{ color: ORANGE, fontSize: 12 }}>⚡</span>
              <span style={{ fontSize: 12, color: TEXT }}>{s}</span>
            </div>
          ))}
        </div>
        <div style={{ padding: "14px 16px", background: `${TEAL_MUTED}`, border: `1px solid rgba(78,205,196,0.3)`, borderRadius: 10 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: TEAL, marginBottom: 4 }}>✦ Action recommandée par l'IA</div>
          <div style={{ fontSize: 13, color: TEXT, lineHeight: 1.6 }}>{c.action}</div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <span style={{ fontSize: 11, color: MUTED }}>Attente salariale : <strong style={{ color: TEXT }}>{c.salaryExpected}</strong></span>
            <span style={{ fontSize: 11, color: MUTED }}>Fourchette offre : <strong style={{ color: TEAL }}>{c.offerRange}</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
};

const RecruiterModal = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const r = recruiterData[id];
  if (!r) return null;
  const statusColor = r.status === "top" ? GREEN : r.status === "attention" ? ORANGE : TEXT;
  const statusLabel = r.status === "top" ? "🏆 Top Performer" : r.status === "attention" ? "⚠ Coaching recommandé" : "✓ Performance correcte";
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.75)" }} onClick={onClose} />
      <div style={{ position: "relative", width: 620, maxHeight: "88vh", overflowY: "auto", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 16, padding: 28 }}>
        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "transparent", border: "none", color: MUTED, fontSize: 20, cursor: "pointer" }}>✕</button>
        <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 20 }}>
          <div style={{ width: 52, height: 52, borderRadius: "50%", background: r.status === "top" ? "rgba(74,222,128,0.15)" : "rgba(255,170,68,0.1)", border: `2px solid ${statusColor}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, color: statusColor, fontWeight: 800 }}>{r.name.charAt(0)}</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: TEXT }}>{r.fullName}</div>
            <div style={{ fontSize: 12, color: MUTED }}>{r.title} · {r.tenure}</div>
            <div style={{ fontSize: 11, color: statusColor, fontWeight: 700, marginTop: 2 }}>{statusLabel}</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, marginBottom: 20 }}>
          {[{ l: "Hires Q2", v: r.metrics.hires, color: TEAL }, { l: "TTH moy.", v: `${r.metrics.avgTTH}j`, color: TEXT }, { l: "Reply Rate", v: `${r.metrics.replyRate}%`, color: r.metrics.replyRate >= 26 ? GREEN : RED }, { l: "Quality", v: `${r.metrics.qualityScore}/10`, color: r.metrics.qualityScore >= 8 ? GREEN : TEXT }, { l: "Bloqués", v: r.metrics.stale, color: r.metrics.stale >= 3 ? RED : r.metrics.stale >= 1 ? ORANGE : GREEN }].map((item, i) => (
            <div key={i} style={{ padding: "10px 12px", background: CARD2, borderRadius: 8, textAlign: "center" }}>
              <div style={{ fontSize: 10, color: MUTED, marginBottom: 3 }}>{item.l}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: item.color }}>{item.v}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
          <div style={{ padding: "14px", background: "rgba(74,222,128,0.05)", border: `1px solid ${GREEN}22`, borderRadius: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: GREEN, marginBottom: 8 }}>✓ Points forts</div>
            {r.strengths.map((s: string, i: number) => <div key={i} style={{ fontSize: 12, color: TEXT, padding: "3px 0" }}>→ {s}</div>)}
          </div>
          {r.watchpoints.length > 0 ? (
            <div style={{ padding: "14px", background: "rgba(255,170,68,0.05)", border: `1px solid ${ORANGE}22`, borderRadius: 10 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: ORANGE, marginBottom: 8 }}>⚠ Points d'attention</div>
              {r.watchpoints.map((w: string, i: number) => <div key={i} style={{ fontSize: 12, color: TEXT, padding: "3px 0" }}>→ {w}</div>)}
            </div>
          ) : (
            <div style={{ padding: "14px", background: CARD2, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 13, color: GREEN, fontWeight: 700 }}>✓ Aucun point d'attention</span>
            </div>
          )}
        </div>
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: TEXT, marginBottom: 8 }}>Pipeline actif ({r.pipeline.length} candidats)</div>
          {r.pipeline.map((p: any, i: number) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: CARD2, borderRadius: 8, marginBottom: 4 }}>
              <div><div style={{ fontSize: 12, fontWeight: 600, color: TEXT }}>{p.name}</div><div style={{ fontSize: 11, color: MUTED }}>{p.role} · {p.stage}</div></div>
              <RiskBadge score={p.risk} />
            </div>
          ))}
        </div>
        <div style={{ padding: "12px 14px", background: CARD2, borderRadius: 8 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: TEAL, marginBottom: 4 }}>✦ Note de coaching</div>
          <div style={{ fontSize: 12, color: TEXT, lineHeight: 1.6 }}>{r.note}</div>
        </div>
      </div>
    </div>
  );
};

const AssistantPage = ({ onNavigate }: { onNavigate: (p: string) => void }) => {
  const [messages, setMessages] = useState<Array<{ role: "user" | "ai"; text: string; nav?: string; candidateId?: string }>>([
    { role: "ai", text: "Bonjour Johanna 👋 Je suis votre assistant RecOps. Je connais toute la data de votre pipeline Doctolib. Posez-moi une question en langage naturel sur vos recrutements." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const suggestions = [
    "Quels candidats sont à risque cette semaine ?",
    "On va atteindre notre objectif Q2 ?",
    "Quel recruiter a besoin de coaching ?",
    "Quel canal source les meilleurs hires ?",
    "Donne-moi le détail sur Léa Moreau",
    "Où en est le Head of Legal ?",
  ];

  const handleSend = (q: string) => {
    const question = q || input.trim();
    if (!question) return;
    setInput("");
    const userMsg = { role: "user" as const, text: question };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    setTimeout(() => {
      const lower = question.toLowerCase();
      const intent = chatIntents.find(ci => ci.keywords.some(k => lower.includes(k)));
      const resp = intent ? intent.response() : { text: "Je n'ai pas trouvé de données précises sur cette question dans le pipeline Doctolib actuel. Essayez de reformuler ou explorez les onglets ci-dessous : Pipeline Funnel, Source ROI, Drop-off Risk, ou Forecast Q2.", nav: "overview" };
      setMessages(prev => [...prev, { role: "ai", text: resp.text, nav: (resp as any).nav, candidateId: (resp as any).candidateId }]);
      setLoading(false);
    }, 600);
  };

  return (
    <div>
      <SectionHeader title="Ask AI — Assistant Recrutement" subtitle="Posez une question en langage naturel · données Doctolib en temps réel" />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 16, height: 560 }}>
        <Card style={{ display: "flex", flexDirection: "column", padding: 0, overflow: "hidden" }}>
          <div style={{ flex: 1, overflowY: "auto", padding: "20px 20px 12px" }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: "flex", gap: 10, marginBottom: 16, flexDirection: m.role === "user" ? "row-reverse" : "row" }}>
                <div style={{ width: 30, height: 30, borderRadius: "50%", background: m.role === "ai" ? `linear-gradient(135deg, ${TEAL}, #6366f1)` : "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, flexShrink: 0 }}>
                  {m.role === "ai" ? "✦" : "J"}
                </div>
                <div style={{ maxWidth: "78%" }}>
                  <div style={{ padding: "12px 14px", background: m.role === "ai" ? CARD2 : "rgba(78,205,196,0.1)", border: `1px solid ${m.role === "ai" ? BORDER : `rgba(78,205,196,0.25)`}`, borderRadius: 12, fontSize: 13, color: TEXT, lineHeight: 1.65 }}>
                    {m.text.split("**").map((part, j) => j % 2 === 1 ? <strong key={j} style={{ color: TEAL }}>{part}</strong> : part)}
                  </div>
                  {m.nav && (
                    <button onClick={() => onNavigate(m.nav!)} style={{ marginTop: 6, fontSize: 11, color: TEAL, background: "transparent", border: `1px solid rgba(78,205,196,0.3)`, padding: "4px 10px", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>
                      → Voir dans le dashboard
                    </button>
                  )}
                  {m.candidateId && (
                    <button onClick={() => openModal("candidate", m.candidateId!)} style={{ marginTop: 6, fontSize: 11, color: TEAL, background: "transparent", border: `1px solid rgba(78,205,196,0.3)`, padding: "4px 10px", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>
                      → Ouvrir le profil complet
                    </button>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                <div style={{ width: 30, height: 30, borderRadius: "50%", background: `linear-gradient(135deg, ${TEAL}, #6366f1)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>✦</div>
                <div style={{ padding: "12px 16px", background: CARD2, border: `1px solid ${BORDER}`, borderRadius: 12 }}>
                  <div style={{ display: "flex", gap: 5 }}>
                    {[0,1,2].map(d => <div key={d} style={{ width: 6, height: 6, borderRadius: "50%", background: TEAL, animation: "none", opacity: 0.5 + d * 0.2 }} />)}
                  </div>
                </div>
              </div>
            )}
          </div>
          <div style={{ padding: "12px 16px", borderTop: `1px solid ${BORDER}`, display: "flex", gap: 8 }}>
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSend("")} placeholder="Ex: Quels candidats sont à risque cette semaine ?" style={{ flex: 1, background: CARD2, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "10px 14px", color: TEXT, fontSize: 13, outline: "none" }} />
            <button onClick={() => handleSend("")} style={{ padding: "10px 16px", background: TEAL, color: "#000", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 13 }}>Envoyer</button>
          </div>
        </Card>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: TEXT, marginBottom: 2 }}>💡 Questions suggérées</div>
          {suggestions.map((s, i) => (
            <button key={i} onClick={() => handleSend(s)} style={{ textAlign: "left", padding: "10px 14px", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 8, color: MUTED, fontSize: 12, cursor: "pointer", lineHeight: 1.4, transition: "all 0.15s" }}>
              {s}
            </button>
          ))}
          <div style={{ marginTop: 8, padding: "12px 14px", background: CARD, border: `1px solid ${BORDER}`, borderRadius: 8 }}>
            <div style={{ fontSize: 11, color: MUTED, marginBottom: 6, fontWeight: 700 }}>Connecté à</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span style={{ fontSize: 11, color: TEAL }}>⬡ Ashby API — sync temps réel</span>
              <span style={{ fontSize: 11, color: "#818cf8" }}>◈ Workday — sync quotidienne</span>
              <span style={{ fontSize: 11, color: ORANGE }}>⊹ Modèles ML — update nightly</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── Technical Proof Data ─────────────────────────────────────────────────────
const featureProofs = [
  {
    feature: "Time to Hire Predictor",
    icon: "◎",
    description: "Prédit la durée d'un recrutement à l'ouverture du poste",
    status: "ready",
    ashbyFields: [
      { object: "Job", field: "title, departmentId, locationId, employmentType, compensationTierSummary", endpoint: "GET /jobs", note: "Caractéristiques du poste" },
      { object: "JobConsideration", field: "startedAt, hiredAt, currentInterviewStageId", endpoint: "GET /applicationHistory", note: "Calcul du TTH historique" },
      { object: "InterviewStageTransition", field: "enteredAt, leftAt, interviewStageId", endpoint: "Webhook: applicationStageChange", note: "Temps par stade en temps réel" },
      { object: "JobPosting", field: "publishedAt, status", endpoint: "GET /jobPostings", note: "Date d'ouverture officielle" },
    ],
    workdayFields: [],
    computed: ["TTH médian par type de rôle (historique 18 mois)", "Modèle XGBoost entraîné sur 248 recrutements Doctolib"],
    availability: "Dès le Day 1 Ashby (données historiques importées depuis Greenhouse)",
    confidence: 95,
  },
  {
    feature: "Hire Quality Score",
    icon: "✦",
    description: "Score prédictif de performance post-hire à 12 mois",
    status: "ready",
    ashbyFields: [
      { object: "InterviewerFeedbackForm", field: "recommendation (0-4), submittedAt, applicationId, interviewerEmail", endpoint: "GET /interviewerFeedbackForms", note: "Score panel à l'embauche" },
      { object: "JobConsideration", field: "source.label, source.sourceType, hiredAt, numberOfInterviews", endpoint: "GET /applicationHistory", note: "Canal + vitesse du process" },
      { object: "Offer", field: "status (Accepted/Declined), sentAt, signedAt, applicationId", endpoint: "GET /offers", note: "Delta offre vs marché" },
      { object: "OutreachActivity", field: "type (Email/LinkedIn), sequenceId, replyStatus", endpoint: "GET /outreachActivities", note: "Canal de sourcing exact" },
    ],
    workdayFields: [
      { module: "Performance Management", field: "performanceRating (1-5), reviewPeriod, reviewDate", api: "Performance_Management SOAP/REST", note: "Label de qualité à 6 et 12 mois" },
      { module: "Human Resources", field: "terminationDate, terminationType (Voluntary/Involuntary)", api: "Human_Resources SOAP/REST", note: "Rétention 12 mois (boolean)" },
      { module: "Compensation", field: "basePay, compensationChangeDate, compensationChangeReason", api: "Compensation SOAP/REST", note: "Progression salariale J+6" },
    ],
    computed: ["Corrélation scorecard × perf réelle (régression logistique)", "Score 0-10 basé sur 14 features"],
    availability: "Nécessite 6 mois de données Ashby + accès Workday API. Disponible en Phase 2.",
    confidence: 87,
  },
  {
    feature: "Drop-off Risk Predictor",
    icon: "⚠",
    description: "Identifie les candidats à risque d'abandonner le process",
    status: "ready",
    ashbyFields: [
      { object: "JobConsideration", field: "currentInterviewStageId, daysInCurrentStage, lastActivityAt", endpoint: "GET /applicationHistory", note: "Stagnation dans le process" },
      { object: "InterviewSchedule", field: "status (WaitingOnCandidateBooking, WaitingOnFeedback), updatedAt", endpoint: "GET /interviewSchedules", note: "Signaux de blocage scheduling" },
      { object: "CandidateActivity", field: "emailOpenedAt, emailClickedAt, replyReceivedAt", endpoint: "Webhook: applicationEmailEvent", note: "Engagement email candidat" },
      { object: "Offer", field: "status, sentAt, signedAt, declinedReason", endpoint: "GET /offers", note: "Délai de réponse offre" },
      { object: "OutreachSequence", field: "openCount, replyStatus, bouncedAt", endpoint: "GET /outreachSequences", note: "Engagement séquences" },
    ],
    workdayFields: [],
    computed: ["Score de risque 0-100 (modèle de survie Cox)", "Delta salaire offre vs marché (données Pave/Levels.fyi)"],
    availability: "Dès le Day 1 Ashby — tous les champs sont disponibles nativement",
    confidence: 92,
  },
  {
    feature: "Source ROI Intelligence",
    icon: "⬘",
    description: "Coût réel par hire de qualité par canal de sourcing",
    status: "ready",
    ashbyFields: [
      { object: "JobConsideration", field: "source.label, source.sourceType, source.creditedToUserId", endpoint: "GET /applicationHistory", note: "Source exacte de chaque embauche" },
      { object: "OutreachActivity", field: "type, sequenceId, createdByUserId, sentAt", endpoint: "GET /outreachActivities", note: "Volume d'actions par canal" },
      { object: "OutreachSequence", field: "openCount, clickCount, replyCount, convertedToCandidate", endpoint: "GET /outreachSequences", note: "Performance séquence" },
      { object: "Offer", field: "status (Accepted), applicationId", endpoint: "GET /offers", note: "Hire confirmé par source" },
    ],
    workdayFields: [
      { module: "Performance Management", field: "performanceRating, reviewPeriod", api: "Performance_Management", note: "Quality score post-hire par source" },
    ],
    computed: ["Budget par canal (injecté manuellement ou via LinkedIn Ads API)", "CPH réel = budget canal ÷ hires de qualité (Quality Score ≥ 7.5)"],
    availability: "Attribution Ashby disponible Day 1. Quality Score en Phase 2 (nécessite Workday).",
    confidence: 90,
  },
  {
    feature: "Interview Panel Intelligence",
    icon: "⊞",
    description: "Calibration des interviewers et détection des biais de sévérité",
    status: "ready",
    ashbyFields: [
      { object: "InterviewerFeedbackForm", field: "recommendation (0-4), submittedAt, interviewerEmail, applicationId, isPrivate", endpoint: "GET /interviewerFeedbackForms", note: "Score donné par chaque interviewer" },
      { object: "InterviewEvent", field: "interviewers[].email, startTime, endTime, feedbackRequired", endpoint: "GET /interviewEvents", note: "Composition du panel par session" },
      { object: "InterviewSchedule", field: "status, cancelledAt, rescheduledAt, scheduledBy", endpoint: "GET /interviewSchedules", note: "Taux de reschedule par interviewer" },
    ],
    workdayFields: [
      { module: "Performance Management", field: "performanceRating, workerId", api: "Performance_Management", note: "Outcome réel des candidats évalués" },
    ],
    computed: ["Corrélation score donné vs performance réelle (Pearson r)", "Biais de sévérité = écart systématique ≥ 0.5 pts vs moyenne panel"],
    availability: "Données Ashby Day 1. Corrélation performance disponible en Phase 2.",
    confidence: 88,
  },
  {
    feature: "Portefeuille des Postes (Health View)",
    icon: "⊟",
    description: "Statut santé en temps réel de tous les postes ouverts",
    status: "live",
    ashbyFields: [
      { object: "Job", field: "id, title, status (Open), departmentId, locationId, createdAt", endpoint: "GET /jobs", note: "Liste et dates des postes ouverts" },
      { object: "Opening", field: "id, status, targetHireDate, openingId, jobIds", endpoint: "GET /openings", note: "Deadline cible par opening" },
      { object: "JobConsideration", field: "currentInterviewStageId, daysInCurrentStage, applicationCount", endpoint: "GET /applicationHistory", note: "Volume pipeline actif" },
      { object: "InterviewerFeedbackForm", field: "submittedAt, applicationId", endpoint: "GET /interviewerFeedbackForms", note: "Délai feedback HM (bloquant détecté)" },
      { object: "Offer", field: "status (Declined), declinedReason, applicationId", endpoint: "GET /offers", note: "Offres refusées (signal compensation)" },
    ],
    workdayFields: [],
    computed: ["Statut on-track/at-risk/critical = TTH actuel vs targetHireDate", "Bloquant principal = règle métier sur les signaux Ashby"],
    availability: "100% disponible dès le Day 1 Ashby",
    confidence: 99,
  },
  {
    feature: "Forecast & Objectifs Q2",
    icon: "◐",
    description: "Projection ML de fin de trimestre basée sur le pipeline actuel",
    status: "ready",
    ashbyFields: [
      { object: "JobConsideration", field: "currentInterviewStageId, source, startedAt, stage history", endpoint: "GET /applicationHistory", note: "Pipeline actuel par stade" },
      { object: "InterviewStageTransition", field: "enteredAt, leftAt, fromStageId, toStageId", endpoint: "Webhook: applicationStageChange", note: "Taux de conversion historiques" },
      { object: "Offer", field: "status, sentAt, signedAt", endpoint: "GET /offers", note: "Offres en cours × proba acceptance" },
      { object: "Opening", field: "targetHireDate, status, departmentId", endpoint: "GET /openings", note: "Objectif headcount par département" },
    ],
    workdayFields: [],
    computed: ["Projection Monte Carlo sur 10 000 simulations", "Pipeline nécessaire = objectif ÷ (taux conversion historique × séries temporelles)"],
    availability: "100% Ashby. Meilleur après 3 mois de données (précision +23%).",
    confidence: 89,
  },
  {
    feature: "Recruiter Performance",
    icon: "⊕",
    description: "Benchmarking individuel des recruiters avec signaux de coaching",
    status: "ready",
    ashbyFields: [
      { object: "JobConsideration", field: "source.creditedToUserId, hiredAt, archivedAt", endpoint: "GET /applicationHistory", note: "Hires attribués par recruiter" },
      { object: "OutreachActivity", field: "createdByUserId, type, sentAt, replyStatus", endpoint: "GET /outreachActivities", note: "Reply rate LinkedIn par sender" },
      { object: "CandidateActivity", field: "lastActivityAt, daysWithoutContact", endpoint: "Calculé depuis applicationHistory", note: "Candidats bloqués (stale) par recruiter" },
      { object: "InterviewerFeedbackForm", field: "submittedAt vs interviewEvent.endTime", endpoint: "GET /interviewerFeedbackForms", note: "Délai de soumission feedback" },
    ],
    workdayFields: [
      { module: "Performance Management", field: "performanceRating, workerId", api: "Performance_Management", note: "Quality of hire par recruiter (Phase 2)" },
    ],
    computed: ["Reply Rate = replyCount / sentCount (séquences Ashby)", "Stale count = candidats sans mouvement depuis > 7j (configurable)"],
    availability: "Reply rate et stale count disponibles Day 1. Quality Score en Phase 2.",
    confidence: 94,
  },
  {
    feature: "Candidate NPS (cNPS)",
    icon: "♡",
    description: "Expérience candidat par stade et par recruiter",
    status: "ready",
    ashbyFields: [
      { object: "CandidateExperienceSurvey", field: "surveyId, applicationId, score (NPS 0-10), submittedAt, stageId", endpoint: "GET /surveys/candidateExperience", note: "NPS candidat par stade natif Ashby" },
      { object: "JobConsideration", field: "archivedAt, archivedReason, hiredAt, source.creditedToUserId", endpoint: "GET /applicationHistory", note: "Recruiter attribué + issue du process" },
      { object: "InterviewStageTransition", field: "enteredAt, leftAt", endpoint: "Webhook: applicationStageChange", note: "Temps total de process (driver NPS)" },
    ],
    workdayFields: [],
    computed: ["cNPS = % Promoteurs (9-10) − % Détracteurs (0-6)", "NPS par recruiter = agrégation des surveys sur ses applications"],
    availability: "Ashby collecte nativement les surveys candidat. Disponible dès activation (à configurer dans Ashby).",
    confidence: 96,
  },
];

// ── New Pages ─────────────────────────────────────────────────────────────────
const PortfolioPage = () => {
  const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
    "on-track": { color: GREEN, bg: "rgba(74,222,128,0.08)", label: "✓ On Track" },
    "at-risk": { color: ORANGE, bg: "rgba(255,170,68,0.08)", label: "⚠ At Risk" },
    "critical": { color: RED, bg: "rgba(255,92,92,0.08)", label: "✕ Critical" },
  };
  const counts = { "on-track": openRoles.filter(r => r.status === "on-track").length, "at-risk": openRoles.filter(r => r.status === "at-risk").length, "critical": openRoles.filter(r => r.status === "critical").length };
  return (
    <div>
      <SectionHeader title="Open Roles Health" subtitle="Real-time status across all countries · synced daily from Ashby · click a role to drill down" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
        {(["on-track","at-risk","critical"] as const).map(s => (
          <Card key={s} style={{ border: `1px solid ${statusConfig[s].color}33` }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: statusConfig[s].color }}>{counts[s]}</div>
            <div style={{ fontSize: 12, color: statusConfig[s].color, fontWeight: 700, marginTop: 4 }}>{statusConfig[s].label}</div>
            <div style={{ fontSize: 11, color: MUTED, marginTop: 2 }}>postes sur {openRoles.length} total</div>
          </Card>
        ))}
      </div>
      <Card>
        <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>Tous les postes ouverts</div>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 80px 90px 70px 1fr 1fr", gap: 0, marginBottom: 8, padding: "0 10px" }}>
          {["Role", "Days Open", "vs Target", "Pipeline", "Recruiter", "Main Blocker"].map(h => (
            <div key={h} style={{ fontSize: 10, color: MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</div>
          ))}
        </div>
        {openRoles.map((r, i) => {
          const cfg = statusConfig[r.status];
          const overDays = r.daysOpen - r.targetDays;
          return (
            <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 80px 90px 70px 1fr 1fr", gap: 0, padding: "10px 10px", borderRadius: 8, marginBottom: 4, background: i % 2 === 0 ? CARD2 : "transparent", alignItems: "center", border: r.status === "critical" ? `1px solid ${RED}22` : r.status === "at-risk" ? `1px solid ${ORANGE}22` : "1px solid transparent" }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>{r.role}</div>
                <div style={{ fontSize: 11, color: MUTED }}>{r.country} · {r.dept}</div>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: cfg.color }}>{r.daysOpen}j</div>
              <div>
                <span style={{ fontSize: 11, fontWeight: 700, color: overDays > 0 ? RED : GREEN, background: overDays > 0 ? "rgba(255,92,92,0.1)" : "rgba(74,222,128,0.1)", padding: "2px 7px", borderRadius: 4 }}>
                  {overDays > 0 ? `+${overDays}j` : `${overDays}j`} vs cible
                </span>
              </div>
              <div style={{ fontSize: 12, color: TEXT }}>{r.activeInPipeline} active</div>
              <div style={{ fontSize: 12, color: MUTED }}>{r.recruiter}</div>
              <div style={{ fontSize: 11, color: r.blocker === "—" ? MUTED : ORANGE }}>{r.blocker}</div>
            </div>
          );
        })}
      </Card>
      <Card style={{ marginTop: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: TEXT, marginBottom: 8 }}>Données Ashby utilisées</div>
        <div style={{ display: "flex", flexWrap: "wrap" }}>
          <Tag label="Job status + opening date" type="ashby" />
          <Tag label="Active applications par poste" type="ashby" />
          <Tag label="Stage transitions (bloquants)" type="ashby" />
          <Tag label="Offer declines + reasons" type="ashby" />
          <Tag label="HM feedback delay (Ashby timestamps)" type="ashby" />
          <Tag label="Statut santé calculé" type="computed" />
          <Tag label="Jours vs cible (target from job)" type="computed" />
        </div>
      </Card>
    </div>
  );
};

const ForecastPage = () => {
  const gap = 45 - 38;
  return (
    <div>
      <SectionHeader title="Forecast & Goals · Q2 2026" subtitle="ML projection · current pipeline × historical conversion rates · updated nightly" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Q2 Target", value: "45", color: TEXT, sub: "Validated headcount plan" },
          { label: "Hires completed", value: "31", color: TEAL, sub: "as of end of week 8" },
          { label: "End-of-Q2 projection", value: "38", color: ORANGE, sub: "at current pace" },
          { label: "Gap to close", value: `-${gap}`, color: RED, sub: "missing hires" },
        ].map((k, i) => (
          <Card key={i} style={{ border: i === 3 ? `1px solid ${RED}33` : undefined }}>
            <div style={{ fontSize: 11, color: MUTED, marginBottom: 6 }}>{k.label}</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: k.color, letterSpacing: "-1px" }}>{k.value}</div>
            <div style={{ fontSize: 11, color: MUTED, marginTop: 4 }}>{k.sub}</div>
          </Card>
        ))}
      </div>
      <div style={{ padding: "14px 16px", background: "rgba(255,92,92,0.06)", border: `1px solid ${RED}33`, borderRadius: 10, marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: RED, marginBottom: 6 }}>⚡ Actions needed to close the gap</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
          <div><div style={{ fontSize: 22, fontWeight: 800, color: TEXT }}>87</div><div style={{ fontSize: 11, color: MUTED }}>new candidates to source today</div></div>
          <div><div style={{ fontSize: 22, fontWeight: 800, color: TEXT }}>+12d</div><div style={{ fontSize: 11, color: MUTED }}>TTH reduction needed on Tech roles</div></div>
          <div><div style={{ fontSize: 22, fontWeight: 800, color: TEXT }}>4 roles</div><div style={{ fontSize: 11, color: MUTED }}>critical to unblock this week</div></div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16, marginBottom: 16 }}>
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>Hires vs. Target trajectory · Q2 2026</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={forecastWeekly} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={BORDER} />
              <XAxis dataKey="week" tick={{ fill: MUTED, fontSize: 9 }} />
              <YAxis tick={{ fill: MUTED, fontSize: 10 }} domain={[0, 50]} />
              <Tooltip contentStyle={{ background: CARD2, border: `1px solid ${BORDER}`, borderRadius: 8, color: TEXT, fontSize: 12 }} />
              <Line type="monotone" dataKey="target" stroke={BORDER} strokeWidth={1.5} strokeDasharray="4 4" dot={false} name="Objectif" />
              <Line type="monotone" dataKey="actual" stroke={TEAL} strokeWidth={2.5} dot={false} name="Réalisé" connectNulls={false} />
              <Line type="monotone" dataKey="projected" stroke={ORANGE} strokeWidth={2} strokeDasharray="5 3" dot={false} name="Projeté" connectNulls={true} />
            </LineChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: MUTED }}><span style={{ width: 12, height: 2, background: TEAL, display: "inline-block", borderRadius: 1 }} />Actual</span>
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: MUTED }}><span style={{ width: 12, height: 2, background: ORANGE, display: "inline-block", borderRadius: 1 }} />Projection</span>
            <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: MUTED }}><span style={{ width: 14, height: 1, background: MUTED, display: "inline-block" }} />Target</span>
          </div>
        </Card>
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>Gap by Department</div>
          {forecastByDept.map((d, i) => (
            <div key={i} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ fontSize: 12, color: TEXT, fontWeight: 600 }}>{d.dept}</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: d.gap < 0 ? RED : GREEN }}>{d.gap < 0 ? d.gap : `+${d.gap}`} hire{Math.abs(d.gap) > 1 ? "s" : ""}</span>
              </div>
              <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <div style={{ flex: 1, height: 6, borderRadius: 3, background: BORDER, position: "relative" }}>
                  <div style={{ height: "100%", width: `${(d.predicted / d.target) * 100}%`, background: d.gap < -2 ? RED : d.gap < 0 ? ORANGE : GREEN, borderRadius: 3 }} />
                </div>
                <span style={{ fontSize: 11, color: MUTED, whiteSpace: "nowrap" }}>{d.predicted}/{d.target}</span>
              </div>
            </div>
          ))}
        </Card>
      </div>
      <Card>
        <div style={{ fontSize: 12, fontWeight: 700, color: TEXT, marginBottom: 8 }}>Comment le forecast est calculé</div>
        <div style={{ display: "flex", flexWrap: "wrap" }}>
          <Tag label="Pipeline actuel par stade (Ashby)" type="ashby" />
          <Tag label="Taux de conversion historiques (Ashby)" type="ashby" />
          <Tag label="Time in stage médian (Ashby)" type="ashby" />
          <Tag label="Offres en cours + proba acceptance" type="ashby" />
          <Tag label="Headcount plan par département" type="computed" />
          <Tag label="Modèle de projection (Monte Carlo)" type="computed" />
        </div>
      </Card>
    </div>
  );
};

const RecruiterPage = () => {
  const avg = (arr: number[]) => Math.round(arr.reduce((a,b) => a+b, 0) / arr.length);
  const avgTTH = avg(recruiterPerf.map(r => r.avgTTH));
  const avgReply = avg(recruiterPerf.map(r => r.replyRate));
  return (
    <div>
      <SectionHeader title="Recruiter Performance" subtitle="Individual benchmarking · all data from Ashby · updated nightly · click a row for full profile" />
      <div style={{ padding: "10px 14px", background: "rgba(78,205,196,0.06)", border: `1px solid rgba(78,205,196,0.2)`, borderRadius: 8, marginBottom: 16, fontSize: 12, color: MUTED }}>
        <span style={{ color: TEAL, fontWeight: 700 }}>Note:</span> This view is visible to managers only. Each recruiter sees their own data exclusively.
      </div>
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.5fr 60px 80px 80px 90px 90px 70px", gap: 0, marginBottom: 8, padding: "0 8px" }}>
          {["Recruiter", "Active", "Q2 Hires", "Avg. TTH", "Reply Rate", "Quality Score", "Stale"].map(h => (
            <div key={h} style={{ fontSize: 10, color: MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</div>
          ))}
        </div>
        {recruiterPerf.map((r, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1.5fr 60px 80px 80px 90px 90px 70px", gap: 0, padding: "10px 8px", borderRadius: 8, marginBottom: 3, background: i % 2 === 0 ? CARD2 : "transparent", alignItems: "center", border: r.flag ? `1px solid ${ORANGE}22` : "1px solid transparent", cursor: "pointer" }} onClick={() => openModal("recruiter", recruiterModalKeys[r.name] || "")}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: r.flag ? "rgba(255,170,68,0.1)" : TEAL_MUTED, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: r.flag ? ORANGE : TEAL, fontWeight: 700 }}>{r.name.charAt(0)}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>{r.name} <span style={{ fontSize: 10, color: TEAL }}>→ détail</span></div>
                {r.flag && <div style={{ fontSize: 10, color: ORANGE, fontWeight: 600 }}>⚠ Coaching needed</div>}
              </div>
            </div>
            <div style={{ fontSize: 13, color: TEXT }}>{r.active}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: TEAL }}>{r.hires}</div>
            <div>
              <span style={{ fontSize: 12, fontWeight: 700, color: r.avgTTH > avgTTH ? RED : GREEN }}>{r.avgTTH}j</span>
              <div style={{ fontSize: 10, color: MUTED }}>moy. {avgTTH}j</div>
            </div>
            <div>
              <span style={{ fontSize: 12, fontWeight: 700, color: r.replyRate < avgReply ? RED : GREEN }}>{r.replyRate}%</span>
              <div style={{ fontSize: 10, color: MUTED }}>moy. {avgReply}%</div>
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: r.qualityScore >= 8 ? GREEN : r.qualityScore >= 7.5 ? TEXT : ORANGE }}>{r.qualityScore}</span>
                <span style={{ fontSize: 10, color: MUTED }}>/10</span>
              </div>
              <div style={{ height: 3, borderRadius: 2, background: BORDER, marginTop: 3 }}>
                <div style={{ height: "100%", width: `${(r.qualityScore/10)*100}%`, background: r.qualityScore >= 8 ? GREEN : r.qualityScore >= 7.5 ? TEAL : ORANGE, borderRadius: 2 }} />
              </div>
            </div>
            <div>
              {r.stale > 0 ? <span style={{ fontSize: 11, fontWeight: 700, color: r.stale >= 4 ? RED : ORANGE, background: r.stale >= 4 ? "rgba(255,92,92,0.1)" : "rgba(255,170,68,0.1)", padding: "2px 7px", borderRadius: 4 }}>{r.stale} stale</span> : <span style={{ fontSize: 11, color: GREEN }}>✓ 0</span>}
            </div>
          </div>
        ))}
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>LinkedIn Reply Rate by Recruiter</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={recruiterPerf} layout="vertical" margin={{ top: 0, right: 10, left: 50, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={BORDER} horizontal={false} />
              <XAxis type="number" tick={{ fill: MUTED, fontSize: 10 }} tickFormatter={v => `${v}%`} />
              <YAxis type="category" dataKey="name" tick={{ fill: MUTED, fontSize: 11 }} width={55} />
              <Tooltip contentStyle={{ background: CARD2, border: `1px solid ${BORDER}`, borderRadius: 8, color: TEXT, fontSize: 12 }} formatter={(v: number) => [`${v}%`, "Reply Rate"]} />
              <Bar dataKey="replyRate" radius={[0, 4, 4, 0]} name="Reply Rate">
                {recruiterPerf.map((r, i) => <Cell key={i} fill={r.replyRate >= avgReply ? TEAL : RED} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>Données Ashby utilisées</div>
          <div style={{ display: "flex", flexWrap: "wrap" }}>
            <Tag label="Outreach reply rate / sender_id" type="ashby" />
            <Tag label="Applications assignées par recruiter" type="ashby" />
            <Tag label="Feedback delay (recruiter)" type="ashby" />
            <Tag label="Stale candidates (jours sans mouvement)" type="ashby" />
            <Tag label="Hires attribués (crédité à)" type="ashby" />
            <Tag label="Quality Score hire (Workday croisé)" type="workday" />
            <Tag label="Coaching flag (ML + seuils)" type="computed" />
          </div>
          <div style={{ marginTop: 12, padding: "10px 12px", background: CARD2, borderRadius: 8 }}>
            <div style={{ fontSize: 11, color: MUTED, marginBottom: 3 }}>Insight clé</div>
            <div style={{ fontSize: 12, color: TEXT }}>Clara T. a le plus faible reply rate <span style={{ color: RED }}>(15%)</span> et le plus grand nombre de candidats bloqués <span style={{ color: RED }}>(5)</span>. Le modèle prédit un risque élevé de miss ses objectifs Q2 sans intervention.</div>
          </div>
        </Card>
      </div>
    </div>
  );
};

const CNPSPage = () => {
  const globalNPS = Math.round(cnpsByRecruiter.reduce((a,b) => a+b.overall, 0) / cnpsByRecruiter.length);
  return (
    <div>
      <SectionHeader title="Candidate Experience NPS" subtitle="Candidate feedback at every stage · Ashby Surveys × Starred · live data" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 20 }}>
        <Card>
          <div style={{ fontSize: 11, color: MUTED, marginBottom: 6 }}>cNPS Global</div>
          <div style={{ fontSize: 36, fontWeight: 800, color: globalNPS >= 50 ? GREEN : globalNPS >= 30 ? TEAL : ORANGE, letterSpacing: "-2px" }}>{globalNPS}</div>
          <div style={{ fontSize: 11, color: MUTED }}>Healthtech market benchmark: 32</div>
        </Card>
        <Card>
          <div style={{ fontSize: 11, color: MUTED, marginBottom: 6 }}>Taux de réponse aux surveys</div>
          <div style={{ fontSize: 36, fontWeight: 800, color: TEXT, letterSpacing: "-2px" }}>21.4%</div>
          <div style={{ fontSize: 11, color: MUTED }}>287 responses this quarter</div>
        </Card>
        <Card>
          <div style={{ fontSize: 11, color: MUTED, marginBottom: 6 }}>Principale cause de chute cNPS</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: ORANGE, marginTop: 6 }}>Process {'>'} 50 jours</div>
          <div style={{ fontSize: 11, color: MUTED, marginTop: 4 }}>−38 NPS points after 50 days</div>
        </Card>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 16, marginBottom: 16 }}>
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>cNPS by Process Stage</div>
          {cnpsByStage.map((s, i) => {
            const color = s.nps >= 40 ? GREEN : s.nps >= 0 ? TEAL : RED;
            return (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: TEXT }}>{s.stage}</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 10, color: MUTED }}>benchmark {s.benchmark}</span>
                    <span style={{ fontSize: 14, fontWeight: 800, color }}>{s.nps > 0 ? "+" : ""}{s.nps}</span>
                  </div>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: BORDER, position: "relative" }}>
                  <div style={{ height: "100%", width: `${Math.max(0, ((s.nps + 100) / 200) * 100)}%`, background: color, borderRadius: 3 }} />
                  <div style={{ position: "absolute", left: `${((s.benchmark + 100) / 200) * 100}%`, top: -2, width: 1, height: 10, background: MUTED }} />
                </div>
                <div style={{ fontSize: 10, color: MUTED, marginTop: 2 }}>{s.responses} réponses</div>
              </div>
            );
          })}
          <div style={{ marginTop: 10, padding: "10px 12px", background: "rgba(255,92,92,0.06)", border: `1px solid ${RED}22`, borderRadius: 8 }}>
            <div style={{ fontSize: 11, color: RED, fontWeight: 700 }}>⚠ Critical: Post Declined Offer = NPS −12</div>
            <div style={{ fontSize: 11, color: TEXT, marginTop: 3 }}>Candidates who decline the offer have a very poor experience. High employer brand risk. 3 candidates mentioned "no constructive feedback".</div>
          </div>
        </Card>
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>cNPS by Recruiter</div>
          {cnpsByRecruiter.map((r, i) => {
            const color = r.overall >= 60 ? GREEN : r.overall >= 40 ? TEAL : r.overall >= 20 ? ORANGE : RED;
            return (
              <div key={i} style={{ marginBottom: 10, padding: "8px 10px", background: CARD2, borderRadius: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: TEXT }}>{r.name}</span>
                  <span style={{ fontSize: 14, fontWeight: 800, color }}>{r.overall > 0 ? "+" : ""}{r.overall}</span>
                </div>
                <div style={{ display: "flex", gap: 12 }}>
                  <div><div style={{ fontSize: 10, color: MUTED }}>Déclinés</div><div style={{ fontSize: 11, fontWeight: 700, color: r.declined < 0 ? RED : GREEN }}>{r.declined > 0 ? "+" : ""}{r.declined}</div></div>
                  <div><div style={{ fontSize: 10, color: MUTED }}>Embauchés</div><div style={{ fontSize: 11, fontWeight: 700, color: GREEN }}>+{r.hired}</div></div>
                </div>
              </div>
            );
          })}
        </Card>
      </div>
      <Card>
        <div style={{ fontSize: 12, fontWeight: 700, color: TEXT, marginBottom: 8 }}>Données utilisées</div>
        <div style={{ display: "flex", flexWrap: "wrap" }}>
          <Tag label="Candidate Experience Surveys (Ashby)" type="ashby" />
          <Tag label="Survey by stage (post-screen, post-offer...)" type="ashby" />
          <Tag label="Délai de rejet (rejection notification)" type="ashby" />
          <Tag label="Temps total du process" type="ashby" />
          <Tag label="Starred NPS data (import)" type="computed" />
          <Tag label="cNPS par recruiter calculé" type="computed" />
        </div>
      </Card>
    </div>
  );
};

const ProofPage = () => {
  const [selected, setSelected] = useState(featureProofs[0].feature);
  const fp = featureProofs.find(f => f.feature === selected)!;
  const statusColors: Record<string, string> = { live: GREEN, ready: TEAL };
  const statusLabels: Record<string, string> = { live: "✓ Disponible Day 1", ready: "◎ Disponible (voir phase)" };
  return (
    <div>
      <SectionHeader title="Technical Proof — Data Lineage" subtitle="For each feature: the exact fields in Ashby and Workday that make it possible" />
      <div style={{ padding: "12px 16px", background: "rgba(78,205,196,0.06)", border: `1px solid rgba(78,205,196,0.2)`, borderRadius: 10, marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: TEAL, marginBottom: 4 }}>Doctolib Context</div>
        <div style={{ display: "flex", gap: 24 }}>
          <div style={{ fontSize: 12, color: TEXT }}>
            <span style={{ color: TEAL, fontWeight: 700 }}>Ashby</span>: Currently migrating from Greenhouse. Historical data imported. REST API + real-time Webhooks.
          </div>
          <div style={{ fontSize: 12, color: TEXT }}>
            <span style={{ color: "#818cf8", fontWeight: 700 }}>Workday</span>: Already live at Doctolib. Performance, HR, Compensation modules accessible via SOAP/REST API.
          </div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 16 }}>
        <div>
          <div style={{ fontSize: 11, color: MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 8 }}>Select a feature</div>
          {featureProofs.map((f, i) => (
            <button key={i} onClick={() => setSelected(f.feature)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", borderRadius: 8, background: selected === f.feature ? TEAL_MUTED : "transparent", border: selected === f.feature ? `1px solid rgba(78,205,196,0.3)` : `1px solid transparent`, cursor: "pointer", marginBottom: 3, textAlign: "left" }}>
              <span style={{ fontSize: 13, color: selected === f.feature ? TEAL : MUTED }}>{f.icon}</span>
              <div>
                <div style={{ fontSize: 12, color: selected === f.feature ? TEXT : MUTED, fontWeight: selected === f.feature ? 600 : 400, lineHeight: 1.3 }}>{f.feature}</div>
                <div style={{ fontSize: 10, color: statusColors[f.status], marginTop: 1 }}>{statusLabels[f.status]}</div>
              </div>
            </button>
          ))}
        </div>
        <div>
          <Card style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 18, color: TEAL }}>{fp.icon}</span>
                  <span style={{ fontSize: 18, fontWeight: 800, color: TEXT, letterSpacing: "-0.5px" }}>{fp.feature}</span>
                </div>
                <div style={{ fontSize: 12, color: MUTED, marginTop: 4 }}>{fp.description}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 11, color: MUTED, marginBottom: 3 }}>Technical confidence</div>
                <div style={{ fontSize: 22, fontWeight: 800, color: fp.confidence >= 90 ? GREEN : TEAL }}>{fp.confidence}%</div>
              </div>
            </div>
            <div style={{ padding: "10px 14px", background: fp.status === "live" ? "rgba(74,222,128,0.06)" : "rgba(78,205,196,0.06)", border: `1px solid ${fp.status === "live" ? GREEN : TEAL}33`, borderRadius: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: fp.status === "live" ? GREEN : TEAL }}>⊹ Disponibilité : </span>
              <span style={{ fontSize: 12, color: TEXT }}>{fp.availability}</span>
            </div>
          </Card>
          {fp.ashbyFields.length > 0 && (
            <Card style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 14, color: TEAL }}>⬡</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: TEXT }}>Champs Ashby utilisés</span>
                <span style={{ fontSize: 10, background: TEAL_MUTED, color: TEAL, padding: "2px 7px", borderRadius: 4, fontWeight: 600, border: `1px solid ${TEAL}33` }}>Ashby Enterprise API</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "100px 1fr 1fr 1fr", gap: 0, marginBottom: 6, padding: "0 8px" }}>
                {["Objet", "Champ(s) exact(s)", "Endpoint API", "Usage"].map(h => (
                  <div key={h} style={{ fontSize: 10, color: MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</div>
                ))}
              </div>
              {fp.ashbyFields.map((af, i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "100px 1fr 1fr 1fr", gap: 0, padding: "10px 8px", borderRadius: 6, background: i % 2 === 0 ? CARD2 : "transparent", marginBottom: 2, alignItems: "start" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: TEAL }}>{af.object}</div>
                  <div style={{ fontSize: 11, color: TEXT, fontFamily: "monospace", lineHeight: 1.5 }}>{af.field}</div>
                  <div style={{ fontSize: 10, color: MUTED, fontFamily: "monospace" }}>{af.endpoint}</div>
                  <div style={{ fontSize: 11, color: MUTED }}>{af.note}</div>
                </div>
              ))}
            </Card>
          )}
          {fp.workdayFields.length > 0 && (
            <Card style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                <span style={{ fontSize: 14, color: "#818cf8" }}>◈</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: TEXT }}>Champs Workday utilisés</span>
                <span style={{ fontSize: 10, background: "rgba(129,140,248,0.1)", color: "#818cf8", padding: "2px 7px", borderRadius: 4, fontWeight: 600, border: "1px solid rgba(129,140,248,0.3)" }}>Workday REST/SOAP API — déjà en prod chez Doctolib</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "130px 1fr 1fr 1fr", gap: 0, marginBottom: 6, padding: "0 8px" }}>
                {["Module", "Champ(s) exact(s)", "API / Service", "Usage"].map(h => (
                  <div key={h} style={{ fontSize: 10, color: MUTED, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</div>
                ))}
              </div>
              {fp.workdayFields.map((wf, i) => (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "130px 1fr 1fr 1fr", gap: 0, padding: "10px 8px", borderRadius: 6, background: i % 2 === 0 ? CARD2 : "transparent", marginBottom: 2, alignItems: "start" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#818cf8" }}>{wf.module}</div>
                  <div style={{ fontSize: 11, color: TEXT, fontFamily: "monospace", lineHeight: 1.5 }}>{wf.field}</div>
                  <div style={{ fontSize: 10, color: MUTED, fontFamily: "monospace" }}>{wf.api}</div>
                  <div style={{ fontSize: 11, color: MUTED }}>{wf.note}</div>
                </div>
              ))}
            </Card>
          )}
          <Card>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: 14, color: ORANGE }}>⊹</span>
              <span style={{ fontSize: 13, fontWeight: 700, color: TEXT }}>Champs calculés / enrichis</span>
            </div>
            {fp.computed.map((c, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: "6px 0", borderBottom: i < fp.computed.length - 1 ? `1px solid ${BORDER}` : "none" }}>
                <span style={{ color: ORANGE, fontSize: 12, marginTop: 1 }}>→</span>
                <span style={{ fontSize: 12, color: TEXT }}>{c}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </div>
  );
};

// ── 3 New Pages from Interview Insights ───────────────────────────────────────
const TalentPoolPage = () => {
  const [filter, setFilter] = useState<"all" | "high" | "reactivate">("all");
  const filtered = silverMedalists.filter(s => {
    if (filter === "high") return s.stageScore >= 3.2;
    if (filter === "reactivate") return s.matchScore >= 85 && s.matchingRoles.length > 0;
    return true;
  });
  return (
    <div>
      <SectionHeader title="Talent Pool — Silver Medalists" subtitle="Candidates who went far in your process but weren't hired · matched to current open roles · never start from scratch" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 20 }}>
        {[
          { label: "Total past candidates", value: talentPoolStats.total.toLocaleString(), color: TEXT, sub: "in your Ashby history" },
          { label: "High scorecard (≥3.2)", value: talentPoolStats.highScore, color: TEAL, sub: "strong profiles archived" },
          { label: "Added last 90 days", value: talentPoolStats.last90days, color: TEXT, sub: "fresh talent pool" },
          { label: "Re-hire conversion", value: `${talentPoolStats.reactivationRate}%`, color: GREEN, sub: "when recontacted" },
        ].map((k, i) => (
          <div key={i} className="c-enter" style={{ "--i": i } as any}>
            <Card><div style={{ fontSize: 10, color: MUTED, fontWeight: 600, letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 10 }}>{k.label}</div><div style={{ fontSize: 30, fontWeight: 800, color: k.color, fontFamily: "'Geist Mono', monospace", fontVariantNumeric: "tabular-nums", letterSpacing: "-1px", lineHeight: 1, marginBottom: 8 }}>{k.value}</div><div style={{ fontSize: 11, color: MUTED }}>{k.sub}</div></Card>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {(["all", "high", "reactivate"] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{ fontSize: 12, padding: "6px 14px", borderRadius: 7, border: `1px solid ${filter === f ? TEAL : BORDER}`, background: filter === f ? TEAL_DIM : "transparent", color: filter === f ? TEAL : TEXT2, cursor: "pointer", fontWeight: filter === f ? 600 : 400, transition: "all 0.15s ease" }}>
            {f === "all" ? "All profiles" : f === "high" ? "High scorecards (≥3.2)" : "⚡ Reactivation matches"}
          </button>
        ))}
      </div>
      <Card>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 100px 110px 70px 1fr 120px", gap: 0, marginBottom: 8, padding: "0 8px" }}>
          {["Candidate", "Last Stage", "Score", "Ago", "Matching Open Roles", "Match Score"].map(h => (
            <div key={h} style={{ fontSize: 10, color: MUTED, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</div>
          ))}
        </div>
        {filtered.map((s, i) => (
          <div key={s.id} style={{ display: "grid", gridTemplateColumns: "2fr 100px 110px 70px 1fr 120px", gap: 0, padding: "12px 8px", borderRadius: 8, background: i % 2 === 0 ? CARD2 : "transparent", marginBottom: 2, alignItems: "center", border: s.matchScore >= 90 ? `1px solid rgba(78,205,196,0.15)` : "1px solid transparent" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: s.matchScore >= 85 ? TEAL_DIM : CARD2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, color: s.matchScore >= 85 ? TEAL : MUTED, fontWeight: 700 }}>{s.name.charAt(0)}</div>
              <div><div style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>{s.name}</div><div style={{ fontSize: 11, color: MUTED }}>{s.role} · {s.company} · {s.exp}</div></div>
            </div>
            <div style={{ fontSize: 12, color: TEXT2 }}>{s.lastStage}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              {[1,2,3,4].map(d => <div key={d} style={{ width: 7, height: 7, borderRadius: "50%", background: d <= s.stageScore ? TEAL : CARD3 }} />)}
              <span style={{ fontSize: 11, color: TEXT2, marginLeft: 3, fontFamily: "'Geist Mono', monospace" }}>{s.stageScore}</span>
            </div>
            <div style={{ fontSize: 11, color: MUTED, fontFamily: "'Geist Mono', monospace" }}>{s.daysAgo}d</div>
            <div>
              {s.matchingRoles.length > 0 ? s.matchingRoles.map((r, ri) => (
                <span key={ri} style={{ fontSize: 10, background: TEAL_DIM, color: TEAL, border: `1px solid rgba(78,205,196,0.2)`, padding: "2px 7px", borderRadius: 4, marginRight: 4, fontFamily: "'Geist', sans-serif", fontWeight: 600 }}>{r}</span>
              )) : <span style={{ fontSize: 11, color: MUTED }}>No match</span>}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {s.matchScore > 0 ? (
                <>
                  <div style={{ flex: 1, height: 4, borderRadius: 2, background: CARD3 }}>
                    <div style={{ height: "100%", width: `${s.matchScore}%`, background: s.matchScore >= 90 ? GREEN : s.matchScore >= 70 ? TEAL : ORANGE, borderRadius: 2 }} />
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, color: s.matchScore >= 90 ? GREEN : TEAL, fontFamily: "'Geist Mono', monospace", width: 32 }}>{s.matchScore}%</span>
                  <button style={{ fontSize: 10, background: TEAL_DIM, color: TEAL, border: `1px solid rgba(78,205,196,0.2)`, padding: "3px 8px", borderRadius: 5, cursor: "pointer", fontWeight: 600 }}>Reactivate</button>
                </>
              ) : <span style={{ fontSize: 11, color: MUTED }}>—</span>}
            </div>
          </div>
        ))}
      </Card>
      <Card style={{ marginTop: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: TEXT, marginBottom: 8 }}>How matching works</div>
        <div style={{ display: "flex", gap: 10 }}>
          <Tag label="archivedReason (Ashby)" type="ashby" /><Tag label="stage reached (Ashby)" type="ashby" /><Tag label="scorecard scores (Ashby)" type="ashby" /><Tag label="source type (Ashby)" type="ashby" /><Tag label="role requirements match (computed)" type="computed" /><Tag label="days since archived (computed)" type="computed" />
        </div>
      </Card>
    </div>
  );
};

const AIScreeningPage = () => {
  const [view, setView] = useState<"queue" | "stats">("queue");
  const autoReject = inboundQueue.filter(a => a.recommendation === "Auto-Reject");
  const priority = inboundQueue.filter(a => a.recommendation === "Priority Screen");
  const review = inboundQueue.filter(a => a.recommendation === "Screen");
  const recoColor: Record<string, string> = { "Priority Screen": GREEN, "Screen": TEAL, "Auto-Reject": RED };
  const recoBg: Record<string, string> = { "Priority Screen": "rgba(34,197,94,0.1)", "Screen": TEAL_DIM, "Auto-Reject": "rgba(239,68,68,0.1)" };
  return (
    <div>
      <SectionHeader title="Inbound Screening — AI Queue" subtitle="Stop reviewing every CV manually · AI pre-scores each application so you focus only on what matters" />
      <div style={{ padding: "14px 16px", background: TEAL_DIM, border: `1px solid rgba(78,205,196,0.2)`, borderRadius: 10, marginBottom: 20, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: TEAL, marginBottom: 3 }}>⚡ Time saved today</div>
          <div style={{ fontSize: 12, color: TEXT }}><strong style={{ color: TEXT, fontFamily: "'Geist Mono', monospace", fontSize: 20 }}>{Math.round(screeningStats.timeSavedMins / 60)}h{screeningStats.timeSavedMins % 60}min</strong> — {screeningStats.autoReject} applications auto-rejected, {screeningStats.autoPriority} flagged as priority, {screeningStats.manualReview} need your eyes.</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: TEXT, fontFamily: "'Geist Mono', monospace" }}>{screeningStats.totalToday}</div>
          <div style={{ fontSize: 11, color: MUTED }}>applications today</div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 20 }}>
        {[
          { label: "Priority Screen", count: priority.length, color: GREEN, bg: "rgba(34,197,94,0.08)", desc: "Strong AI match — screen first" },
          { label: "Screen", count: review.length, color: TEAL, bg: TEAL_DIM, desc: "Good signals — worth reviewing" },
          { label: "Auto-Reject", count: autoReject.length, color: RED, bg: "rgba(239,68,68,0.07)", desc: "Below threshold — archived automatically" },
        ].map((b, i) => (
          <div key={i} style={{ padding: "16px 18px", background: b.bg, border: `1px solid ${b.color}22`, borderRadius: 10 }}>
            <div style={{ fontSize: 10, color: b.color, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 }}>{b.label}</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: b.color, fontFamily: "'Geist Mono', monospace" }}>{b.count}</div>
            <div style={{ fontSize: 11, color: MUTED, marginTop: 4 }}>{b.desc}</div>
          </div>
        ))}
      </div>
      <Card>
        <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>Applications queue — Today</div>
        {inboundQueue.map((app, i) => (
          <div key={app.id} style={{ padding: "14px", background: i % 2 === 0 ? CARD2 : "transparent", borderRadius: 8, marginBottom: 4, border: app.recommendation === "Priority Screen" ? `1px solid rgba(34,197,94,0.15)` : "1px solid transparent" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <div style={{ width: 30, height: 30, borderRadius: "50%", background: CARD3, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, color: MUTED, fontWeight: 700 }}>{app.name.charAt(0)}</div>
                <div><div style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>{app.name}</div><div style={{ fontSize: 11, color: MUTED }}>{app.role} · Applied {app.appliedAgo} ago</div></div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: app.aiScore >= 0.8 ? GREEN : app.aiScore >= 0.6 ? TEAL : RED, fontFamily: "'Geist Mono', monospace" }}>{Math.round(app.aiScore * 100)}</div>
                  <div style={{ fontSize: 9, color: MUTED, textTransform: "uppercase", letterSpacing: "0.5px" }}>AI Score</div>
                </div>
                <span style={{ fontSize: 11, fontWeight: 700, color: recoColor[app.recommendation], background: recoBg[app.recommendation], border: `1px solid ${recoColor[app.recommendation]}33`, padding: "3px 9px", borderRadius: 5 }}>{app.recommendation}</span>
              </div>
            </div>
            <div style={{ fontSize: 12, color: TEXT2, marginBottom: 8, lineHeight: 1.5, paddingLeft: 40 }}>{app.aiReason}</div>
            <div style={{ display: "flex", gap: 8, paddingLeft: 40 }}>
              {[
                { label: "Resume match", val: app.criteria.resumeMatch },
                { label: "Experience", val: app.criteria.yearsExp },
                { label: "Location", val: app.criteria.locationOk },
                { label: "Salary", val: app.criteria.salaryOk },
              ].map((c, ci) => (
                <span key={ci} style={{ fontSize: 10, fontWeight: 600, color: c.val === null ? MUTED : c.val ? GREEN : RED, background: c.val === null ? "rgba(255,255,255,0.04)" : c.val ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)", border: `1px solid ${c.val === null ? BORDER : c.val ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)"}`, padding: "2px 7px", borderRadius: 4 }}>
                  {c.val === null ? "?" : c.val ? "✓" : "✗"} {c.label}
                </span>
              ))}
              {app.recommendation !== "Auto-Reject" && (
                <button style={{ marginLeft: "auto", fontSize: 11, background: TEAL_DIM, color: TEAL, border: `1px solid rgba(78,205,196,0.2)`, padding: "3px 10px", borderRadius: 5, cursor: "pointer", fontWeight: 600 }}>Screen →</button>
              )}
            </div>
          </div>
        ))}
      </Card>
      <Card style={{ marginTop: 12 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: TEXT, marginBottom: 8 }}>Powered by Ashby AI Evaluations</div>
        <div style={{ display: "flex", flexWrap: "wrap" }}>
          <Tag label="aiEvaluations.ResumePrompt" type="ashby" /><Tag label="aiEvaluations.score (0.0–1.0)" type="ashby" /><Tag label="aiEvaluations.outcome (Meets/DoesNotMeet)" type="ashby" /><Tag label="aiEvaluations.reasoning (text)" type="ashby" /><Tag label="applicationForm responses" type="ashby" /><Tag label="Priority rank (computed)" type="computed" />
        </div>
      </Card>
    </div>
  );
};

const HMViewPage = () => {
  const urgentActions = hmData.pendingActions.filter(a => a.urgency === "high");
  return (
    <div>
      <SectionHeader title="Hiring Manager View" subtitle={`${hmData.name} · ${hmData.dept} · self-service dashboard · no recruiter needed to get status`} />
      {urgentActions.length > 0 && (
        <div style={{ padding: "14px 16px", background: "rgba(239,68,68,0.06)", border: `1px solid rgba(239,68,68,0.2)`, borderRadius: 10, marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: RED, marginBottom: 8 }}>⚠ {urgentActions.length} action{urgentActions.length > 1 ? "s" : ""} needed from you today</div>
          {urgentActions.map((a, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: CARD2, borderRadius: 7, marginBottom: i < urgentActions.length - 1 ? 6 : 0 }}>
              <div>
                <span style={{ fontSize: 12, fontWeight: 600, color: TEXT }}>{a.candidate}</span>
                <span style={{ fontSize: 11, color: MUTED }}> · {a.role}</span>
                <div style={{ fontSize: 11, color: TEXT2, marginTop: 2 }}>{a.detail}</div>
              </div>
              <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                <span style={{ fontSize: 10, color: RED, fontWeight: 600, background: "rgba(239,68,68,0.1)", padding: "2px 7px", borderRadius: 4 }}>Due {a.deadline}</span>
                <button style={{ fontSize: 11, background: TEAL_DIM, color: TEAL, border: `1px solid rgba(78,205,196,0.2)`, padding: "4px 10px", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>
                  {a.type === "feedback" ? "Submit Feedback" : "Make Decision"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <Card>
          <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>Your Open Roles</div>
          {hmData.openRoles.map((r, i) => (
            <div key={i} style={{ padding: "12px 14px", background: CARD2, borderRadius: 8, marginBottom: 8, border: r.awaitingHMFeedback > 0 ? `1px solid ${ORANGE}22` : `1px solid ${BORDER}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: TEXT }}>{r.role}</span>
                <Badge label={r.status === "on-track" ? "On Track" : "At Risk"} variant={r.status === "on-track" ? "success" : "warning"} />
              </div>
              <div style={{ display: "flex", gap: 16 }}>
                <div><div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", letterSpacing: "0.5px" }}>Days Open</div><div style={{ fontSize: 16, fontWeight: 700, color: TEXT, fontFamily: "'Geist Mono', monospace" }}>{r.daysOpen}</div></div>
                <div><div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", letterSpacing: "0.5px" }}>In Pipeline</div><div style={{ fontSize: 16, fontWeight: 700, color: TEAL, fontFamily: "'Geist Mono', monospace" }}>{r.candidates}</div></div>
                <div><div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", letterSpacing: "0.5px" }}>Next Interview</div><div style={{ fontSize: 12, fontWeight: 600, color: TEXT }}>{r.nextInterview}</div></div>
              </div>
              {r.awaitingHMFeedback > 0 && (
                <div style={{ marginTop: 8, padding: "6px 10px", background: "rgba(245,158,11,0.08)", border: `1px solid ${ORANGE}22`, borderRadius: 6, fontSize: 11, color: ORANGE, fontWeight: 600 }}>
                  ⚠ {r.awaitingHMFeedback} scorecard{r.awaitingHMFeedback > 1 ? "s" : ""} awaiting your feedback
                </div>
              )}
            </div>
          ))}
        </Card>
        <div>
          <Card style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 14 }}>Your Recruiting Stats</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { label: "Avg feedback delay", value: `${hmData.hmMetrics.avgFeedbackDelay}d`, vs: `Team: ${hmData.hmMetrics.teamBenchmark}d`, color: hmData.hmMetrics.avgFeedbackDelay > hmData.hmMetrics.teamBenchmark ? RED : GREEN },
                { label: "Offer accept rate", value: `${hmData.hmMetrics.offerAcceptRate}%`, vs: "Team avg: 74%", color: GREEN },
                { label: "Avg Time to Hire", value: `${hmData.hmMetrics.avgTTH}d`, vs: "Team avg: 34d", color: GREEN },
              ].map((m, i) => (
                <div key={i} style={{ padding: "10px 12px", background: CARD2, borderRadius: 8 }}>
                  <div style={{ fontSize: 10, color: MUTED, textTransform: "uppercase", letterSpacing: "0.4px", marginBottom: 4 }}>{m.label}</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: m.color, fontFamily: "'Geist Mono', monospace" }}>{m.value}</div>
                  <div style={{ fontSize: 10, color: MUTED, marginTop: 2 }}>{m.vs}</div>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <div style={{ fontSize: 13, fontWeight: 700, color: TEXT, marginBottom: 12 }}>Your Recent Hires</div>
            {hmData.recentHires.map((h, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: i < hmData.recentHires.length - 1 ? `1px solid ${BORDER}` : "none" }}>
                <div><div style={{ fontSize: 12, fontWeight: 600, color: TEXT }}>{h.name}</div><div style={{ fontSize: 11, color: MUTED }}>{h.role}</div></div>
                <div style={{ textAlign: "right" }}>
                  {h.perfScore ? (
                    <><div style={{ fontSize: 14, fontWeight: 800, color: h.perfScore >= 4.5 ? GREEN : h.perfScore >= 4 ? TEAL : TEXT, fontFamily: "'Geist Mono', monospace" }}>{h.perfScore}/5</div><div style={{ fontSize: 10, color: MUTED }}>{h.status}</div></>
                  ) : <Badge label="Onboarding" variant="neutral" />}
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>
      <Card>
        <div style={{ fontSize: 12, fontWeight: 700, color: TEXT, marginBottom: 8 }}>What powers this view</div>
        <div style={{ display: "flex", flexWrap: "wrap" }}>
          <Tag label="Job assignments (HM role)" type="ashby" /><Tag label="Pending feedback (timestamps)" type="ashby" /><Tag label="Interview schedules" type="ashby" /><Tag label="Offer status" type="ashby" /><Tag label="Performance post-hire (Workday)" type="workday" /><Tag label="Feedback delay score (computed)" type="computed" />
        </div>
      </Card>
    </div>
  );
};

// ── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [active, setActive] = useState("overview");
  const [modal, setModal] = useState<{ type: string; id: string } | null>(null);
  _setModal = setModal;

  const premiumCSS = `
    @import url('https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700;800&family=Geist+Mono:wght@400;500;600&display=swap');

    * { box-sizing: border-box; }

    @keyframes cardEnter {
      from { opacity: 0; transform: translateY(10px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(6px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes shimmer {
      0%   { background-position: -200% 0; }
      100% { background-position:  200% 0; }
    }
    @keyframes pulseDot {
      0%, 100% { opacity: 1; transform: scale(1); }
      50%       { opacity: 0.4; transform: scale(0.75); }
    }

    .c-enter {
      animation: cardEnter 0.38s cubic-bezier(0.16,1,0.3,1) both;
      animation-delay: calc(var(--i, 0) * 70ms);
    }
    .kpi-enter {
      animation: fadeUp 0.42s cubic-bezier(0.16,1,0.3,1) both;
      animation-delay: calc(var(--i, 0) * 70ms + 60ms);
    }
    .dot-live { animation: pulseDot 2.2s ease-in-out infinite; }

    ::-webkit-scrollbar { width: 4px; height: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 2px; }
    ::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }

    @media (prefers-reduced-motion: reduce) {
      .c-enter, .kpi-enter { animation: none !important; }
    }
  `;

  const pages: Record<string, React.ReactNode> = {
    overview: <OverviewPage />,
    pipeline: <PipelinePage />,
    predictor: <PredictorPage />,
    quality: <QualityPage />,
    source: <SourcePage />,
    risk: <RiskPage />,
    calibration: <CalibrationPage />,
    data: <DataPage />,
    portfolio: <PortfolioPage />,
    forecast: <ForecastPage />,
    recruiter: <RecruiterPage />,
    cnps: <CNPSPage />,
    proof: <ProofPage />,
    assistant: <AssistantPage onNavigate={setActive} />,
    talentpool: <TalentPoolPage />,
    screening: <AIScreeningPage />,
    hmview: <HMViewPage />,
  };

  return (
    <>
      <style>{premiumCSS}</style>
      <div style={{
        display: "flex", height: "100vh", background: BG, color: TEXT, overflow: "hidden",
        fontFamily: "'Geist', 'Inter', -apple-system, sans-serif",
        WebkitFontSmoothing: "antialiased",
        backgroundImage: "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
      }}>
        <Sidebar active={active} setActive={setActive} />
        <main style={{ flex: 1, overflow: "auto", padding: "24px 28px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div className="dot-live" style={{ width: 6, height: 6, borderRadius: "50%", background: GREEN, flexShrink: 0 }} />
              <span style={{ fontSize: 11, color: MUTED, fontFamily: "'Geist Mono', monospace" }}>Live · Synced 2 min ago</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => setActive("assistant")}
                style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12,
                  background: active === "assistant" ? TEAL : "transparent",
                  color: active === "assistant" ? "#000" : TEAL,
                  border: `1px solid rgba(78,205,196,0.28)`,
                  padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontWeight: 700,
                  transition: "all 0.15s ease",
                }}>
                ✦ Ask AI
              </button>
              <button style={{ fontSize: 12, background: "transparent", color: TEXT2, border: `1px solid ${BORDER}`, padding: "7px 14px", borderRadius: 8, cursor: "pointer", transition: "border-color 0.15s ease" }}>
                Q2 2026 ↓
              </button>
            </div>
          </div>
          {pages[active]}
        </main>
      </div>
      {modal?.type === "candidate" && <CandidateModal id={modal.id} onClose={() => setModal(null)} onNavigate={setActive} />}
      {modal?.type === "recruiter" && <RecruiterModal id={modal.id} onClose={() => setModal(null)} />}
    </>
  );
}
