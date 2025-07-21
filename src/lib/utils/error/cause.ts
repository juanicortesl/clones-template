export class NonErrorException extends Error {
  override name = `NonErrorException`;

  constructor(cause: unknown) {
    super(
      // The `nonErrorCause` extra property is set before sending the error event to Sentry.
      `Non-Error object thrown as an exception. See the \`nonErrorCause\` extra property for details.`,
      { cause },
    );
  }
}
