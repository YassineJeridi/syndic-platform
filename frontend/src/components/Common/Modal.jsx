import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import styles from './Modal.module.css';

const Modal = ({
    isOpen,
    onClose,
    title,
    children,
    size = 'md',
    actions = null
}) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        className={styles.overlay}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        aria-label="Fermer"
                    />
                    <motion.div
                        className={`${styles.modal} ${styles[size]}`}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                    >
                        <div className={styles.header}>
                            <h2>{title}</h2>
                            <button
                                className={styles.closeBtn}
                                onClick={onClose}
                                aria-label="Fermer la modal"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className={styles.body}>{children}</div>

                        {actions && <div className={styles.footer}>{actions}</div>}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default Modal;
