export const formatLKR = (n) =>
  n === null || n === undefined ? '-' : `Rs. ${Number(n).toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

export const formatDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-';

// Images uploaded to the backend are served from /uploads
export const assetUrl = (p) => (!p ? null : p.startsWith('http') ? p : `${import.meta.env.VITE_ASSET_URL || ''}${p}`);

// Turn "a\nb\nc" into ['a','b','c']
export const lines = (t) => (t || '').split('\n').map((s) => s.trim()).filter(Boolean);
