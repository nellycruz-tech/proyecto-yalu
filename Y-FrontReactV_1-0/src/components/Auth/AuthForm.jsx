import { useState } from 'react';

import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithPopup,
} from 'firebase/auth';
import { auth, googleProvider } from '../../config/firebase';
import { loginFirebase } from '../../services/api';
import { t } from '../../utils/i18n';
import styles from './AuthForm.module.css';

const PROVIDERS_ACEPTADOS = [
    'gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com',
    'yahoo.es', 'live.com', 'icloud.com', 'protonmail.com',
    'mail.com', 'aol.com', 'zoho.com', 'gmx.com',
];

const validarEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(email)) return false;
    const dominio = email.split('@')[1].toLowerCase();
    return PROVIDERS_ACEPTADOS.includes(dominio);
};

const AuthForm = ({ initialMode = 'login', onSuccess, lang = 'es' }) => {
    const [mode, setMode] = useState(initialMode);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [emailExpand, setEmailExpand] = useState(mode === 'register');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    /// const navigate = useNavigate();  - Aun no sabemos para que sirve esta vaina xd

    const handleModeSwitch = (newMode) => {
        setMode(newMode);
        setError('');
        if (newMode === 'register') setEmailExpand(true);
        else setEmailExpand(false);
    };

    // ✅ autenticar — sin cambios de lógica, solo limpieza
    const autenticar = async (idToken = null) => {
        try {
            let token = idToken;

            if (!token) {
                if (!validarEmail(email)) { setError(t('auth.emailInvalido', lang)); return; }
                if (password.length < 6) { setError(t('auth.passwordCorta', lang)); return; }
                setLoading(true);
                const userCredential = mode === 'login'
                    ? await signInWithEmailAndPassword(auth, email, password)
                    : await createUserWithEmailAndPassword(auth, email, password);
                token = await userCredential.user.getIdToken();
            }

            await loginFirebase(token); 
            setLoading(false);
            if (onSuccess) onSuccess();
        } catch (err) {
            setLoading(false);
            const msg = err.code ? t(`firebase.${err.code}`, lang, err.message) : err.message;
            setError(msg);
        }
    };

    // ✅ Corrección en handleGoogleLogin
    const handleGoogleLogin = async () => {
        try {
            setLoading(true);
            const result = await signInWithPopup(auth, googleProvider);
            const idToken = await result.user.getIdToken();
            await autenticar(idToken); 
        } catch (err) {
            setLoading(false);
            if (err.code !== 'auth/popup-closed-by-user') {
                setError(t('auth.googleError', lang));
            }
        }
    };

    const togglePassword = () => setShowPassword(!showPassword);

    return (
        <div className={styles.container} id="authContainer">
            {/* Panel izquierdo (branding) */}
            <div className={styles.leftPanel}>
                <div className={`${styles.shape} ${styles.s1}`} />
                <div className={`${styles.shape} ${styles.s2}`} />
                <div className={`${styles.shape} ${styles.s3}`} />

                <div className={styles.logoHeader}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                    <span>Librería Bazar Yalú</span>
                </div>

                <img
                    src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
                    alt="Doctor"
                    className={styles.doctorImg}
                />

                <div className={styles.footerCopy}>© {new Date().getFullYear()} Yalú</div>
            </div>

            {/* Panel derecho (formulario) */}
            <div className={styles.rightPanel}>
                <div className={styles.formCard}>
                    <div className={styles.tabs}>
                        <div
                            className={`${styles.tab} ${mode === 'login' ? styles.active : ''}`}
                            onClick={() => handleModeSwitch('login')}
                        >
                            {t('auth.signIn', lang)}
                        </div>
                        <div
                            className={`${styles.tab} ${mode === 'register' ? styles.active : ''}`}
                            onClick={() => handleModeSwitch('register')}
                        >
                            {t('auth.signUp', lang)}
                        </div>
                    </div>

                    <div className={styles.loginMethods}>
                        <button className={styles.btnMethod} onClick={() => setEmailExpand(!emailExpand)}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                                <polyline points="22,6 12,13 2,6" />
                            </svg>
                            {t('auth.continuarCorreo', lang)}
                        </button>

                        <button className={styles.btnGoogle} onClick={handleGoogleLogin} disabled={loading}>
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="20" height="20">
                                <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
                                <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
                                <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
                                <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
                            </svg>
                            {t('auth.iniciarGoogle', lang)}
                        </button>
                    </div>

                    <div className={`${styles.emailExpandable} ${emailExpand ? styles.open : ''}`}>
                        <div className={styles.inputGroup}>
                            <svg className={styles.inputIcon} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                                <polyline points="22,6 12,13 2,6" />
                            </svg>
                            <input
                                type="email"
                                placeholder={t('auth.emailPlaceholder', lang)}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>

                        <div className={styles.inputGroup}>
                            <svg className={styles.inputIcon} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                placeholder={t('auth.passwordPlaceholder', lang)}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                            <div className={styles.togglePassword} onClick={togglePassword}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    {showPassword ? (
                                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                                    ) : (
                                        <>
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                            <circle cx="12" cy="12" r="3" />
                                        </>
                                    )}
                                    <line x1="1" y1="1" x2="23" y2="23" />
                                </svg>
                            </div>
                        </div>

                        {error && <div className={styles.error}>{error}</div>}

                        <button
                            className={styles.btnPrimary}
                            onClick={() => autenticar(false)}
                            disabled={loading}
                        >
                            {loading
                                ? t('auth.cargando', lang)
                                : mode === 'login'
                                    ? t('auth.btnSignIn', lang)
                                    : t('auth.btnSignUp', lang)}
                        </button>
                    </div>

                    {/* Iconos sociales (decorativos) */}
                    <div className={styles.socialIcons}>
                        <i className="fab fa-linkedin-in" />
                        <i className="fab fa-instagram" />
                        <i className="fab fa-facebook-f" />
                        <i className="fab fa-twitter" />
                        <i className="fab fa-pinterest-p" />
                    </div>
                    <div className={styles.contactInfo}>
                        <span>📞 959912**67</span>
                        <span>✉️ info@yalu.pe</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthForm;