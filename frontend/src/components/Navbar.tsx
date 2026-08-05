import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Store, ShoppingCart, User, ClipboardList } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const location = useLocation();
  const { cartCount } = useCart();
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  return (
    <nav className="bg-white shadow-md relative z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-6">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Store className="text-white w-5 h-5" />
              </div>

              <span className="font-bold text-xl text-gray-800">MiniOrder</span>
            </Link>
            
            <Link to="/" className={`font-medium text-sm transition-colors ${location.pathname === '/' ? 'text-blue-600' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Ürünler
            </Link>
          </div>

          {/* Profile and Basket */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center space-x-1 text-gray-600 hover:text-gray-900 p-2 rounded-md hover:bg-gray-50 transition-colors"
              >
                <User className="w-5 h-5" />

                <span className="text-sm font-medium hidden sm:inline">Profil</span>
              </button>

              {isProfileOpen && (
                <>
                  <div className="fixed inset-0" onClick={() => setIsProfileOpen(false)}></div>

                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-50">
                    <Link 
                      to="/orders" 
                      onClick={() => setIsProfileOpen(false)}
                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-600"
                    >
                      <ClipboardList className="w-4 h-4 mr-2" />

                      Siparişlerim
                    </Link>
                  </div>
                </>
              )}
            </div>

            <Link 
              to="/cart"
              className="flex items-center space-x-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors relative"
            >
              <ShoppingCart className="w-5 h-5" />

              <span className="text-sm font-medium hidden sm:inline">Sepetim</span>
              
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}