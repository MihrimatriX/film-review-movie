import { slugify, uniqueSlug } from "@/lib/slug";
import assert from "node:assert/strict";
import { test } from "node:test";

test("slugify Türkçe harfleri ASCII karşılığına çevirir", () => {
  assert.equal(slugify("Şahsiyet"), "sahsiyet");
  assert.equal(slugify("Işıklar İçinde Çığ"), "isiklar-icinde-cig");
  assert.equal(slugify("INTERSTELLAR"), "interstellar");
});

test("slugify noktalama ve boşlukları tek tireye indirir", () => {
  assert.equal(slugify("  --Mad Max: Fury Road!  "), "mad-max-fury-road");
  assert.equal(slugify("!!!"), "");
});

test("uniqueSlug çakışmada sıra numarası ekler", () => {
  const one = [{ id: "1", slug: "sahsiyet" }];
  const two = [...one, { id: "2", slug: "sahsiyet-2" }];
  assert.equal(uniqueSlug("Şahsiyet", [], "movie-1"), "sahsiyet");
  assert.equal(uniqueSlug("Şahsiyet", one, "movie-1"), "sahsiyet-2");
  assert.equal(uniqueSlug("Şahsiyet", two, "movie-1"), "sahsiyet-3");
});

test("uniqueSlug düzenlenen kaydın kendi slug'ını korur", () => {
  const items = [{ id: "1", slug: "arrival" }];
  assert.equal(uniqueSlug("arrival", items, "arrival", "1"), "arrival");
  assert.equal(uniqueSlug(undefined, items, "arrival", "1"), "arrival");
});

test("uniqueSlug başlıktan slug çıkmazsa yedeği kullanır", () => {
  assert.equal(uniqueSlug("???", [], "movie-1"), "movie-1");
});
