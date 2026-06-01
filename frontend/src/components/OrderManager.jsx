import React, { useEffect, useState } from 'react';
import { orderApi, customerApi, productApi } from '../services/api';
import { useToast } from '../context/ToastContext';

const OrderManager = () => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // New Order Form State
  const [customerId, setCustomerId] = useState('');
  const [orderItems, setOrderItems] = useState([
    { product_id: '', quantity: 1, maxStock: 0, price: 0 }
  ]);
  const [errors, setErrors] = useState({});
  const { addToast } = useToast();

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ordersData, customersData, productsData] = await Promise.all([
        orderApi.getAll(),
        customerApi.getAll(),
        productApi.getAll(),
      ]);
      setOrders(ordersData);
      setCustomers(customersData);
      setProducts(productsData);
    } catch (err) {
      addToast(err.message || 'Failed to retrieve order listings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setCustomerId('');
    setOrderItems([{ product_id: '', quantity: 1, maxStock: 0, price: 0 }]);
    setErrors({});
    setModalOpen(true);
  };

  const handleOpenDetails = async (orderId) => {
    try {
      const orderDetails = await orderApi.getById(orderId);
      setSelectedOrder(orderDetails);
      setDetailsModalOpen(true);
    } catch (err) {
      addToast(err.message || 'Failed to retrieve order details', 'error');
    }
  };

  const handleAddItem = () => {
    setOrderItems((prev) => [...prev, { product_id: '', quantity: 1, maxStock: 0, price: 0 }]);
  };

  const handleRemoveItem = (index) => {
    if (orderItems.length === 1) return;
    setOrderItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    setOrderItems((prev) => {
      const updated = [...prev];
      if (field === 'product_id') {
        const prod = products.find((p) => p.id === parseInt(value));
        updated[index] = {
          ...updated[index],
          product_id: value,
          maxStock: prod ? prod.quantity_in_stock : 0,
          price: prod ? parseFloat(prod.price) : 0,
        };
      } else if (field === 'quantity') {
        updated[index] = {
          ...updated[index],
          quantity: parseInt(value) || 1,
        };
      }
      return updated;
    });
  };

  // Calculate estimated total for display
  const calculateEstimatedTotal = () => {
    return orderItems.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!customerId) newErrors.customerId = 'Please select a customer';

    const itemErrors = [];
    orderItems.forEach((item, idx) => {
      if (!item.product_id) {
        itemErrors[idx] = 'Select a product';
      } else if (item.quantity <= 0) {
        itemErrors[idx] = 'Qty must be > 0';
      } else if (item.quantity > item.maxStock) {
        itemErrors[idx] = `Stock is ${item.maxStock}`;
      }
    });

    if (itemErrors.some(Boolean)) {
      newErrors.items = itemErrors;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      customer_id: parseInt(customerId),
      items: orderItems.map((item) => ({
        product_id: parseInt(item.product_id),
        quantity: item.quantity,
      })),
    };

    try {
      await orderApi.create(payload);
      addToast('Order created successfully!', 'success');
      setModalOpen(false);
      fetchData();
    } catch (err) {
      addToast(err.message || 'Failed to place order', 'error');
    }
  };

  const handleCancelOrder = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this order? This will delete the order and restore product stock levels.')) return;
    try {
      await orderApi.delete(id);
      addToast('Order cancelled and stock restored successfully', 'success');
      fetchData();
    } catch (err) {
      addToast(err.message || 'Failed to cancel order', 'error');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Order Processing</h1>
          <p className="page-subtitle">Track receipts, inspect line items, and issue shipments</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={openCreateModal}
          disabled={customers.length === 0 || products.length === 0}
          title={customers.length === 0 || products.length === 0 ? "You need at least one customer and one product to create an order." : ""}
        >
          ➕ Create Order
        </button>
      </div>

      {(customers.length === 0 || products.length === 0) && !loading && (
        <div style={{ background: 'var(--warning-bg)', border: '1px solid var(--warning)', padding: '1rem', borderRadius: 'var(--radius-sm)', color: 'var(--warning)', marginBottom: '1.5rem' }}>
          ⚠️ <strong>Pre-requisites required:</strong> Please make sure you have added at least one product in the catalog and registered at least one customer before placing an order.
        </div>
      )}

      <div className="glass-card">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
            Retrieving orders...
          </div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            No orders processed yet. Click "Create Order" to create an invoice.
          </div>
        ) : (
          <div className="table-container">
            <table className="table-glass">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Products Purchased</th>
                  <th>Order Date</th>
                  <th>Total Revenue</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const itemCount = order.items.reduce((sum, i) => sum + i.quantity, 0);
                  const dateFormatted = new Date(order.created_at).toLocaleString();
                  return (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td style={{ fontWeight: 600 }}>{order.customer ? order.customer.full_name : `Customer ID: ${order.customer_id}`}</td>
                      <td>
                        <span className="badge badge-success">
                          {itemCount} item(s) ({order.items.length} unique)
                        </span>
                      </td>
                      <td>{dateFormatted}</td>
                      <td style={{ fontWeight: 700, color: 'var(--secondary)' }}>${Number(order.total_amount).toFixed(2)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-secondary btn-icon" title="View details" onClick={() => handleOpenDetails(order.id)}>
                            👁️
                          </button>
                          <button className="btn btn-danger btn-icon" title="Cancel/Delete Order" onClick={() => handleCancelOrder(order.id)}>
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Creation Modal */}
      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2 className="modal-title">➕ Create New Order</h2>
              <button className="modal-close" onClick={() => setModalOpen(false)}>&times;</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Select Customer</label>
                <select 
                  className="form-control"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                >
                  <option value="">-- Choose Customer --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.full_name} ({c.email})
                    </option>
                  ))}
                </select>
                {errors.customerId && <div className="invalid-feedback">{errors.customerId}</div>}
              </div>

              <div className="form-label">Order Items</div>
              <div className="order-builder-section">
                {orderItems.map((item, index) => (
                  <div key={index} className="order-item-row">
                    <div>
                      <select 
                        className="form-control"
                        value={item.product_id}
                        onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                      >
                        <option value="">-- Choose Product --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id} disabled={p.quantity_in_stock === 0}>
                            {p.name} (${Number(p.price).toFixed(2)}) - Stock: {p.quantity_in_stock}
                          </option>
                        ))}
                      </select>
                      {errors.items && errors.items[index] && (
                        <div className="invalid-feedback">{errors.items[index]}</div>
                      )}
                    </div>

                    <div>
                      <input 
                        type="number"
                        min="1"
                        placeholder="Qty"
                        className="form-control"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      />
                    </div>

                    <div>
                      <button 
                        type="button" 
                        className="btn btn-danger btn-icon" 
                        onClick={() => handleRemoveItem(index)}
                        disabled={orderItems.length === 1}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
                
                <button type="button" className="btn btn-secondary btn-icon" style={{ marginTop: '0.5rem' }} onClick={handleAddItem}>
                  ➕ Add Another Line Item
                </button>
              </div>

              <div className="order-total-preview">
                <span style={{ fontWeight: 600 }}>Estimated Total:</span>
                <span className="order-total-amount">${calculateEstimatedTotal().toFixed(2)}</span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem', textAlign: 'right' }}>
                Note: Total is verified & calculated by the backend before submission.
              </p>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details View Modal */}
      {detailsModalOpen && selectedOrder && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h2 className="modal-title">📄 Order Details (Invoice #{selectedOrder.id})</h2>
              <button className="modal-close" onClick={() => setDetailsModalOpen(false)}>&times;</button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div className="glass-card" style={{ padding: '1.25rem', border: '1px solid var(--card-border)' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: 'var(--white)' }}>Customer Information</h3>
                {selectedOrder.customer ? (
                  <div>
                    <p style={{ fontWeight: 600 }}>{selectedOrder.customer.full_name}</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{selectedOrder.customer.email}</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{selectedOrder.customer.phone_number}</p>
                  </div>
                ) : (
                  <p style={{ color: 'var(--text-secondary)' }}>Customer details unavailable (ID: {selectedOrder.customer_id})</p>
                )}
              </div>

              <div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', color: 'var(--white)' }}>Items Ordered</h3>
                <div className="table-container">
                  <table className="table-glass">
                    <thead>
                      <tr>
                        <th>Product Details</th>
                        <th>Price/Unit</th>
                        <th>Qty</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.items.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div style={{ fontWeight: 600 }}>{item.product ? item.product.name : 'Unknown Product'}</div>
                            {item.product && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}><code>{item.product.sku}</code></div>}
                          </td>
                          <td>${Number(item.price).toFixed(2)}</td>
                          <td>{item.quantity}</td>
                          <td style={{ fontWeight: 600, color: 'var(--white)' }}>
                            ${(Number(item.price) * item.quantity).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.03)', padding: '1rem 1.5rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--card-border)' }}>
                <span style={{ fontWeight: 600 }}>Grand Total:</span>
                <span style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--success)' }}>
                  ${Number(selectedOrder.total_amount).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDetailsModalOpen(false)}>
                Close Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManager;
