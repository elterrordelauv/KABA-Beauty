// Ignora mayúsculas y tildes: "champu" encuentra "Champú".
export const normalizeText = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("es")
