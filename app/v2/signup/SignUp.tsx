'use client';

import React, { useEffect, useRef, useState } from 'react';
import styles from './signup.module.scss';
import { useApi } from '../../lib/apiContext/apiContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faArrowRight,
    faEye,
    faEyeSlash,
    faUser,
    faEnvelope,
    faLock,
    faCheck,
} from '@fortawesome/free-solid-svg-icons';

interface RegisterPopupProps {
    isOpen: boolean;
    onClose: () => void;
}

interface ApiError {
    message?: string;
}

const SignUpPopup: React.FC<RegisterPopupProps> = ({ isOpen, onClose }) => {
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isAnimatingOut, setIsAnimatingOut] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const wasOpenedRef = useRef(false);
    const { register } = useApi();

    useEffect(() => {
        if (isOpen) {
            wasOpenedRef.current = true;
            setIsAnimatingOut(false);
            setFullName('');
            setEmail('');
            setPassword('');
            setConfirmPassword('');
            setError('');
            setShowPassword(false);
            setShowConfirmPassword(false);
            return;
        }

        if (wasOpenedRef.current) {
            setIsAnimatingOut(true);

            const timer = window.setTimeout(() => {
                setIsAnimatingOut(false);
                wasOpenedRef.current = false;
            }, 300);

            return () => window.clearTimeout(timer);
        }
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [isOpen]);

    const validatePassword = (value: string): string | null => {
        if (value.length < 8) {
            return 'Mật khẩu phải có ít nhất 8 ký tự.';
        }

        if (value.length > 72) {
            return 'Mật khẩu không được vượt quá 72 ký tự.';
        }

        if (!/[A-Z]/.test(value)) {
            return 'Mật khẩu phải có ít nhất một chữ hoa.';
        }

        if (!/[a-z]/.test(value)) {
            return 'Mật khẩu phải có ít nhất một chữ thường.';
        }

        if (!/[0-9]/.test(value)) {
            return 'Mật khẩu phải có ít nhất một chữ số.';
        }

        if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
            return 'Mật khẩu phải có ít nhất một ký tự đặc biệt.';
        }

        return null;
    };

    const handleClose = () => {
        if (isLoading) return;

        setError('');
        onClose();
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');

        const normalizedFullName = fullName.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedFullName || !normalizedEmail || !password || !confirmPassword) {
            setError('Vui lòng điền đầy đủ thông tin đăng ký.');
            return;
        }

        if (normalizedFullName.length > 150) {
            setError('Họ và tên không được vượt quá 150 ký tự.');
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

        const passwordError = validatePassword(password);

        if (passwordError) {
            setError(passwordError);
            return;
        }

        if (password !== confirmPassword) {
            setError('Mật khẩu xác nhận không khớp.');
            return;
        }

        setIsLoading(true);

        try {
            await register({
                full_name: normalizedFullName,
                email: normalizedEmail,
                password,
                confirmPassword,
            });

            onClose();
        } catch (registerError: unknown) {
            const apiError = registerError as ApiError;
            setError(apiError.message || 'Đăng ký không thành công. Vui lòng thử lại.');
        } finally {
            setIsLoading(false);
        }
    };

    const visible = isOpen || isAnimatingOut;

    if (!visible) return null;

    return (
        <div
            className={`${styles.signupOverlay} ${isOpen ? styles.animateIn : styles.animateOut}`}
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) handleClose();
            }}
        >
            <section className={`${styles.signupWindow} ${isOpen ? styles.windowIn : styles.windowOut}`}>
                <button
                    type="button"
                    className={styles.closeButton}
                    onClick={handleClose}
                    disabled={isLoading}
                    aria-label="Đóng cửa sổ đăng ký"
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
                        <span className={styles.visualEyebrow}>A BETTER WAY TO WORK</span>

                        <h1>
                            Bắt đầu
                            <br />
                            từ sự rõ ràng.
                        </h1>

                        <p>
                            Tạo không gian quản lý riêng để theo dõi đơn hàng, khách hàng và dòng tiền một cách chủ
                            động.
                        </p>

                        <div className={styles.visualArtwork}>
                            <div className={styles.artworkGlow} />
                            <div className={`${styles.artworkOrbit} ${styles.artworkOrbitOne}`} />
                            <div className={`${styles.artworkOrbit} ${styles.artworkOrbitTwo}`} />

                            <div className={styles.artworkCard}>
                                <div className={styles.artworkCardHeader}>
                                    <span>YOUR WORKSPACE</span>
                                    <span className={styles.liveDot} />
                                </div>

                                <div className={styles.artworkCardValue}>
                                    <strong>01</strong>
                                    <span>Một tài khoản, một không gian</span>
                                </div>

                                <div className={styles.artworkDivider} />

                                <div className={styles.artworkRows}>
                                    <div>
                                        <span className={styles.artworkIcon}>↗</span>
                                        <span>Quản lý đơn hàng</span>
                                        <i />
                                    </div>

                                    <div>
                                        <span className={styles.artworkIcon}>◷</span>
                                        <span>Theo dõi tiến độ</span>
                                        <i />
                                    </div>

                                    <div>
                                        <span className={styles.artworkIcon}>✓</span>
                                        <span>Kiểm soát thu tiền</span>
                                        <i />
                                    </div>
                                </div>
                            </div>

                            <div className={styles.artworkFloat}>
                                <span className={styles.floatCheck}>
                                    <FontAwesomeIcon icon={faCheck} />
                                </span>

                                <div>
                                    <strong>Sẵn sàng bắt đầu</strong>
                                    <span>Your business workspace</span>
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
                            <span className={styles.formEyebrow}>CREATE YOUR ACCOUNT</span>
                            <h2>Tạo tài khoản.</h2>
                            <p>Hoàn tất thông tin để bắt đầu sử dụng không gian quản lý.</p>
                        </div>

                        <form className={styles.signupForm} onSubmit={handleSubmit}>
                            {error && (
                                <div className={styles.errorMessage} role="alert">
                                    <span className={styles.errorIcon}>!</span>
                                    <span>{error}</span>
                                </div>
                            )}

                            <div className={styles.fieldGroup}>
                                <label htmlFor="signup-fullname">Họ và tên</label>

                                <div className={styles.inputBox}>
                                    <FontAwesomeIcon icon={faUser} className={styles.inputIcon} />

                                    <input
                                        id="signup-fullname"
                                        type="text"
                                        placeholder="Nguyễn Văn An"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        autoComplete="name"
                                        maxLength={150}
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>

                            <div className={styles.fieldGroup}>
                                <label htmlFor="signup-email">Địa chỉ email</label>

                                <div className={styles.inputBox}>
                                    <FontAwesomeIcon icon={faEnvelope} className={styles.inputIcon} />

                                    <input
                                        id="signup-email"
                                        type="email"
                                        placeholder="name@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        autoComplete="email"
                                        maxLength={150}
                                        required
                                        disabled={isLoading}
                                    />
                                </div>
                            </div>

                            <div className={styles.fieldGroup}>
                                <label htmlFor="signup-password">Mật khẩu</label>

                                <div className={styles.inputBox}>
                                    <FontAwesomeIcon icon={faLock} className={styles.inputIcon} />

                                    <input
                                        id="signup-password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Tạo mật khẩu"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        autoComplete="new-password"
                                        maxLength={72}
                                        required
                                        disabled={isLoading}
                                    />

                                    <button
                                        type="button"
                                        className={styles.passwordToggle}
                                        onClick={() => setShowPassword((value) => !value)}
                                        disabled={isLoading}
                                        aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                    >
                                        <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                                    </button>
                                </div>

                                <span className={styles.fieldHint}>
                                    Ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.
                                </span>
                            </div>

                            <div className={styles.fieldGroup}>
                                <label htmlFor="signup-confirm-password">Xác nhận mật khẩu</label>

                                <div className={styles.inputBox}>
                                    <FontAwesomeIcon icon={faLock} className={styles.inputIcon} />

                                    <input
                                        id="signup-confirm-password"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        placeholder="Nhập lại mật khẩu"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        autoComplete="new-password"
                                        maxLength={72}
                                        required
                                        disabled={isLoading}
                                    />

                                    <button
                                        type="button"
                                        className={styles.passwordToggle}
                                        onClick={() => setShowConfirmPassword((value) => !value)}
                                        disabled={isLoading}
                                        aria-label={showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                                    >
                                        <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
                                    </button>
                                </div>
                            </div>

                            <button type="submit" className={styles.submitButton} disabled={isLoading}>
                                <span>{isLoading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}</span>

                                {!isLoading && (
                                    <span className={styles.submitIcon}>
                                        <FontAwesomeIcon icon={faArrowRight} />
                                    </span>
                                )}

                                {isLoading && <span className={styles.spinner} />}
                            </button>
                        </form>

                        <div className={styles.formBottom}>
                            <span>
                                Đã có tài khoản?
                                <button type="button" onClick={handleClose} disabled={isLoading}>
                                    Đăng nhập
                                </button>
                            </span>
                        </div>
                    </div>

                    <div className={styles.formFooter}>
                        <span>SECURE ACCOUNT</span>
                        <span>YOUR WORKSPACE, YOUR CONTROL.</span>
                    </div>
                </main>
            </section>
        </div>
    );
};

export default SignUpPopup;
