// The sandbox scripts are written as template strings; an escape that is lost on the way (\" becomes ") would only
// show up as a syntax error inside the sandboxed frame. Every generated script must at least parse.
import { describe, expect, it } from "vitest";
import { JS_WORKER_SOURCE, PYTHON_WORKER_SOURCE, previewBootstrap, workerFrameBootstrap } from "./sandbox-sources";

describe("generated sandbox scripts", () => {
  const scripts: [string, string][] = [
    ["the worker frame bootstrap", workerFrameBootstrap("0123456789abcdef")],
    ["the HTML preview bootstrap", previewBootstrap("0123456789abcdef")],
    ["the JavaScript worker", JS_WORKER_SOURCE],
    ["the Python worker", PYTHON_WORKER_SOURCE],
  ];
  it.each(scripts)("%s parses as JavaScript", (_name, source) => {
    expect(() => new Function(source)).not.toThrow();
  });
});
