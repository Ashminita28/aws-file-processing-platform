export class UnsupportedFileKindError extends Error {
  constructor(readonly kind: string) {
    super(`No processor for file kind ${kind}`);
    this.name = "UnsupportedFileKindError";
  }
}
