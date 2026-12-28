export class ListDto<T> {
  readonly total: number;
  readonly items: T[];

  constructor(items: T[]) {
    this.total = items.length;
    this.items = items;
  }
}
