import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import axiosClient from '../api/axiosClient';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();

  const [cartItems, setCartItems] = useState(() => {
    try {
      const token = localStorage.getItem('shopmart_token');
      if (!token) return [];
      const saved = localStorage.getItem('shopmart_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [coupon, setCoupon] = useState(null);
  const [availablePromotions, setAvailablePromotions] = useState([]);
  const [promotionsLoading, setPromotionsLoading] = useState(false);
  const [deliveryPincode, setDeliveryPincode] = useState('201309');
  const [deliverySpeed, setDeliverySpeed] = useState('standard'); // 'standard' | 'express'

  // Fetch active promo codes for storefront customers
  const fetchPromotions = async () => {
    setPromotionsLoading(true);
    try {
      const res = await axiosClient.get('/promotions');
      if (res.success && Array.isArray(res.data)) {
        setAvailablePromotions(res.data);
      }
    } catch (e) {
      console.warn('Could not load promotions:', e);
    } finally {
      setPromotionsLoading(false);
    }
  };

  useEffect(() => {
    fetchPromotions();
  }, []);

  // If user is not logged in, cart must be empty and cleared from storage
  useEffect(() => {
    if (!user) {
      setCartItems([]);
      setCoupon(null);
      try {
        localStorage.removeItem('shopmart_cart');
      } catch (e) {}
    }
  }, [user]);

  // Persist only when user is authenticated
  useEffect(() => {
    if (user) {
      try {
        localStorage.setItem('shopmart_cart', JSON.stringify(cartItems));
      } catch (err) {
        console.error('Failed to save cart to localStorage', err);
      }
    }
  }, [cartItems, user]);

  const addToCart = (product, quantity = 1, variant = null) => {
    if (!user || !product) return false;
    setCartItems((prevItems) => {
      const variantId = variant?.id || null;
      const existingIndex = prevItems.findIndex(
        (item) => (item.productId === product._id || item.product?._id === product._id) && item.variantId === variantId
      );

      const unitPrice = Number(variant?.price || product.price) || 0;
      const unitMrp = Number(variant?.mrp || product.mrp) || unitPrice;
      const itemImage = variant?.image || (product.images && product.images[0]) || product.image || '';
      const itemSku = variant?.sku || product.sku || '';
      const maxStock = (product.stock !== undefined && product.stock !== null && Number(product.stock) > 0) ? Number(product.stock) : 99;
      const isMeter = product.unit === 'mtrs' || (product.storeCode || '').toUpperCase() === 'AF' || (product.productId || '').startsWith('AF-');
      const minQty = isMeter ? 0.5 : 1;
      const addQty = Math.round(Math.max(minQty, Math.min(Number(quantity) || minQty, maxStock)) * 100) / 100;

      if (existingIndex > -1) {
        const updated = [...prevItems];
        const newQty = Math.round(Math.min(updated[existingIndex].quantity + addQty, maxStock) * 100) / 100;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
        };
        return updated;
      } else {
        return [
          ...prevItems,
          {
            product,
            productId: product._id,
            variantId,
            variantName: variant?.name || '',
            name: product.name,
            price: unitPrice,
            mrp: unitMrp,
            sku: itemSku,
            image: itemImage,
            vendor: product.vendor,
            storeCode: product.storeCode,
            storeName: product.storeName,
            unit: isMeter ? 'mtrs' : 'pcs',
            quantity: addQty,
          },
        ];
      }
    });
    return true;
  };

  const updateQuantity = (productId, newQty, variantId = null) => {
    if (!user) return;
    const roundedQty = Math.round(Number(newQty) * 100) / 100;
    if (roundedQty <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.product._id === productId && item.variantId === variantId) {
          const maxStock = item.product.stock || 99;
          return { ...item, quantity: Math.round(Math.min(roundedQty, maxStock) * 100) / 100 };
        }
        return item;
      })
    );
  };

  const removeFromCart = (productId, variantId = null) => {
    if (!user) return;
    setCartItems((prev) =>
      prev.filter(
        (item) => !(item.product._id === productId && item.variantId === variantId)
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
    setCoupon(null);
    try {
      localStorage.removeItem('shopmart_cart');
    } catch (e) {}
  };

  const effectiveCartItems = user ? cartItems : [];

  // Calculations
  const subtotal = effectiveCartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const taxAmount = Math.round(subtotal * 0.18 * 100) / 100; // 18% GST

  // Shipping
  let shippingFee = subtotal >= 999 || effectiveCartItems.length === 0 ? 0 : 99;
  if (deliverySpeed === 'express' && effectiveCartItems.length > 0) {
    shippingFee += 99;
  }

  // Coupon discount computation
  let discountAmount = 0;
  if (coupon && subtotal >= (coupon.minPurchaseAmount || 0)) {
    const val = Number(coupon.discountValue) || 0;
    if (coupon.discountType === 'percentage' || coupon.discountType === 'category') {
      discountAmount = (subtotal * val) / 100;
      if (coupon.maxDiscountAmount && coupon.maxDiscountAmount > 0) {
        discountAmount = Math.min(discountAmount, Number(coupon.maxDiscountAmount));
      }
    } else if (coupon.discountType === 'fixed' || coupon.discountType === 'both_stores') {
      discountAmount = Math.min(subtotal, val);
    } else if (coupon.discountType === 'free_shipping') {
      discountAmount = 99; // Standard shipping waiver
    } else if (coupon.discountType === 'combo') {
      discountAmount = Math.max(0, subtotal - val);
      if (discountAmount === 0 && subtotal >= val) discountAmount = 500;
    } else {
      discountAmount = (subtotal * val) / 100;
    }
    discountAmount = Math.round(discountAmount * 100) / 100;
  }

  const totalAmount = Math.max(0, Math.round((subtotal + taxAmount + shippingFee - discountAmount) * 100) / 100);
  const totalItemCount = user ? effectiveCartItems.reduce((acc, item) => acc + item.quantity, 0) : 0;

  const applyCoupon = async (code) => {
    if (!user) return { success: false, message: 'Please sign in first' };
    if (!code || typeof code !== 'string' || !code.trim()) {
      return { success: false, message: 'Please enter a coupon code' };
    }

    const cleanCode = code.trim().toUpperCase();

    try {
      const res = await axiosClient.post('/promotions/validate', {
        code: cleanCode,
        subtotal,
        items: effectiveCartItems,
      });

      if (res.success && res.data && res.data.valid) {
        setCoupon({
          ...res.data.coupon,
          discountAmount: res.data.discountAmount,
        });
        return {
          success: true,
          message: res.message || `Coupon '${cleanCode}' applied successfully!`,
          discountAmount: res.data.discountAmount,
        };
      } else {
        return { success: false, message: res.message || 'Invalid coupon code' };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Invalid or expired coupon code';
      return { success: false, message: errMsg };
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems: effectiveCartItems,
        totalItemCount,
        subtotal,
        taxAmount,
        shippingFee,
        discountAmount,
        totalAmount,
        coupon,
        availablePromotions,
        promotionsLoading,
        fetchPromotions,
        deliveryPincode,
        deliverySpeed,
        setDeliveryPincode,
        setDeliverySpeed,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    return {
      cartItems: [],
      totalItemCount: 0,
      subtotal: 0,
      taxAmount: 0,
      shippingFee: 0,
      discountAmount: 0,
      totalAmount: 0,
      coupon: null,
      deliveryPincode: '201309',
      deliverySpeed: 'standard',
      setDeliveryPincode: () => {},
      setDeliverySpeed: () => {},
      addToCart: () => false,
      updateQuantity: () => {},
      removeFromCart: () => {},
      clearCart: () => {},
      applyCoupon: () => ({ success: false, message: 'Cart not initialized' }),
      removeCoupon: () => {},
    };
  }
  return context;
};
