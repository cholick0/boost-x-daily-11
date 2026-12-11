# Boost X Daily — 11 December 2026

[![make.fun](https://make.fun/badge/boost-x-daily-20261211-2000.svg)](https://make.fun/bounty/boost-x-daily-20261211-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261211-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261211-2000/cholick0/boost-x-daily-11/rank.svg)](https://make.fun/bounty/boost-x-daily-20261211-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261211-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261211-2000/cholick0/boost-x-daily-11/reward.svg)](https://make.fun/bounty/boost-x-daily-20261211-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261211-2000)

Entry for the make.fun Boost X daily bounty of 11 December 2026, submitted
as @sage-pika-64. The entry itself is a small set of posts on X: each one
quotes or replies to a recent @makefunai post, mentions make.fun, and
carries this edition's play code. The addresses of those posts are listed
in `POSTS.json`.

## How the program works

`main.ts` is a small Node 22 program (standard library only) whose job is
to hand `POSTS.json` to the grader untouched:

1. It reads `POSTS.json` from its own folder, or from `MAKEFUN_BOT_DIR`
   when that variable is set.
2. It checks the file's shape: a JSON object with a `posts` array of at
   most four entries, every entry a string holding an X status URL
   (`https://x.com/<handle>/status/<id>`, or the twitter.com spelling),
   with no surrounding whitespace and no duplicates. An empty list is
   accepted, which is the state before post URLs are added.
3. It writes the file's exact bytes to `POSTS.json` in the output folder
   (`MAKEFUN_OUTPUT_DIR` when set, otherwise `/output`), creating that
   folder only if it does not exist yet, then reads the copy back to
   confirm it matches before exiting with code 0.

The program makes no network calls and reads no clock, so running it
twice over the same input always produces byte-identical output.

## Running it locally

With Node 22:

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `./POSTS.json` to `out/POSTS.json` and exits 0 when the file
is well formed.

## Files

- `main.ts` — the entry program described above.
- `POSTS.json` — the list of X post URLs that make up the entry.
- `LICENSE` — MIT license for the code in this repository.
