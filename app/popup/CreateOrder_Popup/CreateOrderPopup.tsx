'use client';

import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Plus, X, RefreshCw, Check } from 'lucide-react';
import styles from './Create_Order__Popup.module.scss';
import { useApi, type Order, type Category } from '../../lib/apiContext/apiContext';

export interface CreateOrderFormData {
    category_id: string;
    customer_name: string;
    customer_phone: string;
    customer_address: string;
    quantity: string;
    cost_price: string;
    selling_price: string;
    order_date: string;
    note: string;
}

interface CreateOrderPopupProps {
    isOpen: boolean;
    onClose: () => void;
    onCreated?: (order: Order, productName: string) => void;
}

type SuggestionField = 'quantity' | 'cost_price' | 'selling_price' | null;

const getLocalDate = (): string => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

const createDefaultForm = (): CreateOrderFormData => ({
    category_id: '',
    customer_name: '',
    customer_phone: '',
    customer_address: '',
    quantity: '0',
    cost_price: '0',
    selling_price: '0',
    order_date: getLocalDate(),
    note: '',
});

const formatNumber = (value: string | number): string => {
    const number = Number(value);

    if (!Number.isFinite(number)) return '';

    return new Intl.NumberFormat('vi-VN').format(number);
};

const getDigits = (value: string): string => value.replace(/\D/g, '');

const getMoneySuggestions = (value: string): number[] => {
    const number = Number(getDigits(value));

    if (!number || !Number.isFinite(number)) return [];

    return [...new Set([number * 1000, number * 10000, number * 100000])].filter((item) => Number.isSafeInteger(item));
};

const getQuantitySuggestions = (value: string): number[] => {
    const number = Number(getDigits(value));

    if (!number || !Number.isInteger(number)) return [];

    return [...new Set([number * 10, number * 100])].filter((item) => item > number && item <= 1000);
};

