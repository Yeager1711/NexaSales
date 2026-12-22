'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
    CalendarDays,
    Check,
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    CircleAlert,
    Clock3,
    Package,
    Search,
    ShoppingBag,
    TrendingUp,
    X,
} from 'lucide-react';
import styles from './styles/home.module.scss';

type Product = 'Pandan USA' | 'Wofara 300WG' | 'Rầy xanh';
type OrderStatus = 'ordered' | 'shipping' | 'received' | 'distributed' | 'completed' | 'out-of-stock';

type PaymentStatus = 'pending' | 'paid';

interface Order {
    id: string;
    customer: string;
    date: string;
    product: Product;
    quantity: number;
    sellingPrice: number;
    differenceQuantity: number;
    differencePrice: number;
    revenue: number;
    differenceRevenue: number;
    profit: number;
    status: OrderStatus;
    paymentStatus?: PaymentStatus;
    note?: string;
}

type TimelineStep = {
    id: string;
    title: string;
    description: string;
    icon: typeof ShoppingBag;
};

type SelectOption = {
    value: string;
    label: string;
};

/* ===================== CUSTOM SELECT ===================== */
function CustomSelect({
    value,
    onChange,
    options,
    icon,
}: {
    value: string;
    onChange: (value: string) => void;
    options: SelectOption[];
    icon: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    const selected = options.find((o) => o.value === value) || options[0];

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className={styles.selectWrap} ref={ref}>
            <button
                type="button"
                className={`${styles.selectTrigger} ${open ? styles.selectOpen : ''}`}
                onClick={() => setOpen((prev) => !prev)}
            >
                <span className={styles.selectIcon}>{icon}</span>
                <span className={styles.selectLabel}>{selected.label}</span>
                <ChevronDown size={15} className={styles.selectChevron} />
            </button>

            {open && (
                <div className={styles.dropdown}>
                    {options.map((opt) => (
                        <button
                            key={opt.value}
                            type="button"
                            className={`${styles.dropdownItem} ${opt.value === value ? styles.dropdownItemActive : ''}`}
                            onClick={() => {
                                onChange(opt.value);
                                setOpen(false);
                            }}
                        >
                            <span>{opt.label}</span>
                            {opt.value === value && <Check size={14} strokeWidth={2.5} />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

/* ===================== DATA ===================== */

const orders: Order[] = [
    {
        id: 'DH-001',
        customer: 'Chị 4',
        date: '21/11/2026',
        product: 'Pandan USA',
        quantity: 50,
        sellingPrice: 32000,
        differenceQuantity: 50,
        differencePrice: 25000,
        revenue: 1600000,
        differenceRevenue: 1250000,
        profit: 350000,
        status: 'completed',
        paymentStatus: 'paid',
    },
    {
        id: 'DH-002',
        customer: 'Chị Châu',
        date: '05/12/2026',
        product: 'Pandan USA',
        quantity: 100,
        sellingPrice: 28000,
        differenceQuantity: 100,
        differencePrice: 25000,
        revenue: 2800000,
        differenceRevenue: 2500000,
        profit: 300000,
        status: 'completed',
        paymentStatus: 'paid',
    },
    {
        id: 'DH-003',
        customer: 'Đơn số lượng lớn Panda',
        date: '06/12/2026',
        product: 'Pandan USA',
        quantity: 800,
        sellingPrice: 28000,
        differenceQuantity: 800,
        differencePrice: 25000,
        revenue: 22400000,
        differenceRevenue: 20000000,
        profit: 2400000,
        status: 'out-of-stock',
        note: 'Sản phẩm hiện đang hết hàng. Đơn hàng chưa được đặt.',
    },
    {
        id: 'DH-004',
        customer: 'Chị 4 Ân',
        date: '07/12/2026',
        product: 'Pandan USA',
        quantity: 200,
        sellingPrice: 28000,
        differenceQuantity: 200,
        differencePrice: 25000,
        revenue: 5600000,
        differenceRevenue: 5000000,
        profit: 600000,
        status: 'out-of-stock',
        note: 'Sản phẩm Pandan USA hiện đang hết hàng. Đơn hàng chưa được đặt.',
    },
    {
        id: 'DH-005',
        customer: 'Chị 10 Công',
        date: '07/12/2026',
        product: 'Pandan USA',
        quantity: 200,
        sellingPrice: 28000,
        differenceQuantity: 200,
        differencePrice: 25000,
        revenue: 5600000,
        differenceRevenue: 5000000,
        profit: 600000,
        status: 'out-of-stock',
        note: 'Sản phẩm Pandan USA hiện đang hết hàng. Đơn hàng chưa được đặt.',
    },
    {
        id: 'DH-006',
        customer: 'Dì Út (Cai Lậy)',
        date: '07/12/2026',
        product: 'Pandan USA',
        quantity: 100,
        sellingPrice: 28000,
        differenceQuantity: 100,
        differencePrice: 25000,
        revenue: 2800000,
        differenceRevenue: 2500000,
        profit: 300000,
        status: 'out-of-stock',
        note: 'Sản phẩm Pandan USA hiện đang hết hàng. Đơn hàng chưa được đặt.',
    },
    {
        id: 'DH-007',
        customer: 'Cô Hồng',
        date: '13/12/2026',
        product: 'Wofara 300WG',
        quantity: 200,
        sellingPrice: 28000,
        differenceQuantity: 200,
        differencePrice: 24000,
        revenue: 5600000,
        differenceRevenue: 4800000,
        profit: 800000,
        status: 'completed',
        paymentStatus: 'paid',
    },
    {
        id: 'DH-008',
        customer: 'Chị 2 Đực',
        date: '17/12/2026',
        product: 'Wofara 300WG',
        quantity: 200,
        sellingPrice: 28000,
        differenceQuantity: 200,
        differencePrice: 24000,
        revenue: 5600000,
        differenceRevenue: 4800000,
        profit: 800000,
        status: 'distributed',
        paymentStatus: 'pending',
        note: 'Đã phân phối hàng cho nông dân. Đang chờ thu tiền.',
    },
    {
        id: 'DH-009',
        customer: 'Dì 8',
        date: '19/12/2026',
        product: 'Wofara 300WG',
        quantity: 200,
        sellingPrice: 28000,
        differenceQuantity: 200,
        differencePrice: 24000,
        revenue: 5600000,
        differenceRevenue: 4800000,
        profit: 800000,
        status: 'received',
        status: 'completed',
        note: 'Đơn vị cung cấp đang vận chuyển hàng đến bạn.',
    },
    {
        id: 'DH-010',
        customer: 'Khách hàng Rầy xanh',
        date: '19/12/2026',
        product: 'Rầy xanh',
        quantity: 200,
        sellingPrice: 24000,
        differenceQuantity: 200,
        differencePrice: 20900,
        revenue: 4800000,
        differenceRevenue: 4180000,
        profit: 620000,
        status: 'distributed',
        paymentStatus: 'pending',
        note: 'Đã phân phối hàng cho nông dân. Đang chờ thu tiền.',
    },
    {
        id: 'DH-011',
        customer: 'Chị Thảo',
        date: '20/12/2026',
        product: 'Wofara 300WG',
        quantity: 200,
        sellingPrice: 28000,
        differenceQuantity: 200,
        differencePrice: 23000,
        revenue: 5600000,
        differenceRevenue: 4600000,
        profit: 1000000,
        status: 'received',
        paymentStatus: 'pending',
        note: 'Đơn hàng đã được đặt với đơn vị cung cấp.',
    },
    {
        id: 'DH-012',
        customer: 'Chị Thảo',
        date: '20/12/2026',
        product: 'Pandan USA',
        quantity: 200,
        sellingPrice: 28000,
        differenceQuantity: 200,
        differencePrice: 25000,
        revenue: 5600000,
        differenceRevenue: 5000000,
        profit: 600000,
        status: 'out-of-stock',
        note: 'Sản phẩm Pandan USA hiện đang hết hàng. Đơn hàng chưa được đặt.',
    },
];

const statusInfo: Record<
    OrderStatus,
    {
        label: string;
        className: string;
        icon: typeof ShoppingBag;
    }
> = {
    ordered: {
        label: 'Đã đặt hàng',
        className: 'ordered',
        icon: ShoppingBag,
    },
    shipping: {
        label: 'Đang vận chuyển',
        className: 'shipping',
        icon: Package,
    },
    received: {
        label: 'Đã nhập hàng',
        className: 'received',
        icon: CheckCircle2,
    },
    distributed: {
        label: 'Đã phân phối',
        className: 'received',
        icon: Check,
    },
    completed: {
        label: 'Hoàn tất',
        className: 'delivered',
        icon: CheckCircle2,
    },
    'out-of-stock': {
        label: 'Hết hàng',
        className: 'outOfStock',
        icon: CircleAlert,
    },
};

const paymentStatusInfo: Record<
    PaymentStatus,
    {
        label: string;
        className: string;
        icon: typeof Clock3;
    }
> = {
    pending: {
        label: 'Chưa thu tiền',
        className: 'paymentPending',
        icon: Clock3,
    },
    paid: {
        label: 'Đã thu tiền',
        className: 'paymentPaid',
        icon: CheckCircle2,
    },
};

const timelineSteps: TimelineStep[] = [
    {
        id: 'ordered',
        title: 'Đã đặt hàng',
        description: 'Đơn hàng đã được đặt với đơn vị cung cấp.',
        icon: ShoppingBag,
    },
    {
        id: 'shipping',
        title: 'Đang vận chuyển',
        description: 'Đơn vị cung cấp đang vận chuyển hàng đến bạn.',
        icon: Package,
    },
    {
        id: 'received',
        title: 'Đã nhập hàng',
        description: 'Bạn đã nhận hàng từ đơn vị cung cấp.',
        icon: CheckCircle2,
    },
    {
        id: 'distributed',
        title: 'Đã phân phối',
        description: 'Bạn đã giao hàng đến nông dân.',
        icon: Check,
    },
    {
        id: 'completed',
        title: 'Hoàn tất',
        description: 'Đã phân phối hàng và thu đủ tiền từ nông dân.',
        icon: CheckCircle2,
    },
];

const statusOrder: OrderStatus[] = ['ordered', 'shipping', 'received', 'distributed', 'completed'];

const productOptions: SelectOption[] = [
    { value: 'all', label: 'Tất cả mặt hàng' },
    { value: 'Pandan USA', label: 'Pandan USA' },
    { value: 'Wofara 300WG', label: 'Wofara 300WG' },
    { value: 'Rầy xanh', label: 'Rầy xanh' },
];

const statusOptions: SelectOption[] = [
    { value: 'all', label: 'Tất cả trạng thái' },
    { value: 'ordered', label: 'Đã đặt hàng' },
    { value: 'shipping', label: 'Đang vận chuyển' },
    { value: 'received', label: 'Đã nhập hàng' },
    { value: 'distributed', label: 'Đã phân phối' },
    { value: 'completed', label: 'Hoàn tất' },
    { value: 'out-of-stock', label: 'Hết hàng' },
];

const paymentOptions: SelectOption[] = [
    { value: 'all', label: 'Tất cả thanh toán' },
    { value: 'pending', label: 'Chưa thu tiền' },
    { value: 'paid', label: 'Đã thu tiền' },
];

/* ===================== HELPERS ===================== */
const formatMoney = (value: number) => new Intl.NumberFormat('vi-VN').format(value) + 'đ';

const formatCompactMoney = (value: number) => {
    if (value >= 1000000) {
        return `${(value / 1000000).toLocaleString('vi-VN', {
            maximumFractionDigits: 2,
        })}tr`;
    }

    if (value >= 1000) {
        return `${(value / 1000).toLocaleString('vi-VN')}k`;
    }

    return formatMoney(value);
};

const formatQuantity = (value: number) => new Intl.NumberFormat('vi-VN').format(value);

const parseOrderDate = (date: string): number => {
    const [day, month, year] = date.split('/').map(Number);
    return new Date(year, month - 1, day).getTime();
};

function getCurrentStatus(order: Order) {
    return statusInfo[order.status];
}

function getTimelineStepState(order: Order, stepId: string) {
    if (order.status === 'out-of-stock') {
        return 'upcoming';
    }

    if (order.status === 'completed') {
        return 'completed';
    }

    const currentIndex = statusOrder.indexOf(order.status);
    const stepIndex = statusOrder.indexOf(stepId as OrderStatus);

    if (stepIndex < currentIndex) {
        return 'completed';
    }

    if (stepIndex === currentIndex) {
        return 'current';
    }

    return 'upcoming';
}

/* ===================== COMPONENT ===================== */
export default function OrderManagement() {
    const [selectedProduct, setSelectedProduct] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [selectedPayment, setSelectedPayment] = useState('all');
    const [search, setSearch] = useState('');
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [drawerVisible, setDrawerVisible] = useState(false);

    const filteredOrders = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return orders
            .filter((order) => {
                const matchesProduct = selectedProduct === 'all' || order.product === selectedProduct;
                const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
                const matchesPayment = selectedPayment === 'all' || order.paymentStatus === selectedPayment;

                const matchesSearch =
                    order.customer.toLowerCase().includes(keyword) ||
                    order.id.toLowerCase().includes(keyword) ||
                    order.product.toLowerCase().includes(keyword);

                return matchesProduct && matchesStatus && matchesPayment && matchesSearch;
            })
            .sort((a, b) => parseOrderDate(b.date) - parseOrderDate(a.date));
    }, [selectedProduct, selectedStatus, selectedPayment, search]);

    const totals = useMemo(() => {
        const confirmedOrders = orders.filter((order) => order.status !== 'out-of-stock');
        const distributedOrders = confirmedOrders.filter(
            (order) => order.status === 'distributed' || order.status === 'completed'
        );
        const unpaidOrders = distributedOrders.filter(
            (order) => order.status === 'distributed' && order.paymentStatus === 'pending'
        );
        const expectedOrders = orders.filter((order) => order.status === 'out-of-stock');

        return {
            totalOrders: confirmedOrders.length,
            distributed: distributedOrders.length,
            revenue: confirmedOrders.reduce((sum, order) => sum + order.revenue, 0),
            profit: confirmedOrders.reduce((sum, order) => sum + order.profit, 0),
            expectedProfit: expectedOrders.reduce((sum, order) => sum + order.profit, 0),
            unpaidCount: unpaidOrders.length,
        };
    }, []);

    const openDetails = (order: Order) => {
        setSelectedOrder(order);
        requestAnimationFrame(() => {
            setDrawerVisible(true);
        });
    };

    const closeDetails = () => {
        setDrawerVisible(false);
        window.setTimeout(() => {
            setSelectedOrder(null);
        }, 400);
    };

    useEffect(() => {
        if (!selectedOrder) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                closeDetails();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [selectedOrder]);

    const resetFilters = () => {
        setSelectedProduct('all');
        setSelectedStatus('all');
        setSelectedPayment('all');
        setSearch('');
    };

    return (
        <main className={styles.page}>
            <div className={styles.container}>
                {/* HEADER */}
                <header className={styles.header}>
                    <div className={styles.headerLeft}>
                        <div className={styles.brandMark}>
                            <ShoppingBag size={21} strokeWidth={1.7} />
                        </div>

                        <div>
                            <div className={styles.breadcrumb}>
                                QUẢN LÝ <span>/</span> KINH DOANH
                            </div>
                            <h1>Đơn đặt hàng</h1>
                            <p>Theo dõi đặt hàng, nhập hàng và phân phối.</p>
                        </div>
                    </div>

                    <div className={styles.headerDate}>
                        <CalendarDays size={17} />
                        <span>Tháng 12, 2026</span>
                    </div>
                </header>

                {/* OVERVIEW */}
                <div className={styles.overview}>
                    <div className={styles.overviewHeading}>
                        <div>
                            <span className={styles.sectionEyebrow}>BUSINESS OVERVIEW</span>
                            <h2>Tổng quan kinh doanh</h2>
                        </div>

                        <span className={styles.periodLabel}>
                            <span />
                            Dữ liệu hiện tại
                        </span>
                    </div>

                    <div className={styles.statsGrid}>
                        <article className={`${styles.statCard} ${styles.mainStat}`}>
                            <div className={styles.statTop}>
                                <span>Tổng doanh thu</span>
                                <div className={styles.statIcon}>
                                    <TrendingUp size={19} />
                                </div>
                            </div>
                            <div className={styles.statValue}>{formatCompactMoney(totals.revenue)}</div>
                            <div className={styles.statBottom}>
                                <span>{totals.totalOrders} đơn đã xác nhận</span>
                                <TrendingUp size={16} />
                            </div>
                        </article>

                        <article className={styles.statCard}>
                            <div className={styles.statTop}>
                                <span>Lợi nhuận</span>
                                <div className={styles.statIcon}>
                                    <TrendingUp size={19} />
                                </div>
                            </div>
                            <div className={styles.statValue}>{formatCompactMoney(totals.profit)}</div>
                            <div className={styles.statBottom}>
                                <span>Lợi nhuận từ tất cả đơn đã đặt</span>
                            </div>
                        </article>

                        <article className={styles.statCard}>
                            <div className={styles.statTop}>
                                <span>Đơn hàng</span>
                                <div className={styles.statIcon}>
                                    <Package size={19} />
                                </div>
                            </div>
                            <div className={styles.statValue}>
                                {totals.totalOrders}
                                <small> đơn</small>
                            </div>
                            <div className={styles.statBottom}>
                                <span>
                                    {totals.distributed} đã phân phối · {totals.unpaidCount} chưa thu tiền
                                </span>
                            </div>
                        </article>

                        <article className={`${styles.statCard} ${styles.expectedStat}`}>
                            <div className={styles.statTop}>
                                <span>Lợi nhuận dự kiến</span>
                                <div className={styles.statIcon}>
                                    <Clock3 size={19} />
                                </div>
                            </div>
                            <div className={styles.statValue}>{formatCompactMoney(totals.expectedProfit)}</div>
                            <div className={styles.statBottom}>
                                <span>Đơn hàng chưa đặt do hết hàng</span>
                            </div>
                        </article>
                    </div>
                </div>

                {/* ORDER SECTION */}
                <div className={styles.orderSection}>
                    <div className={styles.orderHeading}>
                        <div>
                            <span className={styles.sectionEyebrow}>ORDER MANAGEMENT</span>
                            <h2>Danh sách đơn hàng</h2>
                            <p>Theo dõi nhập hàng, phân phối và thu tiền.</p>
                        </div>

                        <div className={styles.orderCount}>
                            <span>{filteredOrders.length.toString().padStart(2, '0')} ĐƠN HÀNG</span>
                        </div>
                    </div>

                    {/* TOOLBAR */}
                    <div className={styles.toolbar}>
                        <div className={styles.searchBox}>
                            <Search size={18} />
                            <input
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Tìm tên khách hàng, mã đơn..."
                            />
                            {search && (
                                <button type="button" onClick={() => setSearch('')} aria-label="Xóa tìm kiếm">
                                    <X size={15} />
                                </button>
                            )}
                        </div>

                        <div className={styles.filterGroup}>
                            <CustomSelect
                                value={selectedProduct}
                                onChange={setSelectedProduct}
                                options={productOptions}
                                icon={<Package size={16} />}
                            />

                            <CustomSelect
                                value={selectedStatus}
                                onChange={setSelectedStatus}
                                options={statusOptions}
                                icon={<ShoppingBag size={16} />}
                            />

                            <CustomSelect
                                value={selectedPayment}
                                onChange={setSelectedPayment}
                                options={paymentOptions}
                                icon={<CheckCircle2 size={16} />}
                            />
                        </div>
                    </div>

                    {/* LIST */}
                    <div className={styles.orderList}>
                        <div className={styles.listHeader}>
                            <span>KHÁCH HÀNG</span>
                            <span>NGÀY ĐẶT</span>
                            <span>SỐ LƯỢNG</span>
                            <span>DOANH THU</span>
                            <span>LỢI NHUẬN</span>
                            <span>TRẠNG THÁI ĐƠN HÀNG</span>
                            <span />
                        </div>

                        {filteredOrders.length > 0 ? (
                            filteredOrders.map((order, index) => {
                                const currentStatus = getCurrentStatus(order);
                                const StatusIcon = currentStatus.icon;

                                return (
                                    <button
                                        type="button"
                                        className={styles.orderRow}
                                        key={order.id}
                                        onClick={() => openDetails(order)}
                                        style={{ animationDelay: `${index * 55}ms` }}
                                    >
                                        <div className={styles.customerCell}>
                                            <div className={styles.customerAvatar}>{order.customer.charAt(0)}</div>
                                            <div className={styles.customerInfo}>
                                                <strong>{order.customer}</strong>
                                                <span>
                                                    {order.id} · {order.product}
                                                </span>
                                            </div>
                                        </div>

                                        <div className={styles.dateCell}>
                                            <CalendarDays size={15} />
                                            {order.date}
                                        </div>

                                        <div className={styles.quantityCell}>
                                            <strong>{formatQuantity(order.quantity)}</strong>
                                            <span>gói</span>
                                        </div>

                                        <div className={styles.revenueCell}>
                                            <strong>{formatCompactMoney(order.revenue)}</strong>
                                            <span>Giá {formatCompactMoney(order.sellingPrice)}/gói</span>
                                        </div>

                                        <div className={styles.profitCell}>
                                            <strong>+{formatCompactMoney(order.profit)}</strong>
                                            <span>Lợi nhuận</span>
                                        </div>

                                        <div className={styles.statusCell}>
                                            <span className={`${styles.status} ${styles[currentStatus.className]}`}>
                                                <StatusIcon size={14} />
                                                {currentStatus.label}
                                            </span>
                                        </div>

                                        <div className={styles.rowArrow}>
                                            <ChevronRight size={18} />
                                        </div>
                                    </button>
                                );
                            })
                        ) : (
                            <div className={styles.emptyState}>
                                <div className={styles.emptyIcon}>
                                    <Package size={25} />
                                </div>
                                <strong>Không tìm thấy đơn hàng</strong>
                                <p>Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.</p>
                                <button type="button" onClick={resetFilters}>
                                    Xóa bộ lọc
                                </button>
                            </div>
                        )}
                    </div>

                    <div className={styles.listFooter}>
                        <span>
                            Đang hiển thị <strong>{filteredOrders.length}</strong> / {orders.length} đơn hàng
                        </span>
                        <span>Sắp xếp: Ngày đặt mới nhất</span>
                    </div>
                </div>

                <footer className={styles.footer}>
                    <span>ORDER MANAGEMENT</span>
                    <span>Quản lý kinh doanh · 2026</span>
                </footer>
            </div>

            {/* DRAWER */}
            {selectedOrder && (
                <div
                    className={`${styles.drawerBackdrop} ${drawerVisible ? styles.backdropVisible : ''}`}
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeDetails();
                        }
                    }}
                >
                    <aside
                        className={`${styles.drawer} ${drawerVisible ? styles.drawerVisible : ''}`}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Chi tiết đơn hàng"
                    >
                        <div className={styles.drawerHeader}>
                            <div>
                                <span className={styles.sectionEyebrow}>ORDER DETAILS</span>
                                <h2>Chi tiết đơn hàng</h2>
                            </div>

                            <button
                                type="button"
                                className={styles.closeButton}
                                onClick={closeDetails}
                                aria-label="Đóng chi tiết"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className={styles.drawerContent}>
                            <div className={styles.detailIdentity}>
                                <div className={styles.detailAvatar}>{selectedOrder.customer.charAt(0)}</div>

                                <div className={styles.detailCustomer}>
                                    <h3>{selectedOrder.customer}</h3>
                                    <span>{selectedOrder.id}</span>
                                </div>

                                <span
                                    className={`${styles.status} ${styles[getCurrentStatus(selectedOrder).className]}`}
                                >
                                    {getCurrentStatus(selectedOrder).label}
                                </span>
                            </div>

                            <div className={styles.detailDate}>
                                <CalendarDays size={17} />
                                <span>Ngày đặt hàng</span>
                                <strong>{selectedOrder.date}</strong>
                            </div>

                            <div className={styles.detailSection}>
                                <div className={styles.detailSectionHeading}>
                                    <span>01</span>
                                    <h4>Tiến trình xử lý</h4>
                                </div>

                                {selectedOrder.status === 'out-of-stock' ? (
                                    <div className={styles.outOfStockTimeline}>
                                        <div className={styles.outOfStockIcon}>
                                            <CircleAlert size={22} />
                                        </div>

                                        <div>
                                            <strong>Sản phẩm đang hết hàng</strong>
                                            <p>
                                                Đơn hàng chưa được đặt. Tiến trình sẽ bắt đầu khi sản phẩm có hàng và
                                                đơn được xác nhận.
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className={styles.timeline}>
                                        {timelineSteps.map((step, index) => {
                                            const state = getTimelineStepState(selectedOrder, step.id);
                                            const StepIcon = step.icon;

                                            return (
                                                <div
                                                    className={`${styles.timelineItem} ${styles[`timeline${state.charAt(0).toUpperCase()}${state.slice(1)}`]}`}
                                                    key={step.id}
                                                >
                                                    <div className={styles.timelineTrack}>
                                                        <div className={styles.timelineNode}>
                                                            {state === 'completed' ? (
                                                                <Check size={16} strokeWidth={2.5} />
                                                            ) : (
                                                                <StepIcon size={16} />
                                                            )}
                                                        </div>

                                                        {index < timelineSteps.length - 1 && (
                                                            <div className={styles.timelineLine} />
                                                        )}
                                                    </div>

                                                    <div className={styles.timelineContent}>
                                                        <div className={styles.timelineTitleRow}>
                                                            <strong>{step.title}</strong>

                                                            {state === 'completed' && (
                                                                <span className={styles.timelineTag}>Hoàn thành</span>
                                                            )}

                                                            {state === 'current' && (
                                                                <span className={styles.timelineCurrentTag}>
                                                                    Hiện tại
                                                                </span>
                                                            )}
                                                        </div>

                                                        <p>{step.description}</p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {selectedOrder.status !== 'out-of-stock' && (
                                <div className={styles.detailSection}>
                                    <div className={styles.detailSectionHeading}>
                                        <span>02</span>
                                        <h4>Tình trạng thu tiền</h4>
                                    </div>

                                    <div className={styles.financeCard}>
                                        <div className={styles.financeRow}>
                                            <span>Thanh toán từ nông dân</span>
                                            <span
                                                className={`${styles.status} ${styles[paymentStatusInfo[selectedOrder.paymentStatus ?? 'pending'].className]}`}
                                            >
                                                {(() => {
                                                    const PaymentIcon =
                                                        paymentStatusInfo[selectedOrder.paymentStatus ?? 'pending']
                                                            .icon;
                                                    return <PaymentIcon size={14} />;
                                                })()}
                                                {paymentStatusInfo[selectedOrder.paymentStatus ?? 'pending'].label}
                                            </span>
                                        </div>
                                        <div className={styles.financeRow}>
                                            <span>Lợi nhuận chênh lệch</span>
                                            <strong>{formatMoney(selectedOrder.profit)}</strong>
                                        </div>
                                        <div className={styles.financeDivider} />
                                        <p>
                                            {selectedOrder.paymentStatus === 'paid'
                                                ? 'Đã thu đủ tiền từ nông dân. Khoản lợi nhuận chênh lệch đã hoàn tất.'
                                                : selectedOrder.status === 'distributed'
                                                  ? 'Hàng đã được phân phối. Khoản lợi nhuận chênh lệch sẽ được ghi nhận khi thu đủ tiền.'
                                                  : 'Chưa đến bước thu tiền. Khoản lợi nhuận chênh lệch sẽ được ghi nhận khi hàng được phân phối và thu đủ tiền.'}
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className={styles.detailSection}>
                                <div className={styles.detailSectionHeading}>
                                    <span>03</span>
                                    <h4>Thông tin sản phẩm</h4>
                                </div>

                                <div className={styles.productCard}>
                                    <div className={styles.productIcon}>
                                        <Package size={23} />
                                    </div>

                                    <div>
                                        <strong>{selectedOrder.product}</strong>
                                        <span>Sản phẩm đặt hàng</span>
                                    </div>

                                    <span className={styles.productQuantity}>
                                        {formatQuantity(selectedOrder.quantity)} gói
                                    </span>
                                </div>

                                <div className={styles.detailDataGrid}>
                                    <div>
                                        <span>Số lượng</span>
                                        <strong>{formatQuantity(selectedOrder.quantity)} gói</strong>
                                    </div>

                                    <div>
                                        <span>Đơn giá</span>
                                        <strong>{formatMoney(selectedOrder.sellingPrice)}</strong>
                                    </div>
                                </div>
                            </div>

                            <div className={styles.detailSection}>
                                <div className={styles.detailSectionHeading}>
                                    <span>04</span>
                                    <h4>Chi tiết chênh lệch</h4>
                                </div>

                                <div className={styles.calculationCard}>
                                    <div className={styles.calculationRow}>
                                        <span>Số lượng chênh lệch</span>
                                        <strong>{formatQuantity(selectedOrder.differenceQuantity)} gói</strong>
                                    </div>

                                    <div className={styles.calculationRow}>
                                        <span>Giá chênh lệch</span>
                                        <strong>{formatMoney(selectedOrder.differencePrice)}</strong>
                                    </div>

                                    <div className={styles.calculationDivider} />

                                    <div className={styles.calculationRow}>
                                        <span>Giá trị chênh lệch đã ghi nhận</span>
                                        <strong>{formatMoney(selectedOrder.differenceRevenue)}</strong>
                                    </div>
                                </div>

                                {selectedOrder.differenceQuantity * selectedOrder.differencePrice !==
                                    selectedOrder.differenceRevenue && (
                                    <div className={styles.warningBox}>
                                        <CircleAlert size={17} />

                                        <div>
                                            <strong>Số liệu cần kiểm tra</strong>
                                            <p>
                                                {formatQuantity(selectedOrder.differenceQuantity)} gói ×{' '}
                                                {formatMoney(selectedOrder.differencePrice)} ={' '}
                                                {formatMoney(
                                                    selectedOrder.differenceQuantity * selectedOrder.differencePrice
                                                )}
                                                , khác với giá trị chênh lệch đã nhập (
                                                {formatMoney(selectedOrder.differenceRevenue)}).
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className={styles.detailSection}>
                                <div className={styles.detailSectionHeading}>
                                    <span>05</span>
                                    <h4>Tổng kết tài chính</h4>
                                </div>

                                <div className={styles.financeCard}>
                                    <div className={styles.financeRow}>
                                        <span>Giá trị đơn hàng</span>
                                        <strong>{formatMoney(selectedOrder.revenue)}</strong>
                                    </div>

                                    <div className={styles.financeRow}>
                                        <span>Giá trị chênh lệch</span>
                                        <strong>{formatMoney(selectedOrder.differenceRevenue)}</strong>
                                    </div>

                                    <div className={styles.financeDivider} />

                                    <div className={styles.profitSummary}>
                                        <span>Lợi nhuận</span>
                                        <strong>+{formatMoney(selectedOrder.profit)}</strong>
                                        <small>
                                            {selectedOrder.status === 'out-of-stock'
                                                ? 'Lợi nhuận dự kiến · Chưa đặt hàng'
                                                : selectedOrder.paymentStatus === 'paid'
                                                  ? 'Lợi nhuận đã thu'
                                                  : 'Lợi nhuận dự kiến · Chưa thu tiền'}
                                        </small>
                                    </div>
                                </div>
                            </div>

                            {selectedOrder.note && (
                                <div className={styles.noteBox}>
                                    <span>GHI CHÚ</span>
                                    <p>{selectedOrder.note}</p>
                                </div>
                            )}
                        </div>
                    </aside>
                </div>
            )}
        </main>
    );
}
