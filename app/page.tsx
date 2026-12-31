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
import { useRouter } from 'next/navigation';
import { showToastError } from 'app/Ultils/toast';
import styles from './styles/home.module.scss';
import LoginPopup from './v2/login/Login';
import { useApi, type UserProfile, type Order as ApiOrder, type CreateCategoryData } from './lib/apiContext/apiContext';
import CreateCategoryPopup from './popup/CreateCategory_Popup/CreateCategoryPopup';
import CreateOrderPopup from './popup/CreateOrder_Popup/CreateOrderPopup';
import OrderDetails from './popup/Order_Detail/OrderDetail';
import ManageCategoryPopup from './popup/ManageCategory_Popup/ManageCategoryPopup';

type Product = string;
type OrderStatus = 'ordered' | 'shipping' | 'received' | 'distributed' | 'completed' | 'out-of-stock';
type PaymentStatus = 'pending' | 'paid';

interface Order {
    orderId: string;
    id: string;
    customer: string;
    date: string;
    changedAt?: string | null;
    statusHistories: {
        status: OrderStatus;
        changedAt: string;
    }[];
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

    const selected = options.find((option) => option.value === value) || options[0];

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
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
                onClick={() => setOpen((previous) => !previous)}
            >
                <span className={styles.selectIcon}>{icon}</span>
                <span className={styles.selectLabel}>{selected.label}</span>
                <ChevronDown size={15} className={styles.selectChevron} />
            </button>

