export default class ApiResponse<t> {
  constructor(
    public statusCode: number,
    public data: t,
  ) {}
}
