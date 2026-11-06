# Private publication receipt — v21

- Site: appgprj_6ac92b328c6c819197ecc4107bfd97cd
- URL: https://last-light-zombie-rpg.mehul-gohil0810.chatgpt.site
- Version: 21 / 0.16.4-candidate.1
- Version ID: appgprj_6ac92b328c6c819197ecc4107bfd97cd~appgver_793c1e26cbdc8191bbcfad20e9fbac6f
- Deployment ID: appgdep_6aedaa2487a0819199490aa834d70012
- Native status: succeeded, updated 2026-11-06T10:22:16.050027+00:00
- Tested GitHub candidate: d8c817193dadf0387583ecf8486d0e274db75a8e
- Canonical Site source: 7f2c717be48aa7439833535e0181b4d3d80e3dbf
- Both source trees: 8b96fa48b48e13c13447a60a07c52361a73a40f8
- Audience: verified owner-private before the private deployment operation. Existing D1 binding and data were preserved.

## Supported cloud route that succeeded

The current native Sites tool descriptions permit omitting the deployment archive when local packaging cannot complete and remote build fallback is required. The official local source helper remains absent here. No helper source was recreated, no failed Library transfer was retried, and no plugin or network configuration was changed.

Native create_source_repository_write_credential supplied a short-lived, repository-scoped HTTP extra-header credential for the existing Site. It was consumed through hidden stdin and child-process-only Git configuration, with inherited proxy/CA settings, and was never written to a file or command arguments. Standard Git cloned the exact returned remote and branch into `/workspace/last-light-publish-0164`. The prior source matched the v20 candidate byte for byte. Only the tracked tested candidate was copied, its tree and 517-file manifest verified, then committed/pushed without force. Remote HEAD was checked before publication.

Native save_version_and_deploy_private was called once with the exact pushed Site commit and no archive. It saved version 21 and returned a pending deployment. Polling that same deployment reached succeeded and returned the URL above. Do not repeat the save or deployment for this version.

For future publication, re-read current Sites instructions/tool contracts and current remote state. Prefer the official source helper when available. Use a server-side build fallback only where the current native tools explicitly support it and local packaging remains unavailable. Keep any returned short-lived credential in memory, preserve Site source history/configuration, and verify the exact source tree and remote HEAD. Inspect uncertain outcomes before any retry.

## Verification limits

The published source is exactly the previously tested candidate: 215 passing automated tests, production build/package checks and 32 local browser captures including all twelve chapter sectors. The native success confirms publication; no new live signed-in gameplay test, full human-speed campaign, hardware FPS measurement or speaker-audio test was performed. Detailed environment/character fidelity remains unfinished as recorded in the candidate's visual QA.
