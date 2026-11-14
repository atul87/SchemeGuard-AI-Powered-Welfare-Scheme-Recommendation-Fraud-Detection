import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { api } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { STATES } from "@/lib/eligibility";
import { User, Save, CheckCircle2, Shield, Trash2, AlertTriangle, X, Download } from "lucide-react";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "Citizen Demographics - SchemeGuard" }] }),
  component: ProfilePage,
});

const CATEGORIES = [
  { value: "general", label: "General" },
  { value: "obc", label: "Other Backward Class (OBC)" },
  { value: "sc", label: "Scheduled Caste (SC)" },
  { value: "st", label: "Scheduled Tribe (ST)" },
  { value: "minority", label: "Minority Community" },
];

const OCCUPATIONS = [
  { value: "student", label: "Student / Enrolled Scholar" },
  { value: "farmer", label: "Farmer / Agriculturist" },
  { value: "salaried", label: "Salaried Employee" },
  { value: "self-employed", label: "Self-Employed / Micro-Enterprise" },
  { value: "artisan", label: "Artisan / Craftsperson" },
  { value: "worker", label: "Worker / Labour / Street Vendor" },
  { value: "unemployed", label: "Unemployed Job Seeker" },
  { value: "homemaker", label: "Homemaker" },
  { value: "retired", label: "Retired / Senior Citizen" },
];

