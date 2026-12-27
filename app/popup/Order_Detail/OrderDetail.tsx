'use client';

import {
    X,
    Package,
    CalendarDays,
    UserRound,
    Trash2,
    LoaderCircle,
    CircleAlert,
    CheckCircle2,
    ShoppingBag,
    Truck,
    PackageCheck,
    Store,
    Check,
    Ban,
    Clock3,
    AlertTriangle,
} from 'lucide-react';
import styles from './OrderDetail.module.css';

export interface OrderDetailsData {
    orderId: string;
    id: string;
    customer: string;
    phone?: string;
    date: string;
    product: string;
    quantity: number;
    sellingPrice: number;
    differenceQuantity?: number;
    differencePrice?: number;
    revenue: number;
    differenceRevenue?: number;
    profit: number;
    status?: string;
    paymentStatus?: string;
    note?: string;
}

interface OrderDetailsProps {
    order: OrderDetailsData | null;
    isOpen: boolean;
    showDeleteConfirm: boolean;
    isDeleting: boolean;
    onClose: () => void;
    onDelete: () => Promise<void>;
    onShowDeleteConfirm: () => void;
    onCancelDelete: () => void;
}

const formatCurrency = (value?: number) => `${(value || 0).toLocaleString('vi-VN')}đ`;

const statusSteps = [
    {
        key: 'ordered',
        label: 'Đã đặt hàng',
        description: 'Đơn hàng đã được tạo trên hệ thống.',
    },
    {
        key: 'shipping',
        label: 'Đang vận chuyển',
        description: 'Đơn hàng đang được vận chuyển đến bạn.',
    },
    {
        key: 'received',
        label: 'Đã nhập hàng',
        description: 'Bạn đã nhận được hàng.',
    },
    {
        key: 'distributed',
        label: 'Đã phân phối',
        description: 'Hàng đã được phân phối đến khách hàng.',
    },
    {
        key: 'completed',
        label: 'Hoàn tất',
        description: 'Đơn hàng đã hoàn tất và đã thu tiền.',
    },
];

const statusLabels: Record<string, string> = {
    ordered: 'Đã đặt hàng',
    shipping: 'Đang vận chuyển',
    received: 'Đã nhập hàng',
    distributed: 'Đã phân phối',
    completed: 'Hoàn tất',
    'out-of-stock': 'Hết hàng',
};

const statusIcons = {
    ordered: ShoppingBag,
    shipping: Truck,
    received: PackageCheck,
    distributed: Store,
    completed: CheckCircle2,
    'out-of-stock': Ban,
};

const statusDescriptions: Record<string, string> = {
    ordered: 'Đơn hàng đã được tạo trên hệ thống.',
    shipping: 'Đơn hàng đang được vận chuyển đến bạn.',
    received: 'Bạn đã nhận được hàng.',
    distributed: 'Hàng đã được phân phối đến khách hàng.',
    completed: 'Đơn hàng đã hoàn tất và đã thu tiền.',
};

