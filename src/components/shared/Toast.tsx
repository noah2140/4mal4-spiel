import React from 'react';
import './Toast.css';

interface ToastProps {
    message: string | null;
}

const Toast: React.FC<ToastProps> = ({ message }) => {
    if (!message) return null;

    return (
        <div className="toast" role="status" aria-live="polite">
            {message}
        </div>
    );
};

export default Toast;
