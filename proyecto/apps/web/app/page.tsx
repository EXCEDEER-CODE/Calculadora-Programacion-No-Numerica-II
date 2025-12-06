"use client";
import React, { useEffect, useState, useRef } from 'react';

export default function CalculatorPage() {
  const [expr, setExpr] = useState('');
  const [result, setResult] = useState('0');
  const [history, setHistory] = useState([]);
  const inputRef = useRef(null);

  useEffect(() => {
    // focus for keyboard input
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKey = (e) => {
      const key = e.key;
      if ((/^[0-9()+\-*/.%]$/).test(key)) {
        e.preventDefault();
        appendToExpr(key);
      } else if (key === 'Enter') {
        e.preventDefault();
        computeResult();
      } else if (key === 'Backspace') {
        e.preventDefault();
        backspace();
      } else if (key === 'Escape') {
        e.preventDefault();
        clearAll();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [expr]);

  const appendToExpr = (v) => {
    // avoid two operators in a row (except minus for negative numbers)
    const last = expr.slice(-1);
    const operators = ['+', '-', '*', '/', '%', '.'];
    if (operators.includes(v) && operators.includes(last) && !(v === '-' && last !== '-')) {
      // replace last operator (except allow minus after operator to start negative)
      setExpr((s) => s.slice(0, -1) + v);
      return;
    }
    setExpr((s) => s + v);
  };

  const backspace = () => setExpr((s) => s.slice(0, -1));
  const clearAll = () => {
    setExpr('');
    setResult('0');
  };

  const safeEvaluate = (input) => {
    // allow only digits, operators and parentheses, dot and whitespace
    if (!/^[0-9()+\-*/.%\s]*$/.test(input)) throw new Error('Caracteres inválidos');

    // replace percentage: e.g. 50% -> (50/100)
    const withPercent = input.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');

    // guard against accidental leading zeros and repeated operators already handled
    // eslint-disable-next-line no-new-func
    const fn = new Function('return ' + withPercent);
    return fn();
  };

  const computeResult = () => {
    try {
      const r = safeEvaluate(expr || '0');
      const rStr = Number.isFinite(r) ? String(r) : 'Error';
      setResult(rStr);
      setHistory((h) => [{ expr: expr || '0', result: rStr, id: Date.now() }, ...h].slice(0, 10));
    } catch (err) {
      setResult('Error');
    }
  };

  const press = (v) => {
    if (v === 'C') return clearAll();
    if (v === '⌫') return backspace();
    if (v === '=') return computeResult();
    appendToExpr(v);
  };

  const buttons = [
    ['7', '8', '9', '/'],
    ['4', '5', '6', '*'],
    ['1', '2', '3', '-'],
    ['0', '.', '%', '+'],
  ];

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white/80 backdrop-blur-md rounded-3xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-semibold">Calculadora</h1>
            <div className="text-sm text-gray-500">Next.js · Tailwind</div>
          </div>

          <div className="rounded-xl bg-gray-900 text-white p-4 mb-4">
            <div className="text-sm text-gray-400 truncate">{expr || '0'}</div>
            <div className="text-right text-3xl font-mono mt-2">{result}</div>
          </div>

          <div className="grid grid-cols-4 gap-3 mb-3">
            <button onClick={() => press('C')} className="col-span-2 py-3 rounded-lg bg-red-100 text-red-700 font-semibold">C</button>
            <button onClick={() => press('⌫')} className="py-3 rounded-lg bg-yellow-100 text-yellow-800">⌫</button>
            <button onClick={() => press('=')} className="py-3 rounded-lg bg-green-600 text-white font-bold">=</button>
          </div>

          <div className="grid grid-cols-4 gap-3">
            {buttons.flat().map((b) => (
              <button
                key={b}
                onClick={() => press(b)}
                className={`py-4 rounded-lg text-lg font-medium ${/\d|\./.test(b) ? 'bg-gray-100' : 'bg-blue-50 text-blue-800'}`}>
                {b}
              </button>
            ))}
          </div>

          <div className="mt-4">
            <input
              ref={inputRef}
              aria-label="Expresión"
              className="w-full border rounded-md p-2 text-sm"
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              placeholder="Escribe una expresión y presiona Enter"
            />
          </div>

          <div className="mt-4">
            <h2 className="text-sm font-semibold mb-2">Historial (últimos 10)</h2>
            <ul className="max-h-40 overflow-auto space-y-2">
              {history.length === 0 && <li className="text-sm text-gray-500">Sin historial</li>}
              {history.map((h) => (
                <li key={h.id} className="flex items-center justify-between bg-gray-50 p-2 rounded-lg border">
                  <div className="text-sm">{h.expr}</div>
                  <div className="text-sm font-mono">{h.result}</div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 text-xs text-gray-500">
            Tip: usa el teclado (números, operadores, Enter para calcular, Backspace para borrar, Esc para limpiar).
          </div>
        </div>
      </div>
    </main>
  );
}
