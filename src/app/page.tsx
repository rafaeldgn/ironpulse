"use client";

import { useState, useEffect } from "react";

interface WorkoutLog {
  id: number;
  exercise: string;
  weight: number;
  reps: number;
  rpe: number;
  estimated1RM: number;
  date: string;
}

interface NutritionLog {
  id: number;
  date: string;
  weight: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export default function IronPulseApp() {
  const [activeTab, setActiveTab] = useState<"training" | "nutrition">("training");

  // --- TRAINING STATE ---
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [exercise, setExercise] = useState("");
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");
  const [rpe, setRpe] = useState("");

  // --- SEARCH & FILTER STATE ---
  const [searchQuery, setSearchQuery] = useState("");
  const [filterHighIntensity, setFilterHighIntensity] = useState(false);

  // --- NUTRITION STATE ---
  const [nutritionLogs, setNutritionLogs] = useState<NutritionLog[]>([]);
  const [bodyWeight, setBodyWeight] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");

  // --- TARGETS VOOR DE PROGRESSIEBALKEN ---
  const TARGET_CALORIES = 3200;
  const TARGET_PROTEIN = 160;
  const TARGET_CARBS = 400;
  const TARGET_FAT = 80;

  // --- DATA LADEN BIJ OPSTARTEN ---
  useEffect(() => {
    const savedLogs = localStorage.getItem("ironpulse_training_logs");
    const savedNutrition = localStorage.getItem("ironpulse_nutrition_logs");

    if (savedLogs) {
      setLogs(JSON.parse(savedLogs));
    } else {
      setLogs([
        { id: 1, exercise: "Bench Press", weight: 120, reps: 5, rpe: 9.5, estimated1RM: 139, date: "2026-05-23" },
        { id: 2, exercise: "Squat", weight: 140, reps: 6, rpe: 9, estimated1RM: 171, date: "2026-05-22" }
      ]);
    }

    if (savedNutrition) {
      setNutritionLogs(JSON.parse(savedNutrition));
    } else {
      setNutritionLogs([
        { id: 1, date: "2026-05-23", weight: 73.5, calories: 3200, protein: 160, carbs: 400, fat: 80 },
        { id: 2, date: "2026-05-22", weight: 73.2, calories: 3150, protein: 155, carbs: 390, fat: 78 }
      ]);
    }
  }, []);

  // --- LIVE STATS BEREKENINGEN ---
  const benchLogs = logs.filter(l => l.exercise.toLowerCase().includes("bench"));
  const maxBench1RM = benchLogs.length > 0 ? Math.max(...benchLogs.map(l => l.estimated1RM)) : 0;
  const latestNutrition = nutritionLogs[0] || { weight: 0, calories: 0, protein: 0, carbs: 0, fat: 0 };

  // --- PERCENTAGES BEREKENEN ---
  const calPercent = Math.min(Math.round((latestNutrition.calories / TARGET_CALORIES) * 100), 100);
  const proteinPercent = Math.min(Math.round((latestNutrition.protein / TARGET_PROTEIN) * 100), 100);
  const carbsPercent = Math.min(Math.round((latestNutrition.carbs / TARGET_CARBS) * 100), 100);
  const fatPercent = Math.min(Math.round((latestNutrition.fat / TARGET_FAT) * 100), 100);

  // --- FILTER LOGICA ---
  const filteredLogs = logs.filter((log) => {
    const matchesSearch = log.exercise.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesIntensity = filterHighIntensity ? log.rpe >= 8 : true;
    return matchesSearch && matchesIntensity;
  });

  const calculate1RM = (w: number, r: number, rpeVal: number) => {
    const rir = 10 - rpeVal;
    const effectiveReps = r + rir;
    if (effectiveReps <= 1) return w;
    const estimated = w / (1.0278 - (0.0278 * effectiveReps));
    return Math.round(estimated);
  };

  // --- STAP 7: LOGS VERWIJDEREN LOGICA ---
  const deleteTrainingLog = (id: number) => {
    const updated = logs.filter(log => log.id !== id);
    setLogs(updated);
    localStorage.setItem("ironpulse_training_logs", JSON.stringify(updated));
  };

  const deleteNutritionLog = (id: number) => {
    const updated = nutritionLogs.filter(log => log.id !== id);
    setNutritionLogs(updated);
    localStorage.setItem("ironpulse_nutrition_logs", JSON.stringify(updated));
  };

  const handleTrainingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exercise || !weight || !reps || !rpe) return;
    const w = parseFloat(weight);
    const r = parseInt(reps);
    const rpeVal = parseFloat(rpe);
    const newLog: WorkoutLog = {
      id: Date.now(),
      exercise,
      weight: w,
      reps: r,
      rpe: rpeVal,
      estimated1RM: calculate1RM(w, r, rpeVal),
      date: new Date().toISOString().split('T')[0]
    };
    
