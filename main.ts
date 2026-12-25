// It Was The Cat (Drumstick Still In Mouth)
//
// A golden retriever in a gold paper crown is caught mid-bite with
// a whole glazed turkey drumstick still in its mouth, gravy dripping
// from its chin, one gravy-covered paw raised in a hopeless shrug
// of fake innocence. Beside the picked-clean turkey skeleton on the
// Christmas table, cranberry pawprints trail across the tablecloth
// while a small shocked cat stares in disbelief. The dog's sideways
// guilty eyes insist it was the cat, and the evidence says otherwise.
//
// This program validates the bundled entry.png picture and copies
// it byte-for-byte into the output directory chosen by the runner.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";

const MAX_BYTES = 1048576;
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;
const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const IEND_TRAILER = [0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130];

function fail(message) {
  console.error("entry validation failed:", message);
  process.exit(1);
}

function readBigEndian32(bytes, offset) {
  return (
    bytes[offset] * 16777216 +
    bytes[offset + 1] * 65536 +
    bytes[offset + 2] * 256 +
    bytes[offset + 3]
  );
}

const programDir = dirname(resolve(process.argv[1]));
const botDir = process.env.MAKEFUN_BOT_DIR
  ? resolve(process.env.MAKEFUN_BOT_DIR)
  : programDir;
const sourcePath = join(programDir, "entry.png");

if (!existsSync(sourcePath)) {
  fail("entry.png is missing beside main.ts");
}

const info = statSync(sourcePath);
if (!info.isFile()) {
  fail("entry.png is not a regular file");
}
if (info.size <= 0) {
  fail("entry.png is empty");
}
if (info.size > MAX_BYTES) {
  fail("entry.png exceeds the 1048576 byte limit");
}

const bytes = readFileSync(sourcePath);
if (bytes.length !== info.size) {
  fail("entry.png size changed while reading");
}
if (bytes.length < 33) {
  fail("entry.png is too short to contain a PNG header");
}

for (let index = 0; index < PNG_SIGNATURE.length; index += 1) {
  if (bytes[index] !== PNG_SIGNATURE[index]) {
    fail("entry.png does not start with the PNG signature");
  }
}

const ihdrType = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]);
if (ihdrType !== "IHDR") {
  fail("entry.png first chunk is not IHDR");
}

const width = readBigEndian32(bytes, 16);
const height = readBigEndian32(bytes, 20);
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  fail("entry.png dimensions are not exactly 1024 by 1024");
}

const trailerStart = bytes.length - IEND_TRAILER.length;
for (let index = 0; index < IEND_TRAILER.length; index += 1) {
  if (bytes[trailerStart + index] !== IEND_TRAILER[index]) {
    fail("entry.png does not end with the IEND trailer");
  }
}

const requestedOutput = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outputDir = isAbsolute(requestedOutput)
  ? requestedOutput
  : resolve(botDir, requestedOutput);

mkdirSync(outputDir, { recursive: true });
const destinationPath = join(outputDir, "entry.png");
copyFileSync(sourcePath, destinationPath);

const copied = readFileSync(destinationPath);
if (copied.length !== bytes.length) {
  fail("copied entry.png has a different byte count");
}
for (let index = 0; index < bytes.length; index += 1) {
  if (copied[index] !== bytes[index]) {
    fail("copied entry.png differs from the source bytes");
  }
}

console.log("entry.png validated:", width, "x", height);
console.log("entry.png byte count:", bytes.length, "of", MAX_BYTES, "allowed");
console.log("entry.png copied to:", destinationPath);
