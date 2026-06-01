import React, { useEffect, useState } from 'react';
import { productApi, customerApi, orderApi } from '../services/api';
import { useToast } from '../context/ToastContext';

const Dashboard = () => {
  const [metrics, setMetrics] = useState({
    productsCount: 0,
    customersCount: 0,
    ordersCount: 0,
    lowStockCount: 0,
  });
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [products, customers, orders] = await Promise.all([
        productApi.getAll(),
        customerApi.getAll(),
        orderApi.getAll(),
      ]);

      const lowStock = products.filter((p) => p.quantity_in_stock <= 5);

      setMetrics({
        productsCount: products.length,
        customersCount: customers.length,
        ordersCount: orders.length,
        lowStockCount: lowStock.length,
      });

      setLowStockProducts(lowStock);
    } catch (err) {
      addToast(err.message || 'Failed to fetch dashboard statistics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [addToast]);

  if (loading) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="pulse" style={{ width: '40px', height: '40px', color: 'var(--primary)' }}></div>
        <span style={{ marginLeft: '1rem', color: 'var(--text-secondary)' }}>Loading analytics...</span>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics Dashboard</h1>
          <p className="page-subtitle">Overview of inventory operations and metrics</p>
        </div>
        <button className="btn btn-primary" onClick={fetchDashboardData}>
          🔄 Refresh
        </button>
      </div>

      <div className="dashboard-grid">
        <div className="glass-card stat-products">
          <div className="card-stat-header">
            <span className="card-stat-title">Total Products</span>
            <span className="card-stat-icon">🏷️</span>
          </div>
          <span className="card-stat-value">{metrics.productsCount}</span>
        </div>

        <div className="glass-card stat-customers">
          <div className="card-stat-header">
            <span className="card-stat-title">Total Customers</span>
            <span className="card-stat-icon">👥</span>
          </div>
          <span className="card-stat-value">{metrics.customersCount}</span>
        </div>

        <div className="glass-card stat-orders">
          <div className="card-stat-header">
            <span className="card-stat-title">Total Orders</span>
            <span className="card-stat-icon">🛒</span>
          </div>
          <span className="card-stat-value">{metrics.ordersCount}</span>
        </div>

        <div className="glass-card stat-lowstock">
          <div className="card-stat-header">
            <span className="card-stat-title">Low Stock Alert</span>
            <span className="card-stat-icon">⚠️</span>
          </div>
          <span className="card-stat-value" style={{ color: metrics.lowStockCount > 0 ? 'var(--danger)' : 'inherit' }}>
            {metrics.lowStockCount}
          </span>
        </div>
      </div>

      <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1.25rem' }}>⚠️ Low Stock Items (&le; 5 units)</h2>
      
      <div className="glass-card">
        {lowStockProducts.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '1.5rem' }}>
            All product inventory levels are healthy! 🎉
          </p>
        ) : (
          <div className="table-container">
            <table className="table-glass">
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Product Name</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Quantity in Stock</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStockProducts.map((product) => (
                  <tr key={product.id} className="low-stock-highlight">
                    <td>#{product.id}</td>
                    <td style={{ fontWeight: 600 }}>{product.name}</td>
                    <td><code>{product.sku}</code></td>
                    <td>${Number(product.price).toFixed(2)}</td>
                    <td style={{ fontWeight: 700, color: product.quantity_in_stock === 0 ? 'var(--danger)' : 'var(--warning)' }}>
                      {product.quantity_in_stock}
                    </td>
                    <td>
                      <span className={`badge ${product.quantity_in_stock === 0 ? 'badge-danger' : 'badge-warning'}`}>
                        <span className="pulse"></span>
                        {product.quantity_in_stock === 0 ? 'Out of Stock' : 'Low Stock'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