export default function OrderDetails({
    order,
    isOpen,
    showDeleteConfirm,
    isDeleting,
    onClose,
    onDelete,
    onShowDeleteConfirm,
    onCancelDelete,
}: OrderDetailsProps) {
    if (!isOpen || !order) return null;

    const currentStatusIndex = statusSteps.findIndex((step) => step.key === order.status);

    const isOutOfStock = order.status === 'out-of-stock';

    const StatusIcon = statusIcons[order.status as keyof typeof statusIcons];

    const completedSteps = currentStatusIndex >= 0 ? currentStatusIndex : -1;

    return (
        <div className={`${styles.drawerBackdrop} ${styles.backdropVisible}`} onClick={onClose}>
            <div className={`${styles.drawer} ${styles.drawerVisible}`} onClick={(event) => event.stopPropagation()}>
                <div className={styles.drawerHeader}>
                    <div>
                        <h2>Chi tiết đơn hàng</h2>
                        <span>#{order.id}</span>
                    </div>

                    <button
                        type="button"
                        className={styles.closeButton}
                        onClick={onClose}
                        aria-label="Đóng chi tiết đơn hàng"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className={styles.drawerContent}>
                    <div className={styles.detailIdentity}>
                        <div className={styles.detailAvatar}>
                            <UserRound size={22} />
                        </div>

                        <div className={styles.detailCustomer}>
                            <h3>{order.customer}</h3>
                            <span>{order.phone || 'Chưa có số điện thoại'}</span>
                        </div>

                        <div
                            className={`${styles.status} ${
                                isOutOfStock
                                    ? styles.statusOutOfStock
                                    : order.status === 'ordered'
                                      ? styles.statusOrdered
                                      : ''
                            }`}
                        >
                            {StatusIcon && <StatusIcon size={15} strokeWidth={2.2} />}
                            {statusLabels[order.status || ''] || 'Chưa xác định'}
                        </div>
                    </div>

                    <div className={styles.detailDate}>
                        <CalendarDays size={18} />
                        <span>Ngày đặt hàng</span>
                        <strong>{order.date}</strong>
                    </div>

                    <section className={styles.detailSection}>
                        <div className={styles.detailSectionHeading}>
                            <span>01</span>
                            <h4>Thông tin sản phẩm</h4>
                        </div>

                        <div className={styles.productCard}>
                            <div className={styles.productIcon}>
                                <Package size={22} />
                            </div>

                            <div>
                                <span>Sản phẩm</span>
                                <strong>{order.product}</strong>
                            </div>

                            <div className={styles.productQuantity}>
                                {order.quantity.toLocaleString('vi-VN')} sản phẩm
                            </div>
                        </div>

                        <div className={styles.detailDataGrid}>
                            <div>
                                <span>Số lượng</span>
                                <strong>{order.quantity.toLocaleString('vi-VN')}</strong>
                            </div>

                            <div>
                                <span>Giá bán</span>
                                <strong>{formatCurrency(order.sellingPrice)}</strong>
                            </div>
                        </div>
                    </section>

                    <section className={styles.detailSection}>
                        <div className={styles.detailSectionHeading}>
                            <span>02</span>
                            <h4>Chi tiết doanh thu</h4>
                        </div>

                        <div className={styles.calculationCard}>
                            <div className={styles.calculationRow}>
                                <span>Doanh thu bán hàng</span>
                                <strong>{formatCurrency(order.revenue)}</strong>
                            </div>

                            <div className={styles.calculationRow}>
                                <span>Số lượng chênh lệch</span>
                                <strong>{(order.differenceQuantity || 0).toLocaleString('vi-VN')}</strong>
                            </div>

                            <div className={styles.calculationRow}>
                                <span>Giá chênh lệch</span>
                                <strong>{formatCurrency(order.differencePrice)}</strong>
                            </div>

                            <div className={styles.calculationRow}>
                                <span>Doanh thu chênh lệch</span>
                                <strong>{formatCurrency(order.differenceRevenue)}</strong>
                            </div>
                        </div>
                    </section>

                    <section className={styles.detailSection}>
                        <div className={styles.detailSectionHeading}>
                            <span>03</span>
                            <h4>Tổng kết tài chính</h4>
                        </div>

                        <div className={styles.financeCard}>
                            <div className={styles.financeRow}>
                                <span>Doanh thu</span>
                                <strong>{formatCurrency(order.revenue)}</strong>
                            </div>

                            <div className={styles.financeDivider} />

                            <div className={styles.profitSummary}>
                                <span>Lợi nhuận đơn hàng</span>
                                <strong>{formatCurrency(order.profit)}</strong>
                                <small>Khoản chênh lệch thu được từ đơn hàng.</small>
                            </div>
                        </div>
                    </section>

                    <section className={styles.detailSection}>
                        <div className={styles.detailSectionHeading}>
                            <span>04</span>
                            <h4>Trạng thái đơn hàng</h4>
                        </div>

                        {isOutOfStock ? (
                            <div className={styles.outOfStockTimeline}>
                                <div className={styles.outOfStockIcon}>
                                    <AlertTriangle size={21} />
                                </div>

                                <div>
                                    <strong>Đơn hàng hết hàng</strong>
                                    <p>Đơn hàng hiện không thể tiếp tục xử lý do sản phẩm hết hàng.</p>
                                </div>
                            </div>
                        ) : (
                            <div className={styles.timeline}>
                                {statusSteps.map((step, index) => {
                                    const isCompleted = index < completedSteps;
                                    const isCurrent = index === currentStatusIndex;

                                    const itemClass = isCompleted
                                        ? styles.timelineCompleted
                                        : isCurrent
                                          ? styles.timelineCurrent
                                          : styles.timelineUpcoming;

                                    return (
                                        <div key={step.key} className={`${styles.timelineItem} ${itemClass}`}>
                                            <div className={styles.timelineTrack}>
                                                <div className={styles.timelineNode}>
                                                    {isCompleted ? (
                                                        <Check size={15} />
                                                    ) : isCurrent ? (
                                                        <Clock3 size={15} />
                                                    ) : (
                                                        <span />
                                                    )}
                                                </div>

                                                {index !== statusSteps.length - 1 && (
                                                    <div className={styles.timelineLine} />
                                                )}
                                            </div>

                                            <div className={styles.timelineContent}>
                                                <div className={styles.timelineTitleRow}>
                                                    <strong>{step.label}</strong>

                                                    {isCompleted && (
                                                        <span className={styles.timelineTag}>Đã hoàn thành</span>
                                                    )}

                                                    {isCurrent && (
                                                        <span className={styles.timelineCurrentTag}>Hiện tại</span>
                                                    )}
                                                </div>

                                                <p>{step.description}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        <div className={styles.financeCard}>
                            <div className={styles.financeRow}>
                                <span>Trạng thái thanh toán</span>
                                <strong>{order.paymentStatus === 'paid' ? 'Đã thu tiền' : 'Chưa thu tiền'}</strong>
                            </div>
                        </div>
                    </section>

                    {order.note && (
                        <section className={styles.detailSection}>
                            <div className={styles.detailSectionHeading}>
                                <span>05</span>
                                <h4>Ghi chú</h4>
                            </div>

                            <div className={styles.noteBox}>
                                <span>GHI CHÚ ĐƠN HÀNG</span>
                                <p>{order.note}</p>
                            </div>
                        </section>
                    )}

                    <section className={styles.deleteOrderArea}>
                        {!showDeleteConfirm ? (
                            <button
                                type="button"
                                className={styles.deleteOrderButton}
                                onClick={onShowDeleteConfirm}
                                disabled={isDeleting}
                            >
                                <Trash2 size={17} />
                                Xóa đơn hàng
                            </button>
                        ) : (
                            <div className={styles.deleteConfirmBackdrop}>
                                <div className={styles.deleteConfirmModal} onClick={(event) => event.stopPropagation()}>
                                    <div className={styles.deleteConfirmIcon}>
                                        <CircleAlert size={24} />
                                    </div>

                                    <div className={styles.deleteConfirmContent}>
                                        <h3>Xác nhận xóa đơn hàng?</h3>
                                        <p>
                                            Đơn hàng {order.id} sẽ bị xóa khỏi hệ thống. Bạn không thể hoàn tác thao tác
                                            này.
                                        </p>
                                    </div>

                                    <div className={styles.deleteConfirmInfo}>
                                        <span>Mã đơn hàng</span>
                                        <strong>{order.id}</strong>

                                        <span>Khách hàng</span>
                                        <strong>{order.customer}</strong>
                                    </div>

                                    <div className={styles.deleteConfirmActions}>
                                        <button
                                            type="button"
                                            className={styles.deleteCancelButton}
                                            onClick={onCancelDelete}
                                            disabled={isDeleting}
                                        >
                                            Hủy
                                        </button>

                                        <button
                                            type="button"
                                            className={styles.deleteConfirmButton}
                                            onClick={() => void onDelete()}
                                            disabled={isDeleting}
                                        >
                                            {isDeleting ? (
                                                <LoaderCircle size={16} className={styles.deleteSpinner} />
                                            ) : (
                                                <CheckCircle2 size={16} />
                                            )}

                                            {isDeleting ? 'Đang xóa...' : 'Xác nhận xóa'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
}
