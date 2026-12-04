/* File-backed workspace with a lock so the HTTP server and stdio MCP
   can share one character and brand set. */

import { open, readFile, rename, unlink, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { emptyState } from "./model.js";

function delay(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export function createMemoryWorkspace(initial = emptyState()) {
  let state = initial;
  return {
    async get() { return state; },
    async update(fn) {
      const out = fn(state) || {};
      if (out.error) return out;
      if (out.state) state = out.state;
      return out;
    }
  };
}

export function createFileWorkspace(filePath) {
  const lockPath = filePath + ".lock";
  return {
    async get() {
      return readState(filePath);
    },
    async update(fn) {
      return withLock(lockPath, async () => {
        const state = await readState(filePath);
        const out = fn(state) || {};
        if (out.error) return out;
        if (out.state) await writeState(filePath, out.state);
        return out;
      });
    }
  };
}

async function readState(filePath) {
  try {
    const raw = await readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.projects)) return emptyState();
    return {
      version: 1,
      activeProjectId: parsed.activeProjectId,
      projects: parsed.projects,
      plates: Array.isArray(parsed.plates) ? parsed.plates : [],
      savedPrompts: Array.isArray(parsed.savedPrompts) ? parsed.savedPrompts : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : []
    };
  } catch (err) {
    if (err && err.code === "ENOENT") return emptyState();
    return emptyState();
  }
}

async function writeState(filePath, state) {
  await mkdir(path.dirname(filePath), { recursive: true });
  const tmp = filePath + ".tmp";
  await writeFile(tmp, JSON.stringify(state, null, 2));
  await rename(tmp, filePath);
}

async function withLock(lockPath, fn) {
  await mkdir(path.dirname(lockPath), { recursive: true });
  for (let i = 0; i < 50; i++) {
    let fh;
    try {
      fh = await open(lockPath, "wx");
    } catch (err) {
      if (err && err.code === "EEXIST") {
        await delay(20);
        continue;
      }
      throw err;
    }
    try {
      return await fn();
    } finally {
      await fh.close();
      await unlink(lockPath).catch(() => {});
    }
  }
  throw new Error("The shared workspace was busy. Try again.");
}
