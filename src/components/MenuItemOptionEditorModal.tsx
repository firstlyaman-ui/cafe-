import React, { useState } from 'react';
import { MenuItem, MenuItemOptionGroup, MenuItemOption, CafeProfile } from '../types';
import { 
  X, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  Sliders, 
  Clock, 
  DollarSign, 
  AlertCircle,
  HelpCircle,
  Layers,
  Camera,
  Image as ImageIcon,
  Upload
} from 'lucide-react';
import { sounds } from '../utils/audio';
import { compressImage } from '../utils/image';

interface MenuItemOptionEditorModalProps {
  item: MenuItem | null;
  isOpen: boolean;
  cafeProfile: CafeProfile;
  onClose: () => void;
  onSaveItem: (updatedItem: MenuItem) => void;
  onDeleteItem?: (itemId: string) => void;
}

const CATEGORIES: Array<MenuItem['category']> = [
  'Coffee & Drinks',
  'Artisan Teas',
  'All-Day Brunch',
  'Bakery & Pastries',
  'Sandwiches & Bowls',
];

export const MenuItemOptionEditorModal: React.FC<MenuItemOptionEditorModalProps> = ({
  item,
  isOpen,
  cafeProfile,
  onClose,
  onSaveItem,
  onDeleteItem,
}) => {
  if (!isOpen || !item) return null;

  const [formData, setFormData] = useState<MenuItem>({
    ...item,
    optionGroups: item.optionGroups ? JSON.parse(JSON.stringify(item.optionGroups)) : [],
  });

  // State for adding a new option group
  const [isAddingGroup, setIsAddingGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupRequired, setNewGroupRequired] = useState(false);

  // State for adding a new option to a specific group
  const [addingOptionGroupId, setAddingOptionGroupId] = useState<string | null>(null);
  const [newOptionName, setNewOptionName] = useState('');
  const [newOptionPrice, setNewOptionPrice] = useState<string>('0');
  const [isConfirmingDeleteDish, setIsConfirmingDeleteDish] = useState(false);

  // Notification state
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  const showFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 3000);
  };

  // Photo upload from gallery or camera
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressed = await compressImage(file, 600, 600, 0.75);
      setFormData((prev) => ({ ...prev, imageUrl: compressed }));
      sounds.playClick();
      showFeedback('Photo updated successfully');
    } catch {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setFormData((prev) => ({ ...prev, imageUrl: reader.result as string }));
          sounds.playClick();
          showFeedback('Photo updated successfully');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Add Option Group
  const handleAddGroup = () => {
    if (!newGroupName.trim()) return;
    const newGroup: MenuItemOptionGroup = {
      id: 'grp-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      name: newGroupName.trim(),
      required: newGroupRequired,
      options: [],
    };
    const updatedGroups = [...(formData.optionGroups || []), newGroup];
    setFormData({ ...formData, optionGroups: updatedGroups });
    setNewGroupName('');
    setNewGroupRequired(false);
    setIsAddingGroup(false);
    sounds.playClick();
    showFeedback(`Option group "${newGroup.name}" added`);
  };

  // Delete Option Group
  const handleDeleteGroup = (groupId: string) => {
    const groupToDelete = formData.optionGroups?.find((g) => g.id === groupId);
    if (!groupToDelete) return;
    const updatedGroups = (formData.optionGroups || []).filter((g) => g.id !== groupId);
    setFormData({ ...formData, optionGroups: updatedGroups });
    sounds.playClick();
    showFeedback(`Option group "${groupToDelete.name}" deleted`);
  };

  // Toggle Group Required
  const handleToggleGroupRequired = (groupId: string) => {
    const updatedGroups = (formData.optionGroups || []).map((g) => {
      if (g.id === groupId) {
        return { ...g, required: !g.required };
      }
      return g;
    });
    setFormData({ ...formData, optionGroups: updatedGroups });
    sounds.playClick();
  };

  // Update Group Name
  const handleUpdateGroupName = (groupId: string, newName: string) => {
    const updatedGroups = (formData.optionGroups || []).map((g) => {
      if (g.id === groupId) {
        return { ...g, name: newName };
      }
      return g;
    });
    setFormData({ ...formData, optionGroups: updatedGroups });
  };

  // Add Option to Group
  const handleAddOptionToGroup = (groupId: string) => {
    if (!newOptionName.trim()) return;
    const priceNum = parseFloat(newOptionPrice) || 0;
    const newOpt: MenuItemOption = {
      name: newOptionName.trim(),
      price: priceNum,
    };
    const updatedGroups = (formData.optionGroups || []).map((g) => {
      if (g.id === groupId) {
        return {
          ...g,
          options: [...g.options, newOpt],
        };
      }
      return g;
    });
    setFormData({ ...formData, optionGroups: updatedGroups });
    setNewOptionName('');
    setNewOptionPrice('0');
    setAddingOptionGroupId(null);
    sounds.playClick();
    showFeedback(`Option "${newOpt.name}" added to group`);
  };

  // Update Option inside Group
  const handleUpdateOption = (groupId: string, optIndex: number, field: 'name' | 'price', value: string) => {
    const updatedGroups = (formData.optionGroups || []).map((g) => {
      if (g.id === groupId) {
        const updatedOpts = [...g.options];
        if (field === 'name') {
          updatedOpts[optIndex] = { ...updatedOpts[optIndex], name: value };
        } else {
          updatedOpts[optIndex] = { ...updatedOpts[optIndex], price: parseFloat(value) || 0 };
        }
        return { ...g, options: updatedOpts };
      }
      return g;
    });
    setFormData({ ...formData, optionGroups: updatedGroups });
  };

  // Delete Option from Group
  const handleDeleteOption = (groupId: string, optIndex: number) => {
    const updatedGroups = (formData.optionGroups || []).map((g) => {
      if (g.id === groupId) {
        const updatedOpts = g.options.filter((_, idx) => idx !== optIndex);
        return { ...g, options: updatedOpts };
      }
      return g;
    });
    setFormData({ ...formData, optionGroups: updatedGroups });
    sounds.playClick();
  };

  // Save changes
  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      alert('Dish name cannot be empty.');
      return;
    }
    sounds.playCashReceived();
    onSaveItem(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1D1D1B]/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        id="menu-item-editor-modal"
        className="bg-[#FDFCFB] text-[#1D1D1B] max-w-2xl w-full max-h-[92vh] overflow-hidden flex flex-col shadow-2xl border-2 border-[#1D1D1B] animate-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#1D1D1B] text-[#FAF9F6] flex items-center justify-between border-b-2 border-[#1D1D1B]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#FFD54F] text-[#1D1D1B] flex items-center justify-center font-black">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#FFD54F] font-bold">Admin Menu Management</span>
              <h2 className="text-base font-black uppercase tracking-wider truncate max-w-xs sm:max-w-md">
                Edit Dish & Customization Options
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 bg-[#333330] hover:bg-[#444440] text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form onSubmit={handleSaveAll} className="overflow-y-auto flex-1 p-6 space-y-6">
          {/* Feedback banner */}
          {feedbackMsg && (
            <div className="p-3 bg-[#FFD54F]/30 border-2 border-[#1D1D1B] text-xs font-mono font-bold flex items-center gap-2 animate-in fade-in">
              <Check className="w-4 h-4 text-[#1D1D1B]" />
              <span>{feedbackMsg}</span>
            </div>
          )}

          {/* Core Dish Details Section */}
          <div className="bg-[#F5F4F0] p-4 border-2 border-[#1D1D1B] space-y-4 font-mono">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#1D1D1B] flex items-center gap-1.5 border-b border-[#1D1D1B]/20 pb-2">
              <Layers className="w-3.5 h-3.5" />
              General Dish Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#1D1D1B] mb-1">Dish Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FDFCFB] border-2 border-[#1D1D1B] text-xs font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#1D1D1B] mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as MenuItem['category'] })}
                  className="w-full px-3 py-2 bg-[#FDFCFB] border-2 border-[#1D1D1B] text-xs font-bold focus:outline-none"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#1D1D1B] mb-1">
                  Base Price ({cafeProfile.currencySymbol}) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 bg-[#FDFCFB] border-2 border-[#1D1D1B] text-xs font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#1D1D1B] mb-1">Prep Time (Minutes)</label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  required
                  value={formData.prepTimeMinutes}
                  onChange={(e) => setFormData({ ...formData, prepTimeMinutes: parseInt(e.target.value) || 1 })}
                  className="w-full px-3 py-2 bg-[#FDFCFB] border-2 border-[#1D1D1B] text-xs font-bold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#1D1D1B] mb-1">Description</label>
              <textarea
                rows={2}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 bg-[#FDFCFB] border-2 border-[#1D1D1B] text-xs focus:outline-none"
              />
            </div>

            {/* Dish Photo Management: Gallery, Camera & URL */}
            <div className="pt-3 border-t border-[#1D1D1B]/20">
              <label className="block text-[11px] font-bold uppercase text-[#1D1D1B] mb-2 flex items-center justify-between">
                <span>Dish Presentation Photo</span>
                <span className="text-[10px] font-normal text-[#1D1D1B]/70">Supports Gallery, Camera & URL</span>
              </label>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="relative shrink-0">
                  <img
                    src={formData.imageUrl || 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=600'}
                    alt={formData.name}
                    className="w-24 h-24 object-cover border-2 border-[#1D1D1B] bg-white shadow-xs"
                  />
                </div>

                <div className="flex-1 space-y-2.5 w-full">
                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Choose from Photo Gallery / Files */}
                    <label className="cursor-pointer px-3 py-1.5 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] text-xs font-bold uppercase border-2 border-[#1D1D1B] flex items-center gap-1.5 transition-colors shadow-xs">
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Choose from Gallery</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageFileChange}
                      />
                    </label>

                    {/* Snap Photo from Camera */}
                    <label className="cursor-pointer px-3 py-1.5 bg-white hover:bg-gray-100 text-[#1D1D1B] text-xs font-bold uppercase border-2 border-[#1D1D1B] flex items-center gap-1.5 transition-colors shadow-xs">
                      <Camera className="w-3.5 h-3.5 text-[#1D1D1B]" />
                      <span>Take Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={handleImageFileChange}
                      />
                    </label>
                  </div>

                  <div>
                    <input
                      type="text"
                      placeholder="Or paste image URL (https://...)"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      className="w-full px-2.5 py-1.5 bg-[#FDFCFB] border border-[#1D1D1B] text-xs font-mono focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Customization Options Section */}
          <div className="space-y-4 font-mono">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black uppercase text-[#1D1D1B] flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#1D1D1B]" />
                  Customization Option Groups
                </h3>
                <p className="text-[11px] text-[#1D1D1B]/70">
                  Allow customers to customize milk types, temperature, toppings, extra shots, syrups, or sides.
                </p>
              </div>

              {!isAddingGroup && (
                <button
                  type="button"
                  onClick={() => setIsAddingGroup(true)}
                  className="px-3 py-1.5 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] text-xs font-bold uppercase border-2 border-[#1D1D1B] flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Group</span>
                </button>
              )}
            </div>

            {/* Add New Group Box */}
            {isAddingGroup && (
              <div className="p-4 bg-[#FFD54F]/20 border-2 border-[#1D1D1B] space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-[#1D1D1B]">Create New Option Group</span>
                  <button
                    type="button"
                    onClick={() => setIsAddingGroup(false)}
                    className="text-xs font-bold text-[#1D1D1B]/70 hover:text-[#1D1D1B]"
                  >
                    Cancel
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-[#1D1D1B] mb-1">Group Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Milk Type, Size, Add-ons"
                      value={newGroupName}
                      onChange={(e) => setNewGroupName(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#FDFCFB] border border-[#1D1D1B] text-xs font-bold focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-4">
                    <label className="flex items-center gap-2 cursor-pointer text-xs font-bold uppercase text-[#1D1D1B]">
                      <input
                        type="checkbox"
                        checked={newGroupRequired}
                        onChange={(e) => setNewGroupRequired(e.target.checked)}
                        className="w-4 h-4 accent-[#1D1D1B]"
                      />
                      <span>Customer Selection Required</span>
                    </label>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddGroup}
                  disabled={!newGroupName.trim()}
                  className="px-4 py-2 bg-[#1D1D1B] text-[#FFD54F] text-xs font-black uppercase border border-[#1D1D1B] hover:bg-[#333330] transition-colors disabled:opacity-40"
                >
                  Confirm & Create Group
                </button>
              </div>
            )}

            {/* List of Option Groups */}
            {(!formData.optionGroups || formData.optionGroups.length === 0) ? (
              <div className="p-6 bg-[#F5F4F0] border-2 border-dashed border-[#1D1D1B]/40 text-center space-y-2">
                <p className="text-xs font-bold uppercase text-[#1D1D1B]/70">No Customization Options Configured</p>
                <p className="text-[11px] text-[#1D1D1B]/60 max-w-sm mx-auto">
                  Click &ldquo;Add Group&rdquo; above to create option sets like Milk choice, Sugar levels, or Add-on toppings with custom prices.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {formData.optionGroups.map((group) => (
                  <div
                    key={group.id}
                    className="p-4 bg-[#FDFCFB] border-2 border-[#1D1D1B] shadow-xs space-y-3"
                  >
                    {/* Group Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1D1D1B]/15 pb-3">
                      <div className="flex items-center gap-2 flex-1 min-w-0">
                        <input
                          type="text"
                          value={group.name}
                          onChange={(e) => handleUpdateGroupName(group.id, e.target.value)}
                          className="text-xs font-black uppercase text-[#1D1D1B] bg-transparent border-b border-dashed border-[#1D1D1B]/40 focus:border-[#1D1D1B] focus:outline-none px-1 py-0.5 max-w-[200px]"
                        />
                        <button
                          type="button"
                          onClick={() => handleToggleGroupRequired(group.id)}
                          className={`px-2 py-0.5 text-[10px] uppercase font-bold border transition-colors ${
                            group.required
                              ? 'bg-[#1D1D1B] text-[#FFD54F] border-[#1D1D1B]'
                              : 'bg-[#F5F4F0] text-[#1D1D1B]/70 border-[#1D1D1B]/30'
                          }`}
                        >
                          {group.required ? 'Required Choice' : 'Optional Choice'}
                        </button>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-auto">
                        <button
                          type="button"
                          onClick={() => {
                            setAddingOptionGroupId(group.id);
                            setNewOptionName('');
                            setNewOptionPrice('0');
                          }}
                          className="px-2.5 py-1 bg-[#F5F4F0] hover:bg-[#E8E6E1] text-[#1D1D1B] text-[11px] font-bold uppercase border border-[#1D1D1B] flex items-center gap-1 transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Add Option</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteGroup(group.id)}
                          className="p-1 text-red-600 hover:bg-red-50 border border-transparent hover:border-red-300 transition-colors"
                          title="Delete Group"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Inline Form to Add Option to this group */}
                    {addingOptionGroupId === group.id && (
                      <div className="p-3 bg-[#FFD54F]/15 border border-[#1D1D1B] flex flex-wrap items-center gap-2 animate-in fade-in">
                        <input
                          type="text"
                          placeholder="Option Name (e.g. Oat Milk)"
                          value={newOptionName}
                          onChange={(e) => setNewOptionName(e.target.value)}
                          className="flex-1 min-w-[140px] px-2.5 py-1 text-xs font-bold bg-white border border-[#1D1D1B] focus:outline-none"
                        />
                        <div className="flex items-center gap-1">
                          <span className="text-xs font-bold text-[#1D1D1B]">{cafeProfile.currencySymbol}</span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="Price"
                            value={newOptionPrice}
                            onChange={(e) => setNewOptionPrice(e.target.value)}
                            className="w-20 px-2 py-1 text-xs font-bold bg-white border border-[#1D1D1B] text-right focus:outline-none"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddOptionToGroup(group.id)}
                          disabled={!newOptionName.trim()}
                          className="px-3 py-1 bg-[#1D1D1B] text-[#FFD54F] text-xs font-bold uppercase border border-[#1D1D1B] hover:bg-[#333330] disabled:opacity-40"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setAddingOptionGroupId(null)}
                          className="px-2 py-1 text-xs text-[#1D1D1B]/70 hover:text-[#1D1D1B]"
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {/* Options list */}
                    {group.options.length === 0 ? (
                      <p className="text-[11px] text-[#1D1D1B]/50 italic">
                        No options added yet. Click &ldquo;Add Option&rdquo; to add choices to this group.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {group.options.map((opt, optIdx) => (
                          <div
                            key={optIdx}
                            className="flex items-center justify-between gap-2 p-2 bg-[#F5F4F0] border border-[#1D1D1B]/20 text-xs"
                          >
                            <input
                              type="text"
                              value={opt.name}
                              onChange={(e) => handleUpdateOption(group.id, optIdx, 'name', e.target.value)}
                              className="flex-1 bg-transparent font-bold text-[#1D1D1B] uppercase focus:bg-white focus:outline-none px-1.5 py-0.5 border border-transparent focus:border-[#1D1D1B]"
                            />
                            <div className="flex items-center gap-1">
                              <span className="text-xs font-bold text-[#1D1D1B]">+ {cafeProfile.currencySymbol}</span>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={opt.price}
                                onChange={(e) => handleUpdateOption(group.id, optIdx, 'price', e.target.value)}
                                className="w-16 px-1.5 py-0.5 bg-white border border-[#1D1D1B]/40 text-right font-black focus:outline-none focus:border-[#1D1D1B]"
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteOption(group.id, optIdx)}
                              className="p-1 text-red-600 hover:text-red-800 transition-colors"
                              title="Delete option"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Submit */}
          <div className="pt-4 border-t-2 border-[#1D1D1B] flex flex-col sm:flex-row items-center justify-between gap-3">
            {onDeleteItem && (
              isConfirmingDeleteDish ? (
                <div className="flex items-center gap-2 bg-red-50 p-1.5 border border-red-300">
                  <span className="text-[11px] font-bold text-red-700">Delete this item?</span>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      onDeleteItem(formData.id);
                      onClose();
                    }}
                    className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold uppercase transition-colors"
                  >
                    Yes, Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsConfirmingDeleteDish(false)}
                    className="px-2 py-1 bg-gray-200 hover:bg-gray-300 text-[#1D1D1B] text-[10px] font-bold uppercase transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsConfirmingDeleteDish(true)}
                  className="text-xs text-red-600 hover:text-red-800 font-bold uppercase underline"
                >
                  Delete Dish from Menu
                </button>
              )
            )}

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-bold uppercase text-[#1D1D1B] border-2 border-[#1D1D1B]/40 hover:border-[#1D1D1B] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#1D1D1B] hover:bg-[#333330] text-[#FFD54F] text-xs font-black uppercase border-2 border-[#1D1D1B] flex items-center gap-2 shadow-xs active:scale-[0.98] transition-all"
              >
                <Check className="w-4 h-4" />
                <span>Save Dish & Customizations</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
