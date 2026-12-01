-- Remove the three built-in demo products and their stale Unsplash images.
-- This intentionally targets only the known demo IDs; real admin-managed products are untouched.
DELETE FROM products
WHERE id IN (
  'royal-sunburst-3d',
  'nordic-minimalist',
  'geometric-diamond'
);
