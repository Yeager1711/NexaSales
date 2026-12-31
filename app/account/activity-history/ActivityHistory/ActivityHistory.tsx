'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    ArrowRight,
    CalendarDays,
    CheckCircle2,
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
    TrendingUp,
    UserRound,
} from 'lucide-react';
import styles from './ActivityHistory.module.css';
import { useApi, type ActivityItem } from '../../../lib/apiContext/apiContext';

type ActivityFilter = 'all' | 'order' | 'category';

const TIME_ZONE = 'Asia/Ho_Chi_Minh';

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

const getDateTimeParts = (value: string | Date) => {
    if (value instanceof Date) {
        if (Number.isNaN(value.getTime())) return null;

        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: TIME_ZONE,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hourCycle: 'h23',
        }).formatToParts(value);

        const getPart = (type: string) => parts.find((part) => part.type === type)?.value || '';

        return {
            year: getPart('year'),
            month: getPart('month'),
            day: getPart('day'),
            hour: getPart('hour'),
            minute: getPart('minute'),
            second: getPart('second'),
        };
    }

    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}):(\d{2}))?/);

    if (!match) return null;

    return {
        year: match[1],
        month: match[2],
        day: match[3],
        hour: match[4] || '00',
        minute: match[5] || '00',
        second: match[6] || '00',
    };
};

const getDateKey = (value: string | Date) => {
    const parts = getDateTimeParts(value);

    if (!parts) return '';

    return `${parts.year}-${parts.month}-${parts.day}`;
};

const getTodayDateKey = () => {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: TIME_ZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(new Date());

    const getPart = (type: string) => parts.find((part) => part.type === type)?.value || '';

    return `${getPart('year')}-${getPart('month')}-${getPart('day')}`;
};

const getYesterdayDateKey = () => {
    const today = getTodayDateKey();

    if (!today) return '';

    const [year, month, day] = today.split('-').map(Number);
    const yesterday = new Date(Date.UTC(year, month - 1, day - 1));

    return [
        yesterday.getUTCFullYear(),
        String(yesterday.getUTCMonth() + 1).padStart(2, '0'),
        String(yesterday.getUTCDate()).padStart(2, '0'),
    ].join('-');
};

const getDateLabel = (dateKey: string) => {
    if (dateKey === getTodayDateKey()) return 'Hôm nay';
    if (dateKey === getYesterdayDateKey()) return 'Hôm qua';

    const match = dateKey.match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (!match) return 'Không xác định';

    return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    }).format(new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))));
};

const formatTime = (value: string | Date) => {
    if (!value) return '';

    const parts = getDateTimeParts(value);

    if (!parts) return '';

    return `${parts.hour}:${parts.minute}:${parts.second}`;
};

