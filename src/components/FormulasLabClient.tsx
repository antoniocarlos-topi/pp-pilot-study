"use client";

import React, { useMemo, useState } from "react";
import { AlertTriangle, Calculator, CheckCircle2, Compass, Gauge, Map as MapIcon, Navigation } from "lucide-react";
import {
  solveAltitudesAndPerformance,
  solveChartScale,
  solveCoordinatesAndTime,
  solveEstimatedNavigation,
  solveWindTriangle,
  type FormulaStepResult,
} from "@/domain/formulas-engine";
import { Badge, Card } from "@/components/ui/primitives";

type FormulaTab = "nav_est" | "coords_time" | "wind" | "scale" | "altitudes";

function SolutionCard({ res }: { res: FormulaStepResult }) {
  return (
    <div className="rounded-xl border border-cyan-500/30 bg-[#080e1b] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-cyan-200">{res.title}</h3>
        <Badge tone="cyan">Passo a Passo (Seção 7)</Badge>
      </div>
      <div className="rounded-lg bg-slate-900/80 border border-slate-800 px-3 py-2 text-xs font-mono text-amber-200">
        {res.formula}
      </div>
      <p className="text-[11px] text-slate-400">
        <strong className="text-slate-300">Unidades:</strong> {res.units}
      </p>
      <div className="space-y-1.5 text-xs text-slate-200">
        {res.steps.map((s) => (
          <p key={s} className="font-mono text-[11px] sm:text-xs bg-slate-900/50 rounded px-2.5 py-1.5">
            {s}
          </p>
        ))}
      </div>
      <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200 font-semibold flex items-start gap-2">
        <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
        <div>
          <div>Resultado: {res.result}</div>
          <div className="text-[11px] font-normal text-emerald-100/90 mt-1">
            Conferência: {res.verification}
          </div>
        </div>
      </div>
      {res.warning && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{res.warning}</span>
        </div>
      )}
    </div>
  );
}

