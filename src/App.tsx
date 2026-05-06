import { useState, useMemo } from 'react';
import { Calculator, Printer, CheckCircle2, AlertCircle, Info, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';
import { 
  STAKES_FWD, 
  STAKES_RET, 
  TP_STAKES, 
  NEG_STAKES, 
  SurveyState
} from './types';

export default function App() {
  const [initGH, setInitGH] = useState<number>(10.000);
  const [precision, setPrecision] = useState<number>(3);
  
  const [fwdData, setFwdData] = useState<SurveyState>(() => {
    const state: SurveyState = {};
    STAKES_FWD.forEach(s => state[s] = { bs: '', fsTP: '', fsIP: '', ih: null, gh: null });
    return state;
  });

  const [retData, setRetData] = useState<SurveyState>(() => {
    const state: SurveyState = {};
    STAKES_RET.forEach(s => state[s] = { bs: '', fsTP: '', fsIP: '', ih: null, gh: null });
    return state;
  });

  const handleReset = () => {
    const fwdState: SurveyState = {};
    STAKES_FWD.forEach(s => fwdState[s] = { bs: '', fsTP: '', fsIP: '', ih: null, gh: null });
    setFwdData(fwdState);

    const retState: SurveyState = {};
    STAKES_RET.forEach(s => retState[s] = { bs: '', fsTP: '', fsIP: '', ih: null, gh: null });
    setRetData(retState);
    
    setInitGH(10.000);
    setPrecision(3);
  };

  const handleInputChange = (dir: 'fwd' | 'ret', stake: number, type: 'bs' | 'fsTP' | 'fsIP', value: string) => {
    const setter = dir === 'fwd' ? setFwdData : setRetData;
    setter(prev => ({
      ...prev,
      [stake]: { ...prev[stake], [type]: value }
    }));
  };

  const calculatedFwd = useMemo(() => {
    const results: SurveyState = JSON.parse(JSON.stringify(fwdData));
    let currentIH: number | null = null;
    
    STAKES_FWD.forEach((stake) => {
      // 1. Set initial GH for the start point
      if (stake === 0) results[0].gh = initGH;

      // 2. Calculate GH if FS exists (using current IH from previous setup)
      const fsTPVal = parseFloat(results[stake].fsTP);
      const fsIPVal = parseFloat(results[stake].fsIP);
      const fsVal = !isNaN(fsTPVal) ? fsTPVal : (!isNaN(fsIPVal) ? fsIPVal : NaN);

      if (!isNaN(fsVal) && currentIH !== null) {
        let actualFS = fsVal;
        if (NEG_STAKES.includes(stake)) actualFS = -fsVal;
        results[stake].gh = currentIH - actualFS;
      }

      // 3. Calculate IH if BS exists (at current GH)
      // This handles TPs where GH is first found via FS, then IH via BS
      const bsVal = parseFloat(results[stake].bs);
      if (!isNaN(bsVal) && results[stake].gh !== null) {
        currentIH = (results[stake].gh || 0) + bsVal;
        results[stake].ih = currentIH;
      }
    });
    return results;
  }, [fwdData, initGH]);

  const calculatedRet = useMemo(() => {
    const results: SurveyState = JSON.parse(JSON.stringify(retData));
    let currentIH: number | null = null;
    const startGH = calculatedFwd[10].gh;
    
    STAKES_RET.forEach((stake) => {
      // 1. Set initial GH for the start point of return survey
      if (stake === 10) results[10].gh = startGH;

      // 2. Calculate GH if FS exists
      const fsTPVal = parseFloat(results[stake].fsTP);
      const fsIPVal = parseFloat(results[stake].fsIP);
      const fsVal = !isNaN(fsTPVal) ? fsTPVal : (!isNaN(fsIPVal) ? fsIPVal : NaN);

      if (!isNaN(fsVal) && currentIH !== null) {
        let actualFS = fsVal;
        if (NEG_STAKES.includes(stake)) actualFS = -fsVal;
        results[stake].gh = currentIH - actualFS;
      }

      // 3. Calculate IH if BS exists
      const bsVal = parseFloat(results[stake].bs);
      if (!isNaN(bsVal) && results[stake].gh !== null) {
        currentIH = (results[stake].gh || 0) + bsVal;
        results[stake].ih = currentIH;
      }
    });
    return results;
  }, [retData, calculatedFwd]);

  const closureError = calculatedRet[0].gh !== null ? calculatedRet[0].gh - initGH : null;

  return (
    <div className="min-h-screen bg-[#fcfcfc] p-4 md:p-8 font-sans text-slate-800">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-indigo-900 flex items-center justify-center gap-2">
            <Calculator className="w-8 h-8" />
            레벨측량 야장기입 (왕복)
          </h1>
          <p className="text-slate-500 text-sm">Level Survey Field Book (Round-trip)</p>
        </header>

        {/* Config Section */}
        <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-wrap justify-center gap-8 print:hidden">
          <div className="space-y-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">초기 지반고 (GH₀)</label>
            <div className="flex gap-2">
              <div className="relative">
                <input 
                  type="number" 
                  step="0.001"
                  value={initGH}
                  onChange={(e) => setInitGH(parseFloat(e.target.value) || 0)}
                  className="w-32 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-mono"
                />
                <span className="absolute right-3 top-2 text-slate-400 text-sm">m</span>
              </div>
              <button
                onClick={handleReset}
                className="px-3 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors flex items-center justify-center gap-1 text-xs font-semibold"
                title="데이터 초기화"
              >
                <RotateCcw className="w-4 h-4" />
                초기화
              </button>
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">소수점 자리수 (Rounding)</label>
            <select 
              value={precision}
              onChange={(e) => setPrecision(parseInt(e.target.value))}
              className="w-32 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all font-mono"
            >
              <option value={1}>1자리 (0.1)</option>
              <option value={2}>2자리 (0.01)</option>
              <option value={3}>3자리 (0.001)</option>
              <option value={4}>4자리 (0.0001)</option>
              <option value={5}>5자리 (0.00001)</option>
            </select>
          </div>
          <div className="flex items-end">
            <button 
              onClick={() => window.print()}
              className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors shadow-md shadow-indigo-200"
            >
              <Printer className="w-4 h-4" />
              야장 인쇄하기
            </button>
          </div>
        </section>

        {/* Survey Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SurveyTable 
            title="가측 (Forward: 0 → 10)" 
            stakes={STAKES_FWD} 
            data={calculatedFwd} 
            onInputChange={(stake, type, val) => handleInputChange('fwd', stake, type, val)}
            precision={precision}
          />
          <SurveyTable 
            title="귀측 (Return: 10 → 0)" 
            stakes={STAKES_RET} 
            data={calculatedRet} 
            onInputChange={(stake, type, val) => handleInputChange('ret', stake, type, val)}
            precision={precision}
          />
        </div>

        {/* Closure Result */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-6 rounded-2xl border text-center space-y-2 ${
            closureError === null 
              ? 'bg-slate-50 border-slate-200' 
              : 'bg-indigo-50 border-indigo-200 text-indigo-900'
          }`}
        >
          <div className="flex items-center justify-center gap-2 text-xl font-bold">
            {closureError === null ? (
              <Info className="w-6 h-6 text-slate-400" />
            ) : (
              <Calculator className="w-6 h-6 text-indigo-600" />
            )}
            {closureError === null ? '데이터 입력 대기 중...' : `폐합오차: ${closureError.toFixed(precision + 1)} m`}
          </div>
        </motion.section>

        {/* Summary Table */}
        <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 space-y-6">
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            최종 결과 요약 (평균 지반고)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="p-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">측점</th>
                  <th className="p-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">가측 GH (m)</th>
                  <th className="p-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">귀측 GH (m)</th>
                  <th className="p-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">평균 GH (m)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {Array.from({ length: 11 }).map((_, i) => {
                  const fG = calculatedFwd[i].gh;
                  const rG = calculatedRet[i].gh;
                  const avg = (fG !== null && rG !== null) ? (fG + rG) / 2 : null;
                  return (
                    <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 font-medium text-slate-600">{i}</td>
                      <td className="p-4 text-right font-mono text-slate-500">{fG?.toFixed(precision) || '-'}</td>
                      <td className="p-4 text-right font-mono text-slate-500">{rG?.toFixed(precision) || '-'}</td>
                      <td className="p-4 text-right font-mono font-bold text-indigo-600">{avg?.toFixed(precision) || '-'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

      </div>
    </div>
  );
}

interface SurveyTableProps {
  title: string;
  stakes: number[];
  data: SurveyState;
  onInputChange: (stake: number, type: 'bs' | 'fsTP' | 'fsIP', val: string) => void;
  precision: number;
}

function SurveyTable({ title, stakes, data, onInputChange, precision }: SurveyTableProps) {
  const step = (1 / Math.pow(10, precision)).toFixed(precision);
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
      <div className="bg-indigo-900 p-4">
        <h2 className="text-white font-bold text-lg">{title}</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse table-fixed min-w-[600px]">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="w-[10%] p-2 text-[10px] md:text-xs font-semibold text-slate-500 uppercase">측점</th>
              <th className="p-2 text-[10px] md:text-xs font-semibold text-slate-500 uppercase">후시(BS)</th>
              <th className="p-2 text-[10px] md:text-xs font-semibold text-slate-500 uppercase">전시(이기점)</th>
              <th className="p-2 text-[10px] md:text-xs font-semibold text-slate-500 uppercase">전시(중간점)</th>
              <th className="p-2 text-[10px] md:text-xs font-semibold text-slate-500 uppercase">기계고(IH)</th>
              <th className="p-2 text-[10px] md:text-xs font-semibold text-slate-500 uppercase">지반고(GH)</th>
              <th className="w-[15%] p-2 text-[10px] md:text-xs font-semibold text-slate-500 uppercase">비고</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {stakes.map((s) => {
              const isTP = TP_STAKES.includes(s);
              const isNeg = NEG_STAKES.includes(s);
              
              return (
                <tr key={s} className={`
                  ${isTP ? 'bg-indigo-50/30' : isNeg ? 'bg-amber-50/30' : ''}
                  hover:bg-slate-50 transition-colors
                `}>
                  <td className="p-2 text-center font-medium text-slate-600 truncate">{s}</td>
                  <td className="p-2">
                    <input 
                      type="number" 
                      step={step}
                      value={data[s].bs}
                      onChange={(e) => onInputChange(s, 'bs', e.target.value)}
                      className="w-full bg-white/80 border border-slate-200 text-center font-mono focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none rounded-md p-1 md:p-1.5 transition-all shadow-sm text-xs md:text-sm"
                    />
                  </td>
                  <td className="p-2">
                    <div className="flex items-center justify-center gap-1">
                      {isNeg && <span className="text-rose-600 font-bold text-xs">−</span>}
                      <input 
                        type="number" 
                        step={step}
                        value={data[s].fsTP}
                        onChange={(e) => onInputChange(s, 'fsTP', e.target.value)}
                        className="w-full bg-white/80 border border-slate-200 text-center font-mono focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none rounded-md p-1 md:p-1.5 transition-all shadow-sm text-xs md:text-sm"
                      />
                    </div>
                  </td>
                  <td className="p-2">
                    <div className="flex items-center justify-center gap-1">
                      {isNeg && <span className="text-rose-600 font-bold text-xs">−</span>}
                      <input 
                        type="number" 
                        step={step}
                        value={data[s].fsIP}
                        onChange={(e) => onInputChange(s, 'fsIP', e.target.value)}
                        className="w-full bg-white/80 border border-slate-200 text-center font-mono focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none rounded-md p-1 md:p-1.5 transition-all shadow-sm text-xs md:text-sm"
                      />
                    </div>
                  </td>
                  <td className="p-2 text-center font-mono text-slate-500 text-sm">
                    {data[s].ih?.toFixed(precision) || '-'}
                  </td>
                  <td className="p-2 text-center font-mono font-semibold text-slate-700 text-sm">
                    {data[s].gh?.toFixed(precision) || '-'}
                  </td>
                  <td className="p-2 text-center text-[10px] text-slate-400 font-medium">
                    {isTP ? '이기점(TP)' : isNeg ? '중간점(-)' : '중간점(IP)'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
