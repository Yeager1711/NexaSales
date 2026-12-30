'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { showToastError } from 'app/Ultils/toast';
import { toast } from 'react-toastify';
import { isTokenExpired } from 'app/Ultils/check_TokenExpired/isTokenExpired';

interface AxiosErrorResponse {
    response?: {
        data?: {
            message?: string | string[];
        };
    };
    message?: string;
}

export interface LoginData {
    email: string;
    password: string;
}

export interface RegisterData {
    full_name: string;
    email: string;
    password: string;
    confirmPassword: string;
}

export interface UserRole {
    role_id: string;
    role_name: string;
}

export interface UserProfile {
    user_id: string;
    full_name: string;
    email: string;
    phone: string | null;
    is_active: boolean;
    last_login_at: string | null;
    role: UserRole | null;
    created_at: string;
    updated_at: string | null;
}

export interface UserProfileResponse {
    message: string;
    user: UserProfile;
}

export interface LoginUser {
    user_id: string;
    full_name: string;
    email: string;
    phone?: string | null;
    is_active: boolean;
    last_login_at?: string | null;
    role: UserRole;
    created_at: string;
    updated_at: string | null;
}

export interface LoginResponse {
    message: string;
    accessToken: string;
    user: LoginUser;
}

// Category
export type CategoryStockStatus = 'in_stock' | 'out_of_stock';

export interface CreateCategoryData {
    category_name: string;
    stock_status: CategoryStockStatus;
}

export interface UpdateCategoryData {
    stock_status: CategoryStockStatus;
}

export interface UpdateCategoryResponse {
    success: boolean;
    message: string;
    category: Category;
}

export interface Category {
    category_id: string;
    category_name: string;
    stock_status: CategoryStockStatus;
    is_active: boolean;
    created_at: string;
    updated_at: string | null;
}

export interface CreateCategoryResponse {
    message: string;
    category: Category;
}

export interface GetCategoriesResponse {
    success: boolean;
    message: string;
    total: number;
    data: Category[];
}

// Order
export interface CreateOrderData {
    category_id: string;
    customer_name: string;
    customer_phone?: string;
    customer_address?: string;
    quantity: number;
    cost_price: number;
    selling_price: number;
    order_date: string;
    note?: string;
}

export interface OrderCustomer {
    customer_name: string;
    customer_phone: string | null;
    customer_address: string | null;
}

export interface OrderStatusHistory {
    history_id: string;
    changed_by: string;
    old_status: string | null;
    new_status: string;
    note: string | null;
    changed_at: string;
}

export interface Order {
    order_id: string;
    order_code: string;
    user_id?: string;
    updated_by?: string | null;
    category: {
        category_id: string;
        category_name: string;
        stock_status?: CategoryStockStatus;
    };
    customer: OrderCustomer;
    quantity: number;
    cost_price: number;
    selling_price: number;
    total_cost: number;
    total_revenue: number;
    profit: number;
    order_status: string;
    payment_status: string;
    collected_amount: number;
    order_date: string;
    note: string | null;
    created_at: string;
    updated_at?: string | null;
    status_histories?: OrderStatusHistory[];
}

export interface CreateOrderResponse {
    message: string;
    order: Order;
}

export interface GetAllOrdersResponse {
    message: string;
    total: number;
    orders: Order[];
}

export interface DeleteOrderResponse {
    message: string;
    order: {
        order_id: string;
        order_code: string;
    };
}

export type OrderStatus = 'ordered' | 'shipping' | 'received' | 'distributed' | 'completed' | 'out-of-stock';

export interface UpdateOrderStatusData {
    order_status: OrderStatus;
    note?: string;
}

export interface UpdateOrderStatusResponse {
    message: string;
    order: {
        order_id: string;
        order_code: string;
        old_status: string;
        order_status: string;
        payment_status: string;
        updated_by: string;
        updated_at: string;
    };
    history: OrderStatusHistory;
}

