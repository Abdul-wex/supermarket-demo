export type DeliveryMethod = 'in_house' | 'third_party';
export type PaymentMethod = 'mobile_money' | 'cash_on_delivery';
export type OrderStatus = 'incoming' | 'accepted' | 'preparing' | 'packing' | 'ready' | 'out_for_delivery' | 'completed' | 'cancelled';

export type OrderItem = { productId: string; name: string; quantity: number; unitPrice: number };
export type Order = {
  id: string; customer: { name: string; phone: string }; items: OrderItem[]; subtotal: number; deliveryFee: number; total: number;
  paymentMethod: PaymentMethod; paymentStatus: 'pending' | 'paid' | 'cash_due'; deliveryAddress: string; deliveryInstructions?: string;
  deliveryMethod: DeliveryMethod; assignedRider?: { name: string; phone: string }; thirdPartyProvider?: 'bolt'; status: OrderStatus;
  createdAt: string; updatedAt: string; staffNotes?: string; unread?: boolean; unavailableItems?: string[]; alternatives?: Record<string, string>;
};

export const statusLabels: Record<OrderStatus, string> = { incoming: 'Incoming', accepted: 'Accepted', preparing: 'Preparing', packing: 'Packing', ready: 'Ready for dispatch', out_for_delivery: 'Out for delivery', completed: 'Completed', cancelled: 'Cancelled / rejected' };
export const statusSequence: OrderStatus[] = ['incoming', 'accepted', 'preparing', 'packing', 'ready', 'out_for_delivery', 'completed'];
