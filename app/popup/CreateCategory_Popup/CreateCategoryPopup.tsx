'use client';

import { useEffect, useState } from 'react';
import { Plus, X, PackageCheck, PackageX } from 'lucide-react';
import styles from './Create_Category__Popup.module.css';

type StockStatus = 'in_stock' | 'out_of_stock';

interface CreateCategoryPopupProps {
    isOpen: boolean;
    isCreating: boolean;
    onClose: () => void;
    onSubmit: (data: { category_name: string; stock_status: StockStatus }) => Promise<void>;
}

export default function CreateCategoryPopup({ isOpen, isCreating, onClose, onSubmit }: CreateCategoryPopupProps) {
    const [categoryName, setCategoryName] = useState('');
    const [stockStatus, setStockStatus] = useState<StockStatus>('in_stock');

    useEffect(() => {
        if (!isOpen) {
            setCategoryName('');
            setStockStatus('in_stock');
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !isCreating) {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [isOpen, isCreating, onClose]);

    if (!isOpen) return null;

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const trimmedName = categoryName.trim();

        if (!trimmedName || isCreating) return;

        await onSubmit({
            category_name: trimmedName,
            stock_status: stockStatus,
        });
    };

    const handleClose = () => {
        if (isCreating) return;
        onClose();
    };

    return (
        <div
            className={styles.categoryBackdrop}
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    handleClose();
                }
            }}
        >
            <div className={styles.categoryPopup} role="dialog" aria-modal="true" aria-labelledby="categoryPopupTitle">
                <div className={styles.categoryPopupHeader}>
                    <div>
                        <span className={styles.sectionEyebrow}>PRODUCT MANAGEMENT</span>
                        <h2 id="categoryPopupTitle">Thêm danh mục</h2>
                        <p>Tạo danh mục mới để phân loại sản phẩm kinh doanh.</p>
                    </div>

                    <button
                        type="button"
                        className={styles.categoryCloseButton}
                        onClick={handleClose}
                        disabled={isCreating}
                        aria-label="Đóng popup"
                    >
                        <X size={19} />
                    </button>
                </div>

                <form className={styles.categoryForm} onSubmit={handleSubmit}>
                    <div className={styles.categoryField}>
                        <label htmlFor="categoryName">
                            Tên danh mục <span>*</span>
                        </label>

                        <input
                            id="categoryName"
                            type="text"
                            value={categoryName}
                            onChange={(event) => setCategoryName(event.target.value)}
                            placeholder="Nhập tên danh mục"
                            maxLength={150}
                            required
                            autoFocus
                            disabled={isCreating}
                        />

                        <span className={styles.categoryHint}>Tên danh mục không được vượt quá 150 ký tự.</span>
                    </div>

                    <div className={styles.categoryField}>
                        <label>
                            Tình trạng hàng hóa <span>*</span>
                        </label>

                        <div className={styles.stockStatusOptions}>
                            <button
                                type="button"
                                className={`${styles.stockStatusOption} ${
                                    stockStatus === 'in_stock' ? styles.stockStatusActive : ''
                                }`}
                                onClick={() => setStockStatus('in_stock')}
                                disabled={isCreating}
                                aria-pressed={stockStatus === 'in_stock'}
                            >
                                <PackageCheck size={19} />
                                <span>
                                    <strong>Còn hàng</strong>
                                    <small>Sản phẩm hiện có sẵn</small>
                                </span>
                            </button>

                            <button
                                type="button"
                                className={`${styles.stockStatusOption} ${
                                    stockStatus === 'out_of_stock' ? styles.stockStatusOutActive : ''
                                }`}
                                onClick={() => setStockStatus('out_of_stock')}
                                disabled={isCreating}
                                aria-pressed={stockStatus === 'out_of_stock'}
                            >
                                <PackageX size={19} />
                                <span>
                                    <strong>Hết hàng</strong>
                                    <small>Sản phẩm hiện không có sẵn</small>
                                </span>
                            </button>
                        </div>
                    </div>

                    <div className={styles.categoryPopupFooter}>
                        <button
                            type="button"
                            className={styles.categoryCancelButton}
                            onClick={handleClose}
                            disabled={isCreating}
                        >
                            Hủy
                        </button>

                        <button
                            type="submit"
                            className={styles.categorySubmitButton}
                            disabled={isCreating || !categoryName.trim()}
                        >
                            {isCreating ? (
                                <>
                                    <span className={styles.categorySpinner} />
                                    Đang tạo...
                                </>
                            ) : (
                                <>
                                    <Plus size={17} />
                                    Tạo danh mục
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
