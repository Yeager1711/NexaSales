'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    ArrowRight,
    ChevronDown,
    Clock3,
    Package,
    Search,
    Tag,
    History,
    Inbox,
    LoaderCircle,
    X,
    RefreshCw,
} from 'lucide-react';
import styles from './ActivityHistory.module.scss';
import { useApi, type ActivityItem } from '../../../lib/apiContext/apiContext';

type ActivityFilter = 'all' | 'order' | 'category';

const STATUS_LABELS: Record<string, string> = {
    ordered: 'Đã đặt hàng',
    shipping: 'Đang vận chuyển',
    received: 'Đã nhập hàng',
    distributed: 'Đã phân phối',
    completed: 'Hoàn tất',
    'out-of-stock': 'Hết hàng',
    in_stock: 'Còn hàng',
    out_of_stock: 'Hết hàng',
    pending: 'Chưa thu tiền',
    paid: 'Đã thu tiền',
};

const getInitials = (name: string) => {
    const words = name.trim().split(/\s+/).filter(Boolean);

    if (!words.length) return '?';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();

    return `${words[words.length - 2][0]}${words[words.length - 1][0]}`.toUpperCase();
};

const getStatusLabel = (status?: string | null) => {
    if (!status) return 'Không xác định';
    return STATUS_LABELS[status] || status;
};

const getStatusClass = (status?: string | null) => {
    if (!status) return styles.statusNeutral;

    if (['completed', 'received', 'distributed', 'in_stock', 'paid'].includes(status)) {
        return styles.statusSuccess;
    }

    if (['out-of-stock', 'out_of_stock'].includes(status)) {
        return styles.statusDanger;
    }

    if (status === 'shipping') {
        return styles.statusInfo;
    }

    return styles.statusNeutral;
};

const getDateKey = (date: Date) => {
    return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
};

const getDateLabel = (date: Date) => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (getDateKey(date) === getDateKey(today)) return 'Hôm nay';
    if (getDateKey(date) === getDateKey(yesterday)) return 'Hôm qua';

    return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
};

const formatTime = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '';

    return date.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
    });
};

const formatFullDate = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '';

    return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

const formatNumber = (value: number | string | null | undefined) => {
    if (value === null || value === undefined || value === '') return '—';

    const number = Number(value);

    if (!Number.isFinite(number)) return '—';

    return number.toLocaleString('vi-VN');
};

const formatCurrency = (value: number | string | null | undefined) => {
    if (value === null || value === undefined || value === '') return '—';

    const number = Number(value);

    if (!Number.isFinite(number)) return '—';

    return `${number.toLocaleString('vi-VN')} đ`;
};

