/** Makes user input match literally inside a regular expression. */
export const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Midnight (UTC) today. A task due before this and not completed is overdue. */
export const startOfToday = () => new Date(new Date().toISOString().slice(0, 10));
