import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { entries } from "./entries.ts";

const sql2 = readFileSync(new URL("../../migrations-d1/0002_catalog_columns.sql", import.meta.url), "utf8");
const sql3 = readFileSync(new URL("../../migrations-d1/0003_seed_canonical_guides.sql", import.meta.url), "utf8");

describe("D1 catalog migrations", () => {
  it("0002 only adds columns and never mutates existing rows", () => {
    assert.match(sql2, /alter table drafts add column content_json/i);
    assert.match(sql2, /title_pt/);
    assert.doesNotMatch(sql2, /update drafts/i);
    assert.doesNotMatch(sql2, /delete from/i);
    assert.doesNotMatch(sql2, /drop table/i);
  });

  it("0003 inserts the 6 live guides as aprovado and never updates pending drafts", () => {
    assert.equal([...sql3.matchAll(/insert into drafts/gi)].length, 6);
    for (const entry of entries) {
      assert.match(sql3, new RegExp(`'${entry.slug}'`));
    }
    assert.match(sql3, /where not exists/i);
    assert.doesNotMatch(sql3, /update drafts/i);
    assert.doesNotMatch(sql3, /delete from/i);
    assert.doesNotMatch(sql3, /'pendente'/);
  });
});