export function FormulasLabClient() {
  const [tab, setTab] = useState<FormulaTab>("nav_est");

  // 1. Navegação estimada
  const [solveFor, setSolveFor] = useState<"T" | "D" | "V">("T");
  const [distanceNm, setDistanceNm] = useState("165");
  const [speedKt, setSpeedKt] = useState("110");
  const [minutes, setMinutes] = useState("90");
  const [fuelBurnLph, setFuelBurnLph] = useState("36");
  const [usableFuelL, setUsableFuelL] = useState("140");

  // 2. Coordenadas e tempo
  const [latDegDiff, setLatDegDiff] = useState("3");
  const [latMinDiff, setLatMinDiff] = useState("30");
  const [lonDegDiff, setLonDegDiff] = useState("15");
  const [lonDirection, setLonDirection] = useState<"E" | "W">("W");
  const [utcTimeStr, setUtcTimeStr] = useState("17:30");
  const [tzOffset, setTzOffset] = useState("-3");

  // 3. Vento
  const [courseDeg, setCourseDeg] = useState("090");
  const [tasKt, setTasKt] = useState("120");
  const [windFromDeg, setWindFromDeg] = useState("120");
  const [windSpeedKt, setWindSpeedKt] = useState("20");

  // 4. Escala
  const [mapDistanceCm, setMapDistanceCm] = useState("12.5");
  const [scaleDenom, setScaleDenom] = useState("1000000");

  // 5. Altitudes
  const [elevationFt, setElevationFt] = useState("2000");
  const [qnhHpa, setQnhHpa] = useState("1003.2");
  const [oatC, setOatC] = useState("31");

  const result = useMemo<FormulaStepResult>(() => {
    switch (tab) {
      case "nav_est":
        return solveEstimatedNavigation({
          solveFor,
          distanceNm: Number(distanceNm) || 0,
          speedKt: Number(speedKt) || 0,
          minutes: Number(minutes) || 0,
          fuelBurnLph: Number(fuelBurnLph) || 0,
          usableFuelL: Number(usableFuelL) || 0,
        });
      case "coords_time": {
        const [hh, mm] = utcTimeStr.split(":").map(Number);
        const baseUtcMinutes = (Number.isFinite(hh) ? hh : 0) * 60 + (Number.isFinite(mm) ? mm : 0);
        return solveCoordinatesAndTime({
          latDegDiff: Number(latDegDiff) || 0,
          latMinDiff: Number(latMinDiff) || 0,
          lonDegDiff: Number(lonDegDiff) || 0,
          lonDirection,
          baseUtcMinutes,
          timezoneOffsetHours: Number(tzOffset) || 0,
        });
      }
      case "wind":
        return solveWindTriangle({
          courseDeg: Number(courseDeg) || 0,
          tasKt: Number(tasKt) || 100,
          windFromDeg: Number(windFromDeg) || 0,
          windSpeedKt: Number(windSpeedKt) || 0,
        });
      case "scale":
        return solveChartScale({
          mapDistanceCm: Number(mapDistanceCm) || 0,
          scaleDenominator: Number(scaleDenom) || 1000000,
        });
      case "altitudes":
        return solveAltitudesAndPerformance({
          elevationFt: Number(elevationFt) || 0,
          qnhHpa: Number(qnhHpa) || 1013.2,
          oatCelsius: Number(oatC) || 15,
        });
    }
  }, [
    tab,
    solveFor,
    distanceNm,
    speedKt,
    minutes,
    fuelBurnLph,
    usableFuelL,
    latDegDiff,
    latMinDiff,
    lonDegDiff,
    lonDirection,
    utcTimeStr,
    tzOffset,
    courseDeg,
    tasKt,
    windFromDeg,
    windSpeedKt,
    mapDistanceCm,
    scaleDenom,
    elevationFt,
    qnhHpa,
    oatC,
  ]);

  const tabs: Array<{ id: FormulaTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "nav_est", label: "Navegação Estimada (D=V×T)", icon: Navigation },
    { id: "coords_time", label: "Coordenadas & Fusos", icon: Compass },
    { id: "wind", label: "Triângulo do Vento (CR-3)", icon: Calculator },
    { id: "scale", label: "Cartas & Escala", icon: MapIcon },
    { id: "altitudes", label: "Altitudes & Desempenho", icon: Gauge },
  ];

  return (
    <div className="space-y-5">
      <Card>
        <div className="space-y-2 mb-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Calculator className="h-4 w-4 text-cyan-300" />
            Laboratório Interativo de Fórmulas e Procedimentos (Seção 7)
          </h2>
          <p className="text-xs text-slate-400">
            Pratique cálculo passo a passo com unidades coerentes, substituição explícita e conferência física para conferir exercícios de CR-3 / E6-B e navegação estimada.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold border transition-colors ${
                  active
                    ? "bg-blue-600/25 border-blue-500/50 text-cyan-200"
                    : "bg-[#080e1b] border-slate-800 text-slate-300 hover:bg-slate-800/70"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#080e1b] p-4 space-y-3 text-xs">
            {tab === "nav_est" && (
              <>
                <label className="block space-y-1">
                  <span className="text-slate-300 font-medium">Calcular incógnita:</span>
                  <select
                    value={solveFor}
                    onChange={(e) => setSolveFor(e.target.value as "T" | "D" | "V")}
                    className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white"
                  >
                    <option value="T">Tempo (T = D ÷ V) + Consumo</option>
                    <option value="D">Distância (D = V × T)</option>
                    <option value="V">Velocidade GS (V = D ÷ T)</option>
                  </select>
                </label>
                {solveFor !== "D" && (
                  <label className="block space-y-1">
                    <span className="text-slate-300">Distância (NM):</span>
                    <input
                      type="number"
                      step="0.1"
                      value={distanceNm}
                      onChange={(e) => setDistanceNm(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                )}
                {solveFor !== "V" && (
                  <label className="block space-y-1">
                    <span className="text-slate-300">Velocidade no solo — GS (kt):</span>
                    <input
                      type="number"
                      step="0.5"
                      value={speedKt}
                      onChange={(e) => setSpeedKt(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                )}
                {solveFor !== "T" && (
                  <label className="block space-y-1">
                    <span className="text-slate-300">Tempo (minutos):</span>
                    <input
                      type="number"
                      step="1"
                      value={minutes}
                      onChange={(e) => setMinutes(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="text-slate-300">Consumo (L/h):</span>
                    <input
                      type="number"
                      step="0.5"
                      value={fuelBurnLph}
                      onChange={(e) => setFuelBurnLph(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-slate-300">Comb. utilizável (L):</span>
                    <input
                      type="number"
                      step="1"
                      value={usableFuelL}
                      onChange={(e) => setUsableFuelL(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                </div>
              </>
            )}

            {tab === "coords_time" && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="text-slate-300">Δ Latitude (graus):</span>
                    <input
                      type="number"
                      min="0"
                      value={latDegDiff}
                      onChange={(e) => setLatDegDiff(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-slate-300">Δ Latitude (minutos &apos;):</span>
                    <input
                      type="number"
                      min="0"
                      max="59"
                      value={latMinDiff}
                      onChange={(e) => setLatMinDiff(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="text-slate-300">Δ Longitude (graus):</span>
                    <input
                      type="number"
                      min="0"
                      value={lonDegDiff}
                      onChange={(e) => setLonDegDiff(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-slate-300">Sentido (Leste/Oeste):</span>
                    <select
                      value={lonDirection}
                      onChange={(e) => setLonDirection(e.target.value as "E" | "W")}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white"
                    >
                      <option value="W">Oeste (W) — atrasa (-)</option>
                      <option value="E">Leste (E) — adianta (+)</option>
                    </select>
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="text-slate-300">Hora UTC base:</span>
                    <input
                      type="time"
                      value={utcTimeStr}
                      onChange={(e) => setUtcTimeStr(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-slate-300">Fuso local (horas):</span>
                    <input
                      type="number"
                      min="-12"
                      max="12"
                      value={tzOffset}
                      onChange={(e) => setTzOffset(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                </div>
              </>
            )}

            {tab === "wind" && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="text-slate-300">Rumo Verdadeiro — RV (°):</span>
                    <input
                      type="number"
                      min="1"
                      max="360"
                      value={courseDeg}
                      onChange={(e) => setCourseDeg(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-slate-300">TAS / VA (kt):</span>
                    <input
                      type="number"
                      min="20"
                      value={tasKt}
                      onChange={(e) => setTasKt(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="text-slate-300">Vento DE (° verdadeiro):</span>
                    <input
                      type="number"
                      min="1"
                      max="360"
                      value={windFromDeg}
                      onChange={(e) => setWindFromDeg(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-slate-300">Intensidade do vento (kt):</span>
                    <input
                      type="number"
                      min="0"
                      value={windSpeedKt}
                      onChange={(e) => setWindSpeedKt(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                </div>
              </>
            )}

            {tab === "scale" && (
              <>
                <label className="block space-y-1">
                  <span className="text-slate-300">Distância medida na carta (cm):</span>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={mapDistanceCm}
                    onChange={(e) => setMapDistanceCm(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-slate-300">Fator de escala (1 : N):</span>
                  <select
                    value={scaleDenom}
                    onChange={(e) => setScaleDenom(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                  >
                    <option value="1000000">1 : 1.000.000 (Carta WAC padrão)</option>
                    <option value="500000">1 : 500.000 (Carta Seccional / Visual)</option>
                    <option value="250000">1 : 250.000 (Carta de Área Terminal / REA)</option>
                    <option value="2000000">1 : 2.000.000</option>
                  </select>
                </label>
              </>
            )}

            {tab === "altitudes" && (
              <>
                <label className="block space-y-1">
                  <span className="text-slate-300">Elevação do aeródromo (ft):</span>
                  <input
                    type="number"
                    step="50"
                    value={elevationFt}
                    onChange={(e) => setElevationFt(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block space-y-1">
                    <span className="text-slate-300">QNH (hPa):</span>
                    <input
                      type="number"
                      step="0.1"
                      value={qnhHpa}
                      onChange={(e) => setQnhHpa(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-slate-300">Temperatura OAT (°C):</span>
                    <input
                      type="number"
                      step="1"
                      value={oatC}
                      onChange={(e) => setOatC(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-[#0c1322] px-3 py-2 text-white font-mono"
                    />
                  </label>
                </div>
              </>
            )}
          </div>

          <div className="lg:col-span-7">
            <SolutionCard res={result} />
          </div>
        </div>
      </Card>
    </div>
  );
}
