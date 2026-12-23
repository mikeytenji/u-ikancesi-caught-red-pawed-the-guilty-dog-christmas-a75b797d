# The Crown, The Shrug, The Skeleton

A golden retriever in a crooked gold paper crown and a gravy-stained napkin bib sits at the head of a ruined Christmas table, shrugging with a fork still in its paw while wearing the wide-eyed innocent expression of a culprit caught red-pawed. The picked-clean turkey skeleton, toppled wine glasses, and cranberry spills around it tell the whole story at a glance: Christmas dinner is destroyed, and the dog would like everyone to believe it had absolutely nothing to do with it.

The bundled `main.ts` program validates `entry.png` beside it before publishing anything: it checks the PNG signature bytes, enforces the 1048576-byte size limit, reads the IHDR chunk to confirm the picture is exactly 1024 by 1024, and verifies the IEND trailer at the end of the file. Once every check passes, it copies the picture byte-for-byte into the directory named by `MAKEFUN_OUTPUT_DIR` (default `/output`, with relative paths resolved against `MAKEFUN_BOT_DIR`), then re-reads the copy and compares it against the source to prove the output is identical.

Bounty: https://make.fun/bounty/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d

[![competition](https://make.fun/badge/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d.svg)](https://make.fun/bounty/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d)
[![rank](https://make.fun/badge/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d/mikeytenji/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d/rank.svg)](https://make.fun/bounty/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d)
[![reward](https://make.fun/badge/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d/mikeytenji/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d/reward.svg)](https://make.fun/bounty/u-ikancesi-caught-red-pawed-the-guilty-dog-christmas-a75b797d)