// Activity History
export type ActivityType = 'order' | 'category';

export interface ActivityOrderDetail {
    orderId: string | null;
    orderCode: string | null;
    customerName: string | null;
    customerPhone: string | null;
    customerAddress: string | null;
    categoryName: string | null;
    quantity: number | null;
    costPrice: number | string | null;
    sellingPrice: number | string | null;
    totalCost: number | string | null;
    totalRevenue: number | string | null;
    profit: number | string | null;
    paymentStatus: string | null;
    collectedAmount: number | string | null;
    orderDate: string | null;
    note: string | null;
}

export interface ActivityItem {
    historyId: string;
    type: ActivityType;
    actorName: string;
    actorAvatar: string | null;
    actionText: string;
    targetName: string;
    targetCode: string | null;
    order?: ActivityOrderDetail | null;
    oldStatus: string | null;
    newStatus: string | null;
    note: string | null;
    changedAt: string;
    customerName?: string | null;
    categoryName?: string | null;
}

export interface ActivityHistoryQuery {
    page?: number;
    limit?: number;
    type?: 'all' | 'order' | 'category';
    search?: string;
}

export interface ActivityHistoryResponse {
    message: string;
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasMore: boolean;
    activities: ActivityItem[];
}

export interface ConfirmOrderPaymentResponse {
    message: string;
    payment_status: string;
    paid_at?: string;
    paid_by?: string;
    order?: Order;
}

interface ApiContextType {
    accessToken: string | null;
    login: (data: LoginData) => Promise<LoginResponse>;
    register: (data: RegisterData) => Promise<void>;
    logout: () => void;
    getUserProfile: () => Promise<UserProfile>;
    getCategories: (isActive?: boolean) => Promise<Category[]>;
    createCategory: (data: CreateCategoryData) => Promise<Category>;
    updateCategory: (categoryId: string, data: UpdateCategoryData) => Promise<Category>;
    createOrder: (data: CreateOrderData) => Promise<Order>;
    getAllOrders: () => Promise<Order[]>;
    deleteOrder: (orderId: string) => Promise<DeleteOrderResponse>;
    updateOrderStatus: (orderId: string, data: UpdateOrderStatusData) => Promise<UpdateOrderStatusResponse>;
    confirmOrderPayment: (orderId: string) => Promise<ConfirmOrderPaymentResponse>;
    getActivityHistory: (query?: ActivityHistoryQuery) => Promise<ActivityHistoryResponse>;
}

