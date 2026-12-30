import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { RadarChart } from "@/components/radar-chart";
import { ThemeToggle } from "@/components/theme-toggle";

type Preview = {
  traits: Record<string, number>;
  domains: string[];
  clubs: { id: string; title: string; domain: string; description: string; tags: string[]; url: string; score: number; explanation: string }[];
  catalogCheckedAt: string;
};
const presets = [
  ["builder", "Builder"], ["community", "Community-minded"], ["explorer", "Explorer"],
] as const;

export default function PreviewPage() {
  const [preset, setPreset] = useState("builder");
  const [domain, setDomain] = useState("all");
  const [saved, setSaved] = useState<string[]>([]);
  const { data, isLoading, isError, refetch } = useQuery<Preview>({
    queryKey: ["/api/preview/clubs", preset, domain],
    queryFn: async () => {
      const query = new URLSearchParams({ preset, domain });
      const response = await fetch("/api/preview/clubs?" + query);
      if (!response.ok) throw new Error("Unable to load clubs");
      return response.json();
    },
    retry: 1,
  });
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <nav className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-3" aria-label="Main navigation">
          <a href="/" className="font-semibold text-xl tracking-tight">Persona</a>
          <div className="flex items-center gap-2"><ThemeToggle /><Button asChild variant="outline"><a href="/api/login">Get started</a></Button></div>
        </nav>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-10 space-y-6">
        <div><h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Explore campus clubs</h1><p className="text-muted-foreground mt-2 max-w-xl">Try sample interest profiles against the Texas A&amp;M club catalog. This guest preview uses Persona's trait-based matching, without storing your data.</p></div>
        <section className="grid md:grid-cols-[1fr_2fr] gap-6 items-start">
          <aside className="rounded-xl border border-border p-5 space-y-4">
            <h2 className="font-semibold">Sample Persona DNA</h2>
            <div className="flex flex-wrap gap-2">{presets.map(([value, name]) =>
              <Button key={value} size="sm" variant={preset === value ? "default" : "outline"} aria-pressed={preset === value} onClick={() => setPreset(value)}>{name}</Button>
            )}</div>
            {data && <RadarChart traits={data.traits} size={260} className="flex justify-center max-w-full overflow-hidden" />}
            <p className="text-sm text-muted-foreground">{saved.length} saved in this session</p>
          </aside>
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold text-lg">Recommended clubs</h2>
              <label className="flex items-center gap-2 text-sm">Category
                <select className="rounded-md border border-border bg-background px-3 py-2 capitalize" value={domain} onChange={e => setDomain(e.target.value)}>
                  <option value="all">All clubs</option>
                  {data?.domains.map(value => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
            </div>
            {isLoading && <p role="status">Finding clubs…</p>}
            {isError && <div role="alert"><p>Club preview unavailable.</p><Button variant="outline" onClick={() => refetch()}>Try again</Button></div>}
            {data?.clubs.map(club => {
              const isSaved = saved.includes(club.id);
              return <article key={club.id} className="rounded-xl border border-border p-4 space-y-2">
                <div className="flex gap-3 items-start justify-between"><h3 className="font-semibold">{club.title}</h3><span className="text-sm font-medium text-primary whitespace-nowrap">{club.score}% match</span></div>
                <p className="text-sm text-muted-foreground">{club.description}</p>
                <p className="text-xs text-muted-foreground">{club.explanation}</p>
                <div className="flex items-center gap-3">
                  <Button size="sm" variant="outline" aria-pressed={isSaved} onClick={() => setSaved(previous => isSaved ? previous.filter(id => id !== club.id) : [...previous, club.id])}>{isSaved ? "Saved" : "Save club"}</Button>
                  <a className="text-sm underline underline-offset-4" href={club.url} target="_blank" rel="noreferrer">Official listing</a>
                </div>
              </article>;
            })}
            {data && <p className="text-xs text-muted-foreground">Catalog checked {data.catalogCheckedAt}. Match scores are interest heuristics; check official listings for current details.</p>}
          </div>
        </section>
      </main>
    </div>
  );
}