    const updatedLogs = [newLog, ...logs];
    setLogs(updatedLogs);
    localStorage.setItem("ironpulse_training_logs", JSON.stringify(updatedLogs));

    setExercise(""); setWeight(""); setReps(""); setRpe("");
  };

  const handleNutritionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bodyWeight || !calories || !protein || !carbs || !fat) return;
    const newNutrition: NutritionLog = {
      id: Date.now(),
      date: new Date().toISOString().split('T')[0],
      weight: parseFloat(bodyWeight),
      calories: parseInt(calories),
      protein: parseInt(protein),
      carbs: parseInt(carbs),
      fat: parseInt(fat)
    };
    
    const updatedNutrition = [newNutrition, ...nutritionLogs];
    setNutritionLogs(updatedNutrition);
    localStorage.setItem("ironpulse_nutrition_logs", JSON.stringify(updatedNutrition));

    setBodyWeight(""); setCalories(""); setProtein(""); setCarbs(""); setFat("");
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 gap-6">
          <div>
            <h1 className="text-4xl font-black tracking-tighter bg-gradient-to-r from-red-500 to-orange-500 bg-clip-text text-transparent italic">
              IRONPULSE SHIELD
            </h1>
            <p className="text-slate-400 font-medium tracking-wide uppercase text-xs">Professioneel Performance & Data Platform</p>
          </div>
          
          <div className="flex bg-slate-900/50 border border-slate-800 p-1.5 rounded-2xl shadow-inner w-full md:w-auto">
            <button onClick={() => setActiveTab("training")} className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl text-xs font-black transition-all duration-300 ${activeTab === "training" ? "bg-red-600 text-white shadow-lg shadow-red-600/20" : "text-slate-500 hover:text-slate-300"}`}>
              🏋️‍♂️ TRAINING
            </button>
            <button onClick={() => setActiveTab("nutrition")} className={`flex-1 md:flex-none px-6 py-2.5 rounded-xl text-xs font-black transition-all duration-300 ${activeTab === "nutrition" ? "bg-red-600 text-white shadow-lg shadow-red-600/20" : "text-slate-500 hover:text-slate-300"}`}>
              🥑 VOEDING & GEWICHT
            </button>
          </div>
        </div>

        {/* AUTOMATISCHE KPI STATS BALK */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Est. Max Bench Press</p>
            <p className="text-2xl font-black text-red-500 mt-1">{maxBench1RM > 0 ? `${maxBench1RM} kg` : "N/A"}</p>
            <p className="text-[10px] text-slate-400 mt-1">Gebaseerd op hoogste log</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Actueel Gewicht</p>
            <p className="text-2xl font-black text-slate-100 mt-1">{latestNutrition.weight > 0 ? `${latestNutrition.weight} kg` : "N/A"}</p>
            <p className="text-[10px] text-slate-400 mt-1">Laatst geregistreerd</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Energie-Inname</p>
            <p className="text-2xl font-black text-orange-400 mt-1">{latestNutrition.calories > 0 ? `${latestNutrition.calories} kcal` : "0 kcal"}</p>
            <p className="text-[10px] text-slate-400 mt-1">Doel: ~{TARGET_CALORIES} kcal</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Eiwit Status</p>
            <p className="text-2xl font-black text-blue-400 mt-1">{latestNutrition.protein > 0 ? `${latestNutrition.protein}g` : "0g"}</p>
            <p className="text-[10px] text-slate-400 mt-1">Target: {TARGET_PROTEIN}g</p>
          </div>
        </div>

        {activeTab === "training" ? (
          /* --- TRAINING SCREEN --- */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-6">
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-2xl">
                <h2 className="text-lg font-bold mb-4 text-slate-100 uppercase tracking-tight">Set Loggen</h2>
                <form onSubmit={handleTrainingSubmit} className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Oefening</label>
                    <input type="text" placeholder="Bijv. Bench Press" value={exercise} onChange={(e) => setExercise(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-red-500 outline-none transition"/>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Kilo (kg)</label>
                      <input type="number" placeholder="100" value={weight} onChange={(e) => setWeight(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2 py-3 text-sm text-center focus:border-red-500 outline-none transition"/>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Reps</label>
                      <input type="number" placeholder="5" value={reps} onChange={(e) => setReps(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2 py-3 text-sm text-center focus:border-red-500 outline-none transition"/>
                    </div>
                    <div>
                      <label className="text-[10px] font-black text-slate-500 uppercase ml-1">RPE (1-10)</label>
                      <input type="number" step="0.5" placeholder="9" value={rpe} onChange={(e) => setRpe(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2 py-3 text-sm text-center focus:border-red-500 outline-none transition"/>
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white font-black py-4 rounded-xl transition-all shadow-lg shadow-red-600/10 uppercase tracking-widest text-xs">Set Opslaan</button>
                </form>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-4">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">RPE Referentiemodel</h3>
                <div className="space-y-3">
                  <div className="bg-slate-950 p-3 rounded-xl border-l-4 border-red-500"><div className="flex justify-between items-center mb-1"><span className="text-[10px] font-black bg-red-500/10 text-red-400 px-2 py-0.5 rounded uppercase">6.5 - 10</span><span className="text-[10px] font-black text-red-500 uppercase tracking-tighter">Hoge Intensiteit</span></div><p className="text-[11px] text-slate-400 leading-relaxed">0 tot 3 Reps in Reserve (RIR). Absolute krachtontwikkeling.</p></div>
                  <div className="bg-slate-950 p-3 rounded-xl border-l-4 border-orange-500"><div className="flex justify-between items-center mb-1"><span className="text-[10px] font-black bg-orange-500/10 text-orange-400 px-2 py-0.5 rounded uppercase">3.5 - 6</span><span className="text-[10px] font-black text-orange-400 uppercase tracking-tighter">Submaximale Intensiteit</span></div><p className="text-[11px] text-slate-400 leading-relaxed">4 tot 6 Reps in Reserve (RIR). Technische accumulatie.</p></div>
                  <div className="bg-slate-950 p-3 rounded-xl border-l-4 border-green-500"><div className="flex justify-between items-center mb-1"><span className="text-[10px] font-black bg-green-500/10 text-green-400 px-2 py-0.5 rounded uppercase">1.0 - 3</span><span className="text-[10px] font-black text-green-400 uppercase tracking-tighter">Lage Intensiteit</span></div><p className="text-[11px] text-slate-400 leading-relaxed">7 of meer Reps in Reserve (RIR). Conditionering & warm-up.</p></div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden h-fit space-y-4">
              {/* ZOEK & FILTER CONTROLS */}
              <div className="p-6 bg-slate-900/50 border-b border-slate-800 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                <div className="flex-1 w-full">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">Filter op Oefening</label>
                  <input type="text" placeholder="Typ om te zoeken..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs focus:border-red-500 outline-none transition"/>
                </div>
                <button onClick={() => setFilterHighIntensity(!filterHighIntensity)} className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-black transition-all border self-end whitespace-nowrap ${filterHighIntensity ? "bg-orange-500/10 border-orange-500 text-orange-400 shadow-md" : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"}`}>
                  {filterHighIntensity ? "🔥 Toon Alle Sets" : "🔥 Alleen Topsests (RPE 8+)"}
                </button>
              </div>

              <div className="overflow-x-auto"><table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-950 text-[10px] uppercase font-black text-slate-500 border-b border-slate-800 tracking-widest italic">
                  <tr><th className="px-6 py-4">Datum</th><th className="px-6 py-4">Oefening</th><th className="px-6 py-4 text-right">Kilo</th><th className="px-6 py-4 text-right">Reps</th><th className="px-6 py-4 text-right">RPE</th><th className="px-6 py-4 text-right text-orange-400">Est. 1RM</th><th className="px-6 py-4 text-center">Actie</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {filteredLogs.length > 0 ? (
                    filteredLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-800/20 transition-colors group"><td className="px-6 py-4 text-slate-600 font-mono text-xs">{log.date}</td><td className="px-6 py-4 font-bold text-slate-200 group-hover:text-red-400 transition-colors uppercase tracking-tight">{log.exercise}</td><td className="px-6 py-4 text-right font-black text-slate-100">{log.weight} kg</td><td className="px-6 py-4 text-right">{log.reps}</td><td className="px-6 py-4 text-right font-bold text-orange-500">@{log.rpe}</td><td className="px-6 py-4 text-right font-black text-red-500">{log.estimated1RM} kg</td><td className="px-6 py-4 text-center"><button onClick={() => deleteTrainingLog(log.id)} className="text-slate-600 hover:text-red-500 text-xs font-black transition-colors px-2 py-1 bg-slate-950 hover:bg-red-500/10 rounded-lg border border-slate-800 hover:border-red-500/20">✖</button></td></tr>
                    ))
                  ) : (
                    <tr><td colSpan={7} className="px-6 py-8 text-center text-xs text-slate-500 uppercase tracking-wider font-medium">Geen resultaten gevonden voor huidige filters</td></tr>
                  )}
                </tbody>
              </table></div>
            </div>
          </div>
        ) : (
          /* --- NUTRITION SCREEN --- */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-2xl h-fit">
              <h2 className="text-lg font-bold mb-4 text-slate-100 uppercase tracking-tight">Dag Loggen</h2>
              <form onSubmit={handleNutritionSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Lichaamsgewicht (kg)</label>
                  <input type="number" step="0.1" placeholder="75.0" value={bodyWeight} onChange={(e) => setBodyWeight(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-red-500 outline-none transition"/>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Calorieën (kcal)</label>
                  <input type="number" placeholder="3000" value={calories} onChange={(e) => setCalories(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm focus:border-red-500 outline-none transition"/>
                </div>
                <div className="space-y-3">
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Macronutriënten (in gram)</h3>
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex items-center gap-3 bg-slate-950 p-2 rounded-xl border border-slate-800">
                      <span className="w-24 text-[10px] font-black text-red-400 uppercase">Eiwitten</span>
                      <input type="number" placeholder="gram" value={protein} onChange={(e) => setProtein(e.target.value)} className="flex-1 bg-transparent text-sm outline-none text-right pr-2"/>
                    </div>
                    <div className="flex items-center gap-3 bg-slate-950 p-2 rounded-xl border border-slate-800">
                      <span className="w-24 text-[10px] font-black text-blue-400 uppercase">Koolhydraten</span>
                      <input type="number" placeholder="gram" value={carbs} onChange={(e) => setCarbs(e.target.value)} className="flex-1 bg-transparent text-sm outline-none text-right pr-2"/>
                    </div>
                    <div className="flex items-center gap-3 bg-slate-950 p-2 rounded-xl border border-slate-800">
                      <span className="w-24 text-[10px] font-black text-yellow-400 uppercase">Vetten</span>
                      <input type="number" placeholder="gram" value={fat} onChange={(e) => setFat(e.target.value)} className="flex-1 bg-transparent text-sm outline-none text-right pr-2"/>
                    </div>
                  </div>
                </div>
                <button type="submit" className="w-full bg-red-600 hover:bg-red-500 text-white font-black py-4 rounded-xl transition-all uppercase tracking-widest text-xs">Opslaan</button>
              </form>
            </div>

            {/* VISUELE NUTRITION TRACKER BALKEN */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-2xl space-y-4">
                <h2 className="text-md font-black uppercase tracking-tight text-slate-200">Huidige Status vs Doelen</h2>
                
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-orange-400">🔥 Energie: {latestNutrition.calories || 0} / {TARGET_CALORIES} kcal</span>
                    <span className="text-slate-400">{calPercent}%</span>
                  </div>
                  <div className="w-full bg-slate-950 border border-slate-800 h-3 rounded-full overflow-hidden">
                    <div className="bg-orange-500 h-full transition-all duration-500" style={{ width: `${calPercent}%` }}></div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-red-400">🥩 Eiwit: {latestNutrition.protein || 0}g / {TARGET_PROTEIN}g</span>
                      <span className="text-slate-400">{proteinPercent}%</span>
                    </div>
                    <div className="w-full bg-slate-950 border border-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-red-500 h-full transition-all duration-500" style={{ width: `${proteinPercent}%` }}></div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-blue-400">⚡ Carbs: {latestNutrition.carbs || 0}g / {TARGET_CARBS}g</span>
                      <span className="text-slate-400">{carbsPercent}%</span>
                    </div>
                    <div className="w-full bg-slate-950 border border-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-blue-500 h-full transition-all duration-500" style={{ width: `${carbsPercent}%` }}></div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-yellow-400">🥑 Vet: {latestNutrition.fat || 0}g / {TARGET_FAT}g</span>
                      <span className="text-slate-400">{fatPercent}%</span>
                    </div>
                    <div className="w-full bg-slate-950 border border-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-yellow-500 h-full transition-all duration-500" style={{ width: `${fatPercent}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden">
                <div className="p-6 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
                  <h2 className="text-xl font-black italic uppercase tracking-tighter text-orange-400">Voortgang Logboek</h2>
                </div>
                <div className="overflow-x-auto"><table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950 text-[10px] uppercase font-black text-slate-500 border-b border-slate-800 tracking-widest italic">
                    <tr><th className="px-6 py-4">Datum</th><th className="px-6 py-4">Gewicht</th><th className="px-6 py-4 text-right">Kcal</th><th className="px-6 py-4 text-right">Eiwit</th><th className="px-6 py-4 text-right">Carbs</th><th className="px-6 py-4 text-right">Vet</th><th className="px-6 py-4 text-center">Actie</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">{nutritionLogs.map((nLog) => (
                    <tr key={nLog.id} className="hover:bg-slate-800/20 transition-colors group"><td className="px-6 py-4 text-slate-600 font-mono text-xs">{nLog.date}</td><td className="px-6 py-4 font-black text-slate-100">{nLog.weight} kg</td><td className="px-6 py-4 text-right font-black text-orange-400">{nLog.calories}</td><td className="px-6 py-4 text-right font-bold text-red-400">{nLog.protein}g</td><td className="px-6 py-4 text-right font-bold text-blue-400">{nLog.carbs}g</td><td className="px-6 py-4 text-right font-bold text-yellow-400">{nLog.fat}g</td><td className="px-6 py-4 text-center"><button onClick={() => deleteNutritionLog(nLog.id)} className="text-slate-600 hover:text-red-500 text-xs font-black transition-colors px-2 py-1 bg-slate-950 hover:bg-red-500/10 rounded-lg border border-slate-800 hover:border-red-500/20">✖</button></td></tr>
                  ))}</tbody>
                </table></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}