import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker.js";

function harness() {
  const values = new Map();
  const env = {
    ASSET_ADMIN_PASSWORD: "test-secret",
    ASSET_STORE: {
      async get(key) { return values.get(key) ?? null; },
      async put(key, value) { values.set(key, value); },
    },
    ASSETS: {
      async fetch() {
        return Response.json({ scenes: [{ id: "scale-test-scene", status: "active" }] });
      },
    },
  };
  return { env, values };
}

function request(path, method, body) {
  return new Request("https://leisure-suit-juan.hilgerssidney.workers.dev" + path, {
    method,
    headers: {
      "content-type": "application/json",
      "origin": "https://hilgerssidney-bot.github.io",
      "x-asset-admin-password": "test-secret",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

const character = {
  id: "juan-right-stool",
  spawn: { x: 585, y: 535, facing: "left" },
  hidden: true,
  scale: { height: 285, multiplier: 1.1, useSceneNpcScale: false },
};

test("scene draft saves and reloads per-NPC scale", async () => {
  const { env } = harness();
  const path = "/__updates/api/scenes/scale-test-scene";
  const put = await worker.fetch(request(path, "PUT", { characters: [character] }), env);
  assert.equal(put.status, 200);
  const get = await worker.fetch(request(path, "GET"), env);
  assert.equal(get.status, 200);
  const result = await get.json();
  assert.deepEqual(result.draft.characters[0].scale, character.scale);
});

test("gameplay publish preserves per-NPC scale in published and saved draft records", async () => {
  const { env, values } = harness();
  const path = "/__updates/api/scenes/scale-test-scene/publish";
  const response = await worker.fetch(request(path, "POST", { characters: [character] }), env);
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.ok, true);
  const published = JSON.parse(values.get("scene-gameplay:v1:scale-test-scene"));
  const draft = JSON.parse(values.get("scene-exit-draft:v1:scale-test-scene"));
  assert.deepEqual(published.characters[0].scale, character.scale);
  assert.deepEqual(draft.characters[0].scale, character.scale);
});

test("scene draft rejects out-of-range per-NPC heights", async () => {
  const { env } = harness();
  const path = "/__updates/api/scenes/scale-test-scene";
  const invalid = { ...character, scale: { height: 601 } };
  const response = await worker.fetch(request(path, "PUT", { characters: [invalid] }), env);
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /40 and 600 pixels/);
});
