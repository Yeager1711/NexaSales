'use client';

import React, { useEffect, useState } from 'react';
import styles from './login.module.scss';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faEye, faEyeSlash, faLock, faEnvelope } from '@fortawesome/free-solid-svg-icons';
import { useApi } from '../../lib/apiContext/apiContext';
import LoginCenter from '../../Animation/animationLogin/LoginCenter';
import SignUpPopup from '../signup/SignUp';
import { rememberLogin, getRememberedLogin, clearRememberedLogin } from '../../lib/security/rememberLogin';

interface LoginPopupProps {
    isOpen: boolean;
    onClose: () => void;
    onLoginSuccess: (token: string, fullName: string) => void;
}

interface ApiError {
    message?: string;
}

const LoginPopup: React.FC<LoginPopupProps> = ({ isOpen, onClose, onLoginSuccess }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isRestoringLogin, setIsRestoringLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [userName, setUserName] = useState('');
    const [rememberMe, setRememberMe] = useState(false);
    const [showLoginCenter, setShowLoginCenter] = useState(false);
    const [pendingToken, setPendingToken] = useState<string | null>(null);
    const [showRegister, setShowRegister] = useState(false);

    const { login } = useApi();

    // Khôi phục thông tin đăng nhập đã được mã hóa
    useEffect(() => {
        let isMounted = true;

        const restoreLogin = async () => {
            try {
                const savedLogin = await getRememberedLogin();

                if (!isMounted || !savedLogin) return;

                setEmail(savedLogin.email);
                setPassword(savedLogin.password);
                setRememberMe(true);
            } catch {
                if (isMounted) {
                    setEmail('');
                    setPassword('');
                    setRememberMe(false);
                }
            } finally {
                if (isMounted) {
                    setIsRestoringLogin(false);
                }
            }
        };

        restoreLogin();

        return () => {
            isMounted = false;
        };
    }, []);

    // Khóa cuộn trang khi popup mở
    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen]);

    // Reset trạng thái khi đóng popup
    useEffect(() => {
        if (!isOpen) {
            setShowRegister(false);
            setShowLoginCenter(false);
            setPendingToken(null);
            setError('');
        }
    }, [isOpen]);

    // Xử lý đăng nhập
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail || !password) {
            setError('Vui lòng nhập đầy đủ email và mật khẩu.');
            return;
        }

        if (normalizedEmail.length > 150) {
            setError('Địa chỉ email không được vượt quá 150 ký tự.');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            setError('Địa chỉ email không hợp lệ.');
            return;
        }

        setError('');
        setIsLoading(true);

        try {
            const response = await login({
                email: normalizedEmail,
                password,
            });

            const fullName = response.user?.full_name || 'Người dùng';

            setUserName(fullName);
            setPendingToken(response.accessToken);

            // Lưu hoặc xóa thông tin đăng nhập
            if (rememberMe) {
                try {
                    await rememberLogin(normalizedEmail, password);
                } catch {
                    clearRememberedLogin();
                    setError('Đăng nhập thành công nhưng không thể lưu thông tin đăng nhập trên thiết bị này.');
                }
            } else {
                clearRememberedLogin();
            }

            setShowLoginCenter(true);
        } catch (loginError: unknown) {
            const apiError = loginError as ApiError;

            setError(apiError.message || 'Email hoặc mật khẩu không chính xác. Vui lòng thử lại.');
        } finally {
            setIsLoading(false);
        }
    };

    // Đóng popup đăng nhập
    const handleClose = () => {
        if (isLoading) return;

        setError('');
        setShowPassword(false);
        setShowLoginCenter(false);
        setPendingToken(null);
        setShowRegister(false);
        setPassword('');

        onClose();
    };

    // Mở popup đăng ký
    const handleRegister = () => {
        if (isLoading || isRestoringLogin) return;

        setError('');
        setPassword('');
        setShowRegister(true);
    };

    const handleCloseRegister = () => {
        setShowRegister(false);
        setError('');
    };

    // Hoàn tất hiệu ứng đăng nhập
    const handleLoginFinish = () => {
        if (!pendingToken) return;

        onLoginSuccess(pendingToken, userName || 'Người dùng');

        setShowLoginCenter(false);
        setPendingToken(null);
        setPassword('');

        onClose();
    };

    if (!isOpen) return null;

    return (
        <>
            {!showRegister && (
                <div
                    className={styles.loginOverlay}
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) {
                            handleClose();
                        }
                    }}
                >
                    {showLoginCenter ? (
                        <LoginCenter startAnimation={true} fullName={userName} onFinish={handleLoginFinish} />
                    ) : (
                        <section className={styles.loginWindow}>
                            <button
                                type="button"
                                className={styles.closeButton}
                                onClick={handleClose}
                                aria-label="Đóng cửa sổ đăng nhập"
                                disabled={isLoading}
                            >
                                <span />
                                <span />
                            </button>

                            <aside className={styles.visualPanel}>
                                <div className={styles.visualTop}>
                                    <div className={styles.brand}>
                                        <span className={styles.brandMark}>
                                            <span />
                                            <span />
                                            <span />
                                        </span>
                                        <div className={styles.brandName_img}>
                                            <img src="/images/NexaSales Green Ribbon Logo.png" alt="" />
                                        </div>
                                    </div>

                                    <span className={styles.brandCaption}>ORDER MANAGEMENT</span>
                                </div>

                                <div className={styles.visualContent}>
                                    <span className={styles.visualEyebrow}>YOUR BUSINESS, IN CONTROL</span>

                                    <h1>
                                        Mọi đơn hàng.
                                        <br />
                                        Một tầm nhìn.
                                    </h1>

                                    <p>
                                        Theo dõi đơn hàng, quản lý khách hàng và kiểm soát dòng tiền trong một không
                                        gian làm việc thống nhất.
                                    </p>

                                    <div className={styles.visualArtwork}>
                                        <div className={styles.artworkGlow} />
                                        <div className={`${styles.artworkOrbit} ${styles.artworkOrbitOne}`} />
                                        <div className={`${styles.artworkOrbit} ${styles.artworkOrbitTwo}`} />

                                        <div className={styles.artworkCard}>
                                            <div className={styles.artworkCardHeader}>
                                                <span>TỔNG QUAN ĐƠN HÀNG</span>
                                                <span className={styles.liveDot} />
                                            </div>

                                            <div className={styles.artworkCardValue}>
                                                <strong>01</strong>
                                                <span>Không gian quản lý</span>
                                            </div>

                                            <div className={styles.artworkDivider} />

                                            <div className={styles.artworkRows}>
                                                <div>
                                                    <span className={styles.artworkIcon}>↗</span>
                                                    <span>Đơn hàng</span>
                                                    <i />
                                                </div>

                                                <div>
                                                    <span className={styles.artworkIcon}>◷</span>
                                                    <span>Vận chuyển</span>
                                                    <i />
                                                </div>

                                                <div>
                                                    <span className={styles.artworkIcon}>✓</span>
                                                    <span>Thanh toán</span>
                                                    <i />
                                                </div>
                                            </div>
                                        </div>

                                        <div className={styles.artworkFloat}>
                                            <span className={styles.floatCheck}>✓</span>
                                            <div>
                                                <strong>Đơn hàng được kiểm soát</strong>
                                                <span>All in one place</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className={styles.visualFooter}>
                                    <span>ĐƠN GIẢN HÓA VẬN HÀNH</span>
                                    <span>© 2026 NEXASALES</span>
                                </div>
                            </aside>

                            <main className={styles.formPanel}>
                                <div className={styles.mobileBrand}>
                                    <div className={styles.brand}>
                                        <span className={styles.brandMark}>
                                            <span />
                                            <span />
                                            <span />
                                        </span>
                                         <div className={styles.brandName_img}>
                                            <img src="/images/NexaSales Green Ribbon Logo.png" alt="" />
                                        </div>
                                    </div>
                                </div>

                                <div className={styles.formContent}>
                                    <div className={styles.formHeading}>
                                        <span className={styles.formEyebrow}>WELCOME BACK</span>

                                        <h2>Chào mừng trở lại.</h2>

                                        <p>Đăng nhập để tiếp tục công việc của bạn.</p>
                                    </div>

                                    <form className={styles.loginForm} onSubmit={handleSubmit}>
                                        {error && (
                                            <div className={styles.errorMessage} role="alert">
                                                <span className={styles.errorIcon}>!</span>
                                                <span>{error}</span>
                                            </div>
                                        )}

                                        <div className={styles.fieldGroup}>
                                            <label htmlFor="login-email">Địa chỉ email</label>

                                            <div className={styles.inputBox}>
                                                <FontAwesomeIcon icon={faEnvelope} className={styles.inputIcon} />

                                                <input
                                                    id="login-email"
                                                    type="email"
                                                    placeholder="Nhập địa chỉ email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    autoComplete="email"
                                                    maxLength={150}
                                                    required
                                                    disabled={isLoading || isRestoringLogin}
                                                />
                                            </div>
                                        </div>

                                        <div className={styles.fieldGroup}>
                                            <div className={styles.labelRow}>
                                                <label htmlFor="login-password">Mật khẩu</label>
                                            </div>

                                            <div className={styles.inputBox}>
                                                <FontAwesomeIcon icon={faLock} className={styles.inputIcon} />

                                                <input
                                                    id="login-password"
                                                    type={showPassword ? 'text' : 'password'}
                                                    placeholder="Nhập mật khẩu của bạn"
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    autoComplete="current-password"
                                                    required
                                                    disabled={isLoading || isRestoringLogin}
                                                />

                                                <button
                                                    type="button"
                                                    className={styles.passwordToggle}
                                                    onClick={() => setShowPassword((value) => !value)}
                                                    disabled={isLoading || isRestoringLogin}
                                                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                                >
                                                    <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                                                </button>
                                            </div>
                                        </div>

                                        <label className={styles.rememberOption}>
                                            <input
                                                type="checkbox"
                                                checked={rememberMe}
                                                onChange={(e) => setRememberMe(e.target.checked)}
                                                disabled={isLoading || isRestoringLogin}
                                            />

                                            <span className={styles.customCheckbox}>
                                                <span>✓</span>
                                            </span>

                                            <span>Ghi nhớ đăng nhập</span>
                                        </label>

                                        <button
                                            type="submit"
                                            className={styles.submitButton}
                                            disabled={isLoading || isRestoringLogin}
                                        >
                                            <span>
                                                {isRestoringLogin
                                                    ? 'Đang khôi phục...'
                                                    : isLoading
                                                      ? 'Đang xác thực...'
                                                      : 'Đăng nhập'}
                                            </span>

                                            {!isLoading && !isRestoringLogin && (
                                                <span className={styles.submitIcon}>
                                                    <FontAwesomeIcon icon={faArrowRight} />
                                                </span>
                                            )}

                                            {(isLoading || isRestoringLogin) && <span className={styles.spinner} />}
                                        </button>
                                    </form>

                                    <div className={styles.formBottom}>
                                        <span>
                                            Chưa có tài khoản?
                                            <button
                                                type="button"
                                                onClick={handleRegister}
                                                disabled={isLoading || isRestoringLogin}
                                            >
                                                Đăng ký ngay
                                            </button>
                                        </span>
                                    </div>
                                </div>

                                <div className={styles.formFooter}>
                                    <span>SECURE ACCESS</span>
                                    <span>YOUR WORKSPACE, YOUR CONTROL.</span>
                                </div>
                            </main>
                        </section>
                    )}
                </div>
            )}

            <SignUpPopup isOpen={isOpen && showRegister} onClose={handleCloseRegister} />
        </>
    );
};

export default LoginPopup;
