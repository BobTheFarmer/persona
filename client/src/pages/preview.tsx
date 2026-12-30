import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

let entry: Promise<void> | undefined;
function startGuest() {
  return entry ??= fetch("/api/auth/guest", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  }).then(async response => {
    if (!response.ok) throw new Error((await response.json().catch(() => ({}))).message || "Unable to start the demo.");
    window.location.replace("/");
  }).catch(error => { entry = undefined; throw error; });
}

export default function PreviewPage() {
  const [error, setError] = useState("");
  function start() { setError(""); startGuest().catch(error => setError(error.message)); }
  useEffect(() => { start(); }, []);
  return <main className="min-h-screen bg-background flex items-center justify-center px-6">
    <div className="text-center space-y-4 max-w-sm">
      <h1 className="text-xl font-semibold">{error ? "Couldn't start demo" : "Starting your demo"}</h1>
      <p className="text-sm text-muted-foreground" role={error ? "alert" : "status"}>{error || "Setting up a temporary account…"}</p>
      {error && <div className="flex justify-center gap-2"><Button onClick={start}>Try again</Button><Button asChild variant="outline"><a href="/">Back</a></Button></div>}
    </div>
  </main>;
}
