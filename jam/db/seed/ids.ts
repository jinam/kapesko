// Fixed UUIDs let tests refer to the same records across resets.
export function id(n: number) {
  return `00000000-0000-8000-8000-${String(n).padStart(12, "0")}`;
}
