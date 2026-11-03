# Private Site v17 publication receipt

Published **0.15.0-candidate.1** on 2026-11-03 to the existing owner-private Last Light Site. Test as the signed-in owner: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site/play/.

- Project: `appgprj_6ac92b328c6c819197ecc4107bfd97cd`.
- GitHub branch: `candidate/0.11-follow-through`; gameplay commit `3abf18f71f50be3dc625504c366481798780f78f`; tag `v0.15.0-candidate.1`. Opening checkpoint `8ba9ab8045999a027094ac402467a6e75778c888` / `v0.14.2-candidate.1` also pushed. Repository read back as PRIVATE. Main remains `93a104d42fb039646249d38e299193da89e0bf70`.
- Canonical Site source: `7d143573542e831409aabbaa1106028ba41c270e`. All 353 tracked candidate files matched before packaging; canonical checkout remained clean after synchronization.
- Saved version **17**: `appgprj_6ac92b328c6c819197ecc4107bfd97cd~appgver_3e759f83381c8191aea0418d31ac35c2`.
- Native deployment `appgdep_6aea2613ff208191b0bb7afc4bb48f01` returned terminal **succeeded** at `2026-11-03T18:21:21.649586+00:00`. No duplicate deployment was started after recovery.
- Access read back after publication: custom policy revision 1, one allowed account with owner role, zero groups and zero external visitors. No audience change.
- Rollback: retained Site v16, `appgprj_6ac92b328c6c819197ecc4107bfd97cd~appgver_b465cddf97588191877c7dc60aad60ff`, source `2eed5c6f9fdc6881644f51b3fe388b671fc58fb8`.

## Artifact evidence

Supported source helper 1.1.3 built, pushed and packaged the canonical source. Local transport archive: 53,493,549 bytes / 830 entries, SHA-256 `2fdc26569b0265cc4ad6973e23d3b51ca0261e789a7fea0cec789e0e44088ce7`. Saved Site archive returned by native read-back: 62,320,640 bytes / 395 files, content hash `sha256:a94142c94b3b9feeaded63a57953fb7db177ecdfefd6d1ac9bc337d15398266c`. These are separate transport and stored representations; neither is substituted for source synchronization.

Both source checkouts passed **132 automated tests**, syntax checks and production builds. Final prepublication checks included 431 parsed CSS rules, 25 runtime source/build comparisons, eleven sampled asset comparisons and 44 exact loopback HTTP files. Existing framework build warnings remain documented; no dependency/security-setting changes were introduced.

Read-only live service verification checked **44 selected files**: 43 modules/styles/metadata/assets matched tested source bytes; `/play/index.html` redirected 307 to the same Site's `/play/`, which returned 200 with the complete original HTML plus one 1,114-character insertion (zero original characters changed). The title, opening canvas and game module reference were checked. Published release metadata is `0.15.0-candidate.1` / `blackwater-wardens-v1`. Anonymous `/play/` returned 401; `/api/player` with service access but no visitor identity returned 401. No production profile, score or schema fixture was created.

Private service access was obtained from native `get_site` and sent only through hidden stdin to this Site. Source credentials were passed only through hidden stdin to the supported source helper. No credential value is saved in source, shell arguments, evidence files or this receipt.

## Verification limits

Browser/desktop QA remains explicitly paused. No browser was controlled for publication or verification. Offline production Canvas/menu/map and CPU skin/armor studies support geometry/layout inspection only. Actual WebGL/DOM composition, physical touch, audio audibility, GPU frame pacing, human encounter balance and fresh signed-in hosted score synchronization remain unverified. The build is published for the user's playtest; it is not full gameplay sign-off.

The deployed `release.json` retains its build-time local/hold verification note because the tested source was kept immutable. This later documentation receipt records the subsequent authorization, source synchronization and successful publication. It does not modify or repackage the deployed gameplay commit.

Ignored local evidence: `output/qa/site-015-live-http.json`, `site-015-private-http-diagnostic.json`, `wardens-http-final.json` and offline studies. Earlier failed comparisons expected direct/exact index HTML; diagnosis established the canonical redirect and insertion described above. No runtime fix or second deployment was needed.
