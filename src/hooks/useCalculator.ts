import { useState, useCallback, useEffect, useRef } from 'react';

export type Operator = '+' | '−' | '×' | '÷' | '^' | null;

export interface HistoryEntry {
    expression: string;
    result: string;
    id: number;
}

interface CalcState {
    current: string;
    previous: string;
    operator: Operator;
    shouldReset: boolean;
    expression: string;
    isError: boolean;
    memory: number;
    angleMode: 'deg' | 'rad';
}

const INITIAL: CalcState = {
    current: '0',
    previous: '',
    operator: null,
    shouldReset: false,
    expression: '',
    isError: false,
    memory: 0,
    angleMode: 'deg',
};

let historyId = 0;

function sanitize(n: string): number {
    return parseFloat(n.replace(/,/g, ''));
}

function compute(a: string, op: Operator, b: string): number | 'Error' {
    const na = sanitize(a);
    const nb = sanitize(b);
    switch (op) {
        case '+': return na + nb;
        case '−': return na - nb;
        case '×': return na * nb;
        case '÷': return nb === 0 ? 'Error' : na / nb;
        case '^': return Math.pow(na, nb);
        default: return nb;
    }
}

function smartStr(n: number): string {
    if (!isFinite(n)) return 'Error';
    return parseFloat(n.toPrecision(12)).toString();
}

