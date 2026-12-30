'use client';

import { useCallback, useEffect, useState } from 'react';
import { X, Package, Search, Pencil, Check, Tag, LoaderCircle, CheckCircle2, CircleAlert } from 'lucide-react';
import { showToastError } from 'app/Ultils/toast';
import { useApi, type Category } from '../../lib/apiContext/apiContext';
import styles from './ManageCategoryPopup.module.scss';

export type CategoryStockStatus = 'in_stock' | 'out_of_stock';

export interface CategoryItem {
    category_id: string;
    category_name: string;
    stock_status: CategoryStockStatus;
    is_active: boolean;
}

interface ManageCategoryPopupProps {
    isOpen: boolean;
    onClose: () => void;
    onUpdated?: () => void | Promise<void>;
}

export default function ManageCategoryPopup({ isOpen, onClose, onUpdated }: ManageCategoryPopupProps) {
    const { getCategories, updateCategory } = useApi();

    const [categories, setCategories] = useState<CategoryItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [search, setSearch] = useState('');
    const [editingId, setEditingId] = useState<string | null>(null);
    const [stockStatus, setStockStatus] = useState<CategoryStockStatus>('in_stock');

    const fetchCategories = useCallback(async () => {
        setIsLoading(true);

        try {
            const result: Category[] = await getCategories();

            setCategories(
                result.map((category) => ({
                    category_id: category.category_id,
                    category_name: category.category_name,
                    stock_status: category.stock_status,
                    is_active: category.is_active,
                }))
            );
        } catch (error) {
            console.error('[GET CATEGORIES ERROR]', error);
            showToastError(error instanceof Error ? error.message : 'Không thể tải danh sách danh mục');
        } finally {
            setIsLoading(false);
        }
    }, [getCategories]);

    useEffect(() => {
        if (!isOpen) {
            setSearch('');
            setEditingId(null);
            return;
        }

        void fetchCategories();
    }, [isOpen, fetchCategories]);

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !isSaving) {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [isOpen, isSaving, onClose]);

    const filteredCategories = categories.filter((category) =>
        category.category_name.toLowerCase().includes(search.trim().toLowerCase())
    );

    const inStockCount = categories.filter((category) => category.stock_status === 'in_stock').length;

    const outOfStockCount = categories.filter((category) => category.stock_status === 'out_of_stock').length;

    const startEditing = (category: CategoryItem) => {
        setEditingId(category.category_id);
        setStockStatus(category.stock_status);
    };

    const handleSave = async () => {
    if (!editingId || isSaving) return;

    try {
        setIsSaving(true);

        await updateCategory(editingId, {
            stock_status: stockStatus,
        });

        setCategories((current) =>
            current.map((category) =>
                category.category_id === editingId
                    ? { ...category, stock_status: stockStatus }
                    : category
            )
        );

        setEditingId(null);

        await onUpdated?.();
    } catch (error) {
        console.error('[UPDATE CATEGORY ERROR]', error);
    } finally {
        setIsSaving(false);
    }
};

    if (!isOpen) return null;

    return (
        <div
            className={styles.backdrop}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !isSaving) {
                    onClose();
                }
            }}
        >
            <div className={styles.modal}>
                <header className={styles.header}>
                    <div className={styles.heading}>
                        <div className={styles.headingIcon}>
                            <Tag size={21} />
                        </div>

                        <div>
                            <span className={styles.eyebrow}>CATEGORY MANAGEMENT</span>
                            <h2>Quản lý danh mục</h2>
                            <p>Quản lý trạng thái còn hàng và hết hàng của danh mục.</p>
                        </div>
                    </div>

                    <button type="button" className={styles.closeButton} onClick={onClose} disabled={isSaving}>
                        <X size={19} />
                    </button>
                </header>

                <div className={styles.summary}>
                    <div>
                        <strong>{categories.length}</strong>
                        <span>Tổng danh mục</span>
                    </div>

                    <div>
                        <strong>{inStockCount}</strong>
                        <span>Còn hàng</span>
                    </div>

                    <div>
                        <strong>{outOfStockCount}</strong>
                        <span>Hết hàng</span>
                    </div>
                </div>

                <div className={styles.searchBox}>
                    <Search size={17} />
                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Tìm kiếm danh mục..."
                    />
                </div>

                <div className={styles.categoryList}>
                    {isLoading ? (
                        <div className={styles.emptyState}>
                            <LoaderCircle className={styles.loadingIcon} size={25} />
                            <strong>Đang tải danh mục...</strong>
                        </div>
                    ) : filteredCategories.length === 0 ? (
                        <div className={styles.emptyState}>
                            <Package size={27} />
                            <strong>Không tìm thấy danh mục</strong>
                            <span>Thử tìm kiếm bằng tên khác.</span>
                        </div>
                    ) : (
                        filteredCategories.map((category) => (
                            <article className={styles.categoryItem} key={category.category_id}>
                                {editingId === category.category_id ? (
                                    <div className={styles.editForm}>
                                        <div className={styles.editHeading}>
                                            <strong>{category.category_name}</strong>
                                            <span>Thay đổi trạng thái hàng</span>
                                        </div>

                                        <div className={styles.stockStatusOptions}>
                                            <button
                                                type="button"
                                                className={`${styles.stockStatusOption} ${
                                                    stockStatus === 'in_stock' ? styles.selected : ''
                                                }`}
                                                onClick={() => setStockStatus('in_stock')}
                                                disabled={isSaving}
                                            >
                                                <CheckCircle2 size={17} />
                                                <span>Còn hàng</span>
                                            </button>

                                            <button
                                                type="button"
                                                className={`${styles.stockStatusOption} ${
                                                    stockStatus === 'out_of_stock' ? styles.selected : ''
                                                }`}
                                                onClick={() => setStockStatus('out_of_stock')}
                                                disabled={isSaving}
                                            >
                                                <CircleAlert size={17} />
                                                <span>Hết hàng</span>
                                            </button>
                                        </div>

                                        <div className={styles.editActions}>
                                            <button
                                                type="button"
                                                className={styles.cancelButton}
                                                onClick={() => setEditingId(null)}
                                                disabled={isSaving}
                                            >
                                                Hủy
                                            </button>

                                            <button
                                                type="button"
                                                className={styles.saveButton}
                                                onClick={handleSave}
                                                disabled={isSaving}
                                            >
                                                {isSaving ? (
                                                    <LoaderCircle size={15} className={styles.loadingIcon} />
                                                ) : (
                                                    <Check size={15} />
                                                )}
                                                {isSaving ? 'Đang lưu...' : 'Lưu thay đổi'}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className={styles.categoryContent}>
                                        <div className={styles.categoryIcon}>
                                            <Package size={19} />
                                        </div>

                                        <div className={styles.categoryInfo}>
                                            <strong>{category.category_name}</strong>

                                            <small
                                                className={
                                                    category.stock_status === 'in_stock'
                                                        ? styles.active
                                                        : styles.inactive
                                                }
                                            >
                                                <i />
                                                {category.stock_status === 'in_stock' ? 'Còn hàng' : 'Hết hàng'}
                                            </small>
                                        </div>

                                        <button
                                            type="button"
                                            className={styles.editButton}
                                            onClick={() => startEditing(category)}
                                        >
                                            <Pencil size={15} />
                                            <span>Chỉnh sửa</span>
                                        </button>
                                    </div>
                                )}
                            </article>
                        ))
                    )}
                </div>

                <footer className={styles.footer}>
                    <span>
                        {filteredCategories.length} / {categories.length} danh mục
                    </span>

                    <button type="button" onClick={onClose} disabled={isSaving}>
                        Đóng
                    </button>
                </footer>
            </div>
        </div>
    );
}
