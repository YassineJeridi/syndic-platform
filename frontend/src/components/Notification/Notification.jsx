import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';
import styles from './Notification.module.css';

const Notification = () => {
    const { notifications, removeNotification } = useNotification();

    const getIcon = (type) => {
        switch (type) {
            case 'success':
                return <CheckCircle size={20} />;
            case 'error':
                return <AlertCircle size={20} />;
            case 'warning':
                return <AlertTriangle size={20} />;
            case 'info':
                return <Info size={20} />;
            default:
                return null;
        }
    };

    return (
        <div className={styles.container}>
            <AnimatePresence>
                {notifications.map((notification) => (
                    <motion.div
                        key={notification.id}
                        className={`${styles.notification} ${styles[notification.type]}`}
                        initial={{ opacity: 0, x: 400, y: 0 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        exit={{ opacity: 0, x: 400, y: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <div className={styles.content}>
                            <div className={styles.icon}>{getIcon(notification.type)}</div>
                            <p className={styles.message}>{notification.message}</p>
                        </div>
                        <button
                            className={styles.closeBtn}
                            onClick={() => removeNotification(notification.id)}
                        >
                            <X size={18} />
                        </button>
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

export default Notification;
