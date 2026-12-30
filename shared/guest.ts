export const GUEST_TTL_MS = 4 * 60 * 60 * 1000;
export const isGuestId = (id: string | undefined): boolean =>
  typeof id === "string" && /^guest-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id);
