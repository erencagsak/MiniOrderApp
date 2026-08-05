// src/pages/Products.tsx
import { useState, useEffect } from 'react';
import { Search, AlertCircle, Loader2, Plus, Check } from 'lucide-react';
import { productService } from '../services/api';
import type { Product } from '../types';
import { formatPrice } from '../utils/format';
import { useCart } from '../context/CartContext';

export default function Products() {
  const { addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(searchTerm);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchProducts = async (search: string = '') => {
    try {
      setIsLoading(true);
      
      setError(null);
      
      const data = await productService.getProducts(search);
      
      setProducts(data);
    } 
    catch (err) {
      setError('Ürünler yüklenirken bir sorun oluştu.');
    } 
    finally {
      setIsLoading(false);
    }
  };

  const handleAddToCart = (product: Product) => {
    addToCart(product);
    
    setToastMessage(`${product.name} sepete eklendi!`);
    
    setTimeout(() => setToastMessage(null), 2500);
  };

  return (
    <div className="space-y-6 relative">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-green-600 text-white px-6 py-3 rounded-xl shadow-lg font-medium flex items-center animate-bounce">
          <Check className="w-5 h-5 mr-2" />
          
          {toastMessage}
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Ürünlerimiz</h1>
        
        <div className="relative w-full md:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          
          <input
            type="text"
            className="block w-full pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            placeholder="Ürün ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-12 text-gray-500">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-2" />
          
          <p>Ürünler aranıyor...</p>
        </div>
      )}

      {error && !isLoading && (
        <div className="bg-red-50 p-4 rounded-md flex items-start text-sm">
          <AlertCircle className="h-4 w-4 text-red-500 mr-2 mt-0.5" />
          
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {!isLoading && !error && (
        <>
          {products.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
              <p className="text-gray-500">Aramanıza uygun ürün bulunamadı.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {products.map((product) => (
                <div key={product.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                  <div className="p-3 flex-1 flex flex-col">
                    <div className="text-[10px] font-semibold text-gray-400 mb-1">
                      KOD: {product.stockCode}
                    </div>
                    
                    <h3 className="text-sm font-bold text-gray-800 mb-1 line-clamp-2 min-h-[2.5rem]">
                      {product.name}
                    </h3>
                    
                    <div className="mt-auto pt-2 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-base font-black text-blue-700">
                        {formatPrice(product.price)}
                      </span>
                      
                      <span className="text-[10px] font-medium text-gray-500">
                        Stok: {product.stockQuantity}
                      </span>
                    </div>
                  </div>
                  
                  <div className="px-3 pb-3">
                    <button 
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stockQuantity === 0}
                      className={`w-full flex items-center justify-center space-x-1 py-1.5 rounded-md text-sm font-medium transition-colors ${
                        product.stockQuantity > 0 
                          ? 'bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white' 
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      {product.stockQuantity > 0 ? (
                        <><Plus className="w-4 h-4" /> <span>Ekle</span></>
                      ) : (
                        <span>Tükendi</span>
                      )}
                    </button>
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