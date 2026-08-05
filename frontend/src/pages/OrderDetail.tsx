import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Package, Calendar, User, CreditCard, Loader2, AlertCircle } from 'lucide-react';
import { orderService } from '../services/api';
import type { OrderResponse } from '../types';
import { formatPrice, formatDate } from '../utils/format';

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchOrderDetail(id);
    }
  }, [id]);

  const fetchOrderDetail = async (orderId: string) => {
    try {
      setIsLoading(true);

      setError(null);

      const data = await orderService.getOrderById(orderId);

      setOrder(data);
    } 
    catch (err) {
      setError('Sipariş detayı yüklenirken bir sorun oluştu veya sipariş bulunamadı.');
    } 
    finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-500">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-2" />

        <p>Sipariş detayları getiriliyor...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <button 
          onClick={() => navigate('/orders')}
          className="flex items-center text-blue-600 hover:text-blue-800 font-medium mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />

          Siparişlere Dön
        </button>
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-start">
          <AlertCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5" />
          
          <div>
            <h3 className="text-red-800 font-medium">Hata</h3>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b pb-4">
        <div className="flex items-center space-x-4">
          <Link 
            to="/orders" 
            className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          
          <h1 className="text-2xl font-bold text-gray-800 flex items-center">
            Sipariş Detayı <span className="text-gray-400 font-normal text-lg ml-2">#{order.id}</span>
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1 space-y-4">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm space-y-4">
            <h3 className="font-semibold text-gray-900 border-b pb-2">Özet Bilgiler</h3>
            
            <div className="flex items-start space-x-3">
              <User className="w-5 h-5 text-gray-400 mt-0.5" />
              
              <div>
                <p className="text-sm text-gray-500">Müşteri</p>
                <p className="font-medium text-gray-900">{order.customerName}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
              
              <div>
                <p className="text-sm text-gray-500">Sipariş Tarihi</p>
                <p className="font-medium text-gray-900">{formatDate(order.orderDate)}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 pt-4 border-t">
              <CreditCard className="w-5 h-5 text-blue-500 mt-0.5" />
              
              <div>
                <p className="text-sm text-gray-500">Toplam Tutar</p>
                <p className="text-xl font-bold text-blue-600">{formatPrice(order.totalAmount)}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="bg-gray-50 px-5 py-3 border-b border-gray-200 flex items-center">
              <Package className="w-5 h-5 text-gray-500 mr-2" />
              
              <h3 className="font-semibold text-gray-700">Siparişteki Ürünler</h3>
            </div>
            
            <div className="divide-y divide-gray-100">
              {order.items.map((item) => (
                <div key={item.productId} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50 transition-colors">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.productName}</h4>
                    
                    <p className="text-sm text-gray-500 mt-1">
                      Birim Fiyat: {formatPrice(item.unitPrice)}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between sm:justify-end sm:w-1/2 gap-6">
                    <div className="text-center bg-gray-100 px-3 py-1 rounded-md">
                      <span className="text-xs text-gray-500 block">Adet</span>
                      
                      <span className="font-semibold text-gray-800">{item.quantity}</span>
                    </div>
                    
                    <div className="text-right">
                      <span className="text-xs text-gray-500 block">Ara Toplam</span>
                      
                      <span className="font-bold text-gray-900">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}