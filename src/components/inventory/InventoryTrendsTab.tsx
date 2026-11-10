'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  CircleDollarSign,
  ArrowDownToLine,
  ArrowUpFromLine,
  Layers,
  AlertTriangle,
  CalendarClock,
  Filter,
  RotateCcw,
  Download,
  Printer,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  LineChart as LineChartIcon,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Sparkles,
  RefreshCw,
  Calendar,
  Building,
  Package,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useApp } from '@/context/AppContext';

export interface MonthlyTrendItem {
  monthIndex: number;
  monthKey: string;
  monthLabel: string;
  shortLabel: string;
  yearBE: number;
  openingQty: number;
  openingValue: number;
  inboundQty: number;
  inboundValue: number;
  outboundQty: number;
  outboundValue: number;
  adjustmentQty: number;
  adjustmentValue: number;
  endingQty: number;
  endingValue: number;
  momValueChange: number;
  momPercentChange: number;
  momQtyPercentChange: number;
  lowStockCount: number;
  outOfStockCount: number;
  nearExpiryCount: number;
}

export interface CategoryDistributionItem {
  id: string;
  code: string;
  name: string;
  itemCount: number;
  totalQty: number;
  totalValue: number;
  sharePercent: number;
}

export interface TrendsKpiSummary {
  endingInventoryValue: number;
  endingValueMoMPercent: number;
  totalInboundValue: number;
  totalInboundQty: number;
  totalOutboundValue: number;
  totalOutboundQty: number;
  endingStockQuantity: number;
  endingQtyMoMPercent: number;
  lowStockCount: number;
  outOfStockCount: number;
  nearExpiryCount: number;
  latestMonthLabel: string;
}

export interface WarehouseOption {
  id: string;
  code: string;
  name: string;
}

export interface CategoryOption {
  id: string;
  code: string;
  name: string;
}

interface InventoryTrendsTabProps {
  warehouses: WarehouseOption[];
}

type SortField =
  | 'monthIndex'
  | 'openingQty'
  | 'inboundQty'
  | 'outboundQty'
  | 'adjustmentQty'
  | 'endingQty'
  | 'endingValue'
  | 'momPercentChange';

type SortDirection = 'asc' | 'desc';

const CHART_CATEGORY_COLORS = [
  '#2563EB',
  '#0D9488',
  '#6366F1',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
];

