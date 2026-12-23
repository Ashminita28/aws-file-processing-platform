import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";

const outputDir = fileURLToPath(new URL("../../../fixtures/", import.meta.url));
const TRUNCATED_BYTES = 200;

const image = () =>
  sharp({ create: { width: 1600, height: 900, channels: 3, background: "#3366cc" } }).composite([
    { input: Buffer.from('<svg width="1600" height="900"><circle cx="800" cy="450" r="300" fill="#ffcc00"/></svg>') },
  ]);

const createPdf = async (): Promise<Uint8Array> => {
  const document = await PDFDocument.create();
  document.setTitle("Fixture report");
  document.setAuthor("File processing platform");
  for (let page = 0; page < 4; page += 1) document.addPage();
  return document.save();
};

const png = await image().png().toBuffer();
const files: Record<string, Uint8Array> = {
  "photo.png": png,
  "photo.jpg": await image().jpeg().toBuffer(),
  "report.pdf": await createPdf(),
  "fake.png": new TextEncoder().encode("This is a text file with a .png name.\n"),
  "truncated.png": png.subarray(0, TRUNCATED_BYTES),
};

await mkdir(outputDir, { recursive: true });
for (const [name, body] of Object.entries(files)) {
  await writeFile(`${outputDir}${name}`, body);
  console.log(`${name.padEnd(14)} ${body.byteLength} bytes`);
}
