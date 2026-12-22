const couponsData = [
  {
    code: 'WELCOME10',
    description: 'Get 10% off on your first order of authentic millet sweets',
    discountType: 'percentage',
    discountValue: 10,
    minOrderValue: 299,
    maxDiscountAmount: 150,
    expiryDate: new Date('2028-12-31'),
    usageLimit: 500,
    isActive: true,
  },
  {
    code: 'HEALTHY15',
    description: '15% discount on orders above ₹699 celebrating pure traditional wellness',
    discountType: 'percentage',
    discountValue: 15,
    minOrderValue: 699,
    maxDiscountAmount: 250,
    expiryDate: new Date('2028-12-31'),
    usageLimit: 300,
    isActive: true,
  },
  {
    code: 'PUREFLAT50',
    description: 'Flat ₹50 off on handcrafted millet laddus',
    discountType: 'flat',
    discountValue: 50,
    minOrderValue: 499,
    expiryDate: new Date('2028-12-31'),
    usageLimit: 1000,
    isActive: true,
  },
];

module.exports = couponsData;
