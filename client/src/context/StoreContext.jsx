import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';
import axiosClient from '../api/axiosClient';

const StoreContext = createContext(null);

const DEFAULT_PLATFORM_SETTINGS = {
  platformName: 'AARADHYA – Silks & Fabrics',
  brandTagline: 'Pure Silk Sarees & Running Yardage',
  officialEmail: 'support@aaradhya.com',
  phone: '7997012655',
  headquarters: 'Aaradhya Flagship Hub, Road No. 1, KPHB Colony, Hyderabad - 500072',
  gstTaxRate: 5,
  defaultShippingFee: 99,
  freeShippingThreshold: 999,
};

const DEFAULT_STORES_MAP = {
  AS: {
    code: 'AS',
    name: 'Aaradhya Silks',
    specialty: 'Pure Handloom Silks & Sarees',
    prefix: 'AS',
    phone: '7997012655',
    email: 'silks@aaradhya.com',
    gstin: '36AAACA1234F1Z5',
    address: 'Ground Floor, KPHB Main Road, Phase 1, Kukatpally, Hyderabad - 500072',
  },
  AF: {
    code: 'AF',
    name: 'Aaradhya Fabrics',
    specialty: 'Running Yardage, Fabrics & Textiles',
    prefix: 'AF',
    phone: '6305013059',
    email: 'fabrics@aaradhya.com',
    gstin: '36AAACB5678G2Z9',
    address: '1st Floor, Textile Galleria, KPHB Colony, Hyderabad - 500072',
  },
};

export const StoreProvider = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();

  // Detect store code from user account or URL
  const getInitialStore = () => {
    const path = location.pathname.toLowerCase();
    if (path.includes('fabrics')) return 'AF';
    if (path.includes('silks')) return 'AS';
    if (user?.storeCode) return user.storeCode.toUpperCase();
    if (user?.role === 'fabrics_admin') return 'AF';
    return 'AS';
  };

  const [activeStore, setActiveStore] = useState(getInitialStore);
  const [platformSettings, setPlatformSettings] = useState(DEFAULT_PLATFORM_SETTINGS);
  const [storesMap, setStoresMap] = useState(DEFAULT_STORES_MAP);

  const refreshStoreSettings = useCallback(async () => {
    try {
      const res = await axiosClient.get('/settings');
      if (res?.success && res.data) {
        const d = res.data;
        setPlatformSettings((prev) => ({
          ...prev,
          platformName: d.platformName || prev.platformName,
          brandTagline: d.brandTagline || prev.brandTagline,
          officialEmail: d.officialEmail || prev.officialEmail,
          phone: d.phone || prev.phone,
          headquarters: d.headquarters || prev.headquarters,
          gstTaxRate: d.gstTaxRate ?? prev.gstTaxRate,
          defaultShippingFee: d.defaultShippingFee ?? prev.defaultShippingFee,
          freeShippingThreshold: d.freeShippingThreshold ?? prev.freeShippingThreshold,
        }));

        if (Array.isArray(d.stores)) {
          const nextMap = { ...DEFAULT_STORES_MAP };
          d.stores.forEach((s) => {
            const code = (s.code || '').toUpperCase();
            if (code === 'AS' || code === 'AF') {
              nextMap[code] = {
                ...nextMap[code],
                ...s,
                phone: s.phone || nextMap[code].phone,
                email: s.email || nextMap[code].email,
                address: s.address || nextMap[code].address,
                gstin: s.gstin || nextMap[code].gstin,
              };
            }
          });
          setStoresMap(nextMap);
        }
      }
    } catch {
      // Fallback to default values silently
    }
  }, []);

  useEffect(() => {
    refreshStoreSettings();
  }, [refreshStoreSettings]);

  // Sync store with user role or URL changes
  useEffect(() => {
    const path = location.pathname.toLowerCase();
    if (path.includes('fabrics')) {
      setActiveStore('AF');
    } else if (path.includes('silks')) {
      setActiveStore('AS');
    } else if (user?.storeCode) {
      setActiveStore(user.storeCode.toUpperCase());
    } else if (user?.role === 'fabrics_admin') {
      setActiveStore('AF');
    }
  }, [location.pathname, user]);

  const validCode = (activeStore || 'AS').toUpperCase();
  const isSilks = validCode === 'AS';
  const currentStoreRecord = storesMap[validCode] || DEFAULT_STORES_MAP[isSilks ? 'AS' : 'AF'];

  const storeInfo = {
    activeStore: validCode,
    storeCode: validCode,
    storeName: currentStoreRecord.name || (isSilks ? 'Aaradhya Silks' : 'Aaradhya Fabrics'),
    storeSubtitle: isSilks ? 'Store AS • Pure Handloom Silks' : 'Store AF • Running Yardage & Textiles',
    productPrefix: isSilks ? 'AS' : 'AF',
    sampleProductId: isSilks ? 'AS-000001' : 'AF-000001',
    primaryColor: isSilks ? '#E90064' : '#087CE5',
    secondaryColor: isSilks ? '#087CE5' : '#E90064',
    badgeBg: isSilks ? '#FFF0F5' : '#EFF8FF',
    badgeText: isSilks ? '#E90064' : '#087CE5',
    badgeBorder: isSilks ? '#FCE7F1' : '#D1E9FF',
    tagline: currentStoreRecord.specialty || (isSilks ? 'Pure Handloom Silks & Sarees' : 'Running Yardage, Fabrics & Textiles'),
    address: currentStoreRecord.address,
    phone: currentStoreRecord.phone,
    email: currentStoreRecord.email,
    gstin: currentStoreRecord.gstin,
    platformSettings,
    storesMap,
    refreshStoreSettings,
    isSilks,
    canSwitchStore: user?.role === 'super_admin',
    switchStore: (code) => {
      if (user?.role === 'super_admin') {
        setActiveStore(code.toUpperCase());
      }
    },
    baseRoute: location.pathname.includes('/silks-admin')
      ? '/silks-admin'
      : location.pathname.includes('/fabrics-admin')
      ? '/fabrics-admin'
      : '/store-admin',
  };

  return <StoreContext.Provider value={storeInfo}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};

export default StoreContext;
