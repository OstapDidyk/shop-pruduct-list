import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { useAppDispatch } from './hooks/hooks.ts'; 
import { fetchProducts } from './store/productsSlice';
import ProductListView from './pages/ProductListView';
import ProductView from './pages/ProductView'; 

const App: React.FC = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<ProductListView />} />
        {/* Використовуємо :productId для динамічної маршрутизації */}
        <Route path="/product/:productId" element={<ProductView />} />
        <Route path="*" element={<h1>404: Page Not Found</h1>} />
      </Routes>
    </div>
  );
};

export default App;