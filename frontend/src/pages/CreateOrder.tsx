import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Plus, Minus, Trash2, Loader2, ArrowRight, CheckCircle } from 'lucide-react';
import { orderService } from '../services/api';
import type { CreateOrderRequest } from '../types';
import { formatPrice } from '../utils/format';
import { useCart } from '../context/CartContext';

export default function CreateOrder() {
  const navigate = useNavigate();
  const { cart, addToCart, decreaseQuantity, removeFromCart, clearCart } = useCart();
  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [successOrderId, setSuccessOrderId] = useState<number | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const discountAmount = cart.reduce((sum, item) => {
    if (item.quantity >= 5) {
      return sum + (item.product.price * item.quantity * 0.10);
    }

    return sum;
  }, 0);
  const hasBulkDiscount = discountAmount > 0;
  const finalTotal = subtotal - discountAmount;

  const extractErrorMessage = (err: unknown): string => {
    if (!axios.isAxiosError(err)) return 'Beklenmeyen bir hata oluştu.';

    const data = err.response?.data;

    if (!data) return 'Sunucuya ulaşılamıyor veya bilinmeyen bir hata oluştu.';

    if (data.detail) return data.detail;

    if (data.errors && typeof data.errors === 'object') {
      return Object.values(data.errors).flat().join(' ');
    }

    return data.message || 'Sipariş oluşturulurken bir hata meydana geldi.';
  };

  const handleSubmitOrder = async () => {
    if (!firstName.trim() || !lastName.trim()) {
      setError('Lütfen adınızı ve soyadınızı eksiksiz giriniz.');
      
      return;
    }

    if (cart.length === 0) return;

    try {
      setIsSubmitting(true);
      setError(null);

      const orderData: CreateOrderRequest = {
        customerName: `${firstName.trim()} ${lastName.trim()}`,
        pricingType: hasBulkDiscount ? 'Bulk' : 'Retail',
        items: cart.map(item => ({
          productId: item.product.id,
          quantity: item.quantity
        }))
      };

      const response = await orderService.createOrder(orderData);

      clearCart();
      
      setSuccessOrderId(response.id);

      setTimeout(() => {
        navigate(`/orders/${response.id}`);
      }, 3000);
      
    } 
    catch (err: unknown) {
      setError(extractErrorMessage(err));

      setIsSubmitting(false);
    } 
  };

  if (successOrderId) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 bg-white rounded-xl shadow-sm border border-gray-200 mt-10 animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>

        <h2 className="text-3xl font-bold text-gray-800 mb-4">Siparişiniz Başarıyla Alındı!</h2>

        <p className="text-gray-500 mb-8 text-lg">
          Sipariş özetinize yönlendiriliyorsunuz, lütfen bekleyin...
        </p>

        <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto" />
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 bg-white rounded-xl shadow-sm border border-gray-200 mt-10">
        <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />

        <h2 className="text-2xl font-bold text-gray-800 mb-2">Sepetiniz Boş</h2>

        <p className="text-gray-500 mb-6">Sepetinizde henüz ürün bulunmuyor.</p>

        <Link to="/" className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors">
          Alışverişe Başla <ArrowRight className="w-4 h-4 ml-2" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800 flex items-center">
        <ShoppingCart className="w-6 h-6 mr-2 text-blue-600" /> Sepetim
      </h1>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm border border-red-100 flex items-start">
          <span className="font-semibold mr-2">Hata:</span> {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="divide-y divide-gray-100">
          {cart.map((item) => (
            <div key={item.product.id} className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1">
                <h3 className="font-bold text-gray-900">{item.product.name}</h3>
                
                <p className="text-sm text-gray-500">{formatPrice(item.product.price)} / adet</p>
              </div>
              
              <div className="flex items-center space-x-3 bg-gray-50 p-2 rounded-lg border border-gray-200">
                <button onClick={() => decreaseQuantity(item.product.id)} className="p-1.5 bg-white shadow-sm border rounded text-gray-600 hover:bg-gray-100 transition-colors">
                  <Minus className="w-4 h-4" />
                </button>

                <span className="w-6 text-center font-bold text-gray-800">{item.quantity}</span>

                <button 
                  onClick={() => addToCart(item.product)} 
                  disabled={item.quantity >= item.product.stockQuantity}
                  className="p-1.5 bg-white shadow-sm border rounded text-gray-600 hover:bg-gray-100 disabled:opacity-50 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>

                <div className="w-px h-6 bg-gray-300 mx-1"></div>
                
                <button onClick={() => removeFromCart(item.product.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gray-50 p-6 border-t border-gray-200 space-y-2">
          <div className="flex justify-between text-gray-600">
            <span>Ara Toplam</span>

            <span>{formatPrice(subtotal)}</span>
          </div>
          
          {hasBulkDiscount && (
            <div className="flex justify-between text-green-600 font-medium bg-green-50 p-2 rounded border border-green-100">
              <span>%10 Toplu Alım İndirimi (5+ Ürün)</span>
              
              <span>- {formatPrice(discountAmount)}</span>
            </div>
          )}

          <div className="flex justify-between items-end pt-4 border-t border-gray-200 mt-4">
            <span className="text-lg font-bold text-gray-800">Ödenecek Tutar</span>
            
            <div className="text-right">
              {hasBulkDiscount && (
                <span className="text-sm text-gray-400 line-through mr-2">
                  {formatPrice(subtotal)}
                </span>
              )}
              
              <span className="text-2xl font-black text-blue-700">
                {formatPrice(finalTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="font-bold text-gray-800 border-b pb-3 mb-4">Müşteri Bilgileri</h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Adınız</label>
            
            <input
              type="text"
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="Örn: Ahmet"
              value={firstName}
              onChange={(e) => { setFirstName(e.target.value); setError(null); }}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Soyadınız</label>
            
            <input
              type="text"
              className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
              placeholder="Örn: Yılmaz"
              value={lastName}
              onChange={(e) => { setLastName(e.target.value); setError(null); }}
            />
          </div>
        </div>
        
        <button
          onClick={handleSubmitOrder}
          disabled={isSubmitting}
          className="w-full flex items-center justify-center py-3.5 bg-blue-600 text-white rounded-lg font-bold text-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
        >
          {isSubmitting ? (
            <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Sipariş İşleniyor...</>
          ) : (
            'Siparişi Tamamla'
          )}
        </button>
      </div>
    </div>
  );
}