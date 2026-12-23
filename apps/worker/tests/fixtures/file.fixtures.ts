import { PDFDocument } from "pdf-lib";
import sharp from "sharp";

export const createPng = (width: number, height: number): Promise<Buffer> =>
  sharp({ create: { width, height, channels: 3, background: "#3366cc" } }).png().toBuffer();

export const createPdf = async (pageCount: number, title: string): Promise<Uint8Array> => {
  const document = await PDFDocument.create();
  document.setTitle(title);
  for (let page = 0; page < pageCount; page += 1) document.addPage();
  return document.save();
};
