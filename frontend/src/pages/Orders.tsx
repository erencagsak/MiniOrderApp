// src/pages/Orders.tsx
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, ChevronRight, Calendar, User, Loader2, AlertCircle } from 'lucide-react';
import { orderService } from '../services/api';
import type { OrderResponse } from '../types';
import { formatPrice, formatDate } from '../utils/format';

export default function Orders() {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      
      setError(null);
      
      const data = await orderService.getOrders();
      
      const sortedData = data.sort((a, b) => 
        new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()
      );
      
      setOrders(sortedData);
    } 
    catch (err) {
      setError('Siparişler yüklenirken bir sorun oluştu. Lütfen bağlantınızı kontrol edin.');
    } 
    finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-3 border-b pb-4">
        <div className="p-2 bg-blue-100 rounded-lg">
          <ClipboardList className="w-6 h-6 text-blue-600" />
        </div>
        
        <h1 className="text-2xl font-bold text-gray-800">Sipariş Geçmişi</h1>
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-12 text-gray-500">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-2" />
          
          <p>Siparişleriniz yükleniyor...</p>
        </div>
      )}

      {error && !isLoading && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-start">
          <AlertCircle className="h-5 w-5 text-red-500 mr-2 mt-0.5" />
          
          <div>
            <h3 className="text-red-800 font-medium">Hata</h3>
            
            <p className="text-red-700 text-sm mt-1">{error}</p>
            
            <button 
              onClick={fetchOrders}
              className="mt-2 text-sm font-medium text-red-600 hover:text-red-500 underline"
            >
              Tekrar Dene
            </button>
          </div>
        </div>
      )}

      {!isLoading && !error && (
        <>
          {orders.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
              <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              
              <p className="text-gray-500 text-lg">Henüz hiç sipariş bulunmamaktadır.</p>
              
              <Link 
                to="/cart" 
                className="inline-block mt-4 text-blue-600 font-medium hover:underline"
              >
                Hemen bir sipariş oluşturun
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div 
                  key={order.id} 
                  className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <span className="font-mono bg-gray-100 px-2 py-1 rounded text-gray-700">
                        #{order.id}
                      </span>
                     
                      <span className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {formatDate(order.orderDate)}
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <User className="w-5 h-5 text-gray-400" />
                      
                      <span className="font-medium text-gray-900">{order.customerName}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-4 sm:pt-0">
                    <div className="text-right">
                      <p className="text-sm text-gray-500 mb-0.5">Toplam Tutar</p>
                      
                      <p className="text-lg font-bold text-blue-600">
                        {formatPrice(order.totalAmount)}
                      </p>
                    </div>
                    
                    <Link 
                      to={`/orders/${order.id}`}
                      className="flex items-center justify-center p-2 bg-gray-50 hover:bg-blue-50 text-gray-600 hover:text-blue-600 rounded-lg transition-colors border border-gray-200 hover:border-blue-200"
                    >
                      <span className="mr-1 text-sm font-medium sm:hidden">Detay</span>
                      
                      <ChevronRight className="w-5 h-5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}