/**
 * Format a timestamp as a human-friendly relative time string.
 * @param {string|Date} time — the timestamp (ISO string or Date)
 * @returns {string} — e.g. "just now", "5m ago", "2h ago", "3d ago"
 */
export const relativeTime = (time) => {
  if (!time) return "";

  const then = new Date(time).getTime();
  if (Number.isNaN(then)) return "";

  const diff = Math.floor((Date.now() - then) / 1000);

  if (diff < 10)  return "just now";
  if (diff < 60)  return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
};

/**
 * Check if a bid was updated after being created (i.e. it's a revised offer).
 * Small buffer so freshly-created bids aren't flagged.
 * @param {object} bid — bid object with created_at / updated_at
 * @returns {boolean}
 */
export const isUpdatedBid = (bid) => {
  if (!bid?.created_at || !bid?.updated_at) return false;
  const created = new Date(bid.created_at).getTime();
  const updated = new Date(bid.updated_at).getTime();
  if (Number.isNaN(created) || Number.isNaN(updated)) return false;
  return updated - created > 10 * 1000; // 10s buffer
};
