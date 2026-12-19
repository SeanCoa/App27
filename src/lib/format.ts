export function formatPosted(unixSeconds: number): string {
  if (!unixSeconds) return "Date unknown";
  const date = new Date(unixSeconds * 1000);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function statusLabel(status: string): string {
  return status.replace(/^\w/, (letter) => letter.toUpperCase());
}
