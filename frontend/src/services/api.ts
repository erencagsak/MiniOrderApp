import axios from 'axios';
import type { Product, CreateOrderRequest, OrderResponse } from '../types';

// Port : 5111
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5111/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const productService = {
  getProducts: async (search?: string): Promise<Product[]> => {
    const response = await apiClient.get<Product[]>('/products', {
      params: search ? { search } : {} 
    });

    return response.data;
  },
};

export const orderService = {
  createOrder: async (data: CreateOrderRequest): Promise<OrderResponse> => {
    const response = await apiClient.post<OrderResponse>('/orders', data);
    
    return response.data;
  },
  
  getOrders: async (): Promise<OrderResponse[]> => {
    const response = await apiClient.get<OrderResponse[]>('/orders');
    
    return response.data;
  },
  
  getOrderById: async (id: number | string): Promise<OrderResponse> => {
    const response = await apiClient.get<OrderResponse>(`/orders/${id}`);
    
    return response.data;
  }
};