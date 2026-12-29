import assert from "node:assert/strict";
import test from "node:test";
import { buildDevServerEnv } from "./dev-server-env.mjs";

test("the dev server env keeps Astro in the foreground", () => {
	const env = buildDevServerEnv({ PATH: "/usr/bin" });
	assert.equal(env.ASTRO_DEV_BACKGROUND, "0");
});

test("the dev server env keeps the raised old-space ceiling", () => {
	const env = buildDevServerEnv({});
	assert.ok(env.NODE_OPTIONS.includes("--max-old-space-size=4096"));
});

test("the dev server env preserves the inherited environment", () => {
	const base = { PATH: "/usr/bin", FOO: "bar" };
	const env = buildDevServerEnv(base);
	assert.equal(env.PATH, "/usr/bin");
	assert.equal(env.FOO, "bar");
	// The base env itself must not be mutated.
	assert.equal(base.ASTRO_DEV_BACKGROUND, undefined);
});

test("an inherited NODE_OPTIONS is not overwritten but appended to", () => {
	const env = buildDevServerEnv({ NODE_OPTIONS: "--max-old-space-size=2048" });
	assert.ok(env.NODE_OPTIONS.startsWith("--max-old-space-size=2048"));
	assert.ok(env.NODE_OPTIONS.includes("--max-old-space-size=4096"));
});
