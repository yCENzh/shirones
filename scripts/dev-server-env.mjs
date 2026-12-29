/**
 * Environment for the `astro dev` smoke-test subprocess owned by the
 * validator.
 *
 * Kept in a tiny module so the exact env contract can be regression-tested:
 * validate.mjs is a flat top-level script, and importing it in a test would
 * run the whole pipeline.
 */

/**
 * Build the env passed to the `pnpm exec astro dev` subprocess.
 *
 * `ASTRO_DEV_BACKGROUND=0` keeps the Astro dev process in the foreground.
 * Astro 7.4.x otherwise detached the server when it was launched from an
 * inherited agent-style environment (CLAUDECODE=1) with no explicit background
 * setting, so the launcher exited before the readiness check completed and the
 * validator falsely reported "the dev server exited before it was ready" even
 * though the server answered HTTP 200 (see issue #14). Staying in the
 * foreground lets the validator own the process lifecycle: wait for readiness,
 * run the smoke test, then terminate the whole group.
 */
export function buildDevServerEnv(baseEnv = process.env) {
	return {
		...baseEnv,
		NODE_OPTIONS: `${baseEnv.NODE_OPTIONS ?? ""} --max-old-space-size=4096`.trim(),
		ASTRO_DEV_BACKGROUND: "0",
	};
}