function ProfilePage() {
  const [form, setForm] = useState({
    full_name: "",
    age: "",
    gender: "any",
    income: "",
    category: "general",
    occupation: "student",
    state: "",
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { profile } = await api.profile();
        if (profile) {
          setForm({
            full_name: profile.full_name ?? "",
            age: profile.age?.toString() ?? "",
            gender: profile.gender ?? "any",
            income: profile.income?.toString() ?? "",
            category: profile.category ?? "general",
            occupation: profile.occupation ?? "student",
            state: profile.state ?? "",
          });
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Could not load profile");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const readiness = useMemo(() => {
    let score = 0;
    if (form.full_name.trim()) score += 15;
    if (form.age && parseInt(form.age, 10) > 0) score += 20;
    if (form.gender && form.gender !== "any") score += 15;
    if (form.income && parseFloat(form.income) >= 0) score += 20;
    if (form.category) score += 15;
    if (form.state) score += 15;
    return Math.min(100, score);
  }, [form]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateProfile({
        full_name: form.full_name.trim(),
        age: form.age ? parseInt(form.age, 10) : null,
        gender: form.gender,
        income: form.income ? parseFloat(form.income) : null,
        category: form.category,
        occupation: form.occupation,
        state: form.state || null,
      });
      toast.success("Citizen demographics saved successfully!");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Profile save failed");
    } finally {
      setSaving(false);
    }
  }

  async function confirmResetData() {
    setShowClearConfirm(false);
    setSaving(true);
    try {
      await api.eraseProfileData();
      setForm({
        full_name: form.full_name,
        age: "",
        gender: "any",
        income: "",
        category: "general",
        occupation: "student",
        state: "",
      });
      toast.info("Demographic records permanently erased under DPDP statutory right to erasure.");
    } catch {
      toast.error("Failed to reset demographic data");
    } finally {
      setSaving(false);
    }
  }

  async function downloadExport() {
    try {
      const data = await api.exportProfileData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `schemeguard_dpdp_export_${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("DPDP Data Portability export downloaded.");
    } catch {
      toast.error("Failed to export profile data");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
          <p className="text-xs text-muted-foreground font-medium">Loading citizen profile…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b pb-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-bold text-primary mb-2">
          <User className="h-3.5 w-3.5" />
          Citizen Profile & Demographics
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Citizen Eligibility Demographics
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1 max-w-xl leading-relaxed">
          These attributes drive the Policy-as-Code engine to deterministically verify which welfare
          programs you qualify for.
        </p>
      </div>

      {/* DPDP 2025 Privacy Guarantee Banner */}
      <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 flex items-start gap-3">
        <Shield className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
        <div className="text-xs space-y-1">
          <p className="font-bold text-emerald-950 dark:text-emerald-200">
            DPDP Act 2025 Privacy Architecture
          </p>
          <p className="text-muted-foreground leading-relaxed">
            Data minimization in effect: Your demographic attributes are processed exclusively for
            welfare rule validation. You retain full statutory rights to modify, export, or delete
            your credentials at any time.
          </p>
        </div>
      </div>

      {/* Profile Verification Meter */}
      <div className="rounded-2xl border bg-card p-4 space-y-2 shadow-xs">
        <div className="flex items-center justify-between text-xs font-mono font-bold">
          <span className="text-muted-foreground uppercase">Profile Discovery Readiness</span>
          <span className="text-primary">{readiness}% Complete</span>
        </div>
        <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-[width] duration-500"
            style={{ width: `${readiness}%` }}
          />
        </div>
        <div className="flex flex-wrap gap-2 pt-1 text-[11px] text-muted-foreground">
          <span
            className={`inline-flex items-center gap-1 ${form.age ? "text-emerald-600 font-semibold" : ""}`}
          >
            <CheckCircle2 className="h-3 w-3" /> Age
          </span>
          <span>•</span>
          <span
            className={`inline-flex items-center gap-1 ${form.income ? "text-emerald-600 font-semibold" : ""}`}
          >
            <CheckCircle2 className="h-3 w-3" /> Income
          </span>
          <span>•</span>
          <span
            className={`inline-flex items-center gap-1 ${form.state ? "text-emerald-600 font-semibold" : ""}`}
          >
            <CheckCircle2 className="h-3 w-3" /> Domicile State
          </span>
          <span>•</span>
          <span
            className={`inline-flex items-center gap-1 ${form.occupation ? "text-emerald-600 font-semibold" : ""}`}
          >
            <CheckCircle2 className="h-3 w-3" /> Occupation
          </span>
        </div>
      </div>

      <form onSubmit={save} className="space-y-6">
        {/* Basic Identification */}
        <div className="rounded-2xl border bg-card p-6 space-y-4 shadow-xs">
          <h2 className="font-bold text-xs uppercase tracking-wider text-muted-foreground font-mono">
            Basic Identification
          </h2>

          <div>
            <Label className="text-xs font-bold mb-1.5 block">Full Legal Name</Label>
            <Input
              placeholder="e.g. Rameshwar Prasad"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="rounded-xl text-xs h-10"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-bold mb-1.5 block">Age (Years)</Label>
              <Input
                type="number"
                min={1}
                max={120}
                placeholder="e.g. 24"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="rounded-xl text-xs h-10"
              />
            </div>
            <div>
              <Label className="text-xs font-bold mb-1.5 block">Gender</Label>
              <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                <SelectTrigger className="rounded-xl text-xs h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="any">Prefer not to say</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="transgender">Transgender</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Financial & Social Demographics */}
        <div className="rounded-2xl border bg-card p-6 space-y-4 shadow-xs">
          <h2 className="font-bold text-xs uppercase tracking-wider text-muted-foreground font-mono">
            Financial & Social Parameters
          </h2>

          <div>
            <Label className="text-xs font-bold mb-1.5 block">Annual Household Income (₹)</Label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground font-mono">
                ₹
              </span>
              <Input
                type="number"
                min={0}
                placeholder="e.g. 180000"
                value={form.income}
                onChange={(e) => setForm({ ...form, income: e.target.value })}
                className="pl-8 rounded-xl text-xs h-10 font-mono"
              />
            </div>
            {form.income && (
              <p className="mt-1 text-[11px] text-muted-foreground font-mono">
                Approximately ₹{(parseFloat(form.income) / 100000).toFixed(2)} Lakh per year
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-xs font-bold mb-1.5 block">
                Category / Social Classification
              </Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm({ ...form, category: v })}
              >
                <SelectTrigger className="rounded-xl text-xs h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value} className="text-xs">
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs font-bold mb-1.5 block">Primary Occupation</Label>
              <Select
                value={form.occupation}
                onValueChange={(v) => setForm({ ...form, occupation: v })}
              >
                <SelectTrigger className="rounded-xl text-xs h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  {OCCUPATIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="text-xs">
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Domicile State */}
        <div className="rounded-2xl border bg-card p-6 space-y-4 shadow-xs">
          <h2 className="font-bold text-xs uppercase tracking-wider text-muted-foreground font-mono">
            Domicile & State Residency
          </h2>
          <div>
            <Label className="text-xs font-bold mb-1.5 block">State / Union Territory</Label>
            <Select value={form.state} onValueChange={(v) => setForm({ ...form, state: v })}>
              <SelectTrigger className="rounded-xl text-xs h-10">
                <SelectValue placeholder="Select your state of permanent residence" />
              </SelectTrigger>
              <SelectContent className="rounded-xl max-h-64">
                {STATES.map((s) => (
                  <SelectItem key={s} value={s} className="text-xs">
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Clear Data In-App Confirmation Banner */}
        {showClearConfirm && (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-bold text-destructive">Confirm Demographic Erasure?</p>
                <p className="text-muted-foreground leading-relaxed">
                  This will reset all your saved demographic criteria (age, income, state,
                  category). Your Scheme Passport and eligibility evaluations will be cleared.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowClearConfirm(false)}
                className="text-xs rounded-lg"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={confirmResetData}
                disabled={saving}
                className="text-xs rounded-lg font-bold"
              >
                Yes, Erase Demographics
              </Button>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {!showClearConfirm && (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowClearConfirm(true)}
                disabled={saving}
                className="text-xs text-muted-foreground hover:text-destructive gap-1.5 transition-colors"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Erase Demographics (DPDP)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={downloadExport}
                disabled={saving}
                className="text-xs text-muted-foreground hover:text-foreground gap-1.5 transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                Export Data (DPDP)
              </Button>
            </div>
          )}

          <Button
            type="submit"
            disabled={saving}
            className="rounded-xl px-6 h-11 text-xs font-bold gap-2 shadow-xs ml-auto"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving Changes…" : "Save Demographic Profile"}
          </Button>
        </div>
      </form>
    </div>
  );
}