export default function CreateOrderPopup({ isOpen, onClose, onCreated }: CreateOrderPopupProps) {
    const { createOrder, getCategories } = useApi();

    const [orderForm, setOrderForm] = useState<CreateOrderFormData>(createDefaultForm);
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoadingCategories, setIsLoadingCategories] = useState(false);
    const [categoryError, setCategoryError] = useState('');
    const [submitError, setSubmitError] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [activeSuggestion, setActiveSuggestion] = useState<SuggestionField>(null);

    const selectedCategory = categories.find((category) => category.category_id === orderForm.category_id);

    const loadCategories = useCallback(async () => {
        setIsLoadingCategories(true);
        setCategoryError('');

        try {
            const result = await getCategories(true);

            setCategories(result);

            setOrderForm((current) => ({
                ...current,
                category_id: result.some((category) => category.category_id === current.category_id)
                    ? current.category_id
                    : result[0]?.category_id || '',
            }));
        } catch (error) {
            setCategories([]);
            setCategoryError(error instanceof Error ? error.message : 'Không thể tải danh sách sản phẩm.');
        } finally {
            setIsLoadingCategories(false);
        }
    }, [getCategories]);

    useEffect(() => {
        if (!isOpen) {
            setOrderForm(createDefaultForm());
            setSubmitError('');
            setActiveSuggestion(null);
            return;
        }

        void loadCategories();
    }, [isOpen, loadCategories]);

    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !isCreating) {
                onClose();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        document.body.style.overflow = 'hidden';

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen, isCreating, onClose]);

    const handleClose = useCallback(() => {
        if (isCreating) return;
        onClose();
    }, [isCreating, onClose]);

    const handleChange = (field: keyof CreateOrderFormData, value: string) => {
        setOrderForm((current) => ({
            ...current,
            [field]: value,
        }));

        setSubmitError('');
    };

    const handleNumericChange = (field: 'quantity' | 'cost_price' | 'selling_price', value: string) => {
        const digits = getDigits(value);

        if (field === 'quantity' && digits && Number(digits) > 1000) {
            setOrderForm((current) => ({
                ...current,
                quantity: '1000',
            }));
        } else {
            setOrderForm((current) => ({
                ...current,
                [field]: digits,
            }));
        }

        setActiveSuggestion(field);
        setSubmitError('');
    };

    const handleNumericFocus = (field: 'quantity' | 'cost_price' | 'selling_price') => {
        setActiveSuggestion(field);

        if (orderForm[field] === '0') {
            setOrderForm((current) => ({
                ...current,
                [field]: '',
            }));
        }
    };

    const handleNumericBlur = () => {
        window.setTimeout(() => {
            setActiveSuggestion(null);
        }, 150);
    };

    const selectSuggestion = (field: 'quantity' | 'cost_price' | 'selling_price', value: number) => {
        setOrderForm((current) => ({
            ...current,
            [field]: String(value),
        }));

        setActiveSuggestion(null);
        setSubmitError('');
    };

    const quantitySuggestions = useMemo(() => getQuantitySuggestions(orderForm.quantity), [orderForm.quantity]);

    const costPriceSuggestions = useMemo(() => getMoneySuggestions(orderForm.cost_price), [orderForm.cost_price]);

    const sellingPriceSuggestions = useMemo(
        () => getMoneySuggestions(orderForm.selling_price),
        [orderForm.selling_price]
    );

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (isCreating) return;

        const quantity = Number(orderForm.quantity);
        const costPrice = Number(orderForm.cost_price);
        const sellingPrice = Number(orderForm.selling_price);

        if (!orderForm.category_id || !selectedCategory) {
            setSubmitError('Vui lòng chọn sản phẩm hợp lệ.');
            return;
        }

        if (!orderForm.customer_name.trim()) {
            setSubmitError('Vui lòng nhập tên khách hàng.');
            return;
        }

        if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 1000) {
            setSubmitError('Số lượng phải là số nguyên từ 1 đến 1.000.');
            return;
        }

        if (!Number.isFinite(costPrice) || !Number.isFinite(sellingPrice) || costPrice < 0 || sellingPrice < 0) {
            setSubmitError('Giá vốn và giá bán không hợp lệ.');
            return;
        }

        if (!orderForm.order_date) {
            setSubmitError('Vui lòng chọn ngày đặt hàng.');
            return;
        }

        setIsCreating(true);
        setSubmitError('');

        try {
            const order = await createOrder({
                category_id: orderForm.category_id,
                customer_name: orderForm.customer_name.trim(),
                customer_phone: orderForm.customer_phone.trim(),
                customer_address: orderForm.customer_address.trim(),
                quantity,
                cost_price: costPrice,
                selling_price: sellingPrice,
                order_date: orderForm.order_date,
                note: orderForm.note.trim(),
            });

            onCreated?.(order, selectedCategory.category_name);

            setOrderForm(createDefaultForm());
            setActiveSuggestion(null);
            onClose();
        } catch (error) {
            setSubmitError(error instanceof Error ? error.message : 'Không thể tạo đơn hàng. Vui lòng thử lại.');
        } finally {
            setIsCreating(false);
        }
    };

    if (!isOpen) return null;

    const renderSuggestions = (
        field: 'quantity' | 'cost_price' | 'selling_price',
        suggestions: number[],
        isMoney: boolean
    ) => {
        if (activeSuggestion !== field || suggestions.length === 0) return null;

        return (
            <div className={styles.inputSuggestions}>
                <div className={styles.suggestionHeading}>
                    <span>{isMoney ? 'Gợi ý số tiền' : 'Gợi ý số lượng'}</span>
                    <span>Chọn để điền nhanh</span>
                </div>

                <div className={styles.suggestionList}>
                    {suggestions.map((value) => (
                        <button
                            key={value}
                            type="button"
                            className={styles.suggestionItem}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => selectSuggestion(field, value)}
                        >
                            <span>{formatNumber(value)}</span>
                            <Check size={15} />
                        </button>
                    ))}
                </div>
            </div>
        );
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
            <div className={styles.categoryPopup} role="dialog" aria-modal="true" aria-labelledby="createOrderTitle">
                <div className={styles.categoryPopupHeader}>
                    <div>
                        <span className={styles.sectionEyebrow}>ORDER MANAGEMENT</span>
                        <h2 id="createOrderTitle">Tạo đơn hàng mới</h2>
                        <p>Nhập thông tin sản phẩm, khách hàng và giá trị đơn hàng.</p>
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
                        <label htmlFor="orderCategory">
                            Sản phẩm <span>*</span>
                        </label>

                        <select
                            id="orderCategory"
                            value={orderForm.category_id}
                            onChange={(event) => handleChange('category_id', event.target.value)}
                            required
                            disabled={isCreating || isLoadingCategories || categories.length === 0}
                        >
                            <option value="">
                                {isLoadingCategories
                                    ? 'Đang tải sản phẩm...'
                                    : categories.length
                                      ? 'Chọn sản phẩm'
                                      : 'Chưa có sản phẩm'}
                            </option>

                            {categories.map((category) => (
                                <option key={category.category_id} value={category.category_id}>
                                    {category.category_name}
                                </option>
                            ))}
                        </select>

                        {isLoadingCategories && <small>Đang tải danh sách sản phẩm...</small>}

                        {!isLoadingCategories && categoryError && (
                            <div className={styles.categoryError}>
                                <span>{categoryError}</span>
                                <button type="button" onClick={() => void loadCategories()} disabled={isCreating}>
                                    <RefreshCw size={13} />
                                    Thử lại
                                </button>
                            </div>
                        )}

                        {!isLoadingCategories && !categoryError && categories.length === 0 && (
                            <small>Vui lòng tạo sản phẩm trước khi tạo đơn hàng.</small>
                        )}
                    </div>

                    <div className={styles.categoryField}>
                        <label htmlFor="orderCustomer">
                            Tên khách hàng <span>*</span>
                        </label>
                        <input
                            id="orderCustomer"
                            value={orderForm.customer_name}
                            onChange={(event) => handleChange('customer_name', event.target.value)}
                            maxLength={150}
                            required
                            placeholder="Nhập tên khách hàng"
                            disabled={isCreating}
                        />
                    </div>

                    <div className={styles.categoryField}>
                        <label htmlFor="orderPhone">Số điện thoại</label>
                        <input
                            id="orderPhone"
                            type="tel"
                            value={orderForm.customer_phone}
                            onChange={(event) => handleChange('customer_phone', event.target.value)}
                            maxLength={20}
                            placeholder="Nhập số điện thoại"
                            disabled={isCreating}
                        />
                    </div>

                    <div className={styles.categoryField}>
                        <label htmlFor="orderAddress">Địa chỉ khách hàng</label>
                        <textarea
                            id="orderAddress"
                            value={orderForm.customer_address}
                            onChange={(event) => handleChange('customer_address', event.target.value)}
                            rows={2}
                            placeholder="Nhập địa chỉ"
                            disabled={isCreating}
                        />
                    </div>

                    <div className={styles.categoryField}>
                        <label htmlFor="orderQuantity">
                            Số lượng <span>*</span>
                        </label>

                        <input
                            id="orderQuantity"
                            type="text"
                            inputMode="numeric"
                            value={orderForm.quantity === '0' ? '0' : orderForm.quantity}
                            onFocus={() => handleNumericFocus('quantity')}
                            onBlur={handleNumericBlur}
                            onChange={(event) => handleNumericChange('quantity', event.target.value)}
                            required
                            placeholder="Nhập số lượng"
                            disabled={isCreating}
                        />

                        {renderSuggestions('quantity', quantitySuggestions, false)}

                        <small>Số lượng tối đa 1.000.</small>
                    </div>

                    <div className={styles.categoryField}>
                        <label htmlFor="orderCostPrice">
                            Giá vốn / sản phẩm (VNĐ) <span>*</span>
                        </label>

                        <input
                            id="orderCostPrice"
                            type="text"
                            inputMode="numeric"
                            className={orderForm.cost_price === '0' ? styles.inputPlaceholder : ''}
                            value={orderForm.cost_price === '0' ? '0' : formatNumber(orderForm.cost_price)}
                            onFocus={() => handleNumericFocus('cost_price')}
                            onBlur={handleNumericBlur}
                            onChange={(event) => handleNumericChange('cost_price', event.target.value)}
                            required
                            placeholder="Nhập giá vốn"
                            disabled={isCreating}
                        />

                        {renderSuggestions('cost_price', costPriceSuggestions, true)}

                        <small>Ví dụ: nhập 26 để chọn 26.000, 260.000 hoặc 2.600.000.</small>
                    </div>

                    <div className={styles.categoryField}>
                        <label htmlFor="orderSellingPrice">
                            Giá bán / sản phẩm (VNĐ) <span>*</span>
                        </label>

                        <input
                            id="orderSellingPrice"
                            type="text"
                            inputMode="numeric"
                            value={orderForm.selling_price === '0' ? '0' : formatNumber(orderForm.selling_price)}
                            onFocus={() => handleNumericFocus('selling_price')}
                            onBlur={handleNumericBlur}
                            onChange={(event) => handleNumericChange('selling_price', event.target.value)}
                            required
                            placeholder="Nhập giá bán"
                            disabled={isCreating}
                        />

                        {renderSuggestions('selling_price', sellingPriceSuggestions, true)}
                    </div>

                    <div className={styles.categoryField}>
                        <label htmlFor="orderDate">
                            Ngày đặt hàng <span>*</span>
                        </label>
                        <input
                            id="orderDate"
                            type="date"
                            value={orderForm.order_date}
                            onChange={(event) => handleChange('order_date', event.target.value)}
                            required
                            disabled={isCreating}
                        />
                    </div>

                    <div className={styles.categoryField}>
                        <label htmlFor="orderNote">Ghi chú</label>
                        <textarea
                            id="orderNote"
                            value={orderForm.note}
                            onChange={(event) => handleChange('note', event.target.value)}
                            rows={3}
                            placeholder="Ghi chú thêm (không bắt buộc)"
                            disabled={isCreating}
                        />
                    </div>

                    {submitError && <div className={styles.categoryError}>{submitError}</div>}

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
                            disabled={
                                isCreating ||
                                isLoadingCategories ||
                                categories.length === 0 ||
                                !selectedCategory ||
                                !orderForm.customer_name.trim() ||
                                !orderForm.order_date ||
                                !Number.isInteger(Number(orderForm.quantity)) ||
                                Number(orderForm.quantity) <= 0 ||
                                Number(orderForm.quantity) > 1000 ||
                                !Number.isFinite(Number(orderForm.cost_price)) ||
                                Number(orderForm.cost_price) < 0 ||
                                !Number.isFinite(Number(orderForm.selling_price)) ||
                                Number(orderForm.selling_price) < 0
                            }
                        >
                            {isCreating ? (
                                <>
                                    <span className={styles.categorySpinner} />
                                    Đang tạo...
                                </>
                            ) : (
                                <>
                                    <Plus size={17} />
                                    Tạo đơn hàng
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
