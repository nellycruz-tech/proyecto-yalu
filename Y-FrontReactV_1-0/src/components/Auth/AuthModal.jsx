import ReactDOM from 'react-dom';
import AuthForm from './AuthForm';
import styles from './AuthModal.module.css';

const AuthModal = ({ isOpen, onClose, initialMode = 'login', lang = 'es' }) => {
  if (!isOpen) return null;

  return ReactDOM.createPortal(
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button className={styles.closeBtn} onClick={onClose}>
          ✕
        </button>
        <AuthForm
          initialMode={initialMode}
          onSuccess={onClose}
          lang={lang}
        />
      </div>
    </div>,
    document.body
  );
};

export default AuthModal;