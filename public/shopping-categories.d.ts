export const categories: string[];
export function categoryFor(item: Record<string, any>): string;
export function normaliseItem<T extends Record<string, any>>(item: T): T & { category: string };
