import type { DeliveryMethod, Order } from '../types/orders';
export type DeliveryAssignment = { method: DeliveryMethod; rider?: { name: string; phone: string }; provider?: 'bolt' };
export interface DeliveryProvider { readonly name: string; readonly live: boolean; dispatch(order: Order, assignment: DeliveryAssignment): Promise<{ dispatched: boolean; reference: string }>; }
export class InHouseDeliveryAdapter implements DeliveryProvider { readonly name = 'In-house delivery'; readonly live = false; async dispatch(order: Order) { return { dispatched: true, reference: `INHOUSE-${order.id}` }; } }
export class MockThirdPartyDeliveryAdapter implements DeliveryProvider { readonly name = 'Bolt (integration pending)'; readonly live = false; async dispatch(order: Order) { return { dispatched: true, reference: `DEMO-BOLT-${order.id}` }; } }
