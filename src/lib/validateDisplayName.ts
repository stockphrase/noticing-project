// Shared by the register API, the admin edit API, and the admin UI.
// A valid display name is "FirstName LastName": at least two words, each 2+ chars.
export function isValidDisplayName(name: string): boolean {
  const words = String(name ?? "").trim().split(/\s+/).filter(Boolean);
  return words.length >= 2 && words.every((w) => w.length >= 2);
}
