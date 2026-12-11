import { describe, expect, it } from "vitest";
import type { Column } from "@/components/shared/data-table";
import { arrangeColumns, defaultPrefs, parsePrefs, toggleKey } from "./use-column-prefs";

interface Row {
  name: string;
  status: string;
  total: string;
}

const COLUMNS: Column<Row>[] = [
  { key: "name", header: "Name", freeze: true, hideable: false },
  { key: "status", header: "Status" },
  { key: "total", header: "Total" },
  { key: "actions", header: "" },
];

const keys = (columns: Column<Row>[]) => columns.map((column) => String(column.key));

// If this breaks, a table opens with the wrong columns frozen, or Reset puts
// back something other than what the page asked for.
describe("the page's own setup", () => {
  it("freezes the columns marked freeze, and hides nothing", () => {
    expect(defaultPrefs(COLUMNS)).toEqual({ hidden: [], frozen: ["name"] });
  });
});

// If this breaks, a saved choice from an older version, or one edited by hand,
// throws while the list renders and the whole page shows the error screen.
describe("reading a saved choice", () => {
  it("reads what it wrote", () => {
    expect(parsePrefs('{"hidden":["total"],"frozen":["name"]}')).toEqual({ hidden: ["total"], frozen: ["name"] });
  });

  it("treats nothing saved, broken JSON or the wrong shape as no choice", () => {
    expect(parsePrefs(null)).toBeNull();
    expect(parsePrefs("{not json")).toBeNull();
    expect(parsePrefs('["total"]')).toBeNull();
    expect(parsePrefs('{"hidden":"total","frozen":[]}')).toBeNull();
    expect(parsePrefs('{"hidden":[1],"frozen":[]}')).toBeNull();
  });
});

// If this breaks, someone hides the actions column and can't edit a row, or a
// column they hid still shows, or one they hid stays frozen as a blank strip.
describe("arranging the columns", () => {
  it("leaves out hidden columns, in the page's order", () => {
    const { columns } = arrangeColumns(COLUMNS, { hidden: ["status"], frozen: [] });
    expect(keys(columns)).toEqual(["name", "total", "actions"]);
  });

  it("never hides a column marked hideable: false, or the actions column", () => {
    const { columns } = arrangeColumns(COLUMNS, { hidden: ["name", "actions"], frozen: [] });
    expect(keys(columns)).toEqual(["name", "status", "total", "actions"]);
  });

  it("freezes only shown columns with a header, and keys that still exist", () => {
    const { frozenKeys } = arrangeColumns(COLUMNS, { hidden: ["total"], frozen: ["total", "actions", "gone", "status"] });
    expect([...frozenKeys]).toEqual(["status"]);
  });
});

describe("toggleKey", () => {
  it("adds a key that is missing and removes one that is there", () => {
    expect(toggleKey(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleKey(["a", "b"], "a")).toEqual(["b"]);
  });
});
