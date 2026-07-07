import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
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
import { User, Save, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "Profile - SchemeGuard" }] }),
  component: ProfilePage,
});

const CATEGORIES = [
  { value: "general", label: "General" },
  { value: "sc", label: "Scheduled Caste (SC)" },
  { value: "st", label: "Scheduled Tribe (ST)" },
  { value: "obc", label: "Other Backward Class (OBC)" },
  { value: "student", label: "Student" },
  { value: "farmer", label: "Farmer" },
  { value: "woman", label: "Woman" },
  { value: "senior", label: "Senior Citizen" },
  { value: "worker", label: "Worker / Labour" },
];
const OCCUPATIONS = [
  { value: "student", label: "Student" },
  { value: "farmer", label: "Farmer / Agriculturist" },
  { value: "salaried", label: "Salaried Employee" },
  { value: "self-employed", label: "Self-Employed / Business" },
  { value: "unemployed", label: "Unemployed" },
  { value: "homemaker", label: "Homemaker" },
  { value: "retired", label: "Retired" },
  { value: "artisan", label: "Artisan / Craftsperson" },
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
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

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

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await api.updateProfile({
        full_name: form.full_name,
        age: form.age ? parseInt(form.age) : null,
        gender: form.gender,
        income: form.income ? parseFloat(form.income) : null,
        category: form.category,
        occupation: form.occupation,
        state: form.state || null,
      });
      setSaved(true);
      toast.success("Profile saved successfully!");
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Profile save failed");
    } finally {
      setSaving(false);
    }
  }

  if (loading)
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground">Loading profile…</p>
        </div>
      </div>
    );

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center">
            <User className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Your Profile</h1>
        </div>
        <p className="text-muted-foreground text-base">
          This information is used to check eligibility and personalise scheme recommendations.
        </p>
      </div>

      <form onSubmit={save} className="space-y-6">
        {/* Personal information */}
        <div className="rounded-2xl border bg-card p-6 space-y-5">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            Personal Information
          </h2>

          <div>
            <Label className="text-sm font-medium mb-1.5 block">Full Name</Label>
            <Input
              placeholder="Enter your full name"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="rounded-xl"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium mb-1.5 block">Age</Label>
              <Input
                type="number"
                min={0}
                max={120}
                placeholder="e.g. 28"
                value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })}
                className="rounded-xl"
              />
            </div>
            <div>
              <Label className="text-sm font-medium mb-1.5 block">Gender</Label>
              <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Prefer not to say</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Financial & demographic */}
        <div className="rounded-2xl border bg-card p-6 space-y-5">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            Financial & Demographic
          </h2>

          <div>
            <Label className="text-sm font-medium mb-1.5 block">Annual Income (₹)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">₹</span>
              <Input
                type="number"
                min={0}
                placeholder="e.g. 250000"
                value={form.income}
                onChange={(e) => setForm({ ...form, income: e.target.value })}
                className="pl-7 rounded-xl"
              />
            </div>
            {form.income && (
              <p className="mt-1 text-xs text-muted-foreground">
                ≈ ₹{(parseFloat(form.income) / 100000).toFixed(2)} lakh per year
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium mb-1.5 block">Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c.value} value={c.value}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-medium mb-1.5 block">Occupation</Label>
              <Select
                value={form.occupation}
                onValueChange={(v) => setForm({ ...form, occupation: v })}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {OCCUPATIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="rounded-2xl border bg-card p-6 space-y-5">
          <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
            Location
          </h2>
          <div>
            <Label className="text-sm font-medium mb-1.5 block">State / Union Territory</Label>
            <Select value={form.state} onValueChange={(v) => setForm({ ...form, state: v })}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Select your state" />
              </SelectTrigger>
              <SelectContent>
                {STATES.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl h-11 text-base font-semibold"
        >
          {saving ? (
            <span className="flex items-center gap-2">
              <div className="h-4 w-4 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
              Saving…
            </span>
          ) : saved ? (
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> Saved!
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Save className="h-4 w-4" /> Save Profile
            </span>
          )}
        </Button>
      </form>
    </div>
  );
}
