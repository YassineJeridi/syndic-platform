import { motion } from 'framer-motion';
import styles from './Input.module.css';

const Input = ({
    type = 'text',
    placeholder,
    value,
    onChange,
    icon = null,
    error = null,
    required = false,
    ...props
}) => {
    return (
        <motion.div
            className={styles.inputGroup}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            {icon && <span className={styles.icon}>{icon}</span>}
            <input
                type={type}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                className={`${styles.input} ${error ? styles.error : ''} ${icon ? styles.withIcon : ''
                    }`}
                required={required}
                {...props}
            />
            {error && <span className={styles.errorMessage}>{error}</span>}
        </motion.div>
    );
};

export default Input;
