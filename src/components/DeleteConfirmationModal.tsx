import React from 'react';
import Modal from './Modal';
import { useAppDispatch } from '../hooks/hooks.ts';
import { deleteProduct } from '../store/productsSlice';
import styled from 'styled-components';

interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: number;
  productName: string;
}

const ButtonGroup = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
`;

const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({
  isOpen,
  onClose,
  productId,
  productName,
}) => {
  const dispatch = useAppDispatch();

  const handleDelete = async () => {
    try {
      await dispatch(deleteProduct(productId)).unwrap();
      onClose();
    } catch (error) {
      console.error("Failed to delete product:", error);
      alert("Failed to delete product. See console for details.");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h3>⚠️ Confirm Deletion</h3>
      <p>
        Are you sure you want to delete the product: **{productName}** (ID: {productId})?
        This action cannot be undone.
      </p>
      
      <ButtonGroup>
        <button type="button" onClick={onClose}>Cancel</button>
        <button type="button" onClick={handleDelete} style={{ backgroundColor: 'red', color: 'white' }}>
          Confirm Delete
        </button>
      </ButtonGroup>
    </Modal>
  );
};

export default DeleteConfirmationModal;