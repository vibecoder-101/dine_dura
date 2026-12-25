import type { Order, OrderStatus } from './types';
export function nextStep(o: Order): OrderStatus | undefined {
  if (o.paymentMethod !== 'cod' && o.paymentStatus !== 'paid') return;
  switch (o.status) {
    case 'Confirmed':
    case 'Paid / Confirmed':
      return 'Picking';
    case 'Picking':
      return 'Packed';
    case 'Packed':
      return 'Dispatched';
    case 'Dispatched':
      return 'Delivered';
  }
}
export function canCancel(o: Order) {
  return (
    o.paymentMethod === 'cod' &&
    o.paymentStatus === 'pending' &&
    ['Confirmed', 'Picking', 'Packed'].includes(o.status)
  );
}
export function collectible(o: Order) {
  return (
    o.paymentMethod === 'cod' &&
    o.status === 'Delivered' &&
    o.paymentStatus === 'pending'
  );
}
