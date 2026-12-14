export default class actionError {
  constructor(
    public status: number,
    public message: string,
    public stack: string | undefined = undefined,
  ) {
    this.message = message;
    this.stack = stack;
    this.status = status;
  }
}
