import React, { useState, useCallback, useEffect } from 'react';
import { ButtonType, CalculationHistory } from './types';
import Button from './components/Button';
import Display from './components/Display';
import { solveMathWithGemini } from './services/geminiService';

// Icons
const IconHistory = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const IconAI = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
  </svg>
);

const IconBackspace = () => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-7 h-7">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75L14.25 12m0 0l2.25 2.25M14.25 12l2.25-2.25M14.25 12L12 14.25m-2.58 4.92l-6.375-6.375a1.125 1.125 0 010-1.59L9.42 4.83c.211-.211.498-.33.796-.33H19.5a2.25 2.25 0 012.25 2.25v10.5a2.25 2.25 0 01-2.25 2.25h-9.284c-.298 0-.585-.119-.796-.33z" />
  </svg>
);

function App() {
  const [currentValue, setCurrentValue] = useState<string>('0');
  const [previousValue, setPreviousValue] = useState<string>('');
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForNewValue, setWaitingForNewValue] = useState<boolean>(false);
  const [history, setHistory] = useState<CalculationHistory[]>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  
  // AI Mode State
  const [isAiMode, setIsAiMode] = useState<boolean>(false);
  const [aiQuery, setAiQuery] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleNumber = useCallback((num: string) => {
    if (isAiMode) {
      setAiQuery(prev => prev + num);
      return;
    }

    if (waitingForNewValue) {
      setCurrentValue(num);
      setWaitingForNewValue(false);
    } else {
      setCurrentValue(prev => (prev === '0' ? num : prev + num));
    }
  }, [waitingForNewValue, isAiMode]);

  const handleDecimal = useCallback(() => {
    if (isAiMode) {
      setAiQuery(prev => prev + ".");
      return;
    }
    if (waitingForNewValue) {
      setCurrentValue('0.');
      setWaitingForNewValue(false);
      return;
    }
    if (!currentValue.includes('.')) {
      setCurrentValue(prev => prev + '.');
    }
  }, [currentValue, waitingForNewValue, isAiMode]);

  const handleOperator = useCallback((op: string) => {
    if (isAiMode) {
      let symbol = op;
      if (op === 'x') symbol = '*';
      if (op === '÷') symbol = '/';
      setAiQuery(prev => prev + " " + symbol + " ");
      return;
    }

    if (operator && !waitingForNewValue) {
      // Calculate pending operation first
      const result = calculate(previousValue, currentValue, operator);
      setCurrentValue(String(result));
      setPreviousValue(String(result));
    } else {
      setPreviousValue(currentValue);
    }
    
    setOperator(op);
    setWaitingForNewValue(true);
  }, [operator, waitingForNewValue, currentValue, previousValue, isAiMode]);

  const calculate = (a: string, b: string, op: string): number => {
    const num1 = parseFloat(a);
    const num2 = parseFloat(b);
    switch (op) {
      case '+': return num1 + num2;
      case '-': return num1 - num2;
      case 'x': return num1 * num2;
      case '÷': return num1 / num2;
      default: return num2;
    }
  };

  const handleEquals = useCallback(async () => {
    if (isAiMode) {
      if (!aiQuery) return;
      setIsProcessing(true);
      setCurrentValue("Pensando...");
      const result = await solveMathWithGemini(aiQuery);
      
      setCurrentValue(result);
      setHistory(prev => [{
        expression: aiQuery,
        result: result,
        isAi: true,
        timestamp: Date.now()
      }, ...prev]);
      
      setAiQuery('');
      setIsProcessing(false);
      return;
    }

    if (!operator || !previousValue) return;

    const result = calculate(previousValue, currentValue, operator);
    
    // Format check to avoid long decimals
    const formattedResult = parseFloat(result.toFixed(8)).toString();

    setHistory(prev => [{
      expression: `${previousValue} ${operator} ${currentValue}`,
      result: formattedResult,
      isAi: false,
      timestamp: Date.now()
    }, ...prev]);

    setCurrentValue(formattedResult);
    setPreviousValue('');
    setOperator(null);
    setWaitingForNewValue(true);
  }, [currentValue, previousValue, operator, isAiMode, aiQuery]);

  const handleClear = useCallback(() => {
    if (isAiMode) {
      setAiQuery('');
      setCurrentValue('Pergunta AI');
      return;
    }
    setCurrentValue('0');
    setPreviousValue('');
    setOperator(null);
    setWaitingForNewValue(false);
  }, [isAiMode]);

  const toggleSign = useCallback(() => {
    if (isAiMode) return;
    setCurrentValue(prev => (parseFloat(prev) * -1).toString());
  }, [isAiMode]);

  const handlePercent = useCallback(() => {
    if (isAiMode) {
       setAiQuery(prev => prev + "%");
       return;
    }
    setCurrentValue(prev => (parseFloat(prev) / 100).toString());
  }, [isAiMode]);

  const handleDelete = useCallback(() => {
    if (isAiMode) {
       setAiQuery(prev => prev.slice(0, -1));
       return;
    }
    setCurrentValue(prev => {
      if (prev.length === 1) return '0';
      return prev.slice(0, -1);
    });
  }, [isAiMode]);

  const toggleAiMode = () => {
    setIsAiMode(!isAiMode);
    if (!isAiMode) {
      setPreviousValue(currentValue); // Save current state
      setCurrentValue('Pergunta AI');
      setAiQuery('');
    } else {
      setCurrentValue('0'); // Reset or restore could be better, but resetting for safety
      setOperator(null);
    }
  };

  // --- Keyboard Support ---
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const { key } = event;
      if (/\d/.test(key)) handleNumber(key);
      if (key === '.') handleDecimal();
      if (key === '+' || key === '-') handleOperator(key);
      if (key === '*') handleOperator('x');
      if (key === '/') handleOperator('÷');
      if (key === 'Enter' || key === '=') handleEquals();
      if (key === 'Escape') handleClear();
      if (key === 'Backspace') handleDelete();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNumber, handleDecimal, handleOperator, handleEquals, handleClear, handleDelete]);

  return (
    <div className="min-h-screen w-full bg-black flex items-center justify-center sm:p-4 font-sans">
      {/* Phone Frame Container */}
      <div className="relative w-full h-[100dvh] sm:h-[850px] sm:w-[400px] sm:rounded-[3rem] bg-black sm:border-8 sm:border-neutral-800 overflow-hidden shadow-2xl flex flex-col">
        
        {/* Header / Status Bar Simulation */}
        <div className="absolute top-0 left-0 right-0 h-12 flex justify-between items-center px-6 z-10 pointer-events-none">
          <span className="text-white text-sm font-medium">{new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
          <div className="flex gap-1">
             <div className="w-4 h-4 bg-white rounded-full opacity-20"></div>
             <div className="w-4 h-4 bg-white rounded-full opacity-20"></div>
             <div className="w-6 h-3 border border-white rounded-sm opacity-40"></div>
          </div>
        </div>

        {/* Display Section */}
        <Display 
          value={isAiMode && aiQuery ? aiQuery : currentValue} 
          previousValue={previousValue} 
          operator={operator} 
          isAiMode={isAiMode}
        />

        {/* Controls Bar */}
        <div className="flex justify-between px-5 pb-2 z-20">
           <button 
             onClick={() => setShowHistory(!showHistory)}
             className="p-2 text-neutral-400 hover:text-white transition-colors"
           >
             <IconHistory />
           </button>
           
           <button 
             onClick={toggleAiMode}
             className={`p-2 transition-colors flex items-center gap-2 rounded-full px-4 ${isAiMode ? 'bg-purple-900/50 text-purple-400' : 'text-neutral-400 hover:text-white'}`}
           >
             <IconAI />
             {isAiMode && <span className="text-xs font-bold">ATIVADO</span>}
           </button>

           <button 
             onClick={handleDelete}
             className="p-2 text-neutral-400 hover:text-white transition-colors"
           >
             <IconBackspace />
           </button>
        </div>

        {/* Keypad Grid */}
        <div className="grid grid-cols-4 gap-3 px-4 pb-8 flex-shrink-0">
          {/* Row 1 */}
          <Button label={isAiMode ? "C" : "AC"} type={ButtonType.Function} onClick={handleClear} />
          <Button label="+/-" type={ButtonType.Function} onClick={toggleSign} />
          <Button label="%" type={ButtonType.Function} onClick={handlePercent} />
          <Button label="÷" type={ButtonType.Operator} onClick={handleOperator} active={operator === '÷'} />

          {/* Row 2 */}
          <Button label="7" type={ButtonType.Number} onClick={handleNumber} />
          <Button label="8" type={ButtonType.Number} onClick={handleNumber} />
          <Button label="9" type={ButtonType.Number} onClick={handleNumber} />
          <Button label="x" type={ButtonType.Operator} onClick={handleOperator} active={operator === 'x'} />

          {/* Row 3 */}
          <Button label="4" type={ButtonType.Number} onClick={handleNumber} />
          <Button label="5" type={ButtonType.Number} onClick={handleNumber} />
          <Button label="6" type={ButtonType.Number} onClick={handleNumber} />
          <Button label="-" type={ButtonType.Operator} onClick={handleOperator} active={operator === '-'} />

          {/* Row 4 */}
          <Button label="1" type={ButtonType.Number} onClick={handleNumber} />
          <Button label="2" type={ButtonType.Number} onClick={handleNumber} />
          <Button label="3" type={ButtonType.Number} onClick={handleNumber} />
          <Button label="+" type={ButtonType.Operator} onClick={handleOperator} active={operator === '+'} />

          {/* Row 5 */}
          <Button label="0" type={ButtonType.Number} onClick={handleNumber} doubleWidth />
          <Button label="." type={ButtonType.Number} onClick={handleDecimal} />
          <Button 
            label="=" 
            type={ButtonType.Operator} 
            onClick={handleEquals} 
            icon={isProcessing ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"/> : null}
          />
        </div>

        {/* History Overlay */}
        {showHistory && (
          <div className="absolute inset-0 bg-neutral-900/95 backdrop-blur-md z-30 flex flex-col p-6 animate-in slide-in-from-bottom duration-300">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white">Histórico</h2>
              <button 
                onClick={() => setShowHistory(false)}
                className="w-8 h-8 bg-neutral-700 rounded-full flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto no-scrollbar space-y-4">
               {history.length === 0 ? (
                 <div className="text-neutral-500 text-center mt-10">Nenhum cálculo recente.</div>
               ) : (
                 history.map((item, idx) => (
                   <div key={idx} className="flex flex-col items-end border-b border-neutral-800 pb-2">
                     <div className="text-neutral-400 text-sm mb-1 flex items-center gap-2">
                       {item.isAi && <span className="text-xs bg-purple-900 text-purple-300 px-1 rounded">AI</span>}
                       {item.expression}
                     </div>
                     <div 
                        className="text-white text-2xl font-light cursor-pointer active:text-orange-500"
                        onClick={() => {
                          setCurrentValue(item.result);
                          setShowHistory(false);
                        }}
                     >
                       = {item.result}
                     </div>
                   </div>
                 ))
               )}
            </div>
            <button 
              onClick={() => setHistory([])}
              className="mt-4 w-full py-3 bg-neutral-800 rounded-xl text-red-400 font-medium active:bg-neutral-700"
            >
              Limpar Histórico
            </button>
          </div>
        )}
        
        {/* AI Tip Overlay (Shows briefly when entering AI mode) */}
        {isAiMode && !aiQuery && !currentValue.includes('Pensando') && (
            <div className="absolute top-32 left-0 w-full px-6 text-center pointer-events-none">
                <p className="text-neutral-500 text-sm animate-pulse">Digite uma conta (ex: 100 USD em BRL) ou expressão complexa.</p>
            </div>
        )}
      </div>
    </div>
  );
}

export default App;