import test from "node:test";
import assert from "node:assert/strict";
import { prescriptionFor, readWarmup } from "../app/blog/publicWarmup.ts";

const demo = { name: "Exercise", sets: 2, reps: "6-8 e/s", load: "Band", rest: "15s", video: "demo.mp4" };

test("edits, removals, order, load, rest and public media come from the current response", async () => {
  let exercises = [demo];
  const request = async (url, options) => {
    assert.equal(url, "https://dashboard.mmptperformance.com/api/public/warm-up-activation");
    assert.equal(options.cache, "no-store");
    assert.equal(options.credentials, "omit");
    assert.equal(options.redirect, "error");
    return Response.json({exercises});
  };
  const [first] = await readWarmup(request);
  assert.equal(prescriptionFor(first), "Sets 2 • Reps 6–8 each side • Load Band • Rest 15s");
  exercises = [{...demo, name: "New", sets: null, load: null, rest: null, reps: "12", video:"exercise-library/new/file.mp4"}, {...demo, sets: 3}];
  const next = await readWarmup(request);
  assert.deepEqual(next.map(x => x.name), ["New", "Exercise"]);
  assert.equal(next[0].video, "exercise-library/new/file.mp4");
  assert.equal(prescriptionFor(next[0]), "Reps 12");
  assert.equal(next[1].sets, 3);
  exercises = [];
  assert.deepEqual(await readWarmup(request), []);
});

test("unavailable or invalid feeds fail without substituting old prescriptions", async () => {
  for (const payload of [{}, {exercises:[demo, null]}, {exercises:Array(101).fill(demo)}, {exercises:[{...demo,sets:100}]}]) {
    assert.equal(await readWarmup(async () => Response.json(payload)), null);
  }
  assert.equal(await readWarmup(async () => new Response(null,{status:503})), null);
  assert.equal(await readWarmup(async () => {throw Error("offline");}), null);
});

test("private fields and unsupported video sources cannot reach exercise buttons", async () => {
  for (const video of ["../test.mp4","https://example.com/file.mp4","file.mp4?sig=test",null]) {
    const [item] = await readWarmup(async () => Response.json({exercises:[{...demo,video,notes:"private"}]}));
    assert.equal(item.video,null);
    assert.equal("notes" in item,false);
  }
});