            {open && (
                <div className={styles.dropdown}>
                    {options.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            className={`${styles.dropdownItem} ${
                                option.value === value ? styles.dropdownItemActive : ''
                            }`}
                            onClick={() => {
                                onChange(option.value);
                                setOpen(false);
                            }}
                        >
                            <span>{option.label}</span>
                            {option.value === value && <Check size={14} strokeWidth={2.5} />}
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

const statusOptions: SelectOption[] = [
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

/**
 * changed_at là MySQL DATETIME.
 * API có thể serialize thành ISO có hậu tố Z, nhưng phần giờ vẫn là giờ Việt Nam.
 * Vì vậy đọc trực tiếp các thành phần ngày giờ trong chuỗi, không parse bằng new Date().
 */
const formatCompletedDate = (value?: string | Date | null) => {
    if (!value) return 'Chưa có thời gian';

    if (value instanceof Date) {
        if (Number.isNaN(value.getTime())) return 'Chưa có thời gian';

        return new Intl.DateTimeFormat('vi-VN', {
            timeZone: 'Asia/Ho_Chi_Minh',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        }).format(value);
    }

    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/);

    if (!match) return 'Chưa có thời gian';

    const [, year, month, day, hour, minute] = match;

    return `${day}/${month}/${year}, ${hour}:${minute}`;
};

/**
 * Chuyển chuỗi DATETIME thành số để sắp xếp.
 * Không dùng new Date(value) vì hậu tố Z có thể khiến giờ VN bị hiểu nhầm là UTC.
 */
const parseStatusDate = (value: string | Date): number => {
    if (value instanceof Date) {
        return value.getTime();
    }

    if (!value) return 0;

    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})/);

    if (!match) {
        const parsed = new Date(value);
        return Number.isNaN(parsed.getTime()) ? 0 : parsed.getTime();
    }

    const [, year, month, day, hour, minute, second] = match;

    return new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hour),
        Number(minute),
        Number(second)
    ).getTime();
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

    const statusHistories = (apiOrder.status_histories || [])
        .filter((history) => validStatuses.includes(history.new_status as OrderStatus))
        .sort((a, b) => parseStatusDate(a.changed_at) - parseStatusDate(b.changed_at))
        .map((history) => ({
            status: history.new_status as OrderStatus,
            changedAt: history.changed_at,
        }));

    return {
        orderId: apiOrder.order_id,
        id: apiOrder.order_code,
        customer: apiOrder.customer?.customer_name || 'Khách hàng',
        date: formatOrderDate(apiOrder.order_date),
        changedAt: statusHistories.find((history) => history.status === 'completed')?.changedAt || null,
        statusHistories,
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

function getLatestStatusHistory(order: Order) {
    return (
        [...order.statusHistories]
            .filter((history) => history.status === order.status)
            .sort((a, b) => parseStatusDate(b.changedAt) - parseStatusDate(a.changedAt))[0] || null
    );
}

/* ===================== COMPONENT ===================== */

export default function OrderManagement() {
    const { accessToken, getUserProfile, logout, createCategory, getAllOrders, deleteOrder } = useApi();

    const router = useRouter();

    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [isLoadingProfile, setIsLoadingProfile] = useState(false);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [isLoginOpen, setIsLoginOpen] = useState(false);

    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoadingOrders, setIsLoadingOrders] = useState(false);

    const [isCategoryPopupOpen, setIsCategoryPopupOpen] = useState(false);
    const [isOrderPopupOpen, setIsOrderPopupOpen] = useState(false);
    const [isCreatingCategory, setIsCreatingCategory] = useState(false);

    const [isDeletingOrder, setIsDeletingOrder] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const userMenuRef = useRef<HTMLDivElement>(null);

    const [selectedProduct, setSelectedProduct] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('ordered');
    const [selectedPayment, setSelectedPayment] = useState('all');
    const [search, setSearch] = useState('');

    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [drawerVisible, setDrawerVisible] = useState(false);

    const [isManageCategoryOpen, setIsManageCategoryOpen] = useState(false);

    const [showActionMenu, setShowActionMenu] = useState(false);
    const actionMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (actionMenuRef.current && !actionMenuRef.current.contains(event.target as Node)) {
                setShowActionMenu(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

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
            setSelectedOrder(null);
            setIsLoadingOrders(false);
            return;
        }

        setIsLoadingOrders(true);

        try {
            const result = await getAllOrders();
            const updatedOrders = result.map(mapApiOrder);

            setOrders(updatedOrders);

            setSelectedOrder((currentSelected) => {
                if (!currentSelected) return null;

                return updatedOrders.find((item) => item.orderId === currentSelected.orderId) || currentSelected;
            });
        } catch (error) {
            console.error('[GET ALL ORDERS ERROR]', error);
            showToastError(error instanceof Error ? error.message : 'Không thể tải danh sách đơn hàng');
        } finally {
            setIsLoadingOrders(false);
        }
    }, [accessToken, getAllOrders]);

    const handleCategoryUpdated = async () => {
        await fetchOrders();
    };

    useEffect(() => {
        void fetchOrders();
    }, [fetchOrders]);

    const handlePaymentUpdated = (orderId: string, paymentStatus: string) => {
        const updatedPaymentStatus: PaymentStatus = paymentStatus === 'paid' ? 'paid' : 'pending';

        setOrders((current) =>
            current.map((item) => (item.orderId === orderId ? { ...item, paymentStatus: updatedPaymentStatus } : item))
        );

        setSelectedOrder((current) =>
            current?.orderId === orderId ? { ...current, paymentStatus: updatedPaymentStatus } : current
        );
    };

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

    const handleCreateCategory = async (data: CreateCategoryData) => {
        if (!accessToken) {
            setIsCategoryPopupOpen(false);
            setIsLoginOpen(true);
            return;
        }

        try {
            setIsCreatingCategory(true);
            await createCategory(data);
            setIsCategoryPopupOpen(false);
        } catch (error) {
            console.error('[CREATE CATEGORY ERROR]', error);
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

        setOrders((current) => [newOrder, ...current.filter((order) => order.orderId !== newOrder.orderId)]);

        setSelectedProduct('all');
        setSelectedStatus('ordered');
        setSelectedPayment('all');
        setSearch('');
    };

    const handleDeleteOrder = async (): Promise<void> => {
        if (!selectedOrder || isDeletingOrder) return;

        if (!accessToken) {
            setShowDeleteConfirm(false);
            setIsLoginOpen(true);
            return;
        }

        try {
            setIsDeletingOrder(true);

            await deleteOrder(selectedOrder.orderId);

            setOrders((current) => current.filter((order) => order.orderId !== selectedOrder.orderId));

            setShowDeleteConfirm(false);
            setDrawerVisible(false);
            setSelectedOrder(null);
        } catch (error) {
            console.error('[DELETE ORDER ERROR]', error);
            showToastError(error instanceof Error ? error.message : 'Không thể xóa đơn hàng');
        } finally {
            setIsDeletingOrder(false);
        }
    };

    /* ---------- FILTER / LIST ---------- */

    const filteredOrders = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return orders
            .filter((order) => {
                const matchesProduct = selectedProduct === 'all' || order.product === selectedProduct;
                const matchesStatus = order.status === selectedStatus;
                const matchesPayment = selectedPayment === 'all' || order.paymentStatus === selectedPayment;
                const matchesOutOfStock = selectedPayment !== 'pending' || order.status !== 'out-of-stock';

                const matchesSearch =
                    order.customer.toLowerCase().includes(keyword) ||
                    order.id.toLowerCase().includes(keyword) ||
                    order.product.toLowerCase().includes(keyword);

                return matchesProduct && matchesStatus && matchesPayment && matchesOutOfStock && matchesSearch;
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
        setShowDeleteConfirm(false);

        requestAnimationFrame(() => {
            setDrawerVisible(true);
        });
    };

    const closeDetails = () => {
        if (isDeletingOrder) return;

        setDrawerVisible(false);
        setShowDeleteConfirm(false);

        window.setTimeout(() => {
            setSelectedOrder(null);
        }, 400);
    };

    useEffect(() => {
        if (!selectedOrder) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                if (showDeleteConfirm) {
                    if (!isDeletingOrder) {
                        setShowDeleteConfirm(false);
                    }
                } else {
                    closeDetails();
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [selectedOrder, showDeleteConfirm, isDeletingOrder]);

    const resetFilters = () => {
        setSelectedProduct('all');
        setSelectedStatus('ordered');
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
                                    onClick={() => setShowUserMenu((previous) => !previous)}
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

                            <div className={styles.actionMenuWrap} ref={actionMenuRef}>
                                <button
                                    type="button"
                                    className={`${styles.actionMenuTrigger} ${
                                        showActionMenu ? styles.actionMenuTriggerActive : ''
                                    }`}
                                    onClick={() => setShowActionMenu((previous) => !previous)}
                                    aria-expanded={showActionMenu}
                                >
                                    <Plus size={17} strokeWidth={2.2} />
                                    <span>Thao tác</span>
                                    <ChevronDown
                                        size={15}
                                        className={`${styles.actionMenuChevron} ${
                                            showActionMenu ? styles.actionMenuChevronOpen : ''
                                        }`}
                                    />
                                </button>

                                {showActionMenu && (
                                    <div className={styles.actionDropdown}>
                                        <div className={styles.actionDropdownHeader}>
                                            <span>QUẢN LÝ DỮ LIỆU</span>
                                            <small>Chọn thao tác bạn muốn thực hiện</small>
                                        </div>

                                        <button
                                            type="button"
                                            className={styles.actionDropdownItem}
                                            onClick={() => {
                                                setShowActionMenu(false);
                                                openCreateOrderPopup();
                                            }}
                                        >
                                            <span className={`${styles.actionDropdownIcon} ${styles.actionOrderIcon}`}>
                                                <ShoppingBag size={17} />
                                            </span>
                                            <span className={styles.actionDropdownText}>
                                                <strong>Tạo đơn hàng</strong>
                                                <small>Thêm đơn đặt hàng mới</small>
                                            </span>
                                            <ChevronRight size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            className={styles.actionDropdownItem}
                                            onClick={() => {
                                                setShowActionMenu(false);

                                                if (!accessToken) {
                                                    setIsLoginOpen(true);
                                                    return;
                                                }

                                                setIsCategoryPopupOpen(true);
                                            }}
                                        >
                                            <span className={`${styles.actionDropdownIcon} ${styles.actionCreateIcon}`}>
                                                <Plus size={17} />
                                            </span>
                                            <span className={styles.actionDropdownText}>
                                                <strong>Thêm danh mục</strong>
                                                <small>Tạo mặt hàng mới</small>
                                            </span>
                                            <ChevronRight size={16} />
                                        </button>

                                        <div className={styles.actionDropdownDivider} />

                                        <button
                                            type="button"
                                            className={styles.actionDropdownItem}
                                            onClick={() => {
                                                setShowActionMenu(false);

                                                if (!accessToken) {
                                                    setIsLoginOpen(true);
                                                    return;
                                                }

                                                setIsManageCategoryOpen(true);
                                            }}
                                        >
                                            <span className={`${styles.actionDropdownIcon} ${styles.actionManageIcon}`}>
                                                <Package size={17} />
                                            </span>
                                            <span className={styles.actionDropdownText}>
                                                <strong>Quản lý danh mục</strong>
                                                <small>Chỉnh sửa trạng thái hàng hóa</small>
                                            </span>
                                            <ChevronRight size={16} />
                                        </button>

                                        <div className={styles.actionDropdownDivider} />

                                        <button
                                            type="button"
                                            className={styles.actionDropdownItem}
                                            onClick={() => {
                                                setShowActionMenu(false);

                                                if (!accessToken) {
                                                    setIsLoginOpen(true);
                                                    return;
                                                }

                                                router.push('/account/activity-history');
                                            }}
                                        >
                                            <span
                                                className={`${styles.actionDropdownIcon} ${styles.actionHistoryIcon}`}
                                            >
                                                <Clock3 size={17} />
                                            </span>
                                            <span className={styles.actionDropdownText}>
                                                <strong>Lịch sử hoạt động</strong>
                                                <small>Xem lịch sử thay đổi đơn hàng và danh mục</small>
                                            </span>
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>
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
                            <span>NGÀY ĐẶT HÀNG</span>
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
                                const latestHistory = getLatestStatusHistory(order);

                                return (
                                    <button
                                        type="button"
                                        className={styles.orderRow}
                                        key={order.orderId}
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
                                            <div className={styles.orderDate}>
                                                <CalendarDays size={14} />
                                                <span>{order.date}</span>
                                            </div>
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

                                            {order.status !== 'ordered' &&
                                                (latestHistory ? (
                                                    <span className={styles.statusChangedAt}>
                                                        <Clock3 size={13} />
                                                        {formatCompletedDate(latestHistory.changedAt)}
                                                    </span>
                                                ) : (
                                                    <span className={styles.statusChangedAtEmpty}>
                                                        Chưa có thời gian cập nhật
                                                    </span>
                                                ))}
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

            <ManageCategoryPopup
                isOpen={isManageCategoryOpen}
                onClose={() => setIsManageCategoryOpen(false)}
                onUpdated={handleCategoryUpdated}
            />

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

            <OrderDetails
                order={selectedOrder}
                isOpen={drawerVisible}
                showDeleteConfirm={showDeleteConfirm}
                isDeleting={isDeletingOrder}
                onClose={closeDetails}
                onDelete={handleDeleteOrder}
                onShowDeleteConfirm={() => setShowDeleteConfirm(true)}
                onCancelDelete={() => setShowDeleteConfirm(false)}
                onPaymentUpdated={handlePaymentUpdated}
                onDataUpdated={fetchOrders}
            />

            <LoginPopup
                isOpen={isLoginOpen}
                onClose={() => setIsLoginOpen(false)}
                onLoginSuccess={handleLoginSuccess}
            />
        </main>
    );
}
