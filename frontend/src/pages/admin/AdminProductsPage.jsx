import React, { useState, useEffect } from 'react';
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  Star,
  Check,
  CheckCircle,
  X,
  Upload,
  Link as LinkIcon,
  Image as ImageIcon,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import toast from 'react-hot-toast';

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Image Upload State
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageInputMode, setImageInputMode] = useState('upload'); // 'upload' | 'url'

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    tamilName: '',
    category: '',
    shortDescription: '',
    description: '',
    imageUrl: '',
    variants: [
      { sku: 'SKU-250G', weight: '250g', price: 180, mrp: 220, stock: 50, isDefault: true },
      { sku: 'SKU-500G', weight: '500g', price: 340, mrp: 420, stock: 40, isDefault: false },
      { sku: 'SKU-1KG', weight: '1kg', price: 650, mrp: 800, stock: 20, isDefault: false },
    ],
    ingredients: 'Sprouted Millets, Pure Ghee, Country Jaggery, Cardamom',
    healthBenefits: 'Rich in Calcium, High Fiber, Zero White Sugar',
    tags: 'jaggery-based, gluten-free',
    shelfLife: '30 days from packaging',
    isFeatured: false,
    isActive: true,
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        adminService.getProducts({ limit: 100 }),
        adminService.getCategories(),
      ]);
      if (prodRes.products) setProducts(prodRes.products);
      if (catRes.categories) setCategories(catRes.categories);
    } catch (err) {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingProduct(null);
    setImageFile(null);
    setImagePreview('');
    setImageInputMode('upload');
    setFormData({
      name: '',
      tamilName: '',
      category: categories[0]?._id || '',
      shortDescription: '',
      description: '',
      imageUrl: '',
      variants: [
        { sku: 'NEW-250G', weight: '250g', price: 180, mrp: 220, stock: 50, isDefault: true },
        { sku: 'NEW-500G', weight: '500g', price: 340, mrp: 420, stock: 40, isDefault: false },
      ],
      ingredients: 'Sprouted Millets, Pure Cow Ghee, Country Sugar',
      healthBenefits: 'Rich in Calcium and Iron',
      tags: 'jaggery-based',
      shelfLife: '30 days from packaging',
      isFeatured: false,
      isActive: true,
    });
    setShowModal(true);
  };

  const openEditModal = (p) => {
    setEditingProduct(p);
    setImageFile(null);
    const existingImg = p.images?.[0]?.url || '';
    setImagePreview(existingImg);
    setImageInputMode(existingImg.startsWith('http') || existingImg.startsWith('/images') ? 'url' : 'upload');
    setFormData({
      name: p.name || '',
      tamilName: p.tamilName || '',
      category: p.category?._id || p.category || '',
      shortDescription: p.shortDescription || '',
      description: p.description || '',
      imageUrl: existingImg,
      variants: p.variants || [],
      ingredients: p.ingredients?.join(', ') || '',
      healthBenefits: p.healthBenefits?.join(', ') || '',
      tags: p.tags?.join(', ') || '',
      shelfLife: p.shelfLife || '30 days from packaging',
      isFeatured: p.isFeatured || false,
      isActive: p.isActive !== false,
    });
    setShowModal(true);
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file (PNG, JPG, WebP)');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleVariantChange = (index, field, value) => {
    const updated = [...formData.variants];
    updated[index][field] = value;
    setFormData({ ...formData, variants: updated });
  };

  const addVariantRow = () => {
    setFormData({
      ...formData,
      variants: [
        ...formData.variants,
        { sku: `SKU-${Date.now()}`, weight: '1kg', price: 500, mrp: 600, stock: 20, isDefault: false },
      ],
    });
  };

  const removeVariantRow = (index) => {
    if (formData.variants.length <= 1) {
      toast.error('Must have at least one variant');
      return;
    }
    const updated = formData.variants.filter((_, i) => i !== index);
    setFormData({ ...formData, variants: updated });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      if (imageFile) {
        // Send multipart FormData with uploaded local image
        const fd = new FormData();
        fd.append('name', formData.name);
        if (formData.tamilName) fd.append('tamilName', formData.tamilName);
        fd.append('category', formData.category || categories[0]?._id);
        fd.append('shortDescription', formData.shortDescription || '');
        fd.append('description', formData.description);
        fd.append('shelfLife', formData.shelfLife || '30 days from packaging');
        fd.append('ingredients', formData.ingredients);
        fd.append('healthBenefits', formData.healthBenefits);
        fd.append('tags', formData.tags);
        fd.append('isFeatured', formData.isFeatured);
        fd.append('isActive', formData.isActive);
        fd.append(
          'variants',
          JSON.stringify(
            formData.variants.map((v) => ({
              sku: v.sku,
              weight: v.weight,
              price: Number(v.price),
              mrp: Number(v.mrp),
              stock: Number(v.stock),
              isDefault: v.isDefault,
            }))
          )
        );
        fd.append('images', imageFile);
        fd.append('replaceImages', 'true');

        if (editingProduct) {
          await adminService.updateProduct(editingProduct._id, fd);
          toast.success('Product updated with new local image! 🌾');
        } else {
          await adminService.createProduct(fd);
          toast.success('New delicacy created with uploaded image! 🌾');
        }
      } else {
        const payload = {
          ...formData,
          category: formData.category || categories[0]?._id,
          ingredients: formData.ingredients.split(',').map((s) => s.trim()).filter(Boolean),
          healthBenefits: formData.healthBenefits.split(',').map((s) => s.trim()).filter(Boolean),
          tags: formData.tags.split(',').map((s) => s.trim()).filter(Boolean),
          images: formData.imageUrl
            ? [{ url: formData.imageUrl, isPrimary: true, alt: formData.name }]
            : undefined,
        };

        if (editingProduct) {
          await adminService.updateProduct(editingProduct._id, payload);
          toast.success('Product updated successfully! 🌾');
        } else {
          await adminService.createProduct(payload);
          toast.success('New product created successfully! 🌾');
        }
      }

      setShowModal(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await adminService.deleteProduct(id);
      toast.success('Product deleted successfully');
      setProducts(products.filter((p) => p._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product');
    }
  };

  const handleToggleFeatured = async (id) => {
    try {
      const res = await adminService.toggleFeatured(id);
      toast.success(res.message);
      setProducts(
        products.map((p) => (p._id === id ? { ...p, isFeatured: !p.isFeatured } : p))
      );
    } catch (err) {
      toast.error('Could not toggle featured');
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.tamilName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
            Product Catalog Management
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 pt-0.5">
            Add, update variants, adjust stock, and manage product images.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="px-5 py-2.5 rounded-xl bg-millet-700 hover:bg-millet-800 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Delicacy</span>
        </button>
      </div>

      {/* Search & Stats Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by product or Tamil name..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-millet-600"
          />
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
        <span className="text-xs text-stone-500 font-medium">
          Showing {filteredProducts.length} of {products.length} products
        </span>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-100">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Base Price</th>
                <th className="p-4">Variants / Stock</th>
                <th className="p-4 text-center">Featured</th>
                <th className="p-4 text-center">Active</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredProducts.map((p) => {
                const totalStock = p.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0;
                return (
                  <tr key={p._id} className="hover:bg-stone-50/60 transition">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1599785209707-a456fc1337bb?auto=format&fit=crop&w=100&q=80'}
                          alt={p.name}
                          className="w-12 h-12 object-cover rounded-xl bg-cream-50 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-stone-900 text-sm">{p.name}</p>
                          {p.tamilName && (
                            <p className="font-tamil text-stone-400 text-xs">{p.tamilName}</p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="p-4 text-stone-600 font-medium">
                      {p.category?.name || 'Millet Sweet'}
                    </td>

                    <td className="p-4 font-bold text-stone-900 text-sm">
                      ₹{p.price}
                    </td>

                    <td className="p-4">
                      <div className="space-y-0.5">
                        <span className="font-semibold text-stone-800">
                          {p.variants?.length || 0} variants
                        </span>
                        <p className={`text-[11px] font-bold ${totalStock <= 15 ? 'text-red-500' : 'text-millet-700'}`}>
                          {totalStock} in stock
                        </p>
                      </div>
                    </td>

                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleToggleFeatured(p._id)}
                        className={`p-1.5 rounded-lg transition ${
                          p.isFeatured
                            ? 'bg-turmeric-100 text-turmeric-700'
                            : 'text-stone-300 hover:text-stone-500'
                        }`}
                        title="Toggle Featured"
                      >
                        <Star className={`w-4 h-4 ${p.isFeatured ? 'fill-current' : ''}`} />
                      </button>
                    </td>

                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-500'}`}>
                        {p.isActive ? 'Active' : 'Draft'}
                      </span>
                    </td>

                    <td className="p-4 text-right space-x-1">
                      <button
                        onClick={() => openEditModal(p)}
                        className="p-1.5 text-stone-500 hover:text-millet-700 hover:bg-stone-100 rounded-lg transition"
                        title="Edit Product"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p._id)}
                        className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-stone-100 rounded-lg transition"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl border border-stone-200 shadow-2xl max-w-2xl w-full my-8 p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-4">
              <h2 className="font-serif font-bold text-xl text-stone-900">
                {editingProduct ? 'Edit Delicacy' : 'Add New Delicacy'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1.5 text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Sprouted Kambu Laddu"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Tamil Name (Optional)</label>
                  <input
                    type="text"
                    value={formData.tamilName}
                    onChange={(e) => setFormData({ ...formData, tamilName: e.target.value })}
                    placeholder="e.g. கம்பு லட்டு"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white font-tamil"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Shelf Life</label>
                  <input
                    type="text"
                    value={formData.shelfLife}
                    onChange={(e) => setFormData({ ...formData, shelfLife: e.target.value })}
                    placeholder="e.g. 30 days from packaging"
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                  />
                </div>
              </div>

              {/* PRODUCT IMAGE SECTION WITH LOCAL UPLOAD */}
              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200/90 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/60 pb-2.5">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-millet-700" />
                    <span className="font-bold text-stone-800 text-xs">Delicacy Photo / Image</span>
                  </div>

                  {/* Mode switcher tabs */}
                  <div className="inline-flex rounded-lg bg-stone-200/70 p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setImageInputMode('upload')}
                      className={`px-2.5 py-1 rounded-md font-semibold flex items-center gap-1 transition ${
                        imageInputMode === 'upload'
                          ? 'bg-white text-stone-900 shadow-xs'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      <Upload className="w-3 h-3" />
                      Upload from Computer
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageInputMode('url')}
                      className={`px-2.5 py-1 rounded-md font-semibold flex items-center gap-1 transition ${
                        imageInputMode === 'url'
                          ? 'bg-white text-stone-900 shadow-xs'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      <LinkIcon className="w-3 h-3" />
                      URL or /images/ Path
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  {/* Left: Input method */}
                  <div className="flex-1 w-full">
                    {imageInputMode === 'upload' ? (
                      <label className="border-2 border-dashed border-stone-300 hover:border-millet-600 rounded-xl p-3.5 flex flex-col items-center justify-center text-center cursor-pointer bg-white transition hover:bg-cream-50/40">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageFileChange}
                          className="hidden"
                        />
                        <Upload className="w-5 h-5 text-millet-700 mb-1" />
                        <span className="font-bold text-xs text-stone-800">
                          {imageFile ? (
                            <span className="text-millet-700 flex items-center gap-1 justify-center">
                              <CheckCircle className="w-3.5 h-3.5" /> Selected: {imageFile.name}
                            </span>
                          ) : (
                            'Click to choose image from your computer'
                          )}
                        </span>
                        <span className="text-[10px] text-stone-400 mt-0.5">
                          Supports PNG, JPG, JPEG, WebP (Uploaded directly)
                        </span>
                      </label>
                    ) : (
                      <div className="space-y-1.5">
                        <input
                          type="text"
                          value={formData.imageUrl}
                          onChange={(e) => {
                            setFormData({ ...formData, imageUrl: e.target.value });
                            setImagePreview(e.target.value);
                            setImageFile(null);
                          }}
                          placeholder="/images/kambu-laddu.jpg or https://..."
                          className="w-full px-3 py-2 rounded-xl border border-stone-200 bg-white focus:outline-none focus:ring-1 focus:ring-millet-600 text-xs"
                        />
                        <p className="text-[10px] text-stone-500">
                          💡 You can also copy your files into <code className="bg-stone-200 px-1 py-0.5 rounded text-[10px] font-mono">frontend/public/images/</code> and enter <code className="bg-stone-200 px-1 py-0.5 rounded text-[10px] font-mono">/images/filename.jpg</code>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Right: Live Preview Box */}
                  <div className="shrink-0 flex items-center gap-2">
                    <div className="w-16 h-16 rounded-xl border border-stone-200 bg-white overflow-hidden flex items-center justify-center shadow-xs">
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-stone-300" />
                      )}
                    </div>
                    <span className="text-[10px] text-stone-400 max-w-[60px] leading-tight">
                      {imagePreview ? 'Photo Preview' : 'No photo chosen'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Short Summary</label>
                <input
                  type="text"
                  value={formData.shortDescription}
                  onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                  placeholder="One sentence summary for catalog preview"
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-stone-700">Full Description *</label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed traditional recipe & preparation method..."
                  className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white"
                />
              </div>

              {/* Variant Rows Manager */}
              <div className="space-y-2 pt-2 border-t border-stone-100">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-stone-700 uppercase tracking-wider">Weight & Price Variants</label>
                  <button
                    type="button"
                    onClick={addVariantRow}
                    className="text-xs text-millet-700 font-bold hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Size
                  </button>
                </div>

                <div className="space-y-2">
                  {formData.variants.map((v, idx) => (
                    <div key={idx} className="grid grid-cols-5 gap-2 items-center bg-stone-50 p-2.5 rounded-xl border border-stone-200">
                      <div>
                        <label className="text-[10px] text-stone-400 block">Weight</label>
                        <input
                          type="text"
                          value={v.weight}
                          onChange={(e) => handleVariantChange(idx, 'weight', e.target.value)}
                          className="w-full px-2 py-1 rounded-lg border bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-stone-400 block">Price (₹)</label>
                        <input
                          type="number"
                          value={v.price}
                          onChange={(e) => handleVariantChange(idx, 'price', Number(e.target.value))}
                          className="w-full px-2 py-1 rounded-lg border bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-stone-400 block">MRP (₹)</label>
                        <input
                          type="number"
                          value={v.mrp}
                          onChange={(e) => handleVariantChange(idx, 'mrp', Number(e.target.value))}
                          className="w-full px-2 py-1 rounded-lg border bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-stone-400 block">Stock</label>
                        <input
                          type="number"
                          value={v.stock}
                          onChange={(e) => handleVariantChange(idx, 'stock', Number(e.target.value))}
                          className="w-full px-2 py-1 rounded-lg border bg-white text-xs"
                        />
                      </div>
                      <div className="text-right pt-3">
                        <button
                          type="button"
                          onClick={() => removeVariantRow(idx)}
                          className="text-red-500 hover:text-red-700 text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ingredients & Benefits */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-100">
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Ingredients (comma separated)</label>
                  <input
                    type="text"
                    value={formData.ingredients}
                    onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-bold text-stone-700">Health Benefits (comma separated)</label>
                  <input
                    type="text"
                    value={formData.healthBenefits}
                    onChange={(e) => setFormData({ ...formData, healthBenefits: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50"
                  />
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-3 rounded-xl border border-stone-200 text-stone-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-millet-700 hover:bg-millet-800 text-white font-semibold shadow-sm"
                >
                  {submitting ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
