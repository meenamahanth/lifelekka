import { test } from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { initial } from "../src/model.ts";
test("Private diaries and concurrent saves in local PostgreSQL", async () => {
  const pg = new PGlite();
  try {
    const a = "00000000-0000-4000-8000-000000000001",
      b = "00000000-0000-4000-8000-000000000002";
    await pg.exec(`create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key);
 insert into auth.users values ('${a}'),('${b}');
 create function auth.uid() returns uuid language sql stable as $$select current_setting('test.uid')::uuid$$;
 grant usage on schema auth to authenticated;`);
    await pg.exec(
      readFileSync("supabase/migrations/202612300001_diaries.sql", "utf8"),
    );
    await pg.exec(`set role anon`);
    await assert.rejects(
      pg.query("select * from diaries"),
      /permission denied/,
    );
    await pg.exec(`reset role; set role authenticated; set test.uid='${a}'`);
    const body = JSON.stringify(initial(false));
    const insert = (owner) =>
      pg.query(
        "insert into diaries(owner,body) values ($1,$2) returning revision",
        [owner, body],
      );
    const rev = (await insert(a)).rows[0].revision;
    await assert.rejects(insert(b), /row-level security/);
    const update = () =>
      pg.query(
        "update diaries set revision=gen_random_uuid(),body=$1 where owner=$2 and revision=$3 returning revision",
        [body, a, rev],
      );
    await pg.exec(`set test.uid='${b}'`);
    assert.equal((await pg.query("select * from diaries")).rows.length, 0);
    assert.equal((await update()).rows.length, 0);
    await insert(b);
    await pg.exec(`set test.uid='${a}'`);
    assert.equal((await update()).rows.length, 1);
    assert.equal((await update()).rows.length, 0);
    await assert.rejects(pg.query("delete from diaries"), /permission denied/);
  } finally {
    await pg.close();
  }
});
