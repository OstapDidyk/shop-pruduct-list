import React, { useState } from 'react';
import Modal from './Modal';
import { useAppDispatch } from '../hooks/hooks.ts';
import { addProduct } from '../store/productsSlice';
import type { ProductSize } from '../types';
import styled from 'styled-components';

const initialFormData = {
  imageUrl: '',
  name: '',
  count: 0,
  width: 0,
  height: 0,
  weight: '',
};

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
`;

const FormGroup = styled.div`
  margin-bottom: 10px;
`;

const Label = styled.label`
  color: #d4d4d4ff;
  display: block;
  margin-bottom: 5px;
  font-weight: bold;
`;

const Input = styled.input`
  width: 100%;
  padding: 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
`;

const ErrorMessage = styled.p`
  color: red;
  font-size: 0.9em;
  margin-top: 5px;
`;

const ButtonGroup = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
`;

const AddProductModal: React.FC<AddProductModalProps> = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dispatch = useAppDispatch();

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Product name is required.';
    if (!formData.imageUrl.trim()) newErrors.imageUrl = 'Image URL is required.';
    if (formData.count <= 0) newErrors.count = 'Count must be greater than 0.';
    if (formData.width <= 0) newErrors.width = 'Width must be greater than 0.';
    if (formData.height <= 0) newErrors.height = 'Height must be greater than 0.';
    if (!formData.weight.trim()) newErrors.weight = 'Weight is required (e.g., 100g).';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      return; 
    }

    const newProduct = {
      imageUrl: formData.imageUrl,
      name: formData.name,
      count: formData.count,
      size: {
        width: formData.width,
        height: formData.height,
      } as ProductSize,
      weight: formData.weight,
      comments: [],
    };

    try {
      await dispatch(addProduct(newProduct)).unwrap();
      setFormData(initialFormData);
      setErrors({});
      onClose(); 
    } catch (error) {
      console.error("Failed to add product:", error);
      alert("Failed to add product. See console for details.");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h3>➕ Add New Product</h3>
      <form onSubmit={handleSubmit}>
        <FormGrid>
          <FormGroup>
            <Label htmlFor="name">Name</Label>
            <Input type="text" id="name" name="name" value={formData.name} onChange={handleChange} />
            {errors.name && <ErrorMessage>{errors.name}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <Label htmlFor="imageUrl">Image URL</Label>
            <Input type="text" id="imageUrl" name="imageUrl" value={formData.imageUrl} onChange={handleChange} />
            {errors.imageUrl && <ErrorMessage>{errors.imageUrl}</ErrorMessage>}
          </FormGroup>
          
          <FormGroup>
            <Label htmlFor="count">Count</Label>
            <Input type="number" id="count" name="count" value={formData.count} onChange={handleChange} min="1" />
            {errors.count && <ErrorMessage>{errors.count}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <Label htmlFor="weight">Weight (e.g., 200g)</Label>
            <Input type="text" id="weight" name="weight" value={formData.weight} onChange={handleChange} />
            {errors.weight && <ErrorMessage>{errors.weight}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <Label htmlFor="width">Width (px)</Label>
            <Input type="number" id="width" name="width" value={formData.width} onChange={handleChange} min="1" />
            {errors.width && <ErrorMessage>{errors.width}</ErrorMessage>}
          </FormGroup>

          <FormGroup>
            <Label htmlFor="height">Height (px)</Label>
            <Input type="number" id="height" name="height" value={formData.height} onChange={handleChange} min="1" />
            {errors.height && <ErrorMessage>{errors.height}</ErrorMessage>}
          </FormGroup>
        </FormGrid>

        <ButtonGroup>
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit">Confirm</button>
        </ButtonGroup>
      </form>
    </Modal>
  );
};

export default AddProductModal;