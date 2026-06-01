from sqlalchemy.orm import Session
from fastapi import HTTPException, status
from app.models.order import Order
from app.models.order_item import OrderItem
from app.models.product import Product
from app.models.customer import Customer
from app.schemas.order import OrderCreate

def get_order(db: Session, order_id: int) -> Order:
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with id {order_id} not found"
        )
    return order

def get_orders(db: Session, skip: int = 0, limit: int = 100) -> list[Order]:
    return db.query(Order).order_by(Order.id.desc()).offset(skip).limit(limit).all()

def create_order(db: Session, order_in: OrderCreate) -> Order:
    # 1. Check if customer exists
    customer = db.query(Customer).filter(Customer.id == order_in.customer_id).first()
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with id {order_in.customer_id} not found"
        )
        
    try:
        # Create the Order object
        db_order = Order(
            customer_id=order_in.customer_id,
            total_amount=0.0
        )
        db.add(db_order)
        db.flush()  # Generate db_order.id
        
        calculated_total = 0.0
        
        # Deduct inventory and create order items
        for item in order_in.items:
            # pessimistic lock to prevent race conditions during concurrent orders
            product = db.query(Product).filter(Product.id == item.product_id).with_for_update().first()
            if not product:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Product with id {item.product_id} not found"
                )
                
            if product.quantity_in_stock < item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient inventory for product '{product.name}' (Requested: {item.quantity}, Available: {product.quantity_in_stock})"
                )
            
            # Reduce inventory
            product.quantity_in_stock -= item.quantity
            
            # Create OrderItem
            order_item = OrderItem(
                order_id=db_order.id,
                product_id=product.id,
                quantity=item.quantity,
                price=product.price
            )
            db.add(order_item)
            
            calculated_total += float(product.price) * item.quantity
            
        # Update order total amount
        db_order.total_amount = calculated_total
        
        db.commit()
        db.refresh(db_order)
        return db_order
        
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while creating the order: {str(e)}"
        )

def delete_order(db: Session, order_id: int) -> None:
    order = get_order(db, order_id)
    
    try:
        # Restore stock inventory when order is deleted/cancelled
        for item in order.items:
            product = db.query(Product).filter(Product.id == item.product_id).with_for_update().first()
            if product:
                product.quantity_in_stock += item.quantity
                
        db.delete(order)
        db.commit()
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while deleting the order: {str(e)}"
        )
