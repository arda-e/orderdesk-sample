import { add } from "./math";

export class Cart {
  private total = 0;

  put(price: number): void {
    this.total = add(this.total, price);
  }
}

export function checkout(cart: Cart): void {
  cart.put(10);
}
