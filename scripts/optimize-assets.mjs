import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "assets", "models");
const HDRI_SRC = path.join(ROOT, "assets-source", "hdri");
const HDRI_OUT = path.join(ROOT, "public", "assets", "hdri");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(HDRI_OUT, { recursive: true });

execSync("python scripts/strip_glb.py", { stdio: "inherit" });

function runTransform(cmd) {
  execSync(`pnpm exec gltf-transform ${cmd}`, { stdio: "inherit" });
}

const qTmp = path.join(OUT_DIR, "_tmp_quantum_single.glb");
const qWeld = path.join(OUT_DIR, "_tmp_quantum_weld.glb");
const qSimp = path.join(OUT_DIR, "_tmp_quantum_simp.glb");
const qOut = path.join(OUT_DIR, "quantum_knot_opt.glb");
runTransform(`weld "${qTmp}" "${qWeld}"`);
runTransform(`simplify "${qWeld}" "${qSimp}" --ratio 0.35 --error 0.002`);
runTransform(`meshopt "${qSimp}" "${qOut}" --level medium`);

const tTmp = path.join(OUT_DIR, "_tmp_torus_single.glb");
const tWeld = path.join(OUT_DIR, "_tmp_torus_weld.glb");
const tOut = path.join(OUT_DIR, "torus_knot_opt.glb");
runTransform(`weld "${tTmp}" "${tWeld}"`);
runTransform(`meshopt "${tWeld}" "${tOut}" --level medium`);

for (const f of [qTmp, qWeld, qSimp, tTmp, tWeld]) {
  if (fs.existsSync(f)) fs.unlinkSync(f);
}

for (const fn of ["quantum_knot_opt.glb", "torus_knot_opt.glb"]) {
  const full = path.join(OUT_DIR, fn);
  const buf = fs.readFileSync(full);
  const gz = zlib.gzipSync(buf, { level: 9 }).length;
  console.log(`[OPT] ${fn}: ${(buf.length / 1024).toFixed(1)} KB raw | ${(gz / 1024).toFixed(1)} KB gzip`);
}

for (const file of ["ferndale_studio_09_1k.hdr", "studio_small_09_1k.hdr"]) {
  const src = path.join(HDRI_SRC, file);
  const dst = path.join(HDRI_OUT, file);
  fs.copyFileSync(src, dst);
  console.log(`[HDRI] ${file}: ${(fs.statSync(dst).size / 1024).toFixed(1)} KB`);
}
