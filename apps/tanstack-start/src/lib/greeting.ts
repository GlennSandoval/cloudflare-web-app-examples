export const MAX_NAME_LENGTH = 60;

export function normalizeName(input: string): string {
  return input.trim().replace(/\s+/g, " ").slice(0, MAX_NAME_LENGTH);
}

export function formatGreeting(greeting: string, name: string): string {
  return `${greeting}, ${name}!`;
}
