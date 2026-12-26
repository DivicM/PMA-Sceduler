export function procitajId(vrijednost) {
  return /^[1-9]\d{0,14}$/.test(vrijednost) ? Number(vrijednost) : null;
}
