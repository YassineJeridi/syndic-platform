import { motion } from 'framer-motion';
import styles from './Button.module.css';

const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    onClick,
    type = 'button',
    fullWidth = false,
    loading = false,
    disabled = false,
    icon = null,
    ...props
}) => {
    return (
        <motion.button
            className={`${styles.button} ${styles[variant]} ${styles[size]} ${fullWidth ? styles.fullWidth : ''
                }`}
            onClick={onClick}
            type={type}
            disabled={disabled || loading}
            whileHover={{ scale: !disabled && !loading ? 1.02 : 1 }}
            whileTap={{ scale: !disabled && !loading ? 0.98 : 1 }}
            {...props}
        >
            {loading ? (
                <motion.span
                    className={styles.spinner}
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />
            ) : (
                <>
                    {icon && <span className={styles.icon}>{icon}</span>}
                    {children}
                </>
            )}
        </motion.button>
    );
};

export default Button;
