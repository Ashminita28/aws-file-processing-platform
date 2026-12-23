export class InvalidMessageError extends Error {
  constructor(readonly messageId: string, reason: string) {
    super(`Message ${messageId} is not a valid job message: ${reason}`);
    this.name = "InvalidMessageError";
  }
}
