'use client';

import { useEffect, useState } from 'react';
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
    ClipboardList,
} from 'lucide-react';
import styles from './OrderDetail.module.css';
import { useApi } from '../../lib/apiContext/apiContext';

export type OrderStatus = 'ordered' | 'shipping' | 'received' | 'distributed' | 'completed' | 'out-of-stock';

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
    orders?: OrderDetailsData[];
    isOpen: boolean;
    showDeleteConfirm: boolean;
    isDeleting: boolean;
    onClose: () => void;
    onDelete: () => Promise<void>;
    onShowDeleteConfirm: () => void;
    onCancelDelete: () => void;
    onPaymentUpdated?: (orderId: string, paymentStatus: string) => void;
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

export default function OrderDetails({
    order,
    orders = [],
    isOpen,
    showDeleteConfirm,
    isDeleting,
    onClose,
    onDelete,
    onShowDeleteConfirm,
    onCancelDelete,
    onPaymentUpdated,
}: OrderDetailsProps) {
    const { updateOrderStatus, confirmOrderPayment } = useApi();

    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [isConfirmingPayment, setIsConfirmingPayment] = useState(false);
    const [showOutOfStockOrders, setShowOutOfStockOrders] = useState(false);

    const [currentStatus, setCurrentStatus] = useState<OrderStatus | undefined>(
        order?.status as OrderStatus | undefined
    );

    const [currentPaymentStatus, setCurrentPaymentStatus] = useState(order?.paymentStatus || 'pending');

    useEffect(() => {
        setCurrentStatus(order?.status as OrderStatus | undefined);
        setCurrentPaymentStatus(order?.paymentStatus || 'pending');
        setShowOutOfStockOrders(false);
    }, [order?.orderId, order?.status, order?.paymentStatus]);

    const relatedOutOfStockOrders = order
        ? orders.filter(
              (item) =>
                  item.status === 'out-of-stock' &&
                  item.product.trim().toLowerCase() === order.product.trim().toLowerCase()
          )
        : [];

    if (!isOpen || !order) return null;

    const currentStatusIndex = statusSteps.findIndex((step) => step.key === currentStatus);

    const isOutOfStock = currentStatus === 'out-of-stock';
    const isCompleted = currentStatus === 'completed';

    const StatusIcon = statusIcons[currentStatus as keyof typeof statusIcons];

    const completedSteps = currentStatusIndex >= 0 ? currentStatusIndex : -1;

    const nextStatus = currentStatusIndex >= 0 ? statusSteps[currentStatusIndex + 1] : undefined;

    const isPaid = currentPaymentStatus === 'paid';

    const canChangeStatus =
        !isOutOfStock &&
        !isCompleted &&
        !!nextStatus &&
        !isUpdatingStatus &&
        !isConfirmingPayment &&
        (nextStatus.key !== 'completed' || isPaid);

    const canConfirmPayment = currentStatus === 'distributed' && !isPaid && !isConfirmingPayment && !isUpdatingStatus;

    const handleChangeStatus = async (): Promise<void> => {
        if (!nextStatus || !canChangeStatus || !order.orderId) return;

        try {
            setIsUpdatingStatus(true);

            const result = await updateOrderStatus(order.orderId, {
                order_status: nextStatus.key as OrderStatus,
            });

            const updatedStatus = result.order.order_status as OrderStatus;

            setCurrentStatus(updatedStatus);
        } catch (error) {
            console.error('[UPDATE ORDER STATUS ERROR]', error);
        } finally {
            setIsUpdatingStatus(false);
        }
    };

    const handleConfirmPayment = async (): Promise<void> => {
        if (!canConfirmPayment || !order.orderId) return;

        try {
            setIsConfirmingPayment(true);

            const paymentResult = await confirmOrderPayment(order.orderId);

            if (paymentResult.payment_status !== 'paid') {
                throw new Error('Backend chưa xác nhận đơn hàng đã thu tiền.');
            }

            setCurrentPaymentStatus('paid');
            onPaymentUpdated?.(order.orderId, 'paid');

            const statusResult = await updateOrderStatus(order.orderId, {
                order_status: 'completed',
            });

            const updatedStatus = statusResult.order.order_status as OrderStatus;

            if (updatedStatus !== 'completed') {
                throw new Error('Chưa thể cập nhật trạng thái đơn hàng thành Hoàn tất.');
            }

            setCurrentStatus(updatedStatus);
        } catch (error) {
            console.error('[CONFIRM PAYMENT AND COMPLETE ORDER ERROR]', error);
        } finally {
            setIsConfirmingPayment(false);
        }
    };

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
                                    : currentStatus === 'ordered'
                                      ? styles.statusOrdered
                                      : ''
                            }`}
                        >
                            {StatusIcon && <StatusIcon size={15} strokeWidth={2.2} />}
                            {statusLabels[currentStatus || ''] || 'Chưa xác định'}
                        </div>
                    </div>

                    <div className={styles.detailDate}>
                        <CalendarDays size={18} />
                        <span>Ngày đặt hàng</span>
                        <strong>{order.date}</strong>
                    </div>

                    <div className={styles.detailSection}>
                        <div className={styles.detailSectionHeading}>
                            <span>01</span>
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
                                    const isStepCompleted = index < completedSteps;
                                    const isCurrent = index === currentStatusIndex;

                                    const itemClass = isStepCompleted
                                        ? styles.timelineCompleted
                                        : isCurrent
                                          ? styles.timelineCurrent
                                          : styles.timelineUpcoming;

                                    return (
                                        <div key={step.key} className={`${styles.timelineItem} ${itemClass}`}>
                                            <div className={styles.timelineTrack}>
                                                <div className={styles.timelineNode}>
                                                    {isStepCompleted ? (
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

                                                    {isStepCompleted && (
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

                        {!isOutOfStock && !isCompleted && (
                            <div className={styles.statusAction}>
                                {nextStatus && (
                                    <>
                                        {nextStatus.key === 'completed' && !isPaid && (
                                            <div className={styles.statusWarning}>
                                                <AlertTriangle size={16} />
                                                <span>Bạn cần xác nhận đã thu tiền trước khi hoàn tất đơn hàng.</span>
                                            </div>
                                        )}

                                        {nextStatus.key !== 'completed' && (
                                            <button
                                                type="button"
                                                className={styles.changeStatusButton}
                                                onClick={() => void handleChangeStatus()}
                                                disabled={!canChangeStatus}
                                            >
                                                {isUpdatingStatus ? (
                                                    <LoaderCircle size={17} className={styles.statusSpinner} />
                                                ) : (
                                                    <CheckCircle2 size={17} />
                                                )}

                                                {isUpdatingStatus
                                                    ? 'Đang cập nhật...'
                                                    : `Chuyển sang ${nextStatus.label}`}
                                            </button>
                                        )}
                                    </>
                                )}
                            </div>
                        )}

                        <div className={styles.financeCard}>
                            <div className={styles.financeRow}>
                                <span>Số tiền cần thu</span>
                                <strong>{formatCurrency(order.revenue)}</strong>
                            </div>

                            <div className={styles.financeDivider} />

                            <div className={styles.financeRow}>
                                <span>Trạng thái thanh toán</span>

                                <strong className={isPaid ? styles.paymentPaid : styles.paymentPending}>
                                    {isPaid ? 'Đã thu tiền' : 'Chưa thu tiền'}
                                </strong>
                            </div>

                            {!isPaid && (
                                <div className={styles.paymentAction}>
                                    {currentStatus === 'distributed' ? (
                                        <>
                                            <p>Vui lòng kiểm tra đã nhận đủ tiền từ khách hàng trước khi xác nhận.</p>

                                            <button
                                                type="button"
                                                className={styles.confirmPaymentButton}
                                                onClick={() => void handleConfirmPayment()}
                                                disabled={!canConfirmPayment}
                                            >
                                                {isConfirmingPayment ? (
                                                    <LoaderCircle size={17} className={styles.statusSpinner} />
                                                ) : (
                                                    <CheckCircle2 size={17} />
                                                )}

                                                {isConfirmingPayment
                                                    ? 'Đang xác nhận và hoàn tất đơn hàng...'
                                                    : 'Xác nhận đã thu tiền'}
                                            </button>
                                        </>
                                    ) : (
                                        <p>Bạn có thể xác nhận thu tiền sau khi đơn hàng đã được phân phối.</p>
                                    )}
                                </div>
                            )}

                            {isPaid && (
                                <div className={styles.paymentSuccess}>
                                    <CheckCircle2 size={17} />
                                    {isCompleted
                                        ? 'Đơn hàng đã thu tiền và hoàn tất.'
                                        : 'Đã xác nhận thu tiền thành công.'}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className={styles.detailSection}>
                        <div className={styles.detailSectionHeading}>
                            <span>02</span>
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
                    </div>

                    <div className={styles.detailSection}>
                        <div className={styles.detailSectionHeading}>
                            <span>03</span>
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
                    </div>

                    <div className={styles.detailSection}>
                        <div className={styles.detailSectionHeading}>
                            <span>04</span>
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
                    </div>

                    {(order.note || (isCompleted && isPaid)) && (
                        <div className={styles.detailSection}>
                            <div className={styles.detailSectionHeading}>
                                <span>05</span>
                                <h4>{isCompleted && isPaid ? 'Thông tin đơn hàng' : 'Ghi chú'}</h4>
                            </div>

                            <div className={styles.noteBox}>
                                <span>{isCompleted && isPaid ? 'TRẠNG THÁI ĐƠN HÀNG' : 'GHI CHÚ ĐƠN HÀNG'}</span>

                                <p>{isCompleted && isPaid ? 'Đơn hàng đã thu tiền và hoàn tất.' : order.note}</p>
                            </div>
                        </div>
                    )}

                    <div className={styles.deleteOrderArea}>
                        <div className={styles.orderFooterActions}>
                            {isOutOfStock && !showDeleteConfirm && (
                                <button
                                    type="button"
                                    className={styles.availableStockButton}
                                    onClick={() => setShowOutOfStockOrders(true)}
                                    disabled={isDeleting}
                                >
                                    <ClipboardList size={17} />
                                    Đã có hàng
                                    <span>{relatedOutOfStockOrders.length}</span>
                                </button>
                            )}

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
                                    <div
                                        className={styles.deleteConfirmModal}
                                        onClick={(event) => event.stopPropagation()}
                                    >
                                        <div className={styles.deleteConfirmIcon}>
                                            <CircleAlert size={24} />
                                        </div>

                                        <div className={styles.deleteConfirmContent}>
                                            <h3>Xác nhận xóa đơn hàng?</h3>
                                            <p>
                                                Đơn hàng {order.id} sẽ bị xóa khỏi hệ thống. Bạn không thể hoàn tác thao
                                                tác này.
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
                        </div>
                    </div>
                </div>
            </div>

            {showOutOfStockOrders && (
                <div className={styles.stockOrdersBackdrop} onClick={() => setShowOutOfStockOrders(false)}>
                    <div className={styles.stockOrdersModal} onClick={(event) => event.stopPropagation()}>
                        <div className={styles.stockOrdersHeader}>
                            <div className={styles.stockOrdersHeading}>
                                <div className={styles.stockOrdersIcon}>
                                    <Package size={21} />
                                </div>

                                <div>
                                    <h3>Danh sách đơn đặt trước</h3>
                                    <p>{order.product}</p>
                                </div>
                            </div>

                            <button
                                type="button"
                                className={styles.stockOrdersClose}
                                onClick={() => setShowOutOfStockOrders(false)}
                                aria-label="Đóng danh sách"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className={styles.stockOrdersSummary}>
                            <span>Đơn hàng đang chờ sản phẩm</span>
                            <strong>{relatedOutOfStockOrders.length} đơn hàng</strong>
                        </div>

                        <div className={styles.stockOrdersList}>
                            {relatedOutOfStockOrders.length > 0 ? (
                                relatedOutOfStockOrders.map((item) => (
                                    <div key={item.orderId} className={styles.stockOrderItem}>
                                        <div className={styles.stockOrderTop}>
                                            <strong>#{item.id}</strong>
                                            <span>Hết hàng</span>
                                        </div>

                                        <div className={styles.stockOrderCustomer}>
                                            <UserRound size={15} />
                                            <strong>{item.customer}</strong>
                                        </div>

                                        <div className={styles.stockOrderDetails}>
                                            <div>
                                                <CalendarDays size={14} />
                                                <span>{item.date}</span>
                                            </div>

                                            <div>
                                                <Package size={14} />
                                                <span>{item.quantity.toLocaleString('vi-VN')} sản phẩm</span>
                                            </div>
                                        </div>

                                        <div className={styles.stockOrderRevenue}>
                                            <span>Giá trị đơn hàng</span>
                                            <strong>{formatCurrency(item.revenue)}</strong>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className={styles.stockOrdersEmpty}>
                                    <PackageCheck size={30} />
                                    <strong>Không có đơn đặt trước</strong>
                                    <p>Hiện chưa có đơn hàng nào hết hàng cho sản phẩm này.</p>
                                </div>
                            )}
                        </div>

                        <div className={styles.stockOrdersFooter}>
                            <button type="button" onClick={() => setShowOutOfStockOrders(false)}>
                                Đóng danh sách
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