export default function ActivityHistory() {
    const { getActivityHistory } = useApi();

    const [activities, setActivities] = useState<ActivityItem[]>([]);
    const [activeFilter, setActiveFilter] = useState<ActivityFilter>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [hasMore, setHasMore] = useState(false);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(1);
    const [errorMessage, setErrorMessage] = useState('');

    const requestIdRef = useRef(0);
    const loadingMoreRef = useRef(false);

    const fetchActivities = useCallback(
        async (currentPage: number, append = false, filter: ActivityFilter = activeFilter, keyword = searchQuery) => {
            if (append && loadingMoreRef.current) return;

            const requestId = ++requestIdRef.current;

            if (append) {
                loadingMoreRef.current = true;
            } else {
                loadingMoreRef.current = false;
                setActivities([]);
                setPage(1);
                setHasMore(false);
            }

            try {
                setIsLoading(true);
                setErrorMessage('');

                const result = await getActivityHistory({
                    page: currentPage,
                    limit: 20,
                    type: filter,
                    search: keyword.trim(),
                });

                if (requestId !== requestIdRef.current) return;

                setActivities((previous) => {
                    if (!append) return result.activities;

                    const existingIds = new Set(previous.map((item) => item.historyId));
                    const newActivities = result.activities.filter((item) => !existingIds.has(item.historyId));

                    return [...previous, ...newActivities];
                });

                setTotalCount(result.total);
                setHasMore(result.hasMore);
                setPage(currentPage);
            } catch (error) {
                if (requestId !== requestIdRef.current) return;

                console.error('[ACTIVITY HISTORY ERROR]', error);

                const message =
                    error instanceof Error ? error.message : 'Không thể tải lịch sử hoạt động. Vui lòng thử lại.';

                setErrorMessage(message);

                if (!append) {
                    setActivities([]);
                    setTotalCount(0);
                    setHasMore(false);
                }
            } finally {
                if (requestId === requestIdRef.current) {
                    setIsLoading(false);
                    loadingMoreRef.current = false;
                }
            }
        },
        [getActivityHistory, activeFilter, searchQuery]
    );

    useEffect(() => {
        const timer = setTimeout(
            () => {
                fetchActivities(1, false, activeFilter, searchQuery);
            },
            searchQuery.trim() ? 350 : 0
        );

        return () => {
            clearTimeout(timer);
            requestIdRef.current += 1;
            loadingMoreRef.current = false;
        };
    }, [activeFilter, searchQuery, fetchActivities]);

    const handleLoadMore = () => {
        if (!isLoading && hasMore && !loadingMoreRef.current) {
            fetchActivities(page + 1, true);
        }
    };

    const handleClearSearch = () => {
        setSearchQuery('');
    };

    const handleRetry = () => {
        fetchActivities(1, false);
    };

    const groupedActivities = useMemo(() => {
        const groups: {
            key: string;
            label: string;
            items: ActivityItem[];
        }[] = [];

        activities.forEach((activity) => {
            const date = new Date(activity.changedAt);

            if (Number.isNaN(date.getTime())) return;

            const key = getDateKey(date);
            let group = groups.find((item) => item.key === key);

            if (!group) {
                group = {
                    key,
                    label: getDateLabel(date),
                    items: [],
                };

                groups.push(group);
            }

            group.items.push(activity);
        });

        return groups;
    }, [activities]);

    return (
        <section className={styles.activityPage}>
            <div className={styles.pageHeader}>
                <div className={styles.headerContent}>
                    <div className={styles.eyebrow}>
                        <History size={14} />
                        <span>ACTIVITY CENTER</span>
                    </div>

                    <h1>Lịch sử hoạt động</h1>
                    <p>Theo dõi những thay đổi đã diễn ra trong hệ thống.</p>
                </div>

                <div className={styles.headerIcon}>
                    <History size={23} />
                </div>
            </div>

            <div className={styles.activityToolbar}>
                <div className={styles.searchBox}>
                    <Search size={17} />

                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(event) => setSearchQuery(event.target.value)}
                        placeholder="Tìm theo người thực hiện, đơn hàng, danh mục..."
                    />

                    {searchQuery && (
                        <button
                            type="button"
                            className={styles.clearSearch}
                            onClick={handleClearSearch}
                            aria-label="Xóa tìm kiếm"
                        >
                            <X size={15} />
                        </button>
                    )}
                </div>

                <div className={styles.filterGroup}>
                    <button
                        type="button"
                        className={`${styles.filterButton} ${activeFilter === 'all' ? styles.filterActive : ''}`}
                        onClick={() => setActiveFilter('all')}
                    >
                        Tất cả
                    </button>

                    <button
                        type="button"
                        className={`${styles.filterButton} ${activeFilter === 'order' ? styles.filterActive : ''}`}
                        onClick={() => setActiveFilter('order')}
                    >
                        <Package size={14} />
                        Đơn hàng
                    </button>

                    <button
                        type="button"
                        className={`${styles.filterButton} ${activeFilter === 'category' ? styles.filterActive : ''}`}
                        onClick={() => setActiveFilter('category')}
                    >
                        <Tag size={14} />
                        Danh mục
                    </button>
                </div>
            </div>

            <div className={styles.activityContent}>
                <div className={styles.activityContentHeader}>
                    <div>
                        <h2>Dòng thời gian</h2>
                        <p>{totalCount.toLocaleString('vi-VN')} hoạt động được ghi nhận</p>
                    </div>

                    <div className={styles.liveIndicator}>
                        <span />
                        Nhật ký hoạt động
                    </div>
                </div>

                {isLoading && activities.length === 0 ? (
                    <div className={styles.loadingState}>
                        <LoaderCircle size={25} className={styles.loadingIcon} />
                        <span>Đang tải lịch sử hoạt động...</span>
                    </div>
                ) : errorMessage && activities.length === 0 ? (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyIcon}>
                            <Inbox size={27} />
                        </div>

                        <h3>Không thể tải lịch sử hoạt động</h3>
                        <p>{errorMessage}</p>

                        <button type="button" onClick={handleRetry}>
                            <RefreshCw size={14} />
                            Thử lại
                        </button>
                    </div>
                ) : groupedActivities.length > 0 ? (
                    <>
                        <div className={styles.timeline}>
                            {groupedActivities.map((group) => (
                                <div className={styles.dateGroup} key={group.key}>
                                    <div className={styles.dateHeading}>
                                        <span className={styles.dateDot} />
                                        <h3>{group.label}</h3>
                                        <span className={styles.dateCount}>{group.items.length} hoạt động</span>
                                    </div>

                                    <div className={styles.timelineItems}>
                                        {group.items.map((activity, index) => (
                                            <article className={styles.timelineItem} key={activity.historyId}>
                                                <div className={styles.avatarColumn}>
                                                    <div className={styles.avatar}>
                                                        {activity.actorAvatar ? (
                                                            <img src={activity.actorAvatar} alt={activity.actorName} />
                                                        ) : (
                                                            <span>
                                                                {getInitials(activity.actorName || 'Người dùng')}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {index !== group.items.length - 1 && (
                                                        <div className={styles.timelineLine} />
                                                    )}
                                                </div>

                                                <div className={styles.activityBody}>
                                                    <div className={styles.activityAuthor}>
                                                        <strong>{activity.actorName || 'Người dùng'}</strong>

                                                        <span className={styles.activityTime}>
                                                            <Clock3 size={12} />
                                                            {formatTime(activity.changedAt)}
                                                        </span>
                                                    </div>

                                                    <div className={styles.messageBubble}>
                                                        <p className={styles.actionText}>
                                                            {activity.actionText} <strong>{activity.targetName}</strong>
                                                            {activity.targetCode && (
                                                                <>
                                                                    {' · '}
                                                                    <strong>{activity.targetCode}</strong>
                                                                </>
                                                            )}
                                                        </p>

                                                        {activity.oldStatus || activity.newStatus ? (
                                                            <div className={styles.statusChange}>
                                                                {activity.oldStatus && (
                                                                    <span
                                                                        className={`${styles.statusBadge} ${getStatusClass(activity.oldStatus)}`}
                                                                    >
                                                                        {getStatusLabel(activity.oldStatus)}
                                                                    </span>
                                                                )}

                                                                <ArrowRight size={14} className={styles.statusArrow} />

                                                                {activity.newStatus && (
                                                                    <span
                                                                        className={`${styles.statusBadge} ${getStatusClass(activity.newStatus)}`}
                                                                    >
                                                                        {getStatusLabel(activity.newStatus)}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        ) : null}

                                                        {activity.order && (
                                                            <div className={styles.orderDetails}>
                                                                {activity.order.customerName && (
                                                                    <div className={styles.orderDetailItem}>
                                                                        <span>Khách hàng</span>
                                                                        <strong>{activity.order.customerName}</strong>
                                                                    </div>
                                                                )}

                                                                {activity.order.customerPhone && (
                                                                    <div className={styles.orderDetailItem}>
                                                                        <span>Số điện thoại</span>
                                                                        <strong>{activity.order.customerPhone}</strong>
                                                                    </div>
                                                                )}

                                                                {activity.order.categoryName && (
                                                                    <div className={styles.orderDetailItem}>
                                                                        <span>Danh mục</span>
                                                                        <strong>{activity.order.categoryName}</strong>
                                                                    </div>
                                                                )}

                                                                {activity.order.quantity !== null &&
                                                                    activity.order.quantity !== undefined && (
                                                                        <div className={styles.orderDetailItem}>
                                                                            <span>Số lượng</span>
                                                                            <strong>
                                                                                {formatNumber(activity.order.quantity)}
                                                                            </strong>
                                                                        </div>
                                                                    )}

                                                                {activity.order.sellingPrice !== null &&
                                                                    activity.order.sellingPrice !== undefined && (
                                                                        <div className={styles.orderDetailItem}>
                                                                            <span>Giá bán</span>
                                                                            <strong>
                                                                                {formatCurrency(
                                                                                    activity.order.sellingPrice
                                                                                )}
                                                                            </strong>
                                                                        </div>
                                                                    )}

                                                                {activity.order.profit !== null &&
                                                                    activity.order.profit !== undefined && (
                                                                        <div className={styles.orderDetailItem}>
                                                                            <span>Lợi nhuận</span>
                                                                            <strong>
                                                                                {formatCurrency(activity.order.profit)}
                                                                            </strong>
                                                                        </div>
                                                                    )}

                                                                {activity.order.paymentStatus && (
                                                                    <div className={styles.orderDetailItem}>
                                                                        <span>Thanh toán</span>
                                                                        <strong
                                                                            className={`${styles.statusText} ${getStatusClass(activity.order.paymentStatus)}`}
                                                                        >
                                                                            {getStatusLabel(
                                                                                activity.order.paymentStatus
                                                                            )}
                                                                        </strong>
                                                                    </div>
                                                                )}

                                                                {activity.order.collectedAmount !== null &&
                                                                    activity.order.collectedAmount !== undefined && (
                                                                        <div className={styles.orderDetailItem}>
                                                                            <span>Đã thu</span>
                                                                            <strong>
                                                                                {formatCurrency(
                                                                                    activity.order.collectedAmount
                                                                                )}
                                                                            </strong>
                                                                        </div>
                                                                    )}
                                                            </div>
                                                        )}

                                                        {activity.note && (
                                                            <div className={styles.activityNote}>
                                                                <span className={styles.noteLine} />
                                                                <p>{activity.note}</p>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className={styles.activityMeta}>
                                                        {activity.type === 'order' ? (
                                                            <Package size={13} />
                                                        ) : (
                                                            <Tag size={13} />
                                                        )}

                                                        <span>
                                                            {activity.type === 'order' ? 'Đơn hàng' : 'Danh mục'}
                                                        </span>

                                                        <span className={styles.metaSeparator}>·</span>

                                                        <span>{activity.targetCode || activity.targetName}</span>

                                                        <span className={styles.metaSeparator}>·</span>

                                                        <span>{formatFullDate(activity.changedAt)}</span>
                                                    </div>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {errorMessage && (
                            <div className={styles.loadMoreError}>
                                <span>{errorMessage}</span>
                                <button type="button" onClick={handleRetry}>
                                    Thử lại
                                </button>
                            </div>
                        )}
                    </>
                ) : isLoading ? (
                    <div className={styles.loadingState}>
                        <LoaderCircle size={25} className={styles.loadingIcon} />
                        <span>Đang cập nhật dữ liệu...</span>
                    </div>
                ) : (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyIcon}>
                            <Inbox size={27} />
                        </div>

                        <h3>Chưa có hoạt động nào</h3>

                        <p>
                            {searchQuery
                                ? 'Không tìm thấy hoạt động phù hợp với từ khóa của bạn.'
                                : activeFilter === 'category'
                                  ? 'Chưa có lịch sử thay đổi danh mục được ghi nhận.'
                                  : 'Các thay đổi về đơn hàng sẽ xuất hiện tại đây.'}
                        </p>

                        {searchQuery && (
                            <button type="button" onClick={handleClearSearch}>
                                Xóa tìm kiếm
                            </button>
                        )}
                    </div>
                )}

                {hasMore && (
                    <button
                        type="button"
                        className={styles.loadMoreButton}
                        onClick={handleLoadMore}
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <>
                                <LoaderCircle size={16} className={styles.loadingIcon} />
                                Đang tải...
                            </>
                        ) : (
                            <>
                                Xem các hoạt động trước đó
                                <ChevronDown size={16} />
                            </>
                        )}
                    </button>
                )}
            </div>
        </section>
    );
}
