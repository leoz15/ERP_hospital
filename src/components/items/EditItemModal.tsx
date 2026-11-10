'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  Barcode,
  Package,
  Layers,
  Scale,
  Sliders,
  ThermometerSnowflake,
  RefreshCw,
  Lock,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

export interface ItemEditFormData {
  id: string;
  itemCode: string;
  itemName: string;
  genericName?: string | null;
  categoryId: string;
  subCategory?: string | null;
  description?: string | null;
  unit: string;
  purchaseUnit?: string | null;
  issueUnit?: string | null;
  conversionRate?: number | string | null;
  barcode?: string | null;
  minStock: number | string;
  maxStock: number | string;
  reorderPoint: number | string;
  safetyStock: number | string;
  standardCost: number | string;
  temperatureReq?: string | null;
}

export interface EditItemModalProps {
  isOpen: boolean;
  item: ItemEditFormData | null;
  onClose: () => void;
  onSuccess: (updatedItem: any) => void;
}

export function EditItemModal({
  isOpen,
  item,
  onClose,
  onSuccess,
}: EditItemModalProps) {
  const { addToast, currentUser } = useApp();
  const [categories, setCategories] = useState<{ id: string; name: string }[]>(
    [],
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    itemCode: '',
    itemName: '',
    genericName: '',
    categoryId: '',
    subCategory: '',
    description: '',
    unit: 'Box',
    purchaseUnit: 'Carton',
    issueUnit: 'Box',
    conversionRate: '1',
    barcode: '',
    minStock: '0',
    maxStock: '0',
    reorderPoint: '0',
    safetyStock: '0',
    standardCost: '0',
    temperatureReq: 'อุณหภูมิห้อง (20-25°C)',
  });

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data: unknown) => {
        if (Array.isArray(data)) {
          setCategories(data);
        }
      })
      .catch((err: unknown) => {
        console.error('Failed to load categories:', err);
      });
  }, []);

  useEffect(() => {
    if (item && isOpen) {
      setFormData({
        itemCode: item.itemCode || '',
        itemName: item.itemName || '',
        genericName: item.genericName || '',
        categoryId: item.categoryId || '',
        subCategory: item.subCategory || '',
        description: item.description || '',
        unit: item.unit || 'Box',
        purchaseUnit: item.purchaseUnit || item.unit || 'Box',
        issueUnit: item.issueUnit || item.unit || 'Box',
        conversionRate: String(item.conversionRate ?? 1),
        barcode: item.barcode || '',
        minStock: String(item.minStock ?? 0),
        maxStock: String(item.maxStock ?? 0),
        reorderPoint: String(item.reorderPoint ?? 0),
        safetyStock: String(item.safetyStock ?? 0),
        standardCost: String(item.standardCost ?? 0),
        temperatureReq: item.temperatureReq || 'อุณหภูมิห้อง (20-25°C)',
      });
    }
  }, [item, isOpen]);

  if (!isOpen || !item) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch(`/api/items/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          userName: currentUser.name,
        }),
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || 'ไม่สามารถบันทึกการแก้ไขสินค้าได้');
      }

      addToast(
        'success',
        `บันทึกการแก้ไขสินค้า [${result.itemCode}] ${result.itemName} เรียบร้อยแล้ว`,
      );
      onSuccess(result);
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบันทึก';
      addToast('error', msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto animate-fade-in font-sans"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-item-modal-title"
    >
      <div className="bg-white rounded-3xl shadow-2xl border border-[#E2EAF4] w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="bg-white p-5 sm:px-6 flex items-center justify-between border-b border-[#E2EAF4] shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#2563EB] shadow-2xs">
              <Package className="w-5 h-5 text-[#2563EB]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {formData.itemCode}
                </span>
                <span className="text-xs text-[#94A3B8]">แก้ไขข้อมูลสินค้า Master</span>
              </div>
              <h2
                id="edit-item-modal-title"
                className="text-base font-bold text-[#0F172A] mt-0.5"
              >
                แก้ไขข้อมูลสินค้า: {formData.itemName || 'ระบุชื่อสินค้า'}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#94A3B8] hover:text-[#0F172A] hover:bg-slate-100 rounded-xl transition-colors"
            title="ปิดหน้าต่าง"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F8FAFC]"
        >
          {/* Section 1: General Information & Barcode */}
          <div className="bg-white p-5 rounded-2xl border border-[#E2EAF4] shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="w-6 h-6 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
                <Layers className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                1. ข้อมูลพื้นฐานสินค้าและบาร์โค้ด (General & Barcode)
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Item Code (Read-Only) */}
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1 flex items-center gap-1">
                  <span>รหัสสินค้า (Item Code)</span>
                  <Lock className="w-3 h-3 text-slate-400" />
                </label>
                <input
                  type="text"
                  disabled
                  value={formData.itemCode}
                  className="w-full text-xs px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-slate-500 font-mono font-bold cursor-not-allowed"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  รหัสสินค้าสร้างโดยระบบ ไม่สามารถแก้ไขได้
                </span>
              </div>

              {/* Barcode (Prominently Highlighted) */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-[#2563EB] mb-1 flex items-center gap-1.5">
                  <Barcode className="w-4 h-4 text-[#2563EB]" />
                  <span>บาร์โค้ด (Barcode) *รองรับการใช้เครื่องยิงสแกนเนอร์</span>
                </label>
                <div className="relative">
                  <Barcode className="w-4 h-4 text-[#94A3B8] absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    placeholder="ยิงสแกนบาร์โค้ด หรือพิมพ์เลขบาร์โค้ด เช่น 8850123400..."
                    value={formData.barcode}
                    onChange={(e) =>
                      setFormData({ ...formData, barcode: e.target.value })
                    }
                    aria-label="บาร์โค้ดสินค้า"
                    className="w-full text-xs pl-9 pr-3 py-2 bg-white border-2 border-blue-200 rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-[#0F172A] font-mono font-semibold"
                  />
                </div>
                <span className="text-[10px] text-slate-500 mt-1 block">
                  ใช้สำหรับยิงสแกนเช็คสต็อก, ตรวจนับพัสดุ, และค้นหาสินค้ารวดเร็ว
                </span>
              </div>

              {/* Item Name */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  ชื่อสินค้าทางการค้า (Item Name) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น Paracetamol 500 mg Tablet"
                  value={formData.itemName}
                  onChange={(e) =>
                    setFormData({ ...formData, itemName: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DCE5F0] rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-[#0F172A] font-semibold"
                />
              </div>

              {/* Generic Name */}
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  ชื่อสามัญทางยา/เวชภัณฑ์ (Generic Name)
                </label>
                <input
                  type="text"
                  placeholder="เช่น Acetaminophen"
                  value={formData.genericName}
                  onChange={(e) =>
                    setFormData({ ...formData, genericName: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DCE5F0] rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-[#0F172A]"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  กลุ่มหมวดหมู่หลัก (Category) *
                </label>
                <select
                  required
                  value={formData.categoryId}
                  onChange={(e) =>
                    setFormData({ ...formData, categoryId: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DCE5F0] rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-[#0F172A] cursor-pointer"
                >
                  <option value="">-- เลือกหมวดหมู่ --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sub-Category */}
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  หมวดหมู่ย่อย (Sub Category)
                </label>
                <input
                  type="text"
                  placeholder="เช่น ยาแก้ปวด, น้ำยาฆ่าเชื้อ"
                  value={formData.subCategory}
                  onChange={(e) =>
                    setFormData({ ...formData, subCategory: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DCE5F0] rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-[#0F172A]"
                />
              </div>

              {/* Description */}
              <div className="md:col-span-3">
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  คำอธิบายคุณลักษณะ (Specification / Description)
                </label>
                <textarea
                  rows={2}
                  placeholder="ระบุสเปก หรือรายละเอียดเพิ่มเติม..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  className="w-full text-xs p-3 bg-white border border-[#DCE5F0] rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-[#0F172A]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Units & Conversion */}
          <div className="bg-white p-5 rounded-2xl border border-[#E2EAF4] shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <Scale className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                2. หน่วยนับและการแปลงหน่วย (Units of Measure & Conversion)
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  หน่วยหลักในคลัง (Base Unit) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น Box, Piece, Bottle"
                  value={formData.unit}
                  onChange={(e) =>
                    setFormData({ ...formData, unit: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DCE5F0] rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-[#0F172A] font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  หน่วยที่จัดซื้อจากคู่ค้า (Purchase Unit)
                </label>
                <input
                  type="text"
                  placeholder="เช่น Carton, Pack"
                  value={formData.purchaseUnit}
                  onChange={(e) =>
                    setFormData({ ...formData, purchaseUnit: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DCE5F0] rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  อัตราแปลงหน่วย (Conversion Rate)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={formData.conversionRate}
                  onChange={(e) =>
                    setFormData({ ...formData, conversionRate: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DCE5F0] rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-[#0F172A] tabular-nums font-semibold"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">
                  1 {formData.purchaseUnit || formData.unit} = {formData.conversionRate || 1} {formData.unit}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  ราคาทุนมาตรฐาน (Standard Cost) * (บาท)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={formData.standardCost}
                  onChange={(e) =>
                    setFormData({ ...formData, standardCost: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DCE5F0] rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-emerald-700 font-bold tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Thresholds & Storage */}
          <div className="bg-white p-5 rounded-2xl border border-[#E2EAF4] shadow-2xs space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Sliders className="w-3.5 h-3.5" />
              </div>
              <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                3. เกณฑ์ควบคุมสต็อกและอุณหภูมิ (Stock Thresholds & Storage)
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  ปริมาณขั้นต่ำ (Minimum Stock)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.minStock}
                  onChange={(e) =>
                    setFormData({ ...formData, minStock: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DCE5F0] rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-[#0F172A] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-800 mb-1">
                  จุดสั่งซื้อซ้ำ (Reorder Point) *
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.reorderPoint}
                  onChange={(e) =>
                    setFormData({ ...formData, reorderPoint: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 bg-[#FFFDF5] border border-amber-300 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 text-amber-700 font-bold tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  ปริมาณสูงสุด (Maximum Stock)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.maxStock}
                  onChange={(e) =>
                    setFormData({ ...formData, maxStock: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DCE5F0] rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-[#0F172A] tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#334155] mb-1">
                  สต็อกสำรอง (Safety Stock)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.safetyStock}
                  onChange={(e) =>
                    setFormData({ ...formData, safetyStock: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DCE5F0] rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-[#0F172A] tabular-nums"
                />
              </div>

              <div className="md:col-span-4">
                <label className="block text-xs font-semibold text-[#334155] mb-1 flex items-center gap-1.5">
                  <ThermometerSnowflake className="w-3.5 h-3.5 text-cyan-600" />
                  <span>เงื่อนไขการเก็บรักษา (Temperature Requirement)</span>
                </label>
                <input
                  type="text"
                  placeholder="เช่น อุณหภูมิห้อง (20-25°C) หรือ แช่เย็น (2-8°C)"
                  value={formData.temperatureReq}
                  onChange={(e) =>
                    setFormData({ ...formData, temperatureReq: e.target.value })
                  }
                  className="w-full text-xs px-3 py-2 bg-white border border-[#DCE5F0] rounded-xl focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-100 text-[#0F172A]"
                />
              </div>
            </div>
          </div>

          {/* Modal Footer inside form */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 border border-[#E2EAF4] hover:bg-slate-100 text-[#334155] rounded-xl text-xs font-semibold transition-all shadow-2xs"
            >
              ยกเลิก (Cancel)
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>บันทึกการแก้ไข (Save Changes)</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

