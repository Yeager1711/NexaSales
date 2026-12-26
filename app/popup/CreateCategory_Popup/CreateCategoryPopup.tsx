'use client';

import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import styles from './Create_Category__Popup.module.css'; // chỉnh path cho đúng

interface CreateCategoryPopupProps {
    isOpen: boolean;
    isCreating: boolean;
    onClose: () => void;
    onSubmit: (data: { category_name: string; description?: string }) => Promise<void>;
}

export default function CreateCategoryPopup({ isOpen, isCreating, onClose, onSubmit }: CreateCategoryPopupProps) {
    const [categoryName, setCategoryName] = useState('');
    const [categoryDescription, setCategoryDescription] = useState('');

    useEffect(() => {
        if (!isOpen) {
            setCategoryName('');
            setCategoryDescription('');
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
            description: categoryDescription.trim() || undefined,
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
                        <label htmlFor="categoryDescription">Mô tả</label>

                        <textarea
                            id="categoryDescription"
                            value={categoryDescription}
                            onChange={(event) => setCategoryDescription(event.target.value)}
                            placeholder="Nhập mô tả cho danh mục (không bắt buộc)"
                            rows={4}
                            disabled={isCreating}
                        />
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
