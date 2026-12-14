export default class actionResponse<t> {
  constructor(
    public status: number,
    public data: t,
  ) {
    this.data = data;
    this.status = status;
  }
}

