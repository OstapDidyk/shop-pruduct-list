import React, {useState} from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/hooks.ts';
import { setSortOption } from '../store/productsSlice';
import { type SortOption } from '../types/index.ts';
import styled  from 'styled-components';
import { Link } from 'react-router-dom';
import AddProductModal from '../components/AddProductModal.tsx';
import DeleteConfirmationModal from '../components/DeleteConfirmationModal.tsx';

const Container = styled.div`
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
`;

const Header = styled.header`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const ProductListItem = styled.li`
    display: flex;
    justify-content: space-between;
    align-items: center;
    border: 1px solid #ccc;
    margin: 10px 0;
    padding: 15px;
    border-radius: 4px;
`;

const Productlist: React.FC = () => {
   const { products, status, sortOption } = useAppSelector((state) => state.products);
   const dispatch = useAppDispatch();
   
   const [isAddModalOpen, setIsAddModalOpen] = useState(false);

   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
   const [productToDelete, setProductToDelete] = useState<{ id: number; name: string } | null>(null);

const sortOptions: { label: string; value: SortOption }[] = [
    { label: 'Name (A-Z) & Count (Default)', value: 'nameAsc' },
    { label: 'Name (Z-A)', value: 'nameDesc' },
    { label: 'Count (Ascending)', value: 'countAsc' },
    { label: 'Count (Descending)', value: 'countDesc' },
  ];

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    dispatch(setSortOption(e.target.value as SortOption));
  };

  const openDeleteModal = (id: number, name: string) => {
      setProductToDelete({ id, name });
      setIsDeleteModalOpen(true);
  }
  
  const closeDeleteModal = () => {
      setIsDeleteModalOpen(false);
      setProductToDelete(null);
  }

  if (status === 'loading') {
    return <Container>⏳ Завантаження продуктів...</Container>;
  }

  if (status === 'failed') {
    return <Container>❌ Помилка завантаження даних.</Container>;
  }

   return (
    <Container>
      <Header>
        <h2>📦 Product List ({products.length})</h2>
        <div>
          <label htmlFor="sort-select">Sort by: </label>
          <select id="sort-select" value={sortOption} onChange={handleSortChange}>
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button onClick={() => setIsAddModalOpen(true)} style={{ marginLeft: '15px', padding: '10px' }}>
            ➕ Add Product
          </button>
        </div>
      </Header>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {products.map((product) => (
          <ProductListItem key={product.id}>
            <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: '#333', fontWeight: 'bold' }}>
              {product.name} ({product.count} items) - {product.weight}
            </Link>
            <button 
                onClick={() => openDeleteModal(product.id, product.name)}
                style={{ backgroundColor: '#f44336', color: 'white', border: 'none', padding: '8px 12px', cursor: 'pointer' }}
            >
                🗑️ Delete
            </button>
          </ProductListItem>
        ))}
      </ul>
      
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
      
      {productToDelete && (
        <DeleteConfirmationModal
          isOpen={isDeleteModalOpen}
          onClose={closeDeleteModal}
          productId={productToDelete.id}
          productName={productToDelete.name}
        />
      )}
    </Container>
  );
};

export default Productlist;