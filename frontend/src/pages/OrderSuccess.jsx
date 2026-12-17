
import { Link, useLocation } from "react-router-dom";
import {
  CheckCircle,
  Package,
  ShoppingBag,
  CreditCard,
  MapPin,
} from "lucide-react";
import "./OrderSuccess.css";

function OrderSuccess() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="order-success-page">
        <div className="success-card">
          <ShoppingBag size={55} />
          <h1>Order Details Unavailable</h1>
          <p className="success-message">
            Your order may have been placed, but its details
            are not available on this page.
          </p>
          <Link to="/" className="success-home-button">
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const address = order.shippingAddress || {};

  const paymentStatus = order.paymentStatus || "Pending";

  return (
    <div className="order-success-page">
      <div className="success-card">

        <div className="success-icon">
          <CheckCircle size={65} />
        </div>

        <p className="success-label">
          THIRANEX FASHION STORE
        </p>

        <h1>Thank You for Your Order!</h1>

        <p className="success-message">
          Your order has been placed successfully.
          We're excited to deliver your fashion favourites!
        </p>

        {/* ORDER DETAILS */}
        <div className="success-order-details">
          <p>ORDER ID</p>
          <strong className="success-order-id">
            {order._id}
          </strong>

          <div className="success-status">
            <Package size={19} />
            <span>
              Order Status: {order.orderStatus || "Processing"}
            </span>
          </div>

          <div className="success-status">
            <CreditCard size={19} />
            <span>
              Payment Method: {order.paymentMethod || "COD"}
            </span>
          </div>

          <div className="success-status">
            <CheckCircle size={19} />
            <span>
              Payment Status: {paymentStatus}
            </span>
          </div>

          <div className="success-total">
            <span>Order Total</span>
            <strong>
              ₹{Number(order.totalPrice || 0).toLocaleString("en-IN")}
            </strong>
          </div>
        </div>

        {/* ORDER ITEMS */}
        {order.orderItems?.length > 0 && (
          <div className="success-order-details">
            <h3>Items Ordered</h3>

            {order.orderItems.map((item, index) => (
              <div
                className="success-status"
                key={item.product || index}
              >
                <span>
                  {item.name} × {item.quantity}
                </span>

                <strong>
                  ₹{(
                    Number(item.price || 0) *
                    Number(item.quantity || 0)
                  ).toLocaleString("en-IN")}
                </strong>
              </div>
            ))}
          </div>
        )}

        {/* DELIVERY ADDRESS */}
        {address.fullName && (
          <div className="success-order-details">
            <h3>
              <MapPin size={19} />
              Delivery Address
            </h3>

            <p>{address.fullName}</p>
            <p>{address.phone}</p>
            <p>{address.address}</p>
            <p>
              {address.city}, {address.state} - {address.postalCode}
            </p>
          </div>
        )}

        <Link to="/" className="success-home-button">
          <ShoppingBag size={18} />
          Continue Shopping
        </Link>

      </div>
    </div>
  );
}

export default OrderSuccess;
