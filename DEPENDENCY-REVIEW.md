# Dependency review

## 0.11.0-candidate.3 — 2 November 2026

GitHub reported 15 open default-branch alert records (4 critical, 4 high, 5 medium, 2 low); records can duplicate an advisory across manifests. This candidate patches direct Next.js 16.4.0 to 16.4.1, including matching environment/SWC packages. GitHub identifies 16.4.1 as patched for [GHSA-673q-mjm6-r5xr](https://github.com/advisories/GHSA-673q-mjm6-r5xr) and [GHSA-2464-fhr4-w9xw](https://github.com/advisories/GHSA-2464-fhr4-w9xw). The app uses Vinext, and a source search found no app-owned use-cache or next/image path. This is a targeted dependency patch, not a full audit or a claim that every alert is resolved.

The existing main branch and independent Dependabot fast-uri branch remain unchanged. Main may continue to display its original alerts because the candidate is not merged. Both candidate source checkouts passed 52 tests and the production build. The historical counts and conclusions below apply to their dated release only.

## 0.7.1

The supplied Sites starter introduced npm audit findings: 1 critical, 21 high, 7 moderate and 1 low (30 affected packages). GitHub reported 62 advisory entries; these counts use different units.

Release 0.7.1 updates Next, React/RSC, Vinext, Vite and Cloudflare tooling to compatible patched versions; required peer dependencies were aligned without force/legacy-peer flags. Unused template UI, CSS and lint dependencies were removed (462 packages pruned in the targeted install). Safe transitive patches were also applied.

The final npm audit reports 0 critical, 6 high, 7 moderate, 0 low. The six high package flags follow Vinext → Vite CommonJS/dynamic-import plugins → fast-glob → micromatch → braces. The underlying braces advisory is GHSA-vfj7-8cjw-p6xm (deeply nested pattern stack exhaustion). These plugins process local build-source patterns; this app has no endpoint accepting glob patterns. Moderate findings include migration tooling and the framework's optional OG dependencies. Audit recommends breaking downgrades of Vinext to 0.2.1 and Drizzle Kit to 0.18.1 for complete removal; these were not forced into the supported starter. This is a bounded dependency review, not a full security audit or proof of absence of vulnerabilities.

Validation: eight tests, syntax checks, production build, and authenticated local profile/scoring API integration passed on the updated dependency set. Previous immutable release tags and Site versions remain available. Do not use the older 0.7.0 server build as the preferred rollback while dependency alerts remain; the original static Site v2 is an alternative if online features must be withdrawn.
