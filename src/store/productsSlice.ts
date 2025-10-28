/* eslint-disable @typescript-eslint/no-unused-vars */
import { createSlice, createAsyncThunk} from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Product, SortOption } from "../types";
import axios from 'axios';

const API_URL = 'http://localhost:3001/products';

export interface ProductsState {
    products: Product[];
    status: 'idle' | 'loading' | 'succeeded' | 'failed';
    error: string | null;
    sortOption: SortOption;
}

const initialState: ProductsState = {
    products: [],
    status: 'idle',
    error: null,
    sortOption: 'nameAsc',
}

export const fetchProducts = createAsyncThunk<Product[]>(
    'products/fetchproducts',
    async (_, {rejectWithValue}) => {
        try{
            const response = await axios.get<Product[]>(API_URL);
            return response.data;
        }
        catch (error) {
            if (axios.isAxiosError(error)){
                return rejectWithValue(error.message);
            }
            return rejectWithValue('Failed to fetch products');
        }
    }
);

export const addProduct = createAsyncThunk<Product, Omit<Product, 'id'|'comments'>>(
    'products/addProduct',
    async (newProductData, {rejectWithValue}) =>{
        try{
            const productWithdaseComments = {...newProductData, comments: []};
            const response = await axios.post<Product>(API_URL, productWithdaseComments);
            return response.data;
        }
        catch (error) {
            return rejectWithValue('Failed to add product');
        }
    }
);

export const deleteProduct = createAsyncThunk<number, number>(
    'products/deleteProduct',
    async (productId, {rejectWithValue}) =>{
        try{
            await axios.delete(`${API_URL}/${productId}`);
            return productId;
        }
        catch (error) {
            return rejectWithValue('Failed to delete product');
        }
    }
);

export const updateProduct = createAsyncThunk<Product, Product>(
    'products/updateProduct',
    async (productData, {rejectWithValue}) =>{
        try{
            const response = await axios.put<Product>(`${API_URL}/${productData.id}`, productData);
            return response.data;
        } catch (error) {
            return rejectWithValue('Failed to update product');
        }
    }
);

const sortProducts = (products: Product[], sortOption: SortOption): Product[] => {
  const sorted = [...products];

  const baseSort = (a: Product, b: Product) => {
    const nameA = a.name || '';
    const nameB = b.name || '';
    const nameComparison = nameA.localeCompare(nameB);
    
    if (nameComparison !== 0) {
        return nameComparison;
    }
    
    return (a.count || 0) - (b.count || 0); 
  }

  switch (sortOption) {
    case 'nameAsc':
      sorted.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
      break;
    case 'nameDesc':
      sorted.sort((a, b) => (b.name || '').localeCompare(a.name || ''));
      break;
    case 'countAsc':
      sorted.sort((a, b) => (a.count || 0) - (b.count || 0));
      break;
    case 'countDesc':
      sorted.sort((a, b) => (b.count || 0) - (a.count || 0));
      break;
    default:
      sorted.sort(baseSort);
      break;
  }
  
  return sorted;
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setSortOption(state, action: PayloadAction<SortOption>) {
      state.sortOption = action.payload;
      state.products = sortProducts(state.products, state.sortOption);
    },
    applyCurrentSort(state) {
        state.products = sortProducts(state.products, state.sortOption);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.products = sortProducts(action.payload, state.sortOption);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(addProduct.fulfilled, (state, action) => {
        state.products.push(action.payload);
        state.products = sortProducts(state.products, state.sortOption);
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        const deletedId = action.payload;
        state.products = state.products.filter(product => product.id !== deletedId);
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        const updatedProduct = action.payload;
        const index = state.products.findIndex(p => p.id === updatedProduct.id);
        if (index !== -1) {
            state.products[index] = updatedProduct;
            state.products = sortProducts(state.products, state.sortOption);
        }});
  },
});

export const { setSortOption, applyCurrentSort } = productsSlice.actions;
export default productsSlice.reducer;