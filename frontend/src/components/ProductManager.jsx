import React, { useEffect, useState } from 'react';
import { productApi } from '../services/api';
import { useToast } from '../context/ToastContext';

const ProductManager = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    price: '',
    quantity_in_stock: '',
  });
  const [errors, setErrors] = useState({});
  const { addToast } = useToast();

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await productApi.getAll();
      setProducts(data);
    } catch (err) {
      addToast(err.message || 'Failed to retrieve products', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({ name: '', sku: '', price: '', quantity_in_stock: '0' });
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      price: product.price.toString(),
      quantity_in_stock: product.quantity_in_stock.toString(),
    });
    setErrors({});
    setModalOpen(true);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Product name is required';
    
    if (!formData.sku.trim()) {
      newErrors.sku = 'SKU code is required';
    }
    
    const priceNum = parseFloat(formData.price);
    if (isNaN(priceNum) || priceNum <= 0) {
      newErrors.price = 'Price must be a valid positive number';
    }
    
    const qtyNum = parseInt(formData.quantity_in_stock);
    if (isNaN(qtyNum) || qtyNum < 0) {
      newErrors.quantity_in_stock = 'Quantity cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      name: formData.name.trim(),
      sku: formData.sku.trim(),
      price: parseFloat(formData.price),
      quantity_in_stock: parseInt(formData.quantity_in_stock),
    };

    try {
      if (editingProduct) {
        await productApi.update(editingProduct.id, payload);
        addToast('Product updated successfully!', 'success');
      } else {
        await productApi.create(payload);
        addToast('Product added successfully!', 'success');
      }
      setModalOpen(false);
      fetchProducts();
    } catch (err) {
      addToast(err.message || 'Operation failed', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await productApi.delete(id);
      addToast('Product deleted successfully', 'success');
      fetchProducts();
    } catch (err) {
      addToast(err.message || 'Failed to delete product', 'error');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Product Catalog</h1>
          <p className="page-subtitle">Add, edit, and organize system stock units</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>
          ➕ Add Product
        </button>
      </div>

      <div className="glass-card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            Retrieving products...
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            No products found. Click "Add Product" to populate the catalog.
          </div>
        ) : (
          <div className="table-container">
            <table className="table-glass">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product Name</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock Level</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>#{product.id}</td>
                    <td style={{ fontWeight: 600 }}>{product.name}</td>
                    <td><code>{product.sku}</code></td>
                    <td>${Number(product.price).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${product.quantity_in_stock <= 5 ? (product.quantity_in_stock === 0 ? 'badge-danger' : 'badge-warning') : 'badge-success'}`}>
                        {product.quantity_in_stock <= 5 && <span className="pulse"></span>}
                        {product.quantity_in_stock} in stock
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-secondary btn-icon" title="Edit" onClick={() => openEditModal(product)}>
                          ✏️
                        </button>
                        <button className="btn btn-danger btn-icon" title="Delete" onClick={() => handleDelete(product.id)}>
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2 className="modal-title">{editingProduct ? '✏️ Edit Product' : '➕ Add New Product'}</h2>
              <button className="modal-close" onClick={() => setModalOpen(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Product Name</label>
                <input 
                  type="text" 
                  name="name" 
                  className="form-control"
                  placeholder="e.g. Wireless Mouse"
                  value={formData.name}
                  onChange={handleInputChange}
                />
                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">SKU / Code</label>
                <input 
                  type="text" 
                  name="sku" 
                  className="form-control"
                  placeholder="e.g. MOUSE-WIRELESS-001"
                  value={formData.sku}
                  onChange={handleInputChange}
                />
                {errors.sku && <div className="invalid-feedback">{errors.sku}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Unit Price ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  name="price" 
                  className="form-control"
                  placeholder="e.g. 29.99"
                  value={formData.price}
                  onChange={handleInputChange}
                />
                {errors.price && <div className="invalid-feedback">{errors.price}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Initial Quantity in Stock</label>
                <input 
                  type="number" 
                  name="quantity_in_stock" 
                  className="form-control"
                  placeholder="e.g. 100"
                  value={formData.quantity_in_stock}
                  onChange={handleInputChange}
                />
                {errors.quantity_in_stock && <div className="invalid-feedback">{errors.quantity_in_stock}</div>}
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductManager;