export function InventoryTrendsTab({ warehouses }: InventoryTrendsTabProps) {
  const { selectedWarehouse, setSelectedWarehouse, addToast } = useApp();

  // Filter States
  const [calendarType, setCalendarType] = useState<'FISCAL' | 'CALENDAR'>(
    'FISCAL',
  );
  const [selectedYear, setSelectedYear] = useState<string>('2569');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('ALL_12M');
  const [filterWarehouse, setFilterWarehouse] = useState<string>(
    selectedWarehouse || '',
  );
  const [filterCategory, setFilterCategory] = useState<string>('');

  // Data States
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [kpiSummary, setKpiSummary] = useState<TrendsKpiSummary | null>(null);
  const [monthlySeries, setMonthlySeries] = useState<MonthlyTrendItem[]>([]);
  const [categoryDist, setCategoryDist] = useState<CategoryDistributionItem[]>(
    [],
  );

  // Table Sorting States
  const [sortField, setSortField] = useState<SortField>('monthIndex');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  // Sync global warehouse filter
  useEffect(() => {
    setFilterWarehouse(selectedWarehouse || '');
  }, [selectedWarehouse]);

  // Fetch Categories
  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data: unknown) => {
        if (Array.isArray(data)) {
          setCategories(data as CategoryOption[]);
        }
      })
      .catch((err: unknown) => {
        console.error('Error loading categories:', err);
      });
  }, []);

  const fetchTrendsData = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({
      calendarType,
      year: selectedYear,
      period: selectedPeriod,
    });
    if (filterWarehouse) params.set('warehouseId', filterWarehouse);
    if (filterCategory) params.set('categoryId', filterCategory);

    fetch(`/api/dashboard/trends?${params.toString()}`)
      .then((res) => {
        if (!res.ok) throw new Error('ไม่สามารถโหลดข้อมูลแนวโน้มคลังสินค้าได้');
        return res.json();
      })
      .then((data) => {
        setKpiSummary(data.kpiSummary || null);
        setMonthlySeries(
          Array.isArray(data.monthlySeries) ? data.monthlySeries : [],
        );
        setCategoryDist(
          Array.isArray(data.categoryDistribution)
            ? data.categoryDistribution
            : [],
        );
        setLoading(false);
      })
      .catch((err: unknown) => {
        console.error('Error fetching inventory trends:', err);
        setLoading(false);
      });
  }, [
    calendarType,
    selectedYear,
    selectedPeriod,
    filterWarehouse,
    filterCategory,
  ]);

  useEffect(() => {
    fetchTrendsData();
  }, [fetchTrendsData]);

  const handleResetFilters = () => {
    setCalendarType('FISCAL');
    setSelectedYear('2569');
    setSelectedPeriod('ALL_12M');
    setFilterWarehouse('');
    setSelectedWarehouse('');
    setFilterCategory('');
    addToast('info', 'รีเซ็ตตัวกรองแนวโน้มคลังสินค้าเป็นค่าเริ่มต้นแล้ว');
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const sortedTableRows = useMemo(() => {
    const copy = [...monthlySeries];
    copy.sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [monthlySeries, sortField, sortDir]);

  // Totals for Table Footer
  const tableTotals = useMemo(() => {
    if (monthlySeries.length === 0) {
      return {
        openingQty: 0,
        inboundQty: 0,
        outboundQty: 0,
        adjustmentQty: 0,
        endingQty: 0,
        endingValue: 0,
      };
    }
    const first = monthlySeries[0];
    const last = monthlySeries[monthlySeries.length - 1];
    return {
      openingQty: first.openingQty,
      inboundQty: monthlySeries.reduce((s, m) => s + m.inboundQty, 0),
      outboundQty: monthlySeries.reduce((s, m) => s + m.outboundQty, 0),
      adjustmentQty: monthlySeries.reduce((s, m) => s + m.adjustmentQty, 0),
      endingQty: last.endingQty,
      endingValue: last.endingValue,
    };
  }, [monthlySeries]);

  const handleExportExcelCSV = () => {
    if (sortedTableRows.length === 0) return;

    const headers = [
      'ลำดับ',
      'เดือน/ปี',
      'ยอดยกมา (หน่วย)',
      'รับเข้า (หน่วย)',
      'มูลค่ารับเข้า (บาท)',
      'เบิกจ่าย (หน่วย)',
      'มูลค่าเบิกจ่าย (บาท)',
      'ปรับปรุง (หน่วย)',
      'ยอดคงเหลือสุทธิ (หน่วย)',
      'มูลค่าคงเหลือสิ้นเดือน (บาท)',
      'เปลี่ยนแปลงจากเดือนก่อน (บาท)',
      'เปลี่ยนแปลง (%)',
      'สินค้า Low Stock (รายการ)',
      'สินค้า Out of Stock (รายการ)',
      'Lot ใกล้หมดอายุ (Lot)',
    ];

    const rows = sortedTableRows.map((m) => [
      m.monthIndex,
      `"${m.monthLabel}"`,
      m.openingQty,
      m.inboundQty,
      m.inboundValue,
      m.outboundQty,
      m.outboundValue,
      m.adjustmentQty,
      m.endingQty,
      m.endingValue,
      m.momValueChange,
      `${m.momPercentChange}%`,
      m.lowStockCount,
      m.outOfStockCount,
      m.nearExpiryCount,
    ]);

    const csvContent =
      '\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `Hospital_Inventory_Trends_${calendarType}_${selectedYear}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    addToast(
      'success',
      'ส่งออกรายงานแนวโน้มคลังสินค้า (Excel / CSV) เรียบร้อยแล้ว',
    );
  };

  const handleExportPDF = () => {
    addToast('info', 'กำลังเปิดหน้าต่างพิมพ์รายงาน PDF...');
    setTimeout(() => {
      window.print();
    }, 200);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 text-[#94A3B8] inline ml-1" />;
    }
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-[#2563EB] inline ml-1" />
    ) : (
      <ArrowDown className="w-3 h-3 text-[#2563EB] inline ml-1" />
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Trends Header & Multi-Dimension Filter Bar */}
      <div className="bg-gradient-to-r from-[#EFF6FF] via-[#F8FAFC] to-white rounded-3xl border border-[#E2EAF4] p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#2563EB]/10 text-[#2563EB] border border-[#2563EB]/20 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>12-Month Inventory Analytics & Snapshot</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-[#059669] border border-emerald-200">
                Stock Movement + Monthly Snapshot
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#14213D]">
              วิเคราะห์แนวโน้มสินค้าคงคลังรายเดือน (Inventory Trends)
            </h1>
            <p className="text-xs sm:text-sm text-[#64748B] max-w-3xl leading-relaxed">
              เปรียบเทียบมูลค่าคงคลัง การรับเข้า-เบิกจ่าย แนวโน้มความเสี่ยงสินค้าขาดแคลน และวันหมดอายุย้อนหลัง 12 เดือน คำนวณจากประวัติ Stock Movement และ Monthly Snapshot
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetFilters}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-[#475569] rounded-xl text-xs font-semibold border border-[#E2EAF4] transition-all shadow-2xs"
              title="ล้างตัวกรองทั้งหมด"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>รีเซ็ตตัวกรอง</span>
            </button>
            <button
              type="button"
              onClick={fetchTrendsData}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] hover:bg-[#164EAB] text-white rounded-xl text-xs font-bold transition-all shadow-xs active:scale-95"
              title="ประมวลผลข้อมูลใหม่"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
              />
              <span>อัปเดตข้อมูล</span>
            </button>
          </div>
        </div>

        {/* 5 Filter Controls Bar */}
        <div className="bg-white p-4 rounded-2xl border border-[#E2EAF4] shadow-2xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Filter 1: Fiscal Year vs Calendar Year */}
          <div>
            <label className="block text-[11px] font-bold text-[#475569] mb-1.5 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>รูปแบบปี (Year Type)</span>
            </label>
            <div className="grid grid-cols-2 bg-[#F5F8FC] p-1 rounded-xl border border-[#E2EAF4]">
              <button
                type="button"
                onClick={() => setCalendarType('FISCAL')}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all ${
                  calendarType === 'FISCAL'
                    ? 'bg-[#2563EB] text-white shadow-2xs'
                    : 'text-[#64748B] hover:text-[#14213D]'
                }`}
              >
                ปีงบประมาณ
              </button>
              <button
                type="button"
                onClick={() => setCalendarType('CALENDAR')}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all ${
                  calendarType === 'CALENDAR'
                    ? 'bg-[#2563EB] text-white shadow-2xs'
                    : 'text-[#64748B] hover:text-[#14213D]'
                }`}
              >
                ปีปฏิทิน
              </button>
            </div>
          </div>

          {/* Filter 2: Year Selector */}
          <div>
            <label
              htmlFor="trends-year-select"
              className="block text-[11px] font-bold text-[#475569] mb-1.5 flex items-center gap-1"
            >
              <CalendarClock className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>
                เลือกปี ({calendarType === 'FISCAL' ? 'ต.ค.–ก.ย.' : 'ม.ค.–ธ.ค.'})
              </span>
            </label>
            <select
              id="trends-year-select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full bg-[#F5F8FC] text-[#14213D] text-xs font-semibold rounded-xl px-3 py-2 border border-[#E2EAF4] focus:outline-none focus:border-[#2563EB] cursor-pointer"
            >
              <option value="2569">พ.ศ. 2569 (ปีปัจจุบัน)</option>
              <option value="2568">พ.ศ. 2568 (ย้อนหลัง 1 ปี)</option>
              <option value="2567">พ.ศ. 2567 (ย้อนหลัง 2 ปี)</option>
            </select>
          </div>

          {/* Filter 3: Month / Period Range */}
          <div>
            <label
              htmlFor="trends-period-select"
              className="block text-[11px] font-bold text-[#475569] mb-1.5 flex items-center gap-1"
            >
              <Filter className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>เลือกเดือน หรือช่วงเวลา</span>
            </label>
            <select
              id="trends-period-select"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="w-full bg-[#F5F8FC] text-[#14213D] text-xs font-semibold rounded-xl px-3 py-2 border border-[#E2EAF4] focus:outline-none focus:border-[#2563EB] cursor-pointer"
            >
              <option value="ALL_12M">ย้อนหลัง 12 เดือนเต็ม (Full 12 Months)</option>
              <option value="H1">ครึ่งปีแรก (เดือนที่ 1 - 6)</option>
              <option value="H2">ครึ่งปีหลัง (เดือนที่ 7 - 12)</option>
              <option value="Q1">ไตรมาสที่ 1 (Q1)</option>
              <option value="Q2">ไตรมาสที่ 2 (Q2)</option>
              <option value="Q3">ไตรมาสที่ 3 (Q3)</option>
              <option value="Q4">ไตรมาสที่ 4 (Q4)</option>
            </select>
          </div>

          {/* Filter 4: Warehouse */}
          <div>
            <label
              htmlFor="trends-warehouse-select"
              className="block text-[11px] font-bold text-[#475569] mb-1.5 flex items-center gap-1"
            >
              <Building className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>เลือกคลังสินค้า</span>
            </label>
            <select
              id="trends-warehouse-select"
              value={filterWarehouse}
              onChange={(e) => {
                setFilterWarehouse(e.target.value);
                setSelectedWarehouse(e.target.value);
              }}
              className="w-full bg-[#F5F8FC] text-[#14213D] text-xs font-semibold rounded-xl px-3 py-2 border border-[#E2EAF4] focus:outline-none focus:border-[#2563EB] cursor-pointer"
            >
              <option value="">ทุกคลังสินค้า (รวมทั้งโรงพยาบาล)</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({w.code})
                </option>
              ))}
            </select>
          </div>

          {/* Filter 5: Product Category */}
          <div>
            <label
              htmlFor="trends-category-select"
              className="block text-[11px] font-bold text-[#475569] mb-1.5 flex items-center gap-1"
            >
              <Package className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>เลือกประเภทสินค้า</span>
            </label>
            <select
              id="trends-category-select"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full bg-[#F5F8FC] text-[#14213D] text-xs font-semibold rounded-xl px-3 py-2 border border-[#E2EAF4] focus:outline-none focus:border-[#2563EB] cursor-pointer"
            >
              <option value="">ทุกประเภทสินค้า (All Categories)</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading || !kpiSummary ? (
        <div className="bg-white rounded-3xl border border-[#E2EAF4] p-12 flex flex-col items-center justify-center gap-3 shadow-xs">
          <RefreshCw className="w-8 h-8 text-[#2563EB] animate-spin" />
          <span className="text-sm font-bold text-[#14213D]">
            กำลังคำนวณแนวโน้มคลังสินค้า 12 เดือนจาก Stock Movement...
          </span>
        </div>
      ) : (
        <>
          {/* 2. 6 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* KPI 1: Ending Inventory Value */}
            <div className="bg-white p-5 rounded-2xl border border-[#E2EAF4] shadow-2xs flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#14213D] block">
                    มูลค่าสินค้าคงคลัง ณ สิ้นเดือน
                  </span>
                  <span className="text-[10px] text-[#94A3B8] font-mono">
                    Ending Inventory Value ({kpiSummary.latestMonthLabel})
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-blue-50 text-[#2563EB] border border-blue-200">
                  <CircleDollarSign className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#14213D] tabular-nums">
                  ฿{kpiSummary.endingInventoryValue.toLocaleString()}
                </span>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#E2EAF4] flex items-center justify-between text-xs">
                <span className="text-[#64748B]">เทียบกับเดือนก่อนหน้า</span>
                <span
                  className={`font-bold flex items-center gap-1 ${
                    kpiSummary.endingValueMoMPercent >= 0
                      ? 'text-emerald-600'
                      : 'text-rose-600'
                  }`}
                >
                  {kpiSummary.endingValueMoMPercent >= 0 ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {kpiSummary.endingValueMoMPercent >= 0 ? '+' : ''}
                    {kpiSummary.endingValueMoMPercent}%
                  </span>
                </span>
              </div>
            </div>

            {/* KPI 2: Total Inbound Value */}
            <div className="bg-white p-5 rounded-2xl border border-[#E2EAF4] shadow-2xs flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#14213D] block">
                    มูลค่ารับสินค้าเข้ารวม
                  </span>
                  <span className="text-[10px] text-[#94A3B8] font-mono">
                    Total Inbound Value (Goods Receipt)
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-200">
                  <ArrowDownToLine className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-emerald-700 tabular-nums">
                  ฿{kpiSummary.totalInboundValue.toLocaleString()}
                </span>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#E2EAF4] flex items-center justify-between text-xs">
                <span className="text-[#64748B]">ปริมาณรับเข้ารวม</span>
                <span className="font-bold text-emerald-700 tabular-nums">
                  +{kpiSummary.totalInboundQty.toLocaleString()} หน่วย
                </span>
              </div>
            </div>

            {/* KPI 3: Total Outbound Value */}
            <div className="bg-white p-5 rounded-2xl border border-[#E2EAF4] shadow-2xs flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#14213D] block">
                    มูลค่าเบิกจ่ายรวม
                  </span>
                  <span className="text-[10px] text-[#94A3B8] font-mono">
                    Total Outbound Value (Stock Issue)
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-200">
                  <ArrowUpFromLine className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#14213D] tabular-nums">
                  ฿{kpiSummary.totalOutboundValue.toLocaleString()}
                </span>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#E2EAF4] flex items-center justify-between text-xs">
                <span className="text-[#64748B]">ปริมาณเบิกจ่ายรวม</span>
                <span className="font-bold text-indigo-600 tabular-nums">
                  -{kpiSummary.totalOutboundQty.toLocaleString()} หน่วย
                </span>
              </div>
            </div>

            {/* KPI 4: Ending Stock Quantity */}
            <div className="bg-white p-5 rounded-2xl border border-[#E2EAF4] shadow-2xs flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#14213D] block">
                    จำนวนสินค้าคงเหลือ
                  </span>
                  <span className="text-[10px] text-[#94A3B8] font-mono">
                    Ending Stock Balance Quantity
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600 border border-teal-200">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#14213D] tabular-nums">
                  {kpiSummary.endingStockQuantity.toLocaleString()}
                </span>
                <span className="text-xs text-[#64748B] font-medium">
                  หน่วยนับ
                </span>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#E2EAF4] flex items-center justify-between text-xs">
                <span className="text-[#64748B]">เทียบกับเดือนก่อนหน้า</span>
                <span
                  className={`font-bold flex items-center gap-1 ${
                    kpiSummary.endingQtyMoMPercent >= 0
                      ? 'text-emerald-600'
                      : 'text-rose-600'
                  }`}
                >
                  {kpiSummary.endingQtyMoMPercent >= 0 ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {kpiSummary.endingQtyMoMPercent >= 0 ? '+' : ''}
                    {kpiSummary.endingQtyMoMPercent}%
                  </span>
                </span>
              </div>
            </div>

            {/* KPI 5: Low Stock Items Count (Semantic Warning Color) */}
            <div
              className={`bg-white p-5 rounded-2xl border shadow-2xs flex flex-col justify-between ${
                kpiSummary.lowStockCount > 0
                  ? 'border-amber-300 ring-1 ring-amber-400/20'
                  : 'border-[#E2EAF4]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#14213D] block">
                    จำนวนสินค้า Low Stock
                  </span>
                  <span className="text-[10px] text-[#94A3B8] font-mono">
                    Items Below Minimum Safety Point
                  </span>
                </div>
                <div
                  className={`p-2.5 rounded-xl border ${
                    kpiSummary.lowStockCount > 0
                      ? 'bg-amber-50 text-amber-600 border-amber-300'
                      : 'bg-emerald-50 text-emerald-600 border-emerald-200'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span
                  className={`text-2xl sm:text-3xl font-extrabold tabular-nums ${
                    kpiSummary.lowStockCount > 0
                      ? 'text-amber-600'
                      : 'text-emerald-600'
                  }`}
                >
                  {kpiSummary.lowStockCount}
                </span>
                <span className="text-xs text-[#64748B] font-medium">
                  รายการ (ขาดสต็อก: {kpiSummary.outOfStockCount})
                </span>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#E2EAF4] flex items-center justify-between text-xs">
                <span className="text-[#64748B]">สถานะความเสี่ยง</span>
                {kpiSummary.lowStockCount > 0 ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                    เฝ้าระวังสั่งซื้อเพิ่ม
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    ปลอดภัยทุกรายการ
                  </span>
                )}
              </div>
            </div>

            {/* KPI 6: Near Expiry Items Count (Semantic Warning Color) */}
            <div
              className={`bg-white p-5 rounded-2xl border shadow-2xs flex flex-col justify-between ${
                kpiSummary.nearExpiryCount > 0
                  ? 'border-orange-300 ring-1 ring-orange-400/20'
                  : 'border-[#E2EAF4]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#14213D] block">
                    จำนวนสินค้าใกล้หมดอายุ
                  </span>
                  <span className="text-[10px] text-[#94A3B8] font-mono">
                    Near Expiry Lots (&lt; 90 Days)
                  </span>
                </div>
                <div
                  className={`p-2.5 rounded-xl border ${
                    kpiSummary.nearExpiryCount > 0
                      ? 'bg-orange-50 text-orange-600 border-orange-300'
                      : 'bg-emerald-50 text-emerald-600 border-emerald-200'
                  }`}
                >
                  <CalendarClock className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span
                  className={`text-2xl sm:text-3xl font-extrabold tabular-nums ${
                    kpiSummary.nearExpiryCount > 0
                      ? 'text-orange-600'
                      : 'text-emerald-600'
                  }`}
                >
                  {kpiSummary.nearExpiryCount}
                </span>
                <span className="text-xs text-[#64748B] font-medium">Lot</span>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#E2EAF4] flex items-center justify-between text-xs">
                <span className="text-[#64748B]">การควบคุม FEFO</span>
                {kpiSummary.nearExpiryCount > 0 ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-100 text-orange-800 border border-orange-300">
                    เร่งจ่ายตามลำดับ FEFO
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    อายุคงเหลือปกติ
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* 3. Full-Width Analytical Charts (1 Chart Per Row - Full Horizontal Span) */}
          <div className="space-y-6">
            {/* Chart 1: Inventory Value Trend (Full Width) */}
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E2EAF4] shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <LineChartIcon className="w-4 h-4 text-[#2563EB] shrink-0" />
                    <h2 className="text-sm sm:text-base font-bold text-[#14213D]">
                      1. แนวโน้มมูลค่าสินค้าคงคลัง (Inventory Value Trend)
                    </h2>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    มูลค่าสินค้าคงคลัง ณ สิ้นเดือน ย้อนหลังตามช่วงเวลาที่เลือก (บาท)
                  </p>
                </div>
                <span className="text-[11px] font-bold text-[#2563EB] bg-blue-50 px-3 py-1 rounded-full border border-blue-200 whitespace-nowrap shrink-0 self-start sm:self-center">
                  Monthly Snapshot
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={monthlySeries}
                    margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                  >
                    <defs>
                      <linearGradient
                        id="colorEndingVal"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#2563EB"
                          stopOpacity={0.25}
                        />
                        <stop
                          offset="95%"
                          stopColor="#2563EB"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2EAF4" />
                    <XAxis
                      dataKey="shortLabel"
                      tick={{ fontSize: 11, fill: '#64748B' }}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      tickFormatter={(v) => `฿${(Number(v) / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#14213D',
                        borderRadius: '12px',
                        border: 'none',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                      formatter={(val: any) => [
                        `฿${Number(val).toLocaleString()}`,
                        'มูลค่าคงคลังสิ้นเดือน',
                      ]}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Area
                      type="monotone"
                      dataKey="endingValue"
                      name="มูลค่าสินค้าคงคลัง (บาท)"
                      stroke="#2563EB"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#colorEndingVal)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Stock Movement Comparison (Full Width) */}
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E2EAF4] shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <h2 className="text-sm sm:text-base font-bold text-[#14213D]">
                      2. เปรียบเทียบมูลค่ารับเข้าและเบิกจ่าย (Stock Movement Comparison)
                    </h2>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    เปรียบเทียบมูลค่ารับเข้าคลัง (GR) และมูลค่าเบิกจ่าย (Issue) รายเดือน
                  </p>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 whitespace-nowrap shrink-0 self-start sm:self-center">
                  Inbound vs Outbound
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlySeries}
                    margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                    barGap={6}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2EAF4" />
                    <XAxis
                      dataKey="shortLabel"
                      tick={{ fontSize: 11, fill: '#64748B' }}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#64748B' }}
                      tickFormatter={(v) => `฿${(Number(v) / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#14213D',
                        borderRadius: '12px',
                        border: 'none',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                      formatter={(val: any, name: any) => [
                        `฿${Number(val).toLocaleString()}`,
                        name === 'inboundValue'
                          ? 'มูลค่ารับเข้า (Inbound)'
                          : 'มูลค่าเบิกจ่าย (Outbound)',
                      ]}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="inboundValue"
                      name="มูลค่ารับเข้า (Inbound)"
                      fill="#10B981"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={36}
                    />
                    <Bar
                      dataKey="outboundValue"
                      name="มูลค่าเบิกจ่าย (Outbound)"
                      fill="#2563EB"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={36}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 3: Stock Quantity Trend (Full Width) */}
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E2EAF4] shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-teal-600 shrink-0" />
                    <h2 className="text-sm sm:text-base font-bold text-[#14213D]">
                      3. แนวโน้มจำนวนสินค้าคงเหลือ (Stock Quantity Trend)
                    </h2>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    เปรียบเทียบยอดยกมาต้นเดือน (Opening) และยอดคงเหลือสุทธิปลายเดือน (Ending)
                  </p>
                </div>
                <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200 whitespace-nowrap shrink-0 self-start sm:self-center">
                  Quantity Balance
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={monthlySeries}
                    margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2EAF4" />
                    <XAxis
                      dataKey="shortLabel"
                      tick={{ fontSize: 11, fill: '#64748B' }}
                    />
                    <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#14213D',
                        borderRadius: '12px',
                        border: 'none',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                      formatter={(val: any) => [
                        `${Number(val).toLocaleString()} หน่วย`,
                      ]}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      type="monotone"
                      dataKey="openingQty"
                      name="ยอดยกมา (Opening)"
                      stroke="#94A3B8"
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="endingQty"
                      name="ยอดคงเหลือสุทธิ (Ending)"
                      stroke="#0D9488"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 4: Inventory Health Trend (Full Width) */}
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E2EAF4] shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-amber-600 shrink-0" />
                    <h2 className="text-sm sm:text-base font-bold text-[#14213D]">
                      4. แนวโน้มสุขภาพคลังสินค้า (Inventory Health Trend)
                    </h2>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    เปรียบเทียบจำนวนรายการ Low Stock, Out of Stock และ Lot ใกล้หมดอายุ (&lt; 90 วัน) ในแต่ละเดือน
                  </p>
                </div>
                <span className="text-[11px] font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200 whitespace-nowrap shrink-0 self-start sm:self-center">
                  Risk & FEFO Monitoring
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={monthlySeries}
                    margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                    barGap={4}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2EAF4" />
                    <XAxis
                      dataKey="shortLabel"
                      tick={{ fontSize: 11, fill: '#64748B' }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#64748B' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#14213D',
                        borderRadius: '12px',
                        border: 'none',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar
                      dataKey="lowStockCount"
                      name="Low Stock (ใกล้หมด)"
                      fill="#F59E0B"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={28}
                    />
                    <Bar
                      dataKey="outOfStockCount"
                      name="Out of Stock (หมดคลัง)"
                      fill="#EF4444"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={28}
                    />
                    <Bar
                      dataKey="nearExpiryCount"
                      name="Near Expiry (<90 วัน)"
                      fill="#8B5CF6"
                      radius={[4, 4, 0, 0]}
                      maxBarSize={28}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 5: Category Distribution (Full Width Horizontal Split) */}
            <div className="bg-white p-5 sm:p-6 rounded-3xl border border-[#E2EAF4] shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <PieChartIcon className="w-4 h-4 text-[#6366F1] shrink-0" />
                    <h2 className="text-sm sm:text-base font-bold text-[#14213D]">
                      5. สัดส่วนมูลค่าสินค้าแยกตามประเภท (Category Distribution)
                    </h2>
                  </div>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    การกระจายมูลค่าสินค้าคงคลังและสัดส่วนตามหมวดหมู่เวชภัณฑ์
                  </p>
                </div>
                <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200 whitespace-nowrap shrink-0 self-start sm:self-center">
                  {categoryDist.length} หมวดหมู่สินค้า
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-5 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryDist}
                        dataKey="totalValue"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={90}
                        paddingAngle={3}
                      >
                        {categoryDist.map((entry, idx) => (
                          <Cell
                            key={entry.id}
                            fill={
                              CHART_CATEGORY_COLORS[
                                idx % CHART_CATEGORY_COLORS.length
                              ]
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#14213D',
                          borderRadius: '12px',
                          border: 'none',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                        formatter={(val: any) =>
                          `฿${Number(val).toLocaleString()}`
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="lg:col-span-7 space-y-3">
                  {categoryDist.map((cat, idx) => {
                    const color =
                      CHART_CATEGORY_COLORS[idx % CHART_CATEGORY_COLORS.length];
                    return (
                      <div
                        key={cat.id}
                        className="p-3 rounded-2xl bg-[#F8FAFC] border border-[#E2EAF4] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: color }}
                          />
                          <span className="text-xs font-bold text-[#14213D] truncate">
                            {cat.name}
                          </span>
                          <span className="text-[11px] text-[#94A3B8]">
                            ({cat.itemCount} รายการ • {cat.totalQty.toLocaleString()} หน่วย)
                          </span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                          <span className="text-xs font-extrabold text-[#14213D] tabular-nums">
                            ฿{cat.totalValue.toLocaleString()}
                          </span>
                          <span className="text-[11px] font-bold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-200 min-w-[48px] text-center tabular-nums">
                            {cat.sharePercent}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 5. Monthly Inventory Comparison Analytical Table */}
          <div className="bg-white rounded-3xl border border-[#E2EAF4] shadow-xs overflow-hidden">
            <div className="p-5 sm:p-6 border-b border-[#E2EAF4] flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#F8FAFC] to-white">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[#14213D]">
                    ตารางวิเคราะห์เปรียบเทียบข้อมูลสินค้าคงคลังรายเดือน (Monthly Inventory Ledger Comparison)
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                    {sortedTableRows.length} เดือน
                  </span>
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  สมการกระทบยอดคลังสินค้า: ยอดคงเหลือสุทธิ = ยอดยกมา + รับเข้า - เบิกจ่าย ± ปรับปรุง (คลิกหัวตารางเพื่อเรียงลำดับ)
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleExportExcelCSV}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-2xs"
                  aria-label="ส่งออกตารางแนวโน้มคลังสินค้าเป็นไฟล์ Excel CSV"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Excel (CSV)</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPDF}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-[#14213D] rounded-xl text-xs font-bold border border-[#E2EAF4] transition-all shadow-2xs"
                  aria-label="พิมพ์หรือส่งออกรายงานเป็น PDF"
                >
                  <Printer className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Export PDF / พิมพ์</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F5F8FC] text-[#334155] border-b border-[#E2EAF4] uppercase font-bold text-[11px] tracking-wider">
                  <tr>
                    <th
                      scope="col"
                      onClick={() => handleSort('monthIndex')}
                      className="py-3.5 px-4 cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap"
                    >
                      เดือน / ปี {renderSortIcon('monthIndex')}
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSort('openingQty')}
                      className="py-3.5 px-3 text-right cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap"
                    >
                      ยอดยกมา {renderSortIcon('openingQty')}
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSort('inboundQty')}
                      className="py-3.5 px-3 text-right text-emerald-700 cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap"
                    >
                      รับเข้า (+) {renderSortIcon('inboundQty')}
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSort('outboundQty')}
                      className="py-3.5 px-3 text-right text-indigo-700 cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap"
                    >
                      เบิกจ่าย (-) {renderSortIcon('outboundQty')}
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSort('adjustmentQty')}
                      className="py-3.5 px-3 text-right cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap"
                    >
                      ปรับปรุง (±) {renderSortIcon('adjustmentQty')}
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSort('endingQty')}
                      className="py-3.5 px-3 text-right text-[#2563EB] cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap"
                    >
                      ยอดคงเหลือ {renderSortIcon('endingQty')}
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSort('endingValue')}
                      className="py-3.5 px-4 text-right cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap"
                    >
                      มูลค่าสินค้าคงเหลือ (บาท) {renderSortIcon('endingValue')}
                    </th>
                    <th
                      scope="col"
                      onClick={() => handleSort('momPercentChange')}
                      className="py-3.5 px-4 text-right cursor-pointer hover:bg-slate-200/60 transition-colors whitespace-nowrap"
                    >
                      เทียบเดือนก่อนหน้า (MoM) {renderSortIcon('momPercentChange')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2EAF4]">
                  {sortedTableRows.map((row) => {
                    const isPositiveChange = row.momPercentChange >= 0;
                    return (
                      <tr
                        key={row.monthKey}
                        className="hover:bg-[#F5F8FC] transition-colors"
                      >
                        <td className="py-3 px-4 font-bold text-[#14213D] whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 rounded-lg bg-blue-50 text-[#2563EB] font-mono text-[11px] flex items-center justify-center font-bold border border-blue-100">
                              {row.monthIndex}
                            </span>
                            <span>{row.monthLabel}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-medium text-[#475569] tabular-nums whitespace-nowrap">
                          {row.openingQty.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-emerald-600 tabular-nums whitespace-nowrap">
                          +{row.inboundQty.toLocaleString()}
                          <div className="text-[10px] text-[#94A3B8] font-normal">
                            ฿{row.inboundValue.toLocaleString()}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-indigo-600 tabular-nums whitespace-nowrap">
                          -{row.outboundQty.toLocaleString()}
                          <div className="text-[10px] text-[#94A3B8] font-normal">
                            ฿{row.outboundValue.toLocaleString()}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-medium tabular-nums whitespace-nowrap">
                          <span
                            className={
                              row.adjustmentQty >= 0
                                ? 'text-teal-600'
                                : 'text-amber-600'
                            }
                          >
                            {row.adjustmentQty > 0
                              ? `+${row.adjustmentQty.toLocaleString()}`
                              : row.adjustmentQty.toLocaleString()}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-extrabold text-[#2563EB] bg-blue-50/30 tabular-nums whitespace-nowrap">
                          {row.endingQty.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right font-extrabold text-[#14213D] tabular-nums whitespace-nowrap">
                          ฿{row.endingValue.toLocaleString()}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex flex-col items-end">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                isPositiveChange
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {isPositiveChange ? (
                                <TrendingUp className="w-3 h-3" />
                              ) : (
                                <TrendingDown className="w-3 h-3" />
                              )}
                              <span>
                                {isPositiveChange ? '+' : ''}
                                {row.momPercentChange}%
                              </span>
                            </span>
                            <span className="text-[10px] text-[#64748B] tabular-nums mt-0.5">
                              {row.momValueChange >= 0 ? '+' : ''}฿
                              {row.momValueChange.toLocaleString()}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-[#F8FAFC] border-t-2 border-[#E2EAF4] font-bold text-xs text-[#14213D]">
                  <tr>
                    <td className="py-3.5 px-4">
                      สรุปภาพรวมช่วงเวลา ({sortedTableRows.length} เดือน)
                    </td>
                    <td className="py-3.5 px-3 text-right tabular-nums text-[#475569]">
                      {tableTotals.openingQty.toLocaleString()}{' '}
                      <span className="text-[10px] font-normal block text-[#94A3B8]">
                        (ต้นงวด)
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right tabular-nums text-emerald-700">
                      +{tableTotals.inboundQty.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-3 text-right tabular-nums text-indigo-700">
                      -{tableTotals.outboundQty.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-3 text-right tabular-nums text-[#475569]">
                      {tableTotals.adjustmentQty > 0
                        ? `+${tableTotals.adjustmentQty.toLocaleString()}`
                        : tableTotals.adjustmentQty.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-3 text-right tabular-nums text-[#2563EB] bg-blue-50/50">
                      {tableTotals.endingQty.toLocaleString()}{' '}
                      <span className="text-[10px] font-normal block text-[#2563EB]">
                        (ปลายงวด)
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-emerald-700">
                      ฿{tableTotals.endingValue.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right text-[11px] text-[#64748B]">
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>กระทบยอดตรง</span>
                      </span>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