const formatFullDate = (value?: string | Date | null) => {
    if (!value) return '—';

    const parts = getDateTimeParts(value);

    if (!parts) return '—';

    return `${parts.day}/${parts.month}/${parts.year}`;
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

    const handleClearSearch = () => setSearchQuery('');

    const handleRetry = () => fetchActivities(1, false);

    const groupedActivities = useMemo(() => {
        const groups: {
            key: string;
            label: string;
            items: ActivityItem[];
        }[] = [];

        activities.forEach((activity) => {
            const key = getDateKey(activity.changedAt);

            if (!key) return;

            let group = groups.find((item) => item.key === key);

            if (!group) {
                group = {
                    key,
                    label: getDateLabel(key),
                    items: [],
                };

                groups.push(group);
            }

            group.items.push(activity);
        });

        return groups;
    }, [activities]);

    const orderCount = useMemo(() => activities.filter((item) => item.type === 'order').length, [activities]);

    const categoryCount = useMemo(() => activities.filter((item) => item.type === 'category').length, [activities]);

    return (
        <div className={styles.activityPage}>
            <header className={styles.pageHeader}>
                <div className={styles.headerMain}>
                    <div className={styles.breadcrumb}>
                        <span>QUẢN LÝ HỆ THỐNG</span>
                        <span className={styles.breadcrumbDivider}>/</span>
                        <span>LỊCH SỬ HOẠT ĐỘNG</span>
                    </div>

                    <div className={styles.headerTitleRow}>
                        <div>
                            <h1>Lịch sử hoạt động</h1>
                            <p>Mọi thay đổi trong hệ thống được ghi nhận và lưu trữ tại một nơi.</p>
                        </div>

                        <div className={styles.headerIcon}>
                            <History size={25} strokeWidth={1.7} />
                        </div>
                    </div>
                </div>

                <div className={styles.headerBottom}>
                    <div className={styles.headerStatus}>
                        <span className={styles.statusPulse} />
                        Hệ thống đang ghi nhận hoạt động
                    </div>

                    <div className={styles.headerDate}>
                        <CalendarDays size={14} />
                        Nhật ký hệ thống
                    </div>
                </div>
            </header>

            <div className={styles.overview}>
                <div className={styles.overviewCard}>
                    <div className={styles.overviewIcon}>
                        <History size={19} />
                    </div>
                    <div className={styles.overviewInfo}>
                        <span>Tổng hoạt động</span>
                        <strong>{totalCount.toLocaleString('vi-VN')}</strong>
                    </div>
                    <div className={styles.overviewExtra}>
                        <TrendingUp size={15} />
                        <span>Đã ghi nhận</span>
                    </div>
                </div>

                <div className={styles.overviewCard}>
                    <div className={`${styles.overviewIcon} ${styles.orderIcon}`}>
                        <Package size={19} />
                    </div>
                    <div className={styles.overviewInfo}>
                        <span>Hoạt động đơn hàng</span>
                        <strong>{orderCount.toLocaleString('vi-VN')}</strong>
                    </div>
                </div>

                <div className={styles.overviewCard}>
                    <div className={`${styles.overviewIcon} ${styles.categoryIcon}`}>
                        <Tag size={19} />
                    </div>
                    <div className={styles.overviewInfo}>
                        <span>Hoạt động danh mục</span>
                        <strong>{categoryCount.toLocaleString('vi-VN')}</strong>
                    </div>
                </div>
            </div>

            <div className={styles.activityPanel}>
                <div className={styles.panelHeader}>
                    <div className={styles.panelHeading}>
                        <div className={styles.panelTitleIcon}>
                            <Clock3 size={18} />
                        </div>
                        <div>
                            <h2>Dòng thời gian</h2>
                            <p>Lịch sử các thao tác được thực hiện gần đây</p>
                        </div>
                    </div>

                    <div className={styles.recordCount}>
                        <span>{activities.length.toLocaleString('vi-VN')}</span>
                        <span>/</span>
                        <span>{totalCount.toLocaleString('vi-VN')} bản ghi</span>
                    </div>
                </div>

                <div className={styles.toolbar}>
                    <div className={styles.searchBox}>
                        <Search size={17} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Tìm kiếm hoạt động..."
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
                            className={`${styles.filterButton} ${
                                activeFilter === 'category' ? styles.filterActive : ''
                            }`}
                            onClick={() => setActiveFilter('category')}
                        >
                            <Tag size={14} />
                            Danh mục
                        </button>
                    </div>
                </div>

                {isLoading && activities.length === 0 ? (
                    <div className={styles.loadingState}>
                        <LoaderCircle size={27} className={styles.loadingIcon} />
                        <strong>Đang tải dữ liệu</strong>
                        <span>Vui lòng đợi trong giây lát...</span>
                    </div>
                ) : errorMessage && activities.length === 0 ? (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyIcon}>
                            <Inbox size={27} />
                        </div>
                        <h3>Không thể tải lịch sử</h3>
                        <p>{errorMessage}</p>
                        <button type="button" onClick={handleRetry}>
                            <RefreshCw size={15} />
                            Thử tải lại
                        </button>
                    </div>
                ) : groupedActivities.length > 0 ? (
                    <>
                        <div className={styles.timeline}>
                            {groupedActivities.map((group) => (
                                <div className={styles.dateGroup} key={group.key}>
                                    <div className={styles.dateHeading}>
                                        <div className={styles.dateHeadingLine} />
                                        <span className={styles.dateHeadingText}>{group.label}</span>
                                        <span className={styles.dateCount}>{group.items.length} hoạt động</span>
                                    </div>

                                    <div className={styles.timelineItems}>
                                        {group.items.map((activity) => (
                                            <article className={styles.timelineItem} key={activity.historyId}>
                                                <div className={styles.timelineMarker}>
                                                    <div className={styles.timelineDot}>
                                                        {activity.type === 'order' ? (
                                                            <Package size={15} />
                                                        ) : (
                                                            <Tag size={15} />
                                                        )}
                                                    </div>
                                                </div>

                                                <div className={styles.activityBody}>
                                                    <div className={styles.activityTop}>
                                                        <div className={styles.activityAuthor}>
                                                            <div className={styles.avatar}>
                                                                {activity.actorAvatar ? (
                                                                    <img
                                                                        src={activity.actorAvatar}
                                                                        alt={activity.actorName}
                                                                    />
                                                                ) : (
                                                                    <span>
                                                                        {getInitials(
                                                                            activity.actorName || 'Người dùng'
                                                                        )}
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <div className={styles.authorInfo}>
                                                                <strong>{activity.actorName || 'Người dùng'}</strong>
                                                                <span>
                                                                    <UserRound size={12} />
                                                                    Người thực hiện
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className={styles.activityTime}>
                                                            <Clock3 size={13} />
                                                            {formatTime(activity.changedAt)}
                                                        </div>
                                                    </div>

                                                    <div className={styles.activityCard}>
                                                        <div className={styles.actionHeader}>
                                                            <div className={styles.actionContent}>
                                                                <p className={styles.actionText}>
                                                                    {activity.actionText}
                                                                </p>
                                                                <h3>{activity.targetName || 'Không xác định'}</h3>
                                                                {activity.targetCode && (
                                                                    <span className={styles.targetCode}>
                                                                        {activity.targetCode}
                                                                    </span>
                                                                )}
                                                            </div>

                                                            <span
                                                                className={`${styles.typeBadge} ${
                                                                    activity.type === 'order'
                                                                        ? styles.orderBadge
                                                                        : styles.categoryBadge
                                                                }`}
                                                            >
                                                                {activity.type === 'order' ? 'Đơn hàng' : 'Danh mục'}
                                                            </span>
                                                        </div>

                                                        {activity.oldStatus || activity.newStatus ? (
                                                            <div className={styles.statusChange}>
                                                                {activity.oldStatus && (
                                                                    <span
                                                                        className={`${styles.statusBadge} ${getStatusClass(
                                                                            activity.oldStatus
                                                                        )}`}
                                                                    >
                                                                        {getStatusLabel(activity.oldStatus)}
                                                                    </span>
                                                                )}

                                                                <ArrowRight size={15} className={styles.statusArrow} />

                                                                {activity.newStatus && (
                                                                    <span
                                                                        className={`${styles.statusBadge} ${getStatusClass(
                                                                            activity.newStatus
                                                                        )}`}
                                                                    >
                                                                        {getStatusLabel(activity.newStatus)}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        ) : null}

                                                        {activity.order && (
                                                            <div className={styles.orderSummary}>
                                                                <div className={styles.orderSummaryHeader}>
                                                                    <div className={styles.customerInfo}>
                                                                        <span className={styles.orderSectionLabel}>
                                                                            THÔNG TIN ĐƠN HÀNG
                                                                        </span>
                                                                        <strong>
                                                                            {activity.order.customerName ||
                                                                                'Khách hàng'}
                                                                        </strong>
                                                                        {activity.order.customerPhone && (
                                                                            <span>{activity.order.customerPhone}</span>
                                                                        )}
                                                                    </div>

                                                                    {activity.order.paymentStatus && (
                                                                        <span
                                                                            className={`${styles.paymentBadge} ${getStatusClass(
                                                                                activity.order.paymentStatus
                                                                            )}`}
                                                                        >
                                                                            {getStatusLabel(
                                                                                activity.order.paymentStatus
                                                                            )}
                                                                        </span>
                                                                    )}
                                                                </div>

                                                                <div className={styles.orderProductInfo}>
                                                                    {activity.order.categoryName && (
                                                                        <div>
                                                                            <span>Danh mục</span>
                                                                            <strong>
                                                                                {activity.order.categoryName}
                                                                            </strong>
                                                                        </div>
                                                                    )}

                                                                    {activity.order.quantity !== null &&
                                                                        activity.order.quantity !== undefined && (
                                                                            <div>
                                                                                <span>Số lượng</span>
                                                                                <strong>
                                                                                    {formatNumber(
                                                                                        activity.order.quantity
                                                                                    )}
                                                                                </strong>
                                                                            </div>
                                                                        )}
                                                                </div>

                                                                <div className={styles.orderFinancials}>
                                                                    {activity.order.sellingPrice !== null &&
                                                                        activity.order.sellingPrice !== undefined && (
                                                                            <div className={styles.financialItem}>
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
                                                                            <div
                                                                                className={`${styles.financialItem} ${styles.profitItem}`}
                                                                            >
                                                                                <span>Lợi nhuận</span>
                                                                                <strong>
                                                                                    {formatCurrency(
                                                                                        activity.order.profit
                                                                                    )}
                                                                                </strong>
                                                                            </div>
                                                                        )}
                                                                </div>

                                                                {activity.order.collectedAmount !== null &&
                                                                    activity.order.collectedAmount !== undefined && (
                                                                        <div className={styles.collectedInfo}>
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
                                                                <span>Ghi chú</span>
                                                                <p>{activity.note}</p>
                                                            </div>
                                                        )}

                                                        <div className={styles.activityMeta}>
                                                            <div className={styles.metaItem}>
                                                                <CalendarDays size={13} />
                                                                <span>
                                                                    Ngày ghi nhận: {formatFullDate(activity.changedAt)}
                                                                </span>
                                                            </div>

                                                            {activity.type === 'order' && activity.order?.orderDate && (
                                                                <div className={styles.metaItem}>
                                                                    <Package size={13} />
                                                                    <span>
                                                                        Ngày đặt:{' '}
                                                                        {formatFullDate(activity.order.orderDate)}
                                                                    </span>
                                                                </div>
                                                            )}
                                                        </div>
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
                        <LoaderCircle size={27} className={styles.loadingIcon} />
                        <strong>Đang cập nhật dữ liệu</strong>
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

                <div className={styles.panelFooter}>
                    <CheckCircle2 size={14} />
                    <span>Dữ liệu hoạt động được lưu trữ tự động trong hệ thống.</span>
                </div>
            </div>
        </div>
    );
}
