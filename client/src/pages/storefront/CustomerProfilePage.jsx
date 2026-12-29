import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Plus, ShieldCheck, Check, Package, ShoppingBag, Truck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import axiosClient from '../../api/axiosClient';

const CustomerProfilePage = () => {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [newAddr, setNewAddr] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false,
  });

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await axiosClient.put('/auth/profile', { name, phone });
      if (res.success) {
        setUser(res.data.user);
        setMessage('Profile details updated successfully');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      alert(`Error updating profile: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const res = await axiosClient.post('/auth/address', newAddr);
      if (res.success) {
        setAddresses(res.data.addresses);
        setShowAddressModal(false);
        setNewAddr({
          fullName: user?.name || '',
          phone: user?.phone || '',
          addressLine1: '',
          addressLine2: '',
          city: '',
          state: '',
          pincode: '',
          isDefault: false,
        });
      }
    } catch (err) {
      alert(`Failed to add address: ${err.message}`);
    }
  };

  const initials = (user?.name || 'A')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="bg-light min-vh-100 pb-5">
      {/* Top Profile Header Banner */}
      <div
        className="py-4 py-md-5 text-white mb-4"
        style={{ background: 'linear-gradient(135deg, #17233B 0%, #243456 60%, #E90064 100%)' }}
      >
        <div className="container">
          <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center justify-content-between gap-3">
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle d-flex align-items-center justify-content-center fw-bolder shadow-sm flex-shrink-0"
                style={{
                  width: '64px',
                  height: '64px',
                  backgroundColor: '#FFFFFF',
                  color: '#E90064',
                  fontSize: '1.35rem',
                  border: '3px solid rgba(255,255,255,0.35)',
                }}
              >
                {initials}
              </div>
              <div>
                <span className="badge rounded-pill px-2.5 py-1 mb-1 fw-semibold" style={{ backgroundColor: 'rgba(255,255,255,0.16)', fontSize: '0.7rem' }}>
                  <ShieldCheck size={12} className="me-1" /> Aaradhya Member
                </span>
                <h3 className="fw-bolder mb-0">{user?.name || 'My Account'}</h3>
                <div className="small opacity-75">{user?.email}</div>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <Link
                to="/customer/orders"
                className="btn btn-sm bg-white text-dark fw-semibold rounded-pill px-3 py-1.5 d-inline-flex align-items-center gap-1.5 shadow-sm"
              >
                <Package size={14} style={{ color: '#E90064' }} /> My Orders
              </Link>
              <Link
                to="/orders/track"
                className="btn btn-sm btn-outline-light fw-semibold rounded-pill px-3 py-1.5 d-inline-flex align-items-center gap-1.5"
              >
                <Truck size={14} /> Track Order
              </Link>
              <Link
                to="/cart"
                className="btn btn-sm btn-outline-light fw-semibold rounded-pill px-3 py-1.5 d-inline-flex align-items-center gap-1.5"
              >
                <ShoppingBag size={14} /> My Bag
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="row g-4">
          {/* Left Column: Personal details */}
          <div className="col-12 col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
              <div className="d-flex align-items-center gap-2 border-bottom pb-3 mb-3">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center"
                  style={{ width: '36px', height: '36px', backgroundColor: '#FFF0F5', color: '#E90064' }}
                >
                  <User size={18} />
                </div>
                <div>
                  <h5 className="fw-bold mb-0 text-dark">Personal Information</h5>
                  <small className="text-muted">Manage your name and contact number</small>
                </div>
              </div>

              {message && (
                <div className="alert alert-success py-2 small d-flex align-items-center gap-1.5 rounded-3">
                  <Check size={15} /> {message}
                </div>
              )}

              <form onSubmit={handleProfileSave}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Full Name</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0"><User size={16} className="text-muted" /></span>
                    <input
                      type="text"
                      className="form-control border-start-0"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Email Address</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0"><Mail size={16} className="text-muted" /></span>
                    <input
                      type="email"
                      className="form-control bg-light border-start-0"
                      value={user?.email || ''}
                      disabled
                    />
                  </div>
                  <small className="text-muted" style={{ fontSize: '0.72rem' }}>Email cannot be altered.</small>
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold text-dark">Phone Number</label>
                  <div className="input-group">
                    <span className="input-group-text bg-light border-end-0"><Phone size={16} className="text-muted" /></span>
                    <input
                      type="text"
                      className="form-control border-start-0"
                      placeholder="e.g. 9876543210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn w-100 py-2.5 fw-bold text-white rounded-pill shadow-sm"
                  style={{ backgroundColor: '#E90064', borderColor: '#E90064' }}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Saved Delivery Addresses */}
          <div className="col-12 col-lg-7">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white h-100">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 border-bottom pb-3 mb-3">
                <div className="d-flex align-items-center gap-2">
                  <div
                    className="rounded-circle d-flex align-items-center justify-content-center"
                    style={{ width: '36px', height: '36px', backgroundColor: '#EFF6FF', color: '#087CE5' }}
                  >
                    <MapPin size={18} />
                  </div>
                  <div>
                    <h5 className="fw-bold mb-0 text-dark">Delivery Addresses</h5>
                    <small className="text-muted">Saved shipping locations for faster checkout</small>
                  </div>
                </div>
                <button
                  className="btn btn-sm text-white fw-semibold rounded-pill px-3 py-1.5 d-flex align-items-center gap-1 shadow-sm"
                  style={{ backgroundColor: '#E90064' }}
                  onClick={() => setShowAddressModal(true)}
                >
                  <Plus size={16} /> Add Address
                </button>
              </div>

              {addresses.length === 0 ? (
                <div className="text-center py-5 px-3 rounded-4 border border-dashed bg-light bg-opacity-50">
                  <MapPin size={32} className="text-muted mb-2 opacity-50" />
                  <h6 className="fw-bold text-dark mb-1">No delivery addresses saved yet</h6>
                  <p className="text-muted small mb-3">Add your home or office address for 1-click checkout.</p>
                  <button
                    className="btn btn-sm btn-outline-dark rounded-pill px-3 fw-semibold"
                    onClick={() => setShowAddressModal(true)}
                  >
                    + Add Your First Address
                  </button>
                </div>
              ) : (
                <div className="row g-3">
                  {addresses.map((addr, idx) => (
                    <div key={idx} className="col-12 col-md-6">
                      <div
                        className="p-3 rounded-3 border h-100 bg-white shadow-xs"
                        style={{ borderColor: addr.isDefault ? '#E90064' : '#E2E8F0' }}
                      >
                        <div className="d-flex justify-content-between align-items-center mb-1.5">
                          <span className="fw-bold text-dark small">{addr.fullName}</span>
                          {addr.isDefault && (
                            <span className="badge rounded-pill text-white" style={{ backgroundColor: '#E90064', fontSize: '0.65rem' }}>
                              Default
                            </span>
                          )}
                        </div>
                        <div className="text-secondary small fw-medium mb-1">{addr.phone}</div>
                        <div className="text-muted small" style={{ lineHeight: 1.45 }}>
                          {addr.addressLine1}, {addr.addressLine2 && `${addr.addressLine2}, `}
                          {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      {showAddressModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.55)', backdropFilter: 'blur(3px)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4 p-3">
              <div className="modal-header border-0 pb-1">
                <h5 className="modal-title fw-bold text-dark">Add Delivery Address</h5>
                <button type="button" className="btn-close" onClick={() => setShowAddressModal(false)}></button>
              </div>
              <form onSubmit={handleAddAddress} className="p-2">
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Recipient Full Name *</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    required
                    value={newAddr.fullName}
                    onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Phone Number *</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    required
                    value={newAddr.phone}
                    onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                  />
                </div>
                <div className="mb-2">
                  <label className="form-label small fw-semibold">Flat / House no. / Street *</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    required
                    value={newAddr.addressLine1}
                    onChange={(e) => setNewAddr({ ...newAddr, addressLine1: e.target.value })}
                  />
                </div>
                <div className="row g-2 mb-3">
                  <div className="col-12 col-sm-4">
                    <label className="form-label small fw-semibold">City *</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      required
                      value={newAddr.city}
                      onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                    />
                  </div>
                  <div className="col-6 col-sm-4">
                    <label className="form-label small fw-semibold">State *</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      required
                      value={newAddr.state}
                      onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                    />
                  </div>
                  <div className="col-6 col-sm-4">
                    <label className="form-label small fw-semibold">Pincode *</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      required
                      value={newAddr.pincode}
                      onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                    />
                  </div>
                </div>
                <div className="d-flex justify-content-end gap-2">
                  <button type="button" className="btn btn-light btn-sm rounded-pill px-3" onClick={() => setShowAddressModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-sm text-white rounded-pill px-4 fw-semibold" style={{ backgroundColor: '#E90064' }}>
                    Save Address
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerProfilePage;
