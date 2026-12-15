import assert from "node:assert/strict";
import test from "node:test";
import ResearchNotebook from "../src/research/notebook.js";
import NotebookLab from "../src/labs/notebook-lab.js";

function fixture(t) {
  const values = new Map();
  const elements = new Map();
  let fail = false;
  const make = () => ({
    value: "", textContent: "", options: [], handlers: {},
    classList: new Set(["hidden"]),
    add(o) { this.options.push(o); },
    addEventListener(type, fn) { (this.handlers[type] ??= []).push(fn); },
    reset() { get("entry-title").value = ""; get("entry-content").value = ""; },
  });
  const get = (id) => {
    if (!elements.has(id)) {
      const el = make();
      el.classList.contains = el.classList.has.bind(el.classList);
      el.classList.remove = el.classList.delete.bind(el.classList);
      elements.set(id, el);
    }
    return elements.get(id);
  };
  const globals = {
    document: { getElementById: get },
    Option: class { constructor(name, id) { this.label = name; this.value = id; } },
    localStorage: {
      getItem: (k) => values.get(k) ?? null,
      setItem(k, v) { if (fail) throw new Error("Test storage write failure"); values.set(k, v); },
    },
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => previous ? Object.defineProperty(globalThis, key, previous) : delete globalThis[key]);
  }
  return { get, values, failWrites: (flag) => { fail = flag; } };
}

test("Notebook re-entry binds controls and populates profiles once", async t => {
  const { get, values } = fixture(t);
  values.set("photon-notebook-profiles-v1", JSON.stringify([{ id: "sample-a", name: "Sample A" }]));
  const lab = new NotebookLab();
  lab.updateNotebookDisplay = () => {};
  await lab.init({});
  await lab.cleanup();
  await lab.init({});
  await lab.cleanup();
  await lab.init({});
  const choice = get("notebook-profile-choice");
  assert.deepEqual(choice.options.map(o => o.value), ["sample-a"]);
  assert.equal(choice.handlers.change.length, 1);
  assert.equal(get("notebook-profile-form").handlers.submit.length, 1);
  assert.equal(get("btn-export-notebook").handlers.click.length, 1);
  assert.equal(get("notebook-entry-form").handlers.submit.length, 1);
});

test("Storage failure retains the draft and retry persists one note", t => {
  const { get, failWrites } = fixture(t);
  const lab = new NotebookLab();
  lab.updateNotebookDisplay = () => {};
  lab.setupUI();
  const form = get("notebook-entry-form");
  form.classList.remove("hidden");
  get("entry-title").value = "Fictional note";
  get("entry-content").value = "Draft stays visible";
  const submit = () => form.handlers.submit[0]({ preventDefault() {} });
  failWrites(true);
  submit();
  submit();
  assert.equal(lab.notebook.entries.length, 0);
  assert.equal(get("entry-content").value, "Draft stays visible");
  assert.equal(form.classList.contains("hidden"), false);
  assert.match(get("notebook-entry-status").textContent, /Could not save/);
  failWrites(false);
  submit();
  assert.equal(new ResearchNotebook().entries.length, 1);
  assert.equal(get("entry-content").value, "");
  assert.equal(form.classList.contains("hidden"), true);
  assert.equal(get("notebook-entry-status").textContent, "");
});
