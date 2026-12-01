// Cutest Dog Picture Showdown
// Entry for make.fun bounty u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d
// Writes one AI-generated dog picture (1024x1024 JPEG, 177,715 bytes,
// <=1 MiB) to /output/entry.png. Deterministic: no randomness, no
// network, no environment secrets — the picture is the committed asset
// dog.jpg, copied byte for byte.
// The picture: a tiny fluffy golden retriever puppy wedged into a
// wicker basket slightly too small for it, caught mid-yawn with its
// tongue out and sleepy eyes on the camera, in warm golden-hour light
// with a soft cozy background.

import { copyFileSync, mkdirSync, chmodSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

// The gate allows one whole PNG or JPEG of at most 1 MiB and 1024x1024:
// check the committed picture before copying it, so a bad asset fails
// here instead of failing the entry.
const asset = readFileSync(join(HERE, "dog.jpg"));
if (asset[0] !== 0xff || asset[1] !== 0xd8 || asset[asset.length - 1] !== 0xd9) {
  throw new Error("dog.jpg is not a whole JPEG");
}
if (asset.length > 1048576) {
  throw new Error(`dog.jpg is ${asset.length} bytes, over the 1 MiB gate`);
}

function main(): void {
  // Every output readable by every user (mode 0644), folders 0755.
  process.umask(0o022);
  mkdirSync("/output", { recursive: true, mode: 0o755 });
  copyFileSync(join(HERE, "dog.jpg"), "/output/entry.png");
  chmodSync("/output/entry.png", 0o644);
  // Read the copy back: the entry is only good if exactly the validated
  // bytes are what the gate will read.
  const written = readFileSync("/output/entry.png");
  if (!written.equals(asset)) {
    throw new Error("Read-back mismatch on /output/entry.png");
  }
  console.log("Wrote /output/entry.png (1024x1024 JPEG)");
}

main();
