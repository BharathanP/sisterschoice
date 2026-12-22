const usersData = [
  {
    name: 'Beaulah & Epsiba (Admin)',
    email: 'admin@sisterschoice.com',
    password: 'Admin@12345',
    phone: '+91 98765 43210',
    role: 'admin',
    addresses: [
      {
        fullName: 'Sisters Choice Headquarters',
        phone: '+91 98765 43210',
        street: '12, Temple Street, Gandhi Nagar',
        landmark: 'Near Meenakshi Temple',
        city: 'Madurai',
        state: 'Tamil Nadu',
        pincode: '625020',
        addressType: 'Work',
        isDefault: true,
      },
    ],
  },
  {
    name: 'Kavitha Ramasamy',
    email: 'customer@sisterschoice.com',
    password: 'Customer@12345',
    phone: '+91 94432 10987',
    role: 'user',
    addresses: [
      {
        fullName: 'Kavitha Ramasamy',
        phone: '+91 94432 10987',
        street: '45, Anna Nagar 2nd Street',
        landmark: 'Opposite Tower Park',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pincode: '600040',
        addressType: 'Home',
        isDefault: true,
      },
    ],
  },
];

module.exports = usersData;
