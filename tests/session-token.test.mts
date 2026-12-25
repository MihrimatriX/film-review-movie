import {
  createSessionToken,
  getAdminPassword,
  safeEqual,
  verifySessionToken,
} from "@/lib/session-token";
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

const setNodeEnv = (value: string) =>
  Object.assign(process.env, { NODE_ENV: value });

beforeEach(() => {
  setNodeEnv("production");
  process.env.ADMIN_PASSWORD = "dogru-sifre";
  delete process.env.ADMIN_SESSION_SECRET;
});

test("geçerli jeton kabul edilir", async () => {
  assert.equal(
    await verifySessionToken(await createSessionToken("dogru-sifre")),
    true,
  );
});

test("boş, bozuk ve süresi uzatılmış jeton reddedilir", async () => {
  const token = await createSessionToken("dogru-sifre");
  const [expires, signature] = token.split(".");
  assert.equal(await verifySessionToken(undefined), false);
  assert.equal(await verifySessionToken("1"), false);
  assert.equal(await verifySessionToken(`${token}x`), false);
  assert.equal(
    await verifySessionToken(`${Number(expires) + 60_000}.${signature}`),
    false,
  );
});

test("süresi dolmuş jeton reddedilir", async () => {
  assert.equal(
    await verifySessionToken(await createSessionToken("dogru-sifre", -1)),
    false,
  );
});

test("şifre değişince eski oturum geçersiz olur (oturum sırrı tanımlıyken de)", async () => {
  for (const secret of ["", "uzun-rastgele-sir"]) {
    process.env.ADMIN_SESSION_SECRET = secret;
    process.env.ADMIN_PASSWORD = "dogru-sifre";
    const token = await createSessionToken("dogru-sifre");
    assert.equal(await verifySessionToken(token), true);
    process.env.ADMIN_PASSWORD = "yeni-sifre";
    assert.equal(await verifySessionToken(token), false);
  }
});

test("production'da şifre yoksa panel kapalıdır, varsayılan şifre çalışmaz", async () => {
  delete process.env.ADMIN_PASSWORD;
  assert.equal(getAdminPassword(), null);
  assert.equal(
    await verifySessionToken(await createSessionToken("admin123")),
    false,
  );
  setNodeEnv("development");
  assert.equal(getAdminPassword(), "admin123");
});

test("safeEqual farklı içerik ve uzunlukları ayırt eder", () => {
  assert.equal(safeEqual("abc", "abc"), true);
  assert.equal(safeEqual("abc", "abd"), false);
  assert.equal(safeEqual("abc", "abcd"), false);
});
