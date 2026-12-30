import type { Express } from "express";
import { campusClubs, CATALOG_CHECKED_AT } from "./campus-catalog";
import { computeItemMatchScore } from "./taste-engine";

const profiles = {
  builder: { novelty: 0.8, intensity: 0.5, cozy: 0.5, strategy: 0.9, social: 0.5, creativity: 0.9, nostalgia: 0.5, adventure: 0.5 },
  community: { novelty: 0.5, intensity: 0.5, cozy: 0.5, strategy: 0.5, social: 0.95, creativity: 0.5, nostalgia: 0.5, adventure: 0.5 },
  explorer: { novelty: 0.7, intensity: 0.85, cozy: 0.5, strategy: 0.5, social: 0.5, creativity: 0.5, nostalgia: 0.5, adventure: 0.95 },
} as const;

export type PreviewProfile = keyof typeof profiles;
export function previewClubs(preset: PreviewProfile, domain = "all") {
  const traits = profiles[preset];
  const profile = {
    traitNovelty: traits.novelty, traitIntensity: traits.intensity,
    traitCozy: traits.cozy, traitStrategy: traits.strategy,
    traitSocial: traits.social, traitCreativity: traits.creativity,
    traitNostalgia: traits.nostalgia, traitAdventure: traits.adventure,
  };
  const domains = Array.from(new Set(campusClubs.map(club => club.domain))).sort();
  const clubs = campusClubs.filter(club => domain === "all" || club.domain === domain).map(club => {
    const match = computeItemMatchScore(profile, {
      novelty: club.traitNovelty ?? 0.5, intensity: club.traitIntensity ?? 0.5,
      cozy: club.traitCozy ?? 0.5, strategy: club.traitStrategy ?? 0.5,
      social: club.traitSocial ?? 0.5, creativity: club.traitCreativity ?? 0.5,
      nostalgia: club.traitNostalgia ?? 0.5, adventure: club.traitAdventure ?? 0.5,
    });
    return { id: club.id, title: club.title, domain: club.domain, description: club.description,
      tags: club.tags, url: club.signupUrl, ...match };
  }).sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return { traits, domains, clubs, catalogCheckedAt: CATALOG_CHECKED_AT };
}

export function registerClubPreview(app: Express) {
  app.get("/api/preview/clubs", (req, res) => {
    const preset = req.query.preset ?? "builder";
    const domain = req.query.domain ?? "all";
    if (typeof preset !== "string" || !Object.hasOwn(profiles, preset) ||
        typeof domain !== "string" || (domain !== "all" && !campusClubs.some(club => club.domain === domain))) {
      return res.status(400).json({ message: "Unknown profile or club category" });
    }
    return res.json(previewClubs(preset as PreviewProfile, domain));
  });
}
