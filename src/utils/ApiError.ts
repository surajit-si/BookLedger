export default class ApiError extends Error {
  /**
   * Sends error in `response`
   * @param statusCode of response
   * @param message of response
   */
  constructor(
    public statusCode: number,
    public message: string,
  ) {
    super(message);
  }
}
