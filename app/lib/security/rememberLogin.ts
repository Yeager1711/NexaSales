const STORAGE_KEYS = {
    cryptoKey: 'nexasales_crypto_key',
    deviceId: 'nexasales_device_id',
    encryptedPassword: 'nexasales_encrypted_password',
    email: 'nexasales_remembered_email',
};

interface EncryptedPassword {
    iv: string;
    data: string;
}

export interface RememberedLogin {
    email: string;
    password: string;
}

const encodeBase64 = (buffer: ArrayBuffer): string => {
    const bytes = new Uint8Array(buffer);
    let binary = '';

    bytes.forEach((byte) => {
        binary += String.fromCharCode(byte);
    });

    return btoa(binary);
};

const decodeBase64 = (value: string): Uint8Array<ArrayBuffer> => {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);

    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }

    return bytes;
};

const getDeviceId = (): string => {
    let deviceId = localStorage.getItem(STORAGE_KEYS.deviceId);

    if (!deviceId) {
        deviceId = crypto.randomUUID();
        localStorage.setItem(STORAGE_KEYS.deviceId, deviceId);
    }

    return deviceId;
};

const getCryptoKey = async (): Promise<CryptoKey> => {
    const savedKey = localStorage.getItem(STORAGE_KEYS.cryptoKey);

    if (savedKey) {
        const jwk = JSON.parse(savedKey) as JsonWebKey;

        return crypto.subtle.importKey(
            'jwk',
            jwk,
            {
                name: 'AES-GCM',
                length: 256,
            },
            true,
            ['encrypt', 'decrypt']
        );
    }

    const key = await crypto.subtle.generateKey(
        {
            name: 'AES-GCM',
            length: 256,
        },
        true,
        ['encrypt', 'decrypt']
    );

    const exportedKey = await crypto.subtle.exportKey('jwk', key);

    localStorage.setItem(STORAGE_KEYS.cryptoKey, JSON.stringify(exportedKey));

    return key;
};

export const rememberLogin = async (email: string, password: string): Promise<void> => {
    if (!window.crypto?.subtle) {
        throw new Error('Trình duyệt không hỗ trợ mã hóa bảo mật');
    }

    try {
        getDeviceId();

        const key = await getCryptoKey();
        const iv = crypto.getRandomValues(new Uint8Array(12));

        const encodedPassword = new TextEncoder().encode(password);

        const encryptedData = await crypto.subtle.encrypt(
            {
                name: 'AES-GCM',
                iv,
            },
            key,
            encodedPassword
        );

        const encryptedPassword: EncryptedPassword = {
            iv: encodeBase64(iv.buffer),
            data: encodeBase64(encryptedData),
        };

        localStorage.setItem(STORAGE_KEYS.encryptedPassword, JSON.stringify(encryptedPassword));

        localStorage.setItem(STORAGE_KEYS.email, email.trim().toLowerCase());
    } catch {
        clearRememberedLogin();
        throw new Error('Không thể lưu thông tin đăng nhập');
    }
};

export const getRememberedLogin = async (): Promise<RememberedLogin | null> => {
    if (!window.crypto?.subtle) {
        return null;
    }

    try {
        const email = localStorage.getItem(STORAGE_KEYS.email);
        const encryptedValue = localStorage.getItem(STORAGE_KEYS.encryptedPassword);
        const deviceId = localStorage.getItem(STORAGE_KEYS.deviceId);
        const savedKey = localStorage.getItem(STORAGE_KEYS.cryptoKey);

        if (!email || !encryptedValue || !deviceId || !savedKey) {
            return null;
        }

        const key = await getCryptoKey();
        const encrypted = JSON.parse(encryptedValue) as EncryptedPassword;

        const decryptedData = await crypto.subtle.decrypt(
            {
                name: 'AES-GCM',
                iv: decodeBase64(encrypted.iv),
            },
            key,
            decodeBase64(encrypted.data)
        );

        const password = new TextDecoder().decode(decryptedData);

        if (!password) {
            return null;
        }

        return {
            email,
            password,
        };
    } catch {
        clearRememberedLogin();
        return null;
    }
};

export const clearRememberedLogin = (): void => {
    localStorage.removeItem(STORAGE_KEYS.cryptoKey);
    localStorage.removeItem(STORAGE_KEYS.encryptedPassword);
    localStorage.removeItem(STORAGE_KEYS.email);
};

export const getRememberedDeviceId = (): string | null => {
    return localStorage.getItem(STORAGE_KEYS.deviceId);
};
