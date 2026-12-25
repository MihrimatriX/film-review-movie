import { needsDirectLoad } from "@/lib/image-hosts";
import assert from "node:assert/strict";
import { test } from "node:test";

const hosts = ["image.tmdb.org"];

test("izinli alan adı ve yerel dosyalar optimizasyondan geçer", () => {
  assert.equal(needsDirectLoad("https://image.tmdb.org/t/p/w500/a.jpg", hosts), false);
  assert.equal(needsDirectLoad("/images/placeholders/poster.svg", hosts), false);
  assert.equal(needsDirectLoad(undefined, hosts), false);
});

test("diğer adresler doğrudan yüklenir", () => {
  assert.equal(needsDirectLoad("https://example.com/a.jpg", hosts), true);
  assert.equal(needsDirectLoad("http://image.tmdb.org/a.jpg", hosts), true);
  assert.equal(needsDirectLoad("https://image.tmdb.org.example.com/a.jpg", hosts), true);
  assert.equal(needsDirectLoad("https://", hosts), true);
});
