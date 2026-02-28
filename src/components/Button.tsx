import React, { useRef, useCallback } from 'react';
import styles from './Button.module.css';

interface ButtonProps {
    label: string;
    onClick: () => void;
    variant?: 'num' | 'op' | 'eq' | 'clear' | 'special';
    wide?: boolean;
    active?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ label, onClick, variant = 'num', wide = false, active = false, size = 'md' }) => {
    const btnRef = useRef<HTMLButtonElement>(null);

    const handleClick = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
        // Ripple
        const btn = btnRef.current;
        if (btn) {
            const circle = document.createElement('span');
            const rect = btn.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            circle.className = styles.ripple;
            circle.style.width = circle.style.height = `${size}px`;
            circle.style.left = `${e.clientX - rect.left - size / 2}px`;
            circle.style.top = `${e.clientY - rect.top - size / 2}px`;
            btn.appendChild(circle);
            circle.addEventListener('animationend', () => circle.remove());
        }
        onClick();
    }, [onClick]);

    const cls = [
        styles.btn,
        styles[`btn_${variant}`],
        wide ? styles.btn_wide : '',
        active ? styles.btn_active : '',
    ].filter(Boolean).join(' ');

    return (
        <button ref={btnRef} className={cls} onClick={handleClick} aria-label={label}>
            {label}
        </button>
    );
};
