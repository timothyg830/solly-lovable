import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

async function database() {
  const db = new PGlite();
  await db.exec(`
    CREATE TABLE public.credit_accounts (user_id uuid PRIMARY KEY, credits integer NOT NULL DEFAULT 5, daily_allowance integer NOT NULL DEFAULT 5, plan text NOT NULL DEFAULT 'free', last_refresh_on date NOT NULL DEFAULT CURRENT_DATE, updated_at timestamptz DEFAULT now());
    CREATE TABLE public.ai_membership_builds (id uuid PRIMARY KEY, user_id uuid NOT NULL, status text NOT NULL DEFAULT 'building', blueprint jsonb, created_at timestamptz NOT NULL DEFAULT now());
  `);
  const migration = readdirSync("drizzle/migrations").find(name => name.endsWith("_ai_build_credit_charging.sql"));
  if (migration) await db.exec(readFileSync(`drizzle/migrations/${migration}`, "utf8").replace(/REVOKE[^;]+;/g, ""));
  return db;
}
const user = "00000000-0000-0000-0000-000000000001";
const build = "00000000-0000-0000-0000-000000000002";
const insert = `INSERT INTO public.ai_membership_builds (id,user_id) VALUES ('${build}','${user}')`;
async function balance(db: PGlite) {
  const result = await db.query<{ credits: number }>("SELECT credits FROM public.credit_accounts");
  return result.rows[0]?.credits;
}

describe("AI membership credit charging", () => {
  it("deducts one credit from the free daily five", async () => {
    const db = await database();
    try { await db.exec(insert); assert.equal(await balance(db), 4); } finally { await db.close(); }
  });
  it("blocks a build with zero credits and creates no build", async () => {
    const db = await database();
    try {
      await db.exec(`INSERT INTO public.credit_accounts (user_id,credits) VALUES ('${user}',0)`);
      await assert.rejects(db.exec(insert), /out of credits/i);
      assert.equal(await balance(db), 0);
      assert.equal((await db.query("SELECT * FROM public.ai_membership_builds")).rows.length, 0);
    } finally { await db.close(); }
  });
  it("refreshes an expired daily allowance before charging", async () => {
    const db = await database();
    try {
      await db.exec(`INSERT INTO public.credit_accounts (user_id,credits,last_refresh_on) VALUES ('${user}',0,CURRENT_DATE-1)`);
      await db.exec(insert); assert.equal(await balance(db), 4);
    } finally { await db.close(); }
  });
  it("refunds failed generation only once", async () => {
    const db = await database();
    try {
      await db.exec(insert);
      await db.exec(`UPDATE public.ai_membership_builds SET status='failed' WHERE id='${build}'`);
      assert.equal(await balance(db), 5);
      await db.exec(`UPDATE public.ai_membership_builds SET status='failed' WHERE id='${build}'`);
      assert.equal(await balance(db), 5);
    } finally { await db.close(); }
  });
  it("does not charge again for preview updates or publishing", async () => {
    const db = await database();
    try {
      await db.exec(insert);
      await db.exec(`UPDATE public.ai_membership_builds SET blueprint='{}',status='published' WHERE id='${build}'`);
      assert.equal(await balance(db), 4);
    } finally { await db.close(); }
  });
});