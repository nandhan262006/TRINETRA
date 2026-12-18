export type PhotoCategory = "maternity" | "newborn" | "wedding" | "portraits";

export const CATEGORIES: { id: PhotoCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "wedding", label: "Wedding" },
  { id: "maternity", label: "Maternity" },
  { id: "newborn", label: "Newborn" },
  { id: "portraits", label: "Portraits" },
];
