'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    CalendarDays,
    Check,
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    CircleAlert,
    Clock3,
    LogOut,
    Package,
    Plus,
    Search,
    ShoppingBag,
    TrendingUp,
    UserRound,
    X,
} from 'lucide-react';
import { showToastError } from 'app/Ultils/toast';
import styles from './styles/home.module.scss';
import LoginPopup from './v2/login/Login';
import { useApi, type UserProfile, type Order as ApiOrder } from './lib/apiContext/apiContext';
import CreateCategoryPopup from './popup/CreateCategory_Popup/CreateCategoryPopup';
import CreateOrderPopup from './popup/CreateOrder_Popup/CreateOrderPopup';

type Product = string;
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

const formatAccountDate = (date?: string | null) => {
    if (!date) return 'Chưa có thông tin';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return 'Chưa có thông tin';
    }

    return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(parsedDate);
};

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

const formatOrderDate = (date: string | Date) => {
    const value = String(date).slice(0, 10);
    const parsedDate = new Date(`${value}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
        return 'Chưa có thông tin';
    }

    return new Intl.DateTimeFormat('vi-VN').format(parsedDate);
};

const mapApiOrder = (apiOrder: ApiOrder): Order => {
    const quantity = Number(apiOrder.quantity) || 0;
    const costPrice = Number(apiOrder.cost_price) || 0;
    const sellingPrice = Number(apiOrder.selling_price) || 0;
    const revenue = Number(apiOrder.total_revenue) || 0;
    const profit = Number(apiOrder.profit) || 0;

    const validStatuses: OrderStatus[] = [
        'ordered',
        'shipping',
        'received',
        'distributed',
        'completed',
        'out-of-stock',
    ];

    const status = validStatuses.includes(apiOrder.order_status as OrderStatus)
        ? (apiOrder.order_status as OrderStatus)
        : 'ordered';

    return {
        id: apiOrder.order_code,
        customer: apiOrder.customer?.customer_name || 'Khách hàng',
        date: formatOrderDate(apiOrder.order_date),
        product: apiOrder.category?.category_name || 'Chưa xác định',
        quantity,
        sellingPrice,
        differenceQuantity: quantity,
        differencePrice: sellingPrice - costPrice,
        revenue,
        differenceRevenue: profit,
        profit,
        status,
        paymentStatus: apiOrder.payment_status === 'paid' ? 'paid' : 'pending',
        note: apiOrder.note || undefined,
    };
};

function getCurrentStatus(order: Order) {
    return statusInfo[order.status] || statusInfo.ordered;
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
    const { accessToken, getUserProfile, logout, createCategory, getAllOrders } = useApi();

    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [isLoadingProfile, setIsLoadingProfile] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [isLoginOpen, setIsLoginOpen] = useState(false);

    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoadingOrders, setIsLoadingOrders] = useState(false);

    const [isCategoryPopupOpen, setIsCategoryPopupOpen] = useState(false);
    const [isOrderPopupOpen, setIsOrderPopupOpen] = useState(false);
    const [isCreatingCategory, setIsCreatingCategory] = useState(false);

    const userMenuRef = useRef<HTMLDivElement>(null);

    const [selectedProduct, setSelectedProduct] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [selectedPayment, setSelectedPayment] = useState('all');
    const [search, setSearch] = useState('');
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [drawerVisible, setDrawerVisible] = useState(false);

    const productOptions = useMemo<SelectOption[]>(() => {
        const products = Array.from(
            new Set(orders.map((order) => order.product).filter((product) => Boolean(product?.trim())))
        );

        return [
            { value: 'all', label: 'Tất cả mặt hàng' },
            ...products.map((product) => ({
                value: product,
                label: product,
            })),
        ];
    }, [orders]);

    /* ---------- LOAD USER ---------- */

    useEffect(() => {
        let isMounted = true;

        const fetchUserProfile = async () => {
            if (!accessToken) {
                setUserProfile(null);
                setIsLoadingProfile(false);
                setShowUserMenu(false);
                return;
            }

            setIsLoadingProfile(true);

            try {
                const profile = await getUserProfile();

                if (isMounted) {
                    setUserProfile(profile);
                }
            } catch {
                if (isMounted) {
                    setUserProfile(null);
                }
            } finally {
                if (isMounted) {
                    setIsLoadingProfile(false);
                }
            }
        };

        void fetchUserProfile();

        return () => {
            isMounted = false;
        };
    }, [accessToken, getUserProfile]);

    /* ---------- LOAD ORDERS ---------- */

    const fetchOrders = useCallback(async () => {
        if (!accessToken) {
            setOrders([]);
            setIsLoadingOrders(false);
            return;
        }

        setIsLoadingOrders(true);

        try {
            const result = await getAllOrders();
            setOrders(result.map(mapApiOrder));
        } catch (error) {
            console.error('[GET ALL ORDERS ERROR]', error);

            showToastError(error instanceof Error ? error.message : 'Không thể tải danh sách đơn hàng');
        } finally {
            setIsLoadingOrders(false);
        }
    }, [accessToken, getAllOrders]);

    useEffect(() => {
        void fetchOrders();
    }, [fetchOrders]);

    /* ---------- USER MENU ---------- */

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
                setShowUserMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleLoginSuccess = (_token: string, _fullName: string) => {
        setIsLoginOpen(false);
    };

    const handleLogout = () => {
        logout();
        setUserProfile(null);
        setOrders([]);
        setShowUserMenu(false);
    };

    /* ---------- CATEGORY ---------- */

    const handleCreateCategory = async (data: { category_name: string; description?: string }) => {
        if (!accessToken) {
            setIsCategoryPopupOpen(false);
            setIsLoginOpen(true);
            return;
        }

        try {
            setIsCreatingCategory(true);
            await createCategory(data);
            setIsCategoryPopupOpen(false);
        } catch {
        } finally {
            setIsCreatingCategory(false);
        }
    };

    /* ---------- ORDER ---------- */

    const openCreateOrderPopup = () => {
        if (!accessToken) {
            setIsLoginOpen(true);
            return;
        }

        setIsOrderPopupOpen(true);
    };

    const handleOrderCreated = (createdOrder: ApiOrder, productName: string) => {
        const newOrder = mapApiOrder(createdOrder);

        newOrder.product = productName || newOrder.product;

        setOrders((current) => [newOrder, ...current.filter((order) => order.id !== newOrder.id)]);

        setSelectedProduct('all');
        setSelectedStatus('all');
        setSelectedPayment('all');
        setSearch('');
    };

    /* ---------- FILTER / LIST ---------- */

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
    }, [orders, selectedProduct, selectedStatus, selectedPayment, search]);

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
    }, [orders]);

    /* ---------- DRAWER ---------- */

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

                    <div className={styles.headerActions}>
                        <div className={styles.headerDate}>
                            <CalendarDays size={17} />
                            <span>Tháng 12, 2026</span>
                        </div>

                        {accessToken ? (
                            <div className={styles.accountMenu} ref={userMenuRef}>
                                <button
                                    type="button"
                                    className={styles.userButton}
                                    onClick={() => setShowUserMenu((prev) => !prev)}
                                    aria-expanded={showUserMenu}
                                >
                                    <div className={styles.userAvatar}>
                                        <UserRound size={17} />
                                    </div>

                                    <div className={styles.userInfo}>
                                        <span className={styles.userName}>
                                            {isLoadingProfile ? 'Đang tải...' : userProfile?.full_name || 'Chưa có tên'}
                                        </span>

                                        <span className={styles.userRole}>
                                            {userProfile?.role?.role_name || 'Chưa xác định vai trò'}
                                        </span>
                                    </div>

                                    <ChevronDown
                                        size={15}
                                        className={`${styles.userChevron} ${
                                            showUserMenu ? styles.userChevronOpen : ''
                                        }`}
                                    />
                                </button>

                                {showUserMenu && (
                                    <div className={styles.userDropdown}>
                                        <div className={styles.userDropdownHeader}>
                                            <div className={styles.userDropdownAvatar}>
                                                <UserRound size={22} />
                                            </div>

                                            <div className={styles.userDropdownInfo}>
                                                <strong>{userProfile?.full_name || 'Chưa có tên'}</strong>
                                                <span>{userProfile?.email || 'Chưa có email'}</span>
                                            </div>
                                        </div>

                                        <div className={styles.userDropdownDivider} />

                                        <div className={styles.accountDetail}>
                                            <div className={styles.accountDetailItem}>
                                                <span>Họ và tên</span>
                                                <strong>{userProfile?.full_name || 'Chưa có thông tin'}</strong>
                                            </div>

                                            <div className={styles.accountDetailItem}>
                                                <span>Email</span>
                                                <strong>{userProfile?.email || 'Chưa có thông tin'}</strong>
                                            </div>

                                            <div className={styles.accountDetailItem}>
                                                <span>Vai trò</span>
                                                <strong>{userProfile?.role?.role_name || 'Chưa xác định'}</strong>
                                            </div>

                                            <div className={styles.accountDetailItem}>
                                                <span>Ngày tạo tài khoản</span>
                                                <strong>{formatAccountDate(userProfile?.created_at)}</strong>
                                            </div>

                                            <div className={styles.accountDetailItem}>
                                                <span>Trạng thái</span>
                                                <strong>{userProfile?.is_active ? 'Đang hoạt động' : 'Đã khóa'}</strong>
                                            </div>
                                        </div>

                                        <div className={styles.userDropdownDivider} />

                                        <button type="button" className={styles.logoutButton} onClick={handleLogout}>
                                            <LogOut size={17} />
                                            <span>Đăng xuất</span>
                                        </button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button type="button" className={styles.loginButton} onClick={() => setIsLoginOpen(true)}>
                                <UserRound size={17} />
                                <span>Đăng nhập</span>
                            </button>
                        )}
                    </div>
                </header>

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

                <div className={styles.orderSection}>
                    <div className={styles.orderHeading}>
                        <div>
                            <span className={styles.sectionEyebrow}>ORDER MANAGEMENT</span>
                            <h2>Danh sách đơn hàng</h2>
                            <p>Theo dõi nhập hàng, phân phối và thu tiền.</p>
                        </div>

                        <div className={styles.orderHeadingActions}>
                            <div className={styles.orderCount}>
                                <span>{filteredOrders.length.toString().padStart(2, '0')} ĐƠN HÀNG</span>
                            </div>

                            <button type="button" className={styles.addCategoryButton} onClick={openCreateOrderPopup}>
                                <Plus size={17} strokeWidth={2} />
                                <span>Tạo đơn hàng</span>
                            </button>

                            <button
                                type="button"
                                className={styles.addCategoryButton}
                                onClick={() => {
                                    if (!accessToken) {
                                        setIsLoginOpen(true);
                                        return;
                                    }

                                    setIsCategoryPopupOpen(true);
                                }}
                            >
                                <Plus size={17} strokeWidth={2} />
                                <span>Thêm danh mục</span>
                            </button>
                        </div>
                    </div>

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

                        {isLoadingOrders ? (
                            <div className={styles.emptyState}>
                                <div className={styles.emptyIcon}>
                                    <Package size={25} />
                                </div>
                                <strong>Đang tải đơn hàng...</strong>
                                <p>Vui lòng chờ trong giây lát.</p>
                            </div>
                        ) : filteredOrders.length > 0 ? (
                            filteredOrders.map((order, index) => {
                                const currentStatus = getCurrentStatus(order);
                                const StatusIcon = currentStatus.icon;

                                return (
                                    <button
                                        type="button"
                                        className={styles.orderRow}
                                        key={order.id}
                                        onClick={() => openDetails(order)}
                                        style={{
                                            animationDelay: `${index * 55}ms`,
                                        }}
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
                                <strong>
                                    {!accessToken ? 'Vui lòng đăng nhập để xem đơn hàng' : 'Không tìm thấy đơn hàng'}
                                </strong>
                                <p>
                                    {!accessToken
                                        ? 'Đăng nhập để tải danh sách đơn hàng từ hệ thống.'
                                        : 'Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.'}
                                </p>
                                {accessToken && (
                                    <button type="button" onClick={resetFilters}>
                                        Xóa bộ lọc
                                    </button>
                                )}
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

            {/* POPUPS */}

            <CreateOrderPopup
                isOpen={isOrderPopupOpen}
                onClose={() => setIsOrderPopupOpen(false)}
                onCreated={handleOrderCreated}
            />

            <CreateCategoryPopup
                isOpen={isCategoryPopupOpen}
                isCreating={isCreatingCategory}
                onClose={() => setIsCategoryPopupOpen(false)}
                onSubmit={handleCreateCategory}
            />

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
                                                    className={`${styles.timelineItem} ${
                                                        styles[
                                                            `timeline${state.charAt(0).toUpperCase()}${state.slice(1)}`
                                                        ]
                                                    }`}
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
                                                className={`${styles.status} ${
                                                    styles[
                                                        paymentStatusInfo[selectedOrder.paymentStatus ?? 'pending']
                                                            .className
                                                    ]
                                                }`}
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

            <LoginPopup
                isOpen={isLoginOpen}
                onClose={() => setIsLoginOpen(false)}
                onLoginSuccess={handleLoginSuccess}
            />
        </main>
    );
}
