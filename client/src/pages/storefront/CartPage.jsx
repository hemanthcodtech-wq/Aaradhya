import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2,
  ArrowRight,
  ShieldCheck,
  ShoppingBag,
  Tag,
  CheckCircle,
  AlertCircle,
  Truck,
  Store,
  Layers,
  Sparkles,
  Lock,
  Copy,
  Check,
  Gift,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const CartPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    cartItems,
    totalItemCount,
    subtotal,
    taxAmount,
    shippingFee,
    discountAmount,
    totalAmount,
    coupon,
    availablePromotions = [],
    promotionsLoading,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);
  const [showOffers, setShowOffers] = useState(true);

  const handleApplyCoupon = async (e, customCode = null) => {
    if (e && e.preventDefault) e.preventDefault();
    const targetCode = customCode || couponInput;
    if (!targetCode || !targetCode.trim()) return;

    setApplyingCoupon(true);
    setCouponMessage(null);
    const res = await applyCoupon(targetCode);
    setCouponMessage(res);
    setApplyingCoupon(false);
    if (res.success) {
      setCouponInput('');
    }
  };

  const handleCopyCode = (code) => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(code);
    }
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Enforce sign in to access cart
  if (!user) {
    return (
      <div className="container py-5 text-center" style={{ minHeight: '62vh' }}>
        <div
          className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
          style={{ width: '84px', height: '84px', backgroundColor: '#FFF0F5', color: '#E90064' }}
        >
          <Lock size={40} />
        </div>
        <h4 className="fw-bolder text-dark mb-2">Sign in to Access Your Aaradhya Bag</h4>
        <p className="text-secondary small mb-4 mx-auto" style={{ maxWidth: '440px' }}>
          Please sign in to your Aaradhya account to view your bag, access saved items, and proceed to checkout.
        </p>
        <div className="d-flex justify-content-center gap-2">
          <Link
            to="/login"
            state={{ message: 'Please sign in to access your Bag.', returnUrl: '/cart' }}
            className="btn rounded-pill px-4 py-2 text-white fw-bold shadow-sm"
            style={{ backgroundColor: '#E90064', borderColor: '#E90064' }}
          >
            Sign In Now
          </Link>
          <Link
            to="/products"
            className="btn btn-outline-dark rounded-pill px-4 py-2 fw-semibold small"
          >
            Explore Catalog
          </Link>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container py-5 text-center">
        <div
          className="rounded-circle d-flex align-items-center justify-content-center mx-auto mb-3"
          style={{ width: '80px', height: '80px', backgroundColor: '#F0E7ED', color: '#E90064' }}
        >
          <ShoppingBag size={40} />
        </div>
        <h4 className="fw-bold">Your Aaradhya Bag is Empty</h4>
        <p className="text-muted small mb-4">
          Discover handpicked Pure Silks and premium unstitched Fabrics ready for your festive wardrobe.
        </p>
        <Link
          to="/products"
          className="btn btn-primary px-4 py-2.5 rounded-pill text-white fw-bold shadow-sm"
          style={{ backgroundColor: '#E90064', borderColor: '#E90064' }}
        >
          Explore Aaradhya Collections
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      {/* Title */}
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div>
          <h3 className="fw-bolder mb-1" style={{ color: '#17233B' }}>
            Shopping Bag ({totalItemCount} {totalItemCount === 1 ? 'Item' : 'Items'})
          </h3>
          <p className="text-muted small mb-0">
            Aaradhya centralized bag with direct artisan dispatch across India.
          </p>
        </div>
        <button
          className="btn btn-link btn-sm text-danger text-decoration-none p-0 small fw-semibold"
          onClick={clearCart}
        >
          Clear All
        </button>
      </div>

      <div className="row g-4">
        {/* Left Column: Cart Items */}
        <div className="col-lg-8">
          <div className="card card-modern p-3 mb-3 border shadow-sm">
            <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-3">
              <span className="fw-bold small text-dark">Bag Items ({cartItems.length})</span>
              <small className="text-muted" style={{ fontSize: '0.72rem' }}>
                100% Handloom Authenticity Guaranteed
              </small>
            </div>

            <div className="d-flex flex-column gap-3">
              {cartItems.map((item, index) => (
                <div
                  key={`${item.product._id}_${item.variantId || index}`}
                  className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 p-3 rounded-3 border bg-light bg-opacity-50"
                >
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={item.image || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=120'}
                      alt={item.name}
                      style={{ width: '70px', height: '70px', objectFit: 'cover', borderRadius: '8px' }}
                    />
                    <div>
                      <Link
                        to={`/product/${item.product.slug || item.product._id}`}
                        className="fw-bold text-dark text-decoration-none small line-clamp-1"
                        style={{ maxWidth: '280px' }}
                      >
                        {item.name}
                      </Link>
                      <div className="d-flex align-items-center gap-1.5 mt-0.5">
                        <span className="badge bg-light text-muted border" style={{ fontSize: '0.62rem' }}>
                          {item.product?.productId || 'AR-000001'}
                        </span>
                        {item.variantName && (
                          <span className="badge bg-secondary text-white" style={{ fontSize: '0.65rem' }}>
                            Size: {item.variantName}
                          </span>
                        )}
                      </div>
                      <div className="fw-bold fs-6 mt-1" style={{ color: '#E90064' }}>
                        ₹{item.price?.toLocaleString()}
                        {item.mrp > item.price && (
                          <span className="text-muted text-decoration-line-through small ms-2 fw-normal">
                            ₹{item.mrp?.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quantity Controls & Delete */}
                  <div className="d-flex align-items-center justify-content-between gap-3 mt-2 mt-sm-0">
                    {(() => {
                      const isMeter = item.unit === 'mtrs' || (item.storeCode || '').toUpperCase() === 'AF' || (item.product?.productId || '').startsWith('AF-');
                      const step = isMeter ? 0.5 : 1;
                      return (
                        <div className="input-group input-group-sm" style={{ width: isMeter ? '130px' : '105px' }}>
                          <button
                            className="btn btn-outline-secondary"
                            onClick={() => updateQuantity(item.product._id, item.quantity - step, item.variantId)}
                          >
                            -
                          </button>
                          <input
                            type="text"
                            className="form-control text-center fw-bold"
                            value={isMeter ? `${item.quantity} m` : item.quantity}
                            readOnly
                          />
                          <button
                            className="btn btn-outline-secondary"
                            onClick={() => updateQuantity(item.product._id, item.quantity + step, item.variantId)}
                          >
                            +
                          </button>
                        </div>
                      );
                    })()}

                    <div className="fw-bold text-dark text-end" style={{ minWidth: '80px' }}>
                      ₹{(item.price * item.quantity).toLocaleString()}
                    </div>

                    <button
                      className="btn btn-light btn-sm text-danger border-0"
                      onClick={() => removeFromCart(item.product._id, item.variantId)}
                      title="Remove"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery notice */}
          <div className="alert alert-success d-flex align-items-center gap-2 py-2 px-3 small border-0 shadow-sm">
            <Truck size={18} />
            <span>
              {subtotal >= 999
                ? 'Yay! Your order qualifies for FREE Express Shipping across India.'
                : `Add ₹${(999 - subtotal).toLocaleString()} more to your bag to enjoy FREE Shipping!`}
            </span>
          </div>
        </div>

        {/* Right Column: Order Summary & Coupon */}
        <div className="col-lg-4">
          <div className="card card-modern p-4 mb-3 border shadow-sm">
            <h5 className="fw-bold mb-3 border-bottom pb-2 text-dark">Order Summary</h5>

            {/* Coupon Code Input & Available Offers */}
            <div className="mb-4">
              <label className="fw-semibold small text-muted mb-1 d-flex align-items-center justify-content-between">
                <span className="d-flex align-items-center gap-1">
                  <Tag size={14} /> Promotional Coupon
                </span>
                {availablePromotions.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-link p-0 text-decoration-none small text-primary"
                    style={{ fontSize: '0.74rem' }}
                    onClick={() => setShowOffers(!showOffers)}
                  >
                    {showOffers ? 'Hide Offers' : `View Offers (${availablePromotions.length})`}
                  </button>
                )}
              </label>

              {coupon ? (
                <div className="d-flex align-items-center justify-content-between p-2.5 rounded-3 bg-success bg-opacity-10 border border-success mb-2">
                  <div className="d-flex align-items-center gap-2">
                    <CheckCircle size={18} className="text-success" />
                    <div>
                      <span className="fw-bold text-success small">{coupon.code}</span>
                      <span className="text-dark small ms-2 fw-semibold">-₹{discountAmount.toLocaleString('en-IN')}</span>
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                        {coupon.description || 'Promotional coupon active'}
                      </div>
                    </div>
                  </div>
                  <button
                    className="btn btn-sm btn-outline-danger py-0 px-2 small fw-bold"
                    style={{ fontSize: '0.72rem' }}
                    onClick={removeCoupon}
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={(e) => handleApplyCoupon(e)} className="d-flex gap-2 mb-2">
                  <input
                    type="text"
                    className="form-control form-control-sm text-uppercase fw-semibold"
                    placeholder="Enter Coupon (e.g. SILK10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    disabled={applyingCoupon}
                  />
                  <button
                    type="submit"
                    className="btn btn-sm px-3 text-white fw-bold d-flex align-items-center gap-1"
                    style={{ backgroundColor: '#E90064', borderColor: '#E90064', minWidth: '78px' }}
                    disabled={applyingCoupon || !couponInput.trim()}
                  >
                    {applyingCoupon ? (
                      <span className="spinner-border spinner-border-sm" role="status" />
                    ) : (
                      'Apply'
                    )}
                  </button>
                </form>
              )}

              {couponMessage && (
                <div
                  className={`p-2 rounded-2 small mb-2 d-flex align-items-center gap-1.5 ${
                    couponMessage.success
                      ? 'bg-success bg-opacity-10 text-success border border-success'
                      : 'bg-danger bg-opacity-10 text-danger border border-danger'
                  }`}
                  style={{ fontSize: '0.76rem' }}
                >
                  {couponMessage.success ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                  <span>{couponMessage.message}</span>
                </div>
              )}

              {/* Real Active Offers from Admin Promotions */}
              {showOffers && availablePromotions.length > 0 && (
                <div className="mt-3 pt-2 border-top">
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="small fw-bold text-dark d-flex align-items-center gap-1" style={{ fontSize: '0.78rem' }}>
                      <Gift size={13} className="text-primary" /> Active Offers for You
                    </span>
                    <span className="badge bg-light text-muted border" style={{ fontSize: '0.66rem' }}>
                      {availablePromotions.length} Available
                    </span>
                  </div>

                  <div className="d-flex flex-column gap-2" style={{ maxHeight: '230px', overflowY: 'auto' }}>
                    {availablePromotions.map((p) => {
                      const isCurrentlyApplied = coupon && coupon.code === p.code;
                      const isEligible = subtotal >= (p.minPurchaseAmount || 0);

                      return (
                        <div
                          key={p._id || p.code}
                          className={`p-2 rounded-2 border transition-all ${
                            isCurrentlyApplied
                              ? 'bg-success bg-opacity-10 border-success'
                              : 'bg-light bg-opacity-50'
                          }`}
                          style={{ fontSize: '0.74rem' }}
                        >
                          <div className="d-flex align-items-center justify-content-between">
                            <div className="d-flex align-items-center gap-1.5">
                              <span
                                className="badge bg-white text-dark border px-2 py-1 fw-bold text-uppercase d-flex align-items-center gap-1 cursor-pointer"
                                title="Click to copy code"
                                onClick={() => handleCopyCode(p.code)}
                                style={{ letterSpacing: '0.5px' }}
                              >
                                {p.code}
                                {copiedCode === p.code ? (
                                  <Check size={11} className="text-success" />
                                ) : (
                                  <Copy size={11} className="text-muted" />
                                )}
                              </span>
                              <span
                                className="badge rounded-pill text-white fw-bold"
                                style={{ backgroundColor: '#E90064', fontSize: '0.64rem' }}
                              >
                                {p.badgeText}
                              </span>
                            </div>

                            {isCurrentlyApplied ? (
                              <span className="badge bg-success text-white py-1 px-2 d-flex align-items-center gap-1">
                                <Check size={11} /> Applied
                              </span>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-dark py-0.5 px-2 fw-bold"
                                style={{ fontSize: '0.7rem' }}
                                disabled={applyingCoupon}
                                onClick={() => handleApplyCoupon(null, p.code)}
                              >
                                Apply
                              </button>
                            )}
                          </div>

                          <div className="text-secondary mt-1 text-truncate" title={p.description}>
                            {p.description || p.name}
                          </div>

                          <div className="d-flex align-items-center justify-content-between mt-1 text-muted" style={{ fontSize: '0.68rem' }}>
                            <span>
                              {p.minPurchaseAmount > 0 ? `Min Cart: ₹${p.minPurchaseAmount.toLocaleString('en-IN')}` : 'No Min Cart'}
                            </span>
                            {p.applicableStores && p.applicableStores !== 'both' && (
                              <span className="badge bg-secondary bg-opacity-25 text-dark" style={{ fontSize: '0.62rem' }}>
                                {p.applicableStores === 'AS' ? 'Aaradhya Silks' : 'Aaradhya Fabrics'}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Price Calculations */}
            <div className="d-flex flex-column gap-2 border-bottom pb-3 mb-3 small">
              <div className="d-flex justify-content-between">
                <span className="text-muted">Subtotal ({totalItemCount} items)</span>
                <span className="fw-semibold">₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Apparel GST (5% inclusive)</span>
                <span className="fw-semibold">₹{taxAmount.toLocaleString()}</span>
              </div>
              <div className="d-flex justify-content-between">
                <span className="text-muted">Shipping Fee</span>
                <span className="fw-semibold">
                  {shippingFee === 0 ? <span className="text-success fw-bold">FREE</span> : `₹${shippingFee}`}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="d-flex justify-content-between text-success">
                  <span>Coupon Discount</span>
                  <span className="fw-bold">-₹{discountAmount.toLocaleString()}</span>
                </div>
              )}
            </div>

            {/* Total Payable */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <span className="fs-5 fw-bold text-dark">Total Amount</span>
              <span className="fs-4 fw-bolder" style={{ color: '#E90064' }}>
                ₹{totalAmount.toLocaleString()}
              </span>
            </div>

            <button
              className="btn w-100 py-3 fw-bold d-flex align-items-center justify-content-center gap-2 shadow-sm text-white"
              style={{ backgroundColor: '#E90064', borderColor: '#E90064', borderRadius: '50px' }}
              onClick={() => {
                if (!user) {
                  navigate('/login', {
                    state: {
                      message: 'Please sign in to proceed to checkout.',
                      returnUrl: '/cart',
                    },
                  });
                  return;
                }
                navigate('/checkout');
              }}
            >
              Proceed to Secure Checkout <ArrowRight size={18} />
            </button>

            <div className="d-flex align-items-center justify-content-center gap-2 text-muted small mt-3">
              <ShieldCheck size={16} className="text-success" />
              <span>Razorpay 256-bit Encrypted Unified Checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;