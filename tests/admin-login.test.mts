import { POST } from "@/app/api/admin/login/route";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session-token";
import assert from "node:assert/strict";
import { test } from "node:test";

// Deneme sayaçları süreç içinde tutulur; testler bu yüzden sırayla birbirine dayanır.
Object.assign(process.env, { NODE_ENV: "production" });
delete process.env.ADMIN_PASSWORD;

function login(body: string, forwardedFor: string) {
  return POST(
    new Request("http://localhost/api/admin/login", {
      method: "POST",
      headers: { "x-forwarded-for": forwardedFor },
      body,
    }),
  );
}
const wrong = JSON.stringify({ password: "yanlis" });
const right = JSON.stringify({ password: "dogru-sifre" });

test("ADMIN_PASSWORD yoksa giriş kapalıdır", async () => {
  const res = await login(JSON.stringify({ password: "admin123" }), "10.0.0.1");
  assert.equal(res.status, 503);
  process.env.ADMIN_PASSWORD = "dogru-sifre";
});

test("sahte X-Forwarded-For değeri IP sınırını aşamaz", async () => {
  for (let i = 0; i < 8; i++) {
    assert.equal((await login(wrong, `1.1.1.${i}, 10.0.0.1`)).status, 401);
  }
  const res = await login(right, "9.9.9.9, 10.0.0.1");
  assert.equal(res.status, 429);
  assert.ok(Number(res.headers.get("retry-after")) > 0);
});

test("doğru şifre geçerli ve HttpOnly bir oturum çerezi verir", async () => {
  const res = await login(right, "10.0.0.2");
  assert.equal(res.status, 200);
  const cookie = res.headers.get("set-cookie") ?? "";
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /Secure/i);
  const token = cookie.split(";")[0].slice(`${SESSION_COOKIE}=`.length);
  assert.equal(await verifySessionToken(decodeURIComponent(token)), true);
});

test("bozuk gövde sunucu hatasına yol açmaz", async () => {
  assert.equal((await login("{", "10.0.0.3")).status, 400);
  assert.equal((await login("null", "10.0.0.3")).status, 401);
});

test("toplam 60 hatalı denemeden sonra her IP sınırlanır", async () => {
  // Önceki testler 9 hatalı deneme kaydetti.
  for (let i = 9; i < 60; i++) {
    assert.equal((await login(wrong, `10.1.0.${i}`)).status, 401);
  }
  assert.equal((await login(right, "10.2.0.1")).status, 429);
});
