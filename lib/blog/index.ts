import type { Post } from "./types";
import { generator } from "./generator";
import { station } from "./station";
import { heater } from "./heater";
import { cordless } from "./cordless";
import { trimmer } from "./trimmer";
import { pump } from "./pump";
import { genpower } from "./genpower";
import { invcompare } from "./invcompare";

export type { Post };
/** Newest first. */
export const POSTS: Post[] = [invcompare, genpower, generator, station, heater, cordless, trimmer, pump].sort((a, b) => (a.date < b.date ? 1 : -1));
export const postBy = (slug: string) => POSTS.find((p) => p.slug === slug);
export const readMin = (p: Post) => Math.max(3, Math.round(p.body.split(/\s+/).length / 180));
export const postDate = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("uk-UA", { day: "numeric", month: "long", year: "numeric" });
