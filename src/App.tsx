import { useState } from 'react';
import { useCalculator } from './hooks/useCalculator';
import { Display } from './components/Display';
import { Button } from './components/Button';
import { History } from './components/History';
import styles from './App.module.css';

type BtnVariant = 'num' | 'op' | 'eq' | 'clear' | 'special';

interface BtnDef {
  label: string;
  variant: BtnVariant;
  wide?: boolean;
  opValue?: string;
  action: () => void;
}

export default function App() {
  const calc = useCalculator();
  const [showHistory, setShowHistory] = useState(false);
  const [showSci, setShowSci] = useState(true);
  const [inverse, setInverse] = useState(false);

  // ── scientific row buttons ─────────────────────────────────────────────
  const sciButtons: BtnDef[] = [
    {
      label: calc.angleMode === 'deg' ? 'DEG' : 'RAD',
      variant: 'special',
      action: calc.toggleAngleMode,
    },
    { label: inverse ? 'sin⁻¹' : 'sin', variant: 'special', action: () => calc.applyUnary(inverse ? 'asin' : 'sin') },
    { label: inverse ? 'cos⁻¹' : 'cos', variant: 'special', action: () => calc.applyUnary(inverse ? 'acos' : 'cos') },
    { label: inverse ? 'tan⁻¹' : 'tan', variant: 'special', action: () => calc.applyUnary(inverse ? 'atan' : 'tan') },

    { label: 'INV', variant: inverse ? 'op' : 'special', action: () => setInverse(v => !v) },
    { label: '√', variant: 'special', action: () => calc.applyUnary('sqrt') },
    { label: 'x²', variant: 'special', action: () => calc.applyUnary('x2') },
    { label: '^', variant: 'op', opValue: '^', action: () => calc.handleOperator('^') },

    { label: 'log', variant: 'special', action: () => calc.applyUnary('log') },
    { label: 'ln', variant: 'special', action: () => calc.applyUnary('ln') },
    { label: '1/x', variant: 'special', action: () => calc.applyUnary('inv') },
    { label: 'n!', variant: 'special', action: () => calc.applyUnary('fact') },

    { label: 'π', variant: 'special', action: () => calc.insertConstant(Math.PI.toString()) },
    { label: 'e', variant: 'special', action: () => calc.insertConstant(Math.E.toString()) },
    { label: 'eˣ', variant: 'special', action: () => calc.applyUnary('exp') },
    { label: '|x|', variant: 'special', action: () => calc.applyUnary('abs') },
  ];

  // ── standard numpad buttons ────────────────────────────────────────────
  const numButtons: BtnDef[] = [
    { label: 'AC', variant: 'clear', action: calc.handleClear },
    { label: '+/−', variant: 'special', action: calc.handleSign },
    { label: '%', variant: 'special', action: calc.handlePercent },
    { label: '÷', variant: 'op', opValue: '÷', action: () => calc.handleOperator('÷') },

    { label: '7', variant: 'num', action: () => calc.handleDigit('7') },
    { label: '8', variant: 'num', action: () => calc.handleDigit('8') },
    { label: '9', variant: 'num', action: () => calc.handleDigit('9') },
    { label: '×', variant: 'op', opValue: '×', action: () => calc.handleOperator('×') },

    { label: '4', variant: 'num', action: () => calc.handleDigit('4') },
    { label: '5', variant: 'num', action: () => calc.handleDigit('5') },
    { label: '6', variant: 'num', action: () => calc.handleDigit('6') },
    { label: '−', variant: 'op', opValue: '−', action: () => calc.handleOperator('−') },

    { label: '1', variant: 'num', action: () => calc.handleDigit('1') },
    { label: '2', variant: 'num', action: () => calc.handleDigit('2') },
    { label: '3', variant: 'num', action: () => calc.handleDigit('3') },
    { label: '+', variant: 'op', opValue: '+', action: () => calc.handleOperator('+') },

    { label: '0', variant: 'num', wide: true, action: () => calc.handleDigit('0') },
    { label: '.', variant: 'num', action: calc.handleDot },
    { label: '=', variant: 'eq', action: calc.handleEquals },
  ];

  return (
    <div className={styles.page}>
      <div className={styles.blob1} />
      <div className={styles.blob2} />

      <div className={`${styles.wrapper} ${showHistory ? styles.withHistory : ''}`}>
        {/* ── Main calculator card ── */}
        <div className={styles.card}>
          <div className={styles.cardGlow} />

          {/* Toolbar */}
          <div className={styles.toolbar}>
            <h1 className={styles.title}>CALCULATOR</h1>
            <div className={styles.toolbarRight}>
              <button
                className={`${styles.toolBtn} ${showSci ? styles.toolBtnActive : ''}`}
                onClick={() => setShowSci(v => !v)}
                title="Toggle scientific"
              >
                𝑓(𝑥)
              </button>
              <button
                className={`${styles.toolBtn} ${showHistory ? styles.toolBtnActive : ''}`}
                onClick={() => setShowHistory(v => !v)}
                title="Toggle history"
              >
                {calc.history.length > 0 && (
                  <span className={styles.badge}>{calc.history.length > 9 ? '9+' : calc.history.length}</span>
                )}
                📋
              </button>
            </div>
          </div>

          {/* Display */}
          <Display
            expression={calc.expression}
            current={calc.current}
            shake={calc.shake}
          />

          {/* Scientific buttons */}
          {showSci && (
            <div className={styles.sciGrid}>
              {sciButtons.map((btn, i) => (
                <Button
                  key={i}
                  label={btn.label}
                  variant={btn.variant}
                  active={btn.opValue ? calc.activeOperator === btn.opValue : false}
                  onClick={btn.action}
                />
              ))}
            </div>
          )}

          {/* Numpad */}
          <div className={styles.numGrid}>
            {numButtons.map((btn, i) => (
              <Button
                key={i}
                label={btn.label}
                variant={btn.variant}
                wide={btn.wide}
                active={btn.opValue ? calc.activeOperator === btn.opValue : false}
                onClick={btn.action}
              />
            ))}
          </div>

          <p className={styles.hint}>⌨ Keyboard supported · ^ for power</p>
        </div>

        {/* ── History panel ── */}
        {showHistory && (
          <History
            entries={calc.history}
            onRecall={(r) => { calc.recallHistory(r); }}
            onClear={calc.clearHistory}
            onClose={() => setShowHistory(false)}
          />
        )}
      </div>
    </div>
  );
}
