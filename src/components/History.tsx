import React from 'react';
import type { HistoryEntry } from '../hooks/useCalculator';
import styles from './History.module.css';

interface HistoryProps {
    entries: HistoryEntry[];
    onRecall: (result: string) => void;
    onClear: () => void;
    onClose: () => void;
}

export const History: React.FC<HistoryProps> = ({ entries, onRecall, onClear, onClose }) => {
    return (
        <div className={styles.panel}>
            <div className={styles.header}>
                <span className={styles.title}>📋 History</span>
                <div className={styles.actions}>
                    {entries.length > 0 && (
                        <button className={styles.clearBtn} onClick={onClear} title="Clear history">
                            Clear
                        </button>
                    )}
                    <button className={styles.closeBtn} onClick={onClose} title="Close">✕</button>
                </div>
            </div>

            <div className={styles.list}>
                {entries.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No calculations yet.</p>
                        <p>Results will appear here.</p>
                    </div>
                ) : (
                    entries.map(e => (
                        <button
                            key={e.id}
                            className={styles.entry}
                            onClick={() => onRecall(e.result)}
                            title="Tap to use this result"
                        >
                            <span className={styles.expr}>{e.expression}</span>
                            <span className={styles.result}>{e.result}</span>
                        </button>
                    ))
                )}
            </div>
        </div>
    );
};
