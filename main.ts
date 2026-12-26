// An Angel, Honestly (Drumstick Behind His Back)
//
// A golden retriever stands beside the wrecked Christmas dinner
// table doing his best angel impression: a crooked glowing halo
// tilted over one ear, front paws clasped sweetly in prayer, eyes
// raised in exaggerated fake innocence. The act collapses on
// inspection, because one huge glazed turkey drumstick is hidden
// behind his back, poking out in plain sight and dripping gravy
// onto the floor. On the table sits the picked-clean turkey
// skeleton among overturned glasses, spilled cranberry sauce,
// Christmas crackers, and gravy pawprints leading straight to him.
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
  fail("entry.png is empty (0 bytes on disk)");
}
if (info.size > MAX_BYTES) {
  fail(
    "entry.png is " + info.size + " bytes, over the " + MAX_BYTES + " byte limit",
  );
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
    fail(
      "entry.png signature byte " + index + " is " + bytes[index] +
        ", expected " + PNG_SIGNATURE[index],
    );
  }
}

const ihdrLength = readBigEndian32(bytes, 8);
if (ihdrLength !== 13) {
  fail("entry.png IHDR chunk length is " + ihdrLength + ", expected 13");
}

const ihdrType = String.fromCharCode(bytes[12], bytes[13], bytes[14], bytes[15]);
if (ihdrType !== "IHDR") {
  fail("entry.png first chunk is " + ihdrType + ", expected IHDR");
}

const width = readBigEndian32(bytes, 16);
const height = readBigEndian32(bytes, 20);
if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
  fail(
    "entry.png dimensions are " + width + " by " + height +
      ", expected exactly " + EXPECTED_WIDTH + " by " + EXPECTED_HEIGHT,
  );
}

const bitDepth = bytes[24];
const colorType = bytes[25];
const compressionMethod = bytes[26];
const filterMethod = bytes[27];
const interlaceMethod = bytes[28];
if (![1, 2, 4, 8, 16].includes(bitDepth)) {
  fail("entry.png IHDR bit depth " + bitDepth + " is not a valid PNG depth");
}
if (![0, 2, 3, 4, 6].includes(colorType)) {
  fail("entry.png IHDR color type " + colorType + " is not a valid PNG type");
}
if (compressionMethod !== 0 || filterMethod !== 0) {
  fail(
    "entry.png IHDR compression/filter methods are " + compressionMethod +
      "/" + filterMethod + ", expected 0/0",
  );
}
if (interlaceMethod !== 0 && interlaceMethod !== 1) {
  fail("entry.png IHDR interlace method " + interlaceMethod + " is invalid");
}

const trailerStart = bytes.length - IEND_TRAILER.length;
for (let index = 0; index < IEND_TRAILER.length; index += 1) {
  if (bytes[trailerStart + index] !== IEND_TRAILER[index]) {
    fail(
      "entry.png trailer byte " + index + " is " +
        bytes[trailerStart + index] + ", expected " + IEND_TRAILER[index] +
        " (file does not end with the IEND trailer)",
    );
  }
}

let chunkOffset = PNG_SIGNATURE.length;
let sawIdat = false;
let sawIend = false;
let chunkCount = 0;
while (chunkOffset + 8 <= bytes.length) {
  const chunkLength = readBigEndian32(bytes, chunkOffset);
  const chunkType = String.fromCharCode(
    bytes[chunkOffset + 4],
    bytes[chunkOffset + 5],
    bytes[chunkOffset + 6],
    bytes[chunkOffset + 7],
  );
  const chunkEnd = chunkOffset + 12 + chunkLength;
  if (chunkEnd > bytes.length) {
    fail(
      "entry.png chunk " + chunkType + " at offset " + chunkOffset +
        " declares " + chunkLength + " data bytes and overruns the file",
    );
  }
  if (chunkType === "IDAT") {
    sawIdat = true;
  }
  chunkCount += 1;
  chunkOffset = chunkEnd;
  if (chunkType === "IEND") {
    sawIend = true;
    break;
  }
}
if (!sawIdat) {
  fail("entry.png contains no IDAT chunk, so it holds no image data");
}
if (!sawIend) {
  fail("entry.png chunk walk ended without reaching IEND");
}
if (chunkOffset !== bytes.length) {
  fail(
    "entry.png has " + (bytes.length - chunkOffset) +
      " trailing bytes after IEND",
  );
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
  fail(
    "copied entry.png is " + copied.length + " bytes, source is " +
      bytes.length + " bytes",
  );
}
for (let index = 0; index < bytes.length; index += 1) {
  if (copied[index] !== bytes[index]) {
    fail(
      "copied entry.png first differs from the source at byte " + index +
        " (" + copied[index] + " vs " + bytes[index] + ")",
    );
  }
}

console.log("entry.png validated:", width, "x", height);
console.log(
  "entry.png IHDR: bit depth", bitDepth, "color type", colorType,
  "interlace", interlaceMethod,
);
console.log("entry.png chunks walked:", chunkCount, "(IDAT and IEND present)");
console.log("entry.png byte count:", bytes.length, "of", MAX_BYTES, "allowed");
console.log("entry.png copied byte-for-byte to:", destinationPath);