export function useCalculator() {
    const [state, setState] = useState<CalcState>(INITIAL);
    const [shake, setShake] = useState(false);
    const [history, setHistory] = useState<HistoryEntry[]>([]);
    const historyRef = useRef<HistoryEntry[]>([]);

    const triggerShake = useCallback(() => {
        setShake(true);
        setTimeout(() => setShake(false), 400);
    }, []);

    const pushHistory = useCallback((expression: string, result: string) => {
        const entry: HistoryEntry = { expression, result, id: ++historyId };
        historyRef.current = [entry, ...historyRef.current].slice(0, 50);
        setHistory([...historyRef.current]);
    }, []);

    const clearHistory = useCallback(() => {
        historyRef.current = [];
        setHistory([]);
    }, []);

    // ── basic input ──────────────────────────────────────────────────────────
    const handleDigit = useCallback((val: string) => {
        setState(s => {
            if (s.isError) return s;
            const next = s.shouldReset ? val : s.current === '0' ? val : s.current + val;
            return { ...s, current: next, shouldReset: false };
        });
    }, []);

    const handleDot = useCallback(() => {
        setState(s => {
            if (s.isError) return s;
            if (s.shouldReset) return { ...s, current: '0.', shouldReset: false };
            if (s.current.includes('.')) return s;
            return { ...s, current: s.current + '.' };
        });
    }, []);

    // ── binary operators ─────────────────────────────────────────────────────
    const handleOperator = useCallback((op: Operator) => {
        setState(s => {
            if (s.isError) return s;
            if (s.operator && !s.shouldReset) {
                const res = compute(s.previous, s.operator, s.current);
                if (res === 'Error') return s;
                const resStr = smartStr(res);
                return {
                    ...s,
                    previous: resStr,
                    current: resStr,
                    operator: op,
                    shouldReset: true,
                    expression: `${resStr} ${op}`,
                };
            }
            return {
                ...s,
                previous: s.current,
                operator: op,
                shouldReset: true,
                expression: `${s.current} ${op}`,
            };
        });
    }, []);

    const handleEquals = useCallback(() => {
        setState(s => {
            if (!s.operator || s.isError) return s;
            const res = compute(s.previous, s.operator, s.current);
            const expr = `${s.previous} ${s.operator} ${s.current}`;
            if (res === 'Error') {
                triggerShake();
                pushHistory(expr, 'Error');
                return { ...INITIAL, current: 'Error', expression: expr + ' =', isError: true, angleMode: s.angleMode };
            }
            const resStr = smartStr(res);
            pushHistory(expr, resStr);
            return {
                ...s,
                current: resStr,
                operator: null,
                previous: '',
                shouldReset: true,
                expression: `${expr} =`,
            };
        });
    }, [triggerShake, pushHistory]);

    // ── unary scientific operations ──────────────────────────────────────────
    const applyUnary = useCallback((op: string) => {
        setState(s => {
            const x = sanitize(s.current);
            const am = s.angleMode;

            let result: number | 'Error' = 'Error';
            let label = '';

            const toRad = (v: number) => am === 'deg' ? (v * Math.PI) / 180 : v;
            const fromRad = (v: number) => am === 'deg' ? (v * 180) / Math.PI : v;

            switch (op) {
                case 'sqrt': label = `√(${s.current})`; result = x < 0 ? 'Error' : Math.sqrt(x); break;
                case 'sin': label = `sin(${s.current})`; result = Math.sin(toRad(x)); break;
                case 'cos': label = `cos(${s.current})`; result = Math.cos(toRad(x)); break;
                case 'tan': label = `tan(${s.current})`; result = toRad(x) % Math.PI === Math.PI / 2 ? 'Error' : Math.tan(toRad(x)); break;
                case 'asin': label = `sin⁻¹(${s.current})`; result = x < -1 || x > 1 ? 'Error' : fromRad(Math.asin(x)); break;
                case 'acos': label = `cos⁻¹(${s.current})`; result = x < -1 || x > 1 ? 'Error' : fromRad(Math.acos(x)); break;
                case 'atan': label = `tan⁻¹(${s.current})`; result = fromRad(Math.atan(x)); break;
                case 'log': label = `log(${s.current})`; result = x <= 0 ? 'Error' : Math.log10(x); break;
                case 'ln': label = `ln(${s.current})`; result = x <= 0 ? 'Error' : Math.log(x); break;
                case 'inv': label = `1/(${s.current})`; result = x === 0 ? 'Error' : 1 / x; break;
                case 'fact': label = `${s.current}!`;
                    if (x < 0 || !Number.isInteger(x) || x > 170) { result = 'Error'; break; }
                    { let f = 1; for (let i = 2; i <= x; i++) f *= i; result = f; break; }
                case 'x2': label = `(${s.current})²`; result = x * x; break;
                case 'exp': label = `e^(${s.current})`; result = Math.exp(x); break;
                case 'abs': label = `|${s.current}|`; result = Math.abs(x); break;
                default: return s;
            }

            if (result === 'Error' || !isFinite(result as number)) {
                triggerShake();
                pushHistory(label, 'Error');
                return { ...INITIAL, current: 'Error', expression: label + ' =', isError: true, angleMode: am };
            }

            const resStr = smartStr(result as number);
            pushHistory(label, resStr);
            return { ...s, current: resStr, shouldReset: true, expression: `${label} =` };
        });
    }, [triggerShake, pushHistory]);

    // ── constants ────────────────────────────────────────────────────────────
    const insertConstant = useCallback((val: string) => {
        setState(s => ({ ...s, current: val, shouldReset: false }));
    }, []);

    // ── clear / misc ─────────────────────────────────────────────────────────
    const handleClear = useCallback(() => setState(s => ({ ...INITIAL, angleMode: s.angleMode })), []);

    const handleSign = useCallback(() => {
        setState(s => {
            if (s.current === '0' || s.isError) return s;
            const toggled = s.current.startsWith('-') ? s.current.slice(1) : '-' + s.current;
            return { ...s, current: toggled };
        });
    }, []);

    const handlePercent = useCallback(() => {
        setState(s => {
            if (s.isError) return s;
            return { ...s, current: smartStr(sanitize(s.current) / 100) };
        });
    }, []);

    const handleBackspace = useCallback(() => {
        setState(s => {
            if (s.isError || s.shouldReset) return { ...INITIAL, angleMode: s.angleMode };
            if (s.current.length <= 1) return { ...s, current: '0' };
            return { ...s, current: s.current.slice(0, -1) };
        });
    }, []);

    const toggleAngleMode = useCallback(() => {
        setState(s => ({ ...s, angleMode: s.angleMode === 'deg' ? 'rad' : 'deg' }));
    }, []);

    const recallHistory = useCallback((result: string) => {
        setState(s => ({ ...s, current: result, shouldReset: false }));
    }, []);

    // ── keyboard ─────────────────────────────────────────────────────────────
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.target as HTMLElement).tagName === 'INPUT') return;
            if (e.key >= '0' && e.key <= '9') handleDigit(e.key);
            else if (e.key === '.') handleDot();
            else if (e.key === '+') handleOperator('+');
            else if (e.key === '-') handleOperator('−');
            else if (e.key === '*') handleOperator('×');
            else if (e.key === '/') { e.preventDefault(); handleOperator('÷'); }
            else if (e.key === '^') handleOperator('^');
            else if (e.key === 'Enter' || e.key === '=') handleEquals();
            else if (e.key === 'Backspace') handleBackspace();
            else if (e.key === 'Escape') handleClear();
            else if (e.key === '%') handlePercent();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [handleDigit, handleDot, handleOperator, handleEquals, handleBackspace, handleClear, handlePercent]);

    return {
        current: state.current,
        expression: state.expression,
        activeOperator: state.operator,
        angleMode: state.angleMode,
        shake,
        history,
        clearHistory,
        handleDigit,
        handleDot,
        handleOperator,
        handleEquals,
        handleClear,
        handleSign,
        handlePercent,
        handleBackspace,
        applyUnary,
        insertConstant,
        toggleAngleMode,
        recallHistory,
    };
}
