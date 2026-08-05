export interface Product {
  id: number;
  stockCode: string;
  name: string;
  price: number;
  stockQuantity: number;
}

export interface OrderItemRequest {
  productId: number;
  quantity: number;
}

export interface CreateOrderRequest {
  customerName: string; 
  pricingType: string;
  items: OrderItemRequest[];
}

export interface OrderItemResponse {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface OrderResponse {
  id: number;
  customerName: string;
  orderDate: string;
  totalAmount: number;
  items: OrderItemResponse[];
}