const ApiContext = createContext<ApiContextType | undefined>(undefined);

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export const ApiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('accessToken');

        if (token && !isTokenExpired(token)) {
            setAccessToken(token);
        } else {
            localStorage.removeItem('accessToken');
            setAccessToken(null);
        }

        setIsReady(true);
    }, []);

    useEffect(() => {
        const handleStorageChange = (event: StorageEvent) => {
            if (event.key !== 'accessToken') return;

            const token = event.newValue;

            if (token && !isTokenExpired(token)) {
                setAccessToken(token);
            } else {
                setAccessToken(null);
            }
        };

        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    const getErrorMessage = useCallback((err: unknown, fallback: string): string => {
        const axiosError = err as AxiosErrorResponse;
        const message = axiosError.response?.data?.message;

        if (Array.isArray(message)) {
            return message.join(', ');
        }

        if (typeof message === 'string' && message.trim()) {
            return message;
        }

        if (axiosError.message === 'Network Error') {
            return 'Không thể kết nối máy chủ. Vui lòng kiểm tra kết nối mạng.';
        }

        if (typeof axiosError.message === 'string' && axiosError.message.trim()) {
            return axiosError.message;
        }

        return fallback;
    }, []);

    // Đăng nhập
    const login = useCallback(
        async (data: LoginData): Promise<LoginResponse> => {
            try {
                if (!apiUrl) {
                    throw new Error('Chưa cấu hình địa chỉ API');
                }

                const response = await axios.post<LoginResponse>(`${apiUrl}/auth/login`, {
                    email: data.email.trim().toLowerCase(),
                    password: data.password,
                });

                const result = response.data;

                if (!result.accessToken || !result.user) {
                    throw new Error('Dữ liệu đăng nhập từ máy chủ không hợp lệ');
                }

                localStorage.setItem('accessToken', result.accessToken);
                setAccessToken(result.accessToken);

                return result;
            } catch (err: unknown) {
                const message = getErrorMessage(err, 'Đăng nhập thất bại. Vui lòng thử lại.');

                showToastError(message);
                throw new Error(message);
            }
        },
        [getErrorMessage]
    );

    // Đăng ký
    const register = useCallback(
        async (data: RegisterData): Promise<void> => {
            try {
                if (!apiUrl) {
                    throw new Error('Chưa cấu hình địa chỉ API');
                }

                await axios.post(`${apiUrl}/auth/register`, {
                    full_name: data.full_name.trim(),
                    email: data.email.trim().toLowerCase(),
                    password: data.password,
                    confirmPassword: data.confirmPassword,
                });

                toast.success('Đăng ký thành công');
            } catch (err: unknown) {
                const message = getErrorMessage(err, 'Đăng ký thất bại. Vui lòng thử lại.');

                showToastError(message);
                throw new Error(message);
            }
        },
        [getErrorMessage]
    );

    // Đăng xuất
    const logout = useCallback((): void => {
        localStorage.removeItem('accessToken');
        setAccessToken(null);
    }, []);

    // Lấy thông tin tài khoản
    const getUserProfile = useCallback(async (): Promise<UserProfile> => {
        if (!accessToken) {
            throw new Error('Vui lòng đăng nhập');
        }

        if (!apiUrl) {
            throw new Error('Chưa cấu hình địa chỉ API');
        }

        try {
            const response = await axios.get<UserProfileResponse>(`${apiUrl}/users/profile`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            if (!response.data?.user) {
                throw new Error('Dữ liệu thông tin tài khoản không hợp lệ');
            }

            return response.data.user;
        } catch (err: unknown) {
            if (axios.isAxiosError(err) && err.response?.status === 401) {
                logout();
            }

            const message = getErrorMessage(err, 'Không thể lấy thông tin người dùng');

            throw new Error(message);
        }
    }, [accessToken, getErrorMessage, logout]);

    // Lấy danh sách danh mục
    const getCategories = useCallback(
        async (isActive?: boolean): Promise<Category[]> => {
            if (!accessToken) {
                throw new Error('Vui lòng đăng nhập');
            }

            if (!apiUrl) {
                throw new Error('Chưa cấu hình địa chỉ API');
            }

            try {
                const response = await axios.get<GetCategoriesResponse>(`${apiUrl}/categories/get-category`, {
                    params: isActive !== undefined ? { is_active: isActive } : undefined,
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                });

                if (!response.data?.success || !Array.isArray(response.data.data)) {
                    throw new Error('Dữ liệu danh mục từ máy chủ không hợp lệ');
                }

                return response.data.data;
            } catch (err: unknown) {
                if (axios.isAxiosError(err) && err.response?.status === 401) {
                    logout();
                }

                const message = getErrorMessage(err, 'Không thể lấy danh sách danh mục');

                throw new Error(message);
            }
        },
        [accessToken, getErrorMessage, logout]
    );

    // Tạo danh mục
    const createCategory = useCallback(
        async (data: CreateCategoryData): Promise<Category> => {
            if (!accessToken) {
                throw new Error('Vui lòng đăng nhập');
            }

            if (!apiUrl) {
                throw new Error('Chưa cấu hình địa chỉ API');
            }

            try {
                const response = await axios.post<CreateCategoryResponse>(
                    `${apiUrl}/categories`,
                    {
                        category_name: data.category_name.trim(),
                        stock_status: data.stock_status,
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                            'Content-Type': 'application/json',
                        },
                    }
                );

                toast.success(response.data.message || 'Tạo danh mục thành công');

                return response.data.category;
            } catch (err: unknown) {
                if (axios.isAxiosError(err) && err.response?.status === 401) {
                    logout();
                }

                const message = getErrorMessage(err, 'Không thể tạo danh mục');

                showToastError(message);
                throw new Error(message);
            }
        },
        [accessToken, getErrorMessage, logout]
    );

    // Cập nhật trạng thái danh mục
    const updateCategory = useCallback(
        async (categoryId: string, data: UpdateCategoryData): Promise<Category> => {
            const token = localStorage.getItem('accessToken') || accessToken;

            if (!token) {
                throw new Error('Vui lòng đăng nhập');
            }

            if (!apiUrl) {
                throw new Error('Chưa cấu hình địa chỉ API');
            }

            if (!categoryId?.trim()) {
                throw new Error('Mã danh mục không hợp lệ');
            }

            if (!['in_stock', 'out_of_stock'].includes(data.stock_status)) {
                throw new Error('Trạng thái hàng không hợp lệ');
            }

            try {
                const response = await axios.patch<UpdateCategoryResponse>(
                    `${apiUrl}/categories/${encodeURIComponent(categoryId.trim())}`,
                    {
                        stock_status: data.stock_status,
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    }
                );

                if (!response.data?.success || !response.data?.category?.category_id) {
                    throw new Error('Dữ liệu cập nhật danh mục từ máy chủ không hợp lệ');
                }

                toast.success(response.data.message || 'Cập nhật trạng thái danh mục thành công');

                return response.data.category;
            } catch (err: unknown) {
                if (axios.isAxiosError(err) && err.response?.status === 401) {
                    logout();
                }

                const message = getErrorMessage(err, 'Không thể cập nhật trạng thái danh mục. Vui lòng thử lại.');

                showToastError(message);
                throw new Error(message);
            }
        },
        [accessToken, getErrorMessage, logout]
    );

    // Tạo đơn hàng

    const createOrder = useCallback(
        async (data: CreateOrderData): Promise<Order> => {
            const token = localStorage.getItem('accessToken') || accessToken;

            if (!token) {
                throw new Error('Vui lòng đăng nhập');
            }

            if (!apiUrl) {
                throw new Error('Chưa cấu hình địa chỉ API');
            }

            const orderDate = data.order_date?.trim();

            if (!orderDate || !/^\d{4}-\d{2}-\d{2}$/.test(orderDate)) {
                throw new Error('Ngày đặt hàng không hợp lệ');
            }

            const [year, month, day] = orderDate.split('-').map(Number);
            const date = new Date(Date.UTC(year, month - 1, day));

            if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
                throw new Error('Ngày đặt hàng không tồn tại');
            }

            try {
                const payload: CreateOrderData = {
                    category_id: data.category_id,
                    customer_name: data.customer_name.trim(),
                    customer_phone: data.customer_phone?.trim() || undefined,
                    customer_address: data.customer_address?.trim() || undefined,
                    quantity: Number(data.quantity),
                    cost_price: Number(data.cost_price),
                    selling_price: Number(data.selling_price),
                    order_date: orderDate,
                    note: data.note?.trim() || undefined,
                };

                console.log('[CREATE ORDER PAYLOAD]', payload);

                const response = await axios.post<CreateOrderResponse>(`${apiUrl}/orders/create-order`, payload, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                const result = response.data?.order;

                if (!result) {
                    throw new Error('Dữ liệu đơn hàng từ máy chủ không hợp lệ');
                }

                console.log('[CREATE ORDER RESPONSE]', {
                    requestedOrderDate: orderDate,
                    savedOrderDate: result.order_date,
                    createdAt: result.created_at,
                });

                toast.success(response.data.message || 'Tạo đơn hàng thành công');

                return result;
            } catch (err: unknown) {
                if (axios.isAxiosError(err)) {
                    console.error('[CREATE ORDER ERROR]', {
                        status: err.response?.status,
                        response: err.response?.data,
                        requestUrl: err.config?.url,
                        authorizationSent: Boolean(err.config?.headers?.Authorization),
                        tokenExists: Boolean(localStorage.getItem('accessToken')),
                    });
                }

                if (axios.isAxiosError(err) && err.response?.status === 401) {
                    logout();
                }

                const message = getErrorMessage(err, 'Không thể tạo đơn hàng. Vui lòng thử lại.');

                showToastError(message);
                throw new Error(message);
            }
        },
        [accessToken, getErrorMessage, logout]
    );

    // Lấy toàn bộ đơn hàng
    const getAllOrders = useCallback(async (): Promise<Order[]> => {
        const token = localStorage.getItem('accessToken') || accessToken;

        if (!token) {
            throw new Error('Vui lòng đăng nhập');
        }

        if (!apiUrl) {
            throw new Error('Chưa cấu hình địa chỉ API');
        }

        try {
            const response = await axios.get<GetAllOrdersResponse>(`${apiUrl}/orders/get-all-orders`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!Array.isArray(response.data?.orders)) {
                throw new Error('Dữ liệu danh sách đơn hàng từ máy chủ không hợp lệ');
            }

            return response.data.orders;
        } catch (err: unknown) {
            if (axios.isAxiosError(err) && err.response?.status === 401) {
                logout();
            }

            const message = getErrorMessage(err, 'Không thể lấy danh sách đơn hàng. Vui lòng thử lại.');

            throw new Error(message);
        }
    }, [accessToken, getErrorMessage, logout]);

    // Xóa đơn hàng
    const deleteOrder = useCallback(
        async (orderId: string): Promise<DeleteOrderResponse> => {
            const token = localStorage.getItem('accessToken') || accessToken;

            if (!token) {
                throw new Error('Vui lòng đăng nhập');
            }

            if (!apiUrl) {
                throw new Error('Chưa cấu hình địa chỉ API');
            }

            if (!orderId?.trim()) {
                throw new Error('Mã đơn hàng không hợp lệ');
            }

            try {
                const response = await axios.delete<DeleteOrderResponse>(
                    `${apiUrl}/orders/delete-order/${encodeURIComponent(orderId.trim())}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                if (!response.data?.order?.order_id) {
                    throw new Error('Dữ liệu xóa đơn hàng từ máy chủ không hợp lệ');
                }

                toast.success(response.data.message || 'Xóa đơn hàng thành công');

                return response.data;
            } catch (err: unknown) {
                if (axios.isAxiosError(err) && err.response?.status === 401) {
                    logout();
                }

                const message = getErrorMessage(err, 'Không thể xóa đơn hàng. Vui lòng thử lại.');

                showToastError(message);
                throw new Error(message);
            }
        },
        [accessToken, getErrorMessage, logout]
    );

    // Cập nhật trạng thái đơn hàng
    const updateOrderStatus = useCallback(
        async (orderId: string, data: UpdateOrderStatusData): Promise<UpdateOrderStatusResponse> => {
            const token = localStorage.getItem('accessToken') || accessToken;

            if (!token) {
                throw new Error('Vui lòng đăng nhập');
            }

            if (!apiUrl) {
                throw new Error('Chưa cấu hình địa chỉ API');
            }

            if (!orderId?.trim()) {
                throw new Error('Mã đơn hàng không hợp lệ');
            }

            try {
                const response = await axios.patch<UpdateOrderStatusResponse>(
                    `${apiUrl}/orders/update-status/${encodeURIComponent(orderId.trim())}`,
                    {
                        order_status: data.order_status,
                        note: data.note?.trim() || undefined,
                    },
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    }
                );

                if (!response.data?.order?.order_id) {
                    throw new Error('Dữ liệu cập nhật trạng thái từ máy chủ không hợp lệ');
                }

                toast.success(response.data.message || 'Cập nhật trạng thái đơn hàng thành công');

                return response.data;
            } catch (err: unknown) {
                if (axios.isAxiosError(err) && err.response?.status === 401) {
                    logout();
                }

                const message = getErrorMessage(err, 'Không thể cập nhật trạng thái đơn hàng. Vui lòng thử lại.');

                showToastError(message);
                throw new Error(message);
            }
        },
        [accessToken, getErrorMessage, logout]
    );

    // Xác nhận đã thu tiền đơn hàng
    const confirmOrderPayment = useCallback(
        async (orderId: string): Promise<ConfirmOrderPaymentResponse> => {
            const token = localStorage.getItem('accessToken') || accessToken;

            if (!token) {
                throw new Error('Vui lòng đăng nhập');
            }

            if (!apiUrl) {
                throw new Error('Chưa cấu hình địa chỉ API');
            }

            if (!orderId?.trim()) {
                throw new Error('Mã đơn hàng không hợp lệ');
            }

            try {
                const response = await axios.patch<ConfirmOrderPaymentResponse>(
                    `${apiUrl}/orders/confirm-payment/${encodeURIComponent(orderId.trim())}`,
                    {},
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    }
                );

                if (response.data?.payment_status !== 'paid') {
                    throw new Error('Máy chủ chưa xác nhận thanh toán thành công');
                }

                toast.success(response.data.message || 'Xác nhận thu tiền thành công');

                return response.data;
            } catch (err: unknown) {
                if (axios.isAxiosError(err) && err.response?.status === 401) {
                    logout();
                }

                const message = getErrorMessage(err, 'Không thể xác nhận thu tiền. Vui lòng thử lại.');

                showToastError(message);
                throw new Error(message);
            }
        },
        [accessToken, getErrorMessage, logout]
    );

    // Lấy lịch sử hoạt động
    const getActivityHistory = useCallback(
        async (query: ActivityHistoryQuery = {}): Promise<ActivityHistoryResponse> => {
            const token = localStorage.getItem('accessToken') || accessToken;

            if (!token) {
                throw new Error('Vui lòng đăng nhập');
            }

            if (!apiUrl) {
                throw new Error('Chưa cấu hình địa chỉ API');
            }

            try {
                const response = await axios.get<ActivityHistoryResponse>(
                    `${apiUrl}/activity-history/get-activity-history`,
                    {
                        params: {
                            page: query.page ?? 1,
                            limit: query.limit ?? 20,
                            type: query.type ?? 'all',
                            search: query.search?.trim() || undefined,
                        },
                        headers: {
                            Authorization: `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    }
                );

                if (!Array.isArray(response.data?.activities)) {
                    throw new Error('Dữ liệu lịch sử hoạt động từ máy chủ không hợp lệ');
                }

                return response.data;
            } catch (err: unknown) {
                if (axios.isAxiosError(err) && err.response?.status === 401) {
                    logout();
                }

                const message = getErrorMessage(err, 'Không thể lấy lịch sử hoạt động. Vui lòng thử lại.');

                throw new Error(message);
            }
        },
        [accessToken, getErrorMessage, logout]
    );

    const value: ApiContextType = {
        accessToken,
        login,
        register,
        logout,
        getUserProfile,
        createCategory,
        updateCategory,
        getCategories,
        createOrder,
        getAllOrders,
        deleteOrder,
        updateOrderStatus,
        confirmOrderPayment,
        getActivityHistory,
    };

    return <ApiContext.Provider value={value}>{isReady ? children : null}</ApiContext.Provider>;
};

export function useApi(): ApiContextType {
    const context = useContext(ApiContext);

    if (!context) {
        throw new Error('useApi must be used within an ApiProvider');
    }

    return context;
}
