import type { Order } from '../types/orders';
import type { Product } from '../data/products';

export type POSConnectionStatus = 'demo' | 'connected' | 'not_configured';
export interface POSAdapter { readonly name: string; readonly status: POSConnectionStatus; syncProducts(): Promise<Product[]>; exportOrder(order: Order): Promise<{ accepted: boolean; reference: string }>; }
export class MockPOSAdapter implements POSAdapter {
  readonly name = 'Existing POS (demo)'; readonly status: POSConnectionStatus = 'demo';
  async syncProducts() { return []; }
  async exportOrder(order: Order) { return { accepted: true, reference: `DEMO-POS-${order.id}` }; }
}
