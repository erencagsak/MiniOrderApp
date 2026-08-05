import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <FileQuestion className="w-16 h-16 text-gray-400 mb-4" />
      
      <h1 className="text-3xl font-bold text-gray-800 mb-2">404 - Sayfa Bulunamadı</h1>
      
      <p className="text-gray-500 mb-6">Aradığınız sayfa mevcut değil veya taşınmış olabilir.</p>
      
      <Link to="/" className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
        Ana Sayfaya Dön
      </Link>
    </div>
  );
}