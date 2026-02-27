import React, { useState, useEffect, useCallback } from 'react';
import { History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Operator = '+' | '-' | '*' | '/' | null;

interface CalculatorState {
  displayValue: string;
  previousValue: string | null;
  operator: Operator;
  waitingForSecondOperand: boolean;
  history: string[];
}

// UI Components
const Button = ({ 
    children, 
    onClick, 
    className = "", 
    variant = "default" 
}: { 
    children: React.ReactNode; 
    onClick: () => void; 
    className?: string;
    variant?: "default" | "operator" | "function" | "zero";
}) => {
    const baseStyles = "h-16 w-16 rounded-full flex items-center justify-center text-2xl font-medium transition-all active:scale-95 select-none cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-amber-500";
    const variants = {
        default: "bg-zinc-800 text-white hover:bg-zinc-700",
        operator: "bg-amber-500 text-white hover:bg-amber-400",
        function: "bg-zinc-300 text-zinc-900 hover:bg-zinc-200 font-semibold",
        zero: "bg-zinc-800 text-white hover:bg-zinc-700 col-span-2 w-full justify-start pl-7" // Spans 2 columns
    };

    return (
        <motion.button
          whileTap={{ scale: 0.95 }}
          className={`${baseStyles} ${variants[variant]} ${className}`}
          onClick={onClick}
        >
            {children}
        </motion.button>
    );
};

const Calculator: React.FC = () => {
  const [state, setState] = useState<CalculatorState>({
    displayValue: '0',
    previousValue: null,
    operator: null,
    waitingForSecondOperand: false,
    history: [],
  });

  const [showHistory, setShowHistory] = useState(false);

  const inputDigit = (digit: string) => {
    const { displayValue, waitingForSecondOperand } = state;

    if (waitingForSecondOperand) {
      setState({
        ...state,
        displayValue: digit,
        waitingForSecondOperand: false,
      });
    } else {
      setState({
        ...state,
        displayValue: displayValue === '0' ? digit : displayValue + digit,
      });
    }
  };

  const inputDecimal = () => {
    const { displayValue, waitingForSecondOperand } = state;

    if (waitingForSecondOperand) {
      setState({
        ...state,
        displayValue: '0.',
        waitingForSecondOperand: false,
      });
      return;
    }

    if (!displayValue.includes('.')) {
      setState({
        ...state,
        displayValue: displayValue + '.',
      });
    }
  };

  const clearDisplay = () => {
    setState({
      ...state,
      displayValue: '0',
      previousValue: null,
      operator: null,
      waitingForSecondOperand: false,
    });
  };

  const toggleSign = () => {
    const { displayValue } = state;
    const newValue = parseFloat(displayValue) * -1;
    setState({
      ...state,
      displayValue: String(newValue),
    });
  };

  const inputPercent = () => {
    const { displayValue } = state;
    const currentValue = parseFloat(displayValue);
    if (currentValue === 0) return;
    const newValue = parseFloat(displayValue) / 100;
    setState({
      ...state,
      displayValue: String(newValue),
    });
  };

  const calculate = (first: number, second: number, op: Operator): number => {
      switch(op) {
          case '+': return first + second;
          case '-': return first - second;
          case '*': return first * second;
          case '/': return first / second;
          default: return second;
      }
  }

  const performOperation = (nextOperator: Operator) => {
    const { displayValue, operator, previousValue } = state;
    const inputValue = parseFloat(displayValue);

    if (previousValue == null) {
      setState({
        ...state,
        previousValue: displayValue,
        waitingForSecondOperand: true,
        operator: nextOperator,
      });
    } else if (operator) {
      const currentValue = parseFloat(previousValue || '0');
      const newValue = calculate(currentValue, inputValue, operator);

      setState({
        ...state,
        displayValue: String(newValue),
        previousValue: String(newValue),
        waitingForSecondOperand: true,
        operator: nextOperator,
        history: [...state.history, `${previousValue} ${operator} ${displayValue} = ${newValue}`].slice(-5), // Keep last 5
      });
    } else {
         setState({
            ...state,
            operator: nextOperator,
            waitingForSecondOperand: true,
            previousValue: displayValue
        });
    }
  };

  const handleEquals = () => {
      const { displayValue, operator, previousValue } = state;
      if (!operator || previousValue == null) return;
      
      const inputValue = parseFloat(displayValue);
      const firstValue = parseFloat(previousValue);
      const newValue = calculate(firstValue, inputValue, operator);
      
      setState({
          ...state,
          displayValue: String(newValue),
          previousValue: null,
          operator: null,
          waitingForSecondOperand: true,
           history: [...state.history, `${previousValue} ${operator} ${displayValue} = ${newValue}`].slice(-5),
      });
  }

  const handleBackspace = () => {
      const { displayValue } = state;
      if (displayValue.length === 1) {
          setState({...state, displayValue: '0'});
      } else {
          setState({...state, displayValue: displayValue.slice(0, -1)});
      }
  }

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    const { key } = event;

    if (/\d/.test(key)) {
      event.preventDefault();
      inputDigit(key);
    } else if (key === '.') {
      event.preventDefault();
      inputDecimal();
    } else if (key === 'Backspace') {
      event.preventDefault();
      handleBackspace();
    } else if (key === 'Enter' || key === '=') {
      event.preventDefault();
      handleEquals();
    } else if (key === 'Escape') {
        event.preventDefault();
        clearDisplay();
    } else if (key === '+' || key === '-' || key === '*' || key === '/') {
      event.preventDefault();
      performOperation(key as Operator);
    }
  }, [state]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-sm bg-black rounded-[2.5rem] p-6 shadow-2xl border border-zinc-800 relative overflow-hidden">
        
        {/* History Toggle */}
        <button 
            onClick={() => setShowHistory(!showHistory)}
            className="absolute top-6 left-6 text-zinc-500 hover:text-white transition-colors outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-full p-1"
            aria-label="History"
        >
            <History size={20} />
        </button>

        {/* Display */}
        <div className="mt-12 mb-6 flex flex-col items-end justify-end h-32 px-2">
            <AnimatePresence mode='popLayout'>
                {state.previousValue && state.operator && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="text-zinc-500 text-xl mb-1 font-mono"
                    >
                        {state.previousValue} {state.operator}
                    </motion.div>
                )}
            </AnimatePresence>
            <motion.div 
                key={state.displayValue}
                initial={{ scale: 0.95, opacity: 0.5 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-6xl font-light text-white tracking-tight break-all text-right w-full"
            >
                {state.displayValue}
            </motion.div>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-4 gap-3">
            <Button variant="function" onClick={clearDisplay}>{state.displayValue !== '0' ? 'C' : 'AC'}</Button>
            <Button variant="function" onClick={toggleSign}>+/-</Button>
            <Button variant="function" onClick={inputPercent}>%</Button>
            <Button variant="operator" onClick={() => performOperation('/')}>÷</Button>

            <Button onClick={() => inputDigit('7')}>7</Button>
            <Button onClick={() => inputDigit('8')}>8</Button>
            <Button onClick={() => inputDigit('9')}>9</Button>
            <Button variant="operator" onClick={() => performOperation('*')}>×</Button>

            <Button onClick={() => inputDigit('4')}>4</Button>
            <Button onClick={() => inputDigit('5')}>5</Button>
            <Button onClick={() => inputDigit('6')}>6</Button>
            <Button variant="operator" onClick={() => performOperation('-')}>−</Button>

            <Button onClick={() => inputDigit('1')}>1</Button>
            <Button onClick={() => inputDigit('2')}>2</Button>
            <Button onClick={() => inputDigit('3')}>3</Button>
            <Button variant="operator" onClick={() => performOperation('+')}>+</Button>

            <Button variant="zero" onClick={() => inputDigit('0')}>0</Button>
            <Button onClick={inputDecimal}>.</Button>
            <Button variant="operator" onClick={handleEquals}>=</Button>
        </div>

        {/* History Overlay */}
        <AnimatePresence>
            {showHistory && (
                <motion.div 
                    initial={{ opacity: 0, y: '100%' }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: '100%' }}
                    className="absolute inset-0 bg-zinc-900/95 backdrop-blur-md z-10 p-6 flex flex-col"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-white text-lg font-medium">History</h3>
                        <button onClick={() => setShowHistory(false)} className="text-zinc-400 hover:text-white">Close</button>
                    </div>
                    <div className="flex-1 overflow-y-auto space-y-4">
                        {state.history.length === 0 ? (
                            <p className="text-zinc-500 text-center mt-10">No history yet</p>
                        ) : (
                            state.history.map((item, index) => (
                                <div key={index} className="text-right border-b border-zinc-800 pb-2">
                                    <div className="text-zinc-400 text-sm">{item.split('=')[0]}</div>
                                    <div className="text-white text-xl">{item.split('=')[1]}</div>
                                </div>
                            ))
                        )}
                    </div>
                    <button 
                        onClick={() => setState({...state, history: []})}
                        className="mt-4 w-full py-3 bg-zinc-800 text-zinc-400 rounded-xl hover:bg-zinc-700 hover:text-white transition-colors"
                    >
                        Clear History
                    </button>
                </motion.div>
            )}
        </AnimatePresence>

      </div>
    </div>
  );
};

export default Calculator;
