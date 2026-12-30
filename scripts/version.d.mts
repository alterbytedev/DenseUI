export function releases(log: string): { version: string; kinds: string[] }[];
export function nextVersion(current: string, kinds: string[]): string;
