import React from 'react';
import styles from './Display.module.css';

interface DisplayProps {
    expression: string;
    current: string;
    shake: boolean;
}

function formatNumber(val: string): string {
    if (val === 'Error') return 'Error';
    const [int, dec] = val.split('.');
    const formattedInt = isNaN(Number(int)) ? int : Number(int).toLocaleString('en-US');
    return dec !== undefined ? formattedInt + '.' + dec : formattedInt;
}

function getFontSizeClass(val: string): string {
    const digits = val.replace(/[^0-9]/g, '').length;
    if (digits > 12) return styles.result_xsmall;
    if (digits > 8) return styles.result_small;
    return '';
}

export const Display: React.FC<DisplayProps> = ({ expression, current, shake }) => {
    return (
        <div className={`${styles.display} ${shake ? styles.shake : ''}`}>
            <p className={styles.expression}>{expression || '\u00A0'}</p>
            <p className={`${styles.result} ${getFontSizeClass(current)}`}>
                {formatNumber(current)}
            </p>
        </div>
    );
};
