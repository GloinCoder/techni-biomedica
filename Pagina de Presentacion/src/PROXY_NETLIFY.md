# Netlify + Next.js 16 proxy workaround

Netlify's @netlify/plugin-nextjs (5.16.x) fails packaging Node.js `proxy.ts`
with Turbopack (missing `[turbopack]_runtime.js` in the edge handler).

File kept as `src/proxy.ts.netlify-blocked` for reference.
Auth for /portal and /comercial is enforced in layouts/page guards.
Rename back to `proxy.ts` when Netlify fixes opennextjs-netlify#3575.
