/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '../hooks/hooks.ts';
import { updateProduct } from '../store/productsSlice'; 
import type { Comment, Product } from '../types';
import EditProductModal from '../components/EditproductModal.tsx'; 
import styled from 'styled-components';

const DetailContainer = styled.div`
  padding: 20px;
  max-width: 800px;
  margin: 0 auto;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #fff;
`;

const ProductInfoGrid = styled.div`
  display: flex;
  gap: 30px;
  margin-bottom: 20px;
  align-items: flex-start;
`;

const InfoBlock = styled.div`
  & p {
    margin: 5px 0;
    font-size: 1.1em;
  }
  & strong {
    font-weight: 600;
  }
`;

const CommentForm = styled.div`
    display: flex;
    margin-top: 15px;
    gap: 10px;
`;


const ProductDetail: React.FC = () => {
    const { productId } = useParams<{ productId: string }>();
    const productIdNumber = Number(productId);
    const dispatch = useAppDispatch();
    
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [newCommentText, setNewCommentText] = useState('');

    const { products, status } = useAppSelector(state => state.products);

    const product = useAppSelector(state => 
      state.products.products.find(p => p.id === productIdNumber)
    );

    if (isNaN(productIdNumber)) {
        return <DetailContainer>❌ Invalid Product ID.</DetailContainer>;
    }

    if (status === 'loading' || status === 'idle') {
      return <DetailContainer>⏳ Loading product details...</DetailContainer>;
    }

    if (!product) {
      return <DetailContainer>❌ Product not found.</DetailContainer>;
    }
    
    const handleEdit = () => setIsEditModalOpen(true);

    const handleAddComment = async () => {
        if (!newCommentText.trim()) return;

        const newCommentId = Date.now(); 
        const now = new Date();
        const dateString = `${now.getHours()}:${now.getMinutes()} ${now.getDate()}.${now.getMonth() + 1}.${now.getFullYear()}`;

        const newComment: Comment = {
            id: newCommentId,
            productId: product.id,
            description: newCommentText.trim(),
            date: dateString,
        };

        const updatedProduct: Product = {
            ...product,
            comments: [...product.comments, newComment], 
        };

        try {
            await dispatch(updateProduct(updatedProduct)).unwrap();
            setNewCommentText(''); 
        } catch (error) {
            alert("Failed to add comment.");
        }
    };

    const handleDeleteComment = async (commentId: number) => {
        const updatedProduct: Product = {
            ...product,
            comments: product.comments.filter(c => c.id !== commentId),
        };

        try {
            await dispatch(updateProduct(updatedProduct)).unwrap();
        } catch (error) {
            alert("Failed to delete comment.");
        }
    };

    return (
        <DetailContainer>
            <Link to="/" style={{ display: 'block', marginBottom: '20px', color: '#007bff', textDecoration: 'none' }}>
                ← Back to List
            </Link>

            <h1>{product.name}</h1>
            <button onClick={handleEdit} style={{ padding: '8px 15px', marginBottom: '20px' }}>
                ✏️ Edit Product
            </button>
            
            <ProductInfoGrid>
                <img 
                    src={product.imageUrl} 
                    alt={product.name} 
                    style={{ width: '250px', height: '250px', objectFit: 'cover', borderRadius: '4px' }} 
                />
                <InfoBlock>
                    <p>🔢 <strong>Count:</strong> {product.count}</p>
                    <p>⚖️ <strong>Weight:</strong> {product.weight}</p>
                    <p>📐 <strong>Size:</strong> {product.size.width}px x {product.size.height}px</p>
                    <p>🏷️ <strong>Product ID:</strong> {product.id}</p>
                </InfoBlock>
            </ProductInfoGrid>

            <hr style={{ margin: '30px 0' }} />

            <h3>💬 Comments ({product.comments.length})</h3>
            
            <CommentForm>
                <input
                    type="text"
                    placeholder="Add a new comment..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
                />
                <button onClick={handleAddComment} disabled={!newCommentText.trim()} style={{ padding: '8px 15px' }}>
                    Add
                </button>
            </CommentForm>

            <ul style={{ listStyle: 'disc', paddingLeft: '20px', marginTop: '15px' }}>
                {product.comments.map(comment => (
                    <li key={comment.id} style={{ marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span>
                            "{comment.description}" (on {comment.date})
                        </span>
                        <button 
                            onClick={() => handleDeleteComment(comment.id)}
                            style={{ background: 'none', border: 'none', color: 'red', cursor: 'pointer', marginLeft: '10px', fontSize: '1.2em' }}
                        >
                            &times;
                        </button>
                    </li>
                ))}
            </ul>
            
            <EditProductModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                product={product}
            />

        </DetailContainer>
    );
};

export default ProductDetail;