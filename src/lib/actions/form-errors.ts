export function errorMessage(error: {
  flatten(): { fieldErrors: Record<string, string[] | undefined> }
}) {
  return Object.values(error.flatten().fieldErrors)
    .flat()
    .filter(Boolean)
    .join(" ")
}
