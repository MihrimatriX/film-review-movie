import { parseYearFromSearchQuery, runSiteSearch } from "@/lib/site-search";
import type { Celebrity, Movie } from "@/lib/types";
import assert from "node:assert/strict";
import { test } from "node:test";

const movie = (title: string, year: number, extra: Partial<Movie> = {}): Movie => ({
  id: title,
  slug: title.toLowerCase().replaceAll(" ", "-"),
  title,
  year,
  rating: 8,
  genres: [],
  poster: "/poster.svg",
  synopsis: "",
  ...extra,
});

const movies = [
  movie("The Walk", 2015, { synopsis: "Interstellar kadar etkileyici." }),
  movie("Interstellar", 2014, { director: "Christopher Nolan" }),
  movie("The Revenant", 2015, { director: "Alejandro G. Iñárritu" }),
];
const people: Celebrity[] = [
  { id: "1", slug: "nuri-bilge-ceylan", name: "Nuri Bilge Ceylan", role: "Yönetmen", image: "" },
  { id: "2", slug: "ebru-ceylan", name: "Ebru Ceylan", role: "Oyuncu", image: "" },
];
const slugs = (list: { slug: string }[]) => list.map((x) => x.slug);

test("başlık eşleşmesi özet eşleşmesinden önce gelir", () => {
  const res = runSiteSearch(movies, [], people, "interstellar", "all");
  assert.deepEqual(slugs(res.movies), ["interstellar", "the-walk"]);
});

test("boş sorgu sonuç döndürmez", () => {
  const res = runSiteSearch(movies, [], people, "   ", "all");
  assert.deepEqual(res, { movies: [], series: [], people: [] });
});

test("aksanlı yönetmen adı aksansız yazılınca da bulunur", () => {
  const res = runSiteSearch(movies, [], people, "inarritu", "director");
  assert.deepEqual(slugs(res.movies), ["the-revenant"]);
});

test("yönetmen araması Türkçe “Yönetmen” rolünü tanır, oyuncuyu elemeye devam eder", () => {
  const res = runSiteSearch(movies, [], people, "ceylan", "director");
  assert.deepEqual(slugs(res.people), ["nuri-bilge-ceylan"]);
});

test("yıl araması yalnızca o yılın filmlerini getirir", () => {
  const res = runSiteSearch(movies, [], people, "film 2015", "year");
  assert.equal(res.parsedYear, 2015);
  assert.deepEqual(slugs(res.movies), ["the-revenant", "the-walk"]);
  assert.equal(parseYearFromSearchQuery("film"), undefined);
});
