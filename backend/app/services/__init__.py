from app.services.product_service import get_product, get_products, create_product, update_product, delete_product
from app.services.customer_service import get_customer, get_customers, create_customer, delete_customer
from app.services.order_service import get_order, get_orders, create_order, delete_order

__all__ = [
    "get_product", "get_products", "create_product", "update_product", "delete_product",
    "get_customer", "get_customers", "create_customer", "delete_customer",
    "get_order", "get_orders", "create_order", "delete_order"
]
