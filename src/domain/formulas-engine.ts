export interface FormulaStepResult {
  title: string;
  formula: string;
  units: string;
  steps: string[];
  result: string;
  verification: string;
  warning?: string;
}

export function formatMinutesToHHMM(totalMinutes: number): string {
  const rounded = Math.max(0, Math.round(totalMinutes));
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  return `${h}h ${String(m).padStart(2, "0")}min`;
}

/**
 * 1. Navegação estimada (Seção 7): D = V × T, T = D ÷ V, V = D ÷ T, consumo e autonomia
 */
export function solveEstimatedNavigation(params: {
  solveFor: "T" | "D" | "V";
  distanceNm: number;
  speedKt: number;
  minutes: number;
  fuelBurnLph: number;
  usableFuelL: number;
}): FormulaStepResult {
  const burn = Math.max(0, params.fuelBurnLph);
  const usable = Math.max(0, params.usableFuelL);

  if (params.solveFor === "T") {
    const d = Math.max(0, params.distanceNm);
    const v = Math.max(1, params.speedKt);
    const hoursDec = d / v;
    const totalMin = hoursDec * 60;
    const fuelNeeded = burn * hoursDec;
    const enduranceHours = burn > 0 ? usable / burn : 0;

    return {
      title: "Tempo de Voo (T = D ÷ V) + Consumo e Autonomia",
      formula: "T = D ÷ V  |  Minutos = T_h × 60  |  Consumo = Taxa × T_h  |  Autonomia = Combustível ÷ Taxa",
      units: "Distância em NM, Velocidade em kt (NM/h), Tempo em h decimais e min, Combustível em litros (L)",
      steps: [
        `1) Tempo decimal: T = ${d.toFixed(1)} NM ÷ ${v.toFixed(1)} kt = ${hoursDec.toFixed(3)} h`,
        `2) Conversão para minutos: ${hoursDec.toFixed(3)} × 60 = ${totalMin.toFixed(1)} min (${formatMinutesToHHMM(totalMin)})`,
        `3) Combustível da etapa: ${burn.toFixed(1)} L/h × ${hoursDec.toFixed(3)} h = ${fuelNeeded.toFixed(1)} L`,
        burn > 0
          ? `4) Autonomia bruta aproximada: ${usable.toFixed(1)} L ÷ ${burn.toFixed(1)} L/h = ${enduranceHours.toFixed(2)} h (${formatMinutesToHHMM(enduranceHours * 60)})`
          : "4) Informe o consumo horário (> 0) para calcular autonomia.",
      ],
      result: `Tempo = ${formatMinutesToHHMM(totalMin)} (${hoursDec.toFixed(2)} h) | Consumo = ${fuelNeeded.toFixed(1)} L`,
      verification:
        burn > 0 && fuelNeeded > usable
          ? `ATENÇÃO: Consumo da etapa (${fuelNeeded.toFixed(1)} L) excede o combustível utilizável (${usable.toFixed(1)} L)!`
          : `Conferência: ${v.toFixed(1)} kt × ${hoursDec.toFixed(3)} h = ${(v * hoursDec).toFixed(1)} NM. Lembrar de descontar reservas VFR (30 min dia / 45 min noite).`,
    };
  }

  if (params.solveFor === "D") {
    const v = Math.max(0, params.speedKt);
    const min = Math.max(0, params.minutes);
    const hoursDec = min / 60;
    const dist = v * hoursDec;
    const fuelNeeded = burn * hoursDec;

    return {
      title: "Distância Percorrida (D = V × T)",
      formula: "Horas decimais = Minutos ÷ 60  |  D = V × T",
      units: "NM, kt, minutos e horas decimais",
      steps: [
        `1) Converter tempo: ${min.toFixed(1)} min ÷ 60 = ${hoursDec.toFixed(3)} h`,
        `2) Calcular distância: D = ${v.toFixed(1)} kt × ${hoursDec.toFixed(3)} h = ${dist.toFixed(2)} NM`,
        `3) Consumo na etapa: ${burn.toFixed(1)} L/h × ${hoursDec.toFixed(3)} h = ${fuelNeeded.toFixed(1)} L`,
      ],
      result: `Distância = ${dist.toFixed(1)} NM | Consumo = ${fuelNeeded.toFixed(1)} L`,
      verification: `Conferência: ${dist.toFixed(1)} NM ÷ ${hoursDec.toFixed(3)} h ≈ ${v.toFixed(1)} kt.`,
    };
  }

  const d = Math.max(0, params.distanceNm);
  const min = Math.max(1, params.minutes);
  const hoursDec = min / 60;
  const v = d / hoursDec;

  return {
    title: "Velocidade no Solo (V = D ÷ T)",
    formula: "Horas decimais = Minutos ÷ 60  |  V = D ÷ T",
    units: "NM, minutos e kt (NM/h)",
    steps: [
      `1) Converter tempo: ${min.toFixed(1)} min ÷ 60 = ${hoursDec.toFixed(3)} h`,
      `2) Calcular velocidade: V = ${d.toFixed(1)} NM ÷ ${hoursDec.toFixed(3)} h = ${v.toFixed(2)} kt`,
    ],
    result: `Velocidade (GS) = ${v.toFixed(1)} kt`,
    verification: `Conferência: ${v.toFixed(1)} kt × ${hoursDec.toFixed(3)} h = ${(v * hoursDec).toFixed(1)} NM.`,
  };
}

/**
 * 2. Coordenadas e tempo (Seção 7): 1° lat = 60 NM; 15° lon = 1h; 1° = 4 min; 1' = 4 s
 */
export function solveCoordinatesAndTime(params: {
  latDegDiff: number;
  latMinDiff: number;
  lonDegDiff: number;
  lonDirection: "E" | "W";
  baseUtcMinutes: number; // minutes from 00:00 UTC
  timezoneOffsetHours: number; // e.g. -3 for BRT
}): FormulaStepResult {
  const latArcMin = Math.max(0, params.latDegDiff) * 60 + Math.max(0, params.latMinDiff);
  const distNm = latArcMin;
  const distKm = distNm * 1.852;

  const lonMinutesTime = Math.max(0, params.lonDegDiff) * 4;
  const sign = params.lonDirection === "E" ? 1 : -1;
  const shiftedUtc = ((params.baseUtcMinutes + sign * lonMinutesTime) % 1440 + 1440) % 1440;
  const localMin = ((params.baseUtcMinutes + params.timezoneOffsetHours * 60) % 1440 + 1440) % 1440;

  const fmtClock = (mins: number) => {
    const hh = Math.floor(mins / 60);
    const mm = Math.round(mins % 60);
    return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
  };

  return {
    title: "Coordenadas, Milhas Náuticas e Fuso Horário",
    formula: "1° Lat = 60 NM (1' = 1 NM)  |  15° Lon = 1h (1° = 4 min; 1' = 4 s)  |  Leste (+), Oeste (-)",
    units: "graus, minutos de arco, NM, km e horário HH:mm",
    steps: [
      `1) Arco de latitude: ${params.latDegDiff}° ${params.latMinDiff}' = (${params.latDegDiff} × 60) + ${params.latMinDiff} = ${latArcMin} minutos de arco = ${distNm.toFixed(0)} NM (${distKm.toFixed(1)} km)`,
      `2) Diferença horária por longitude (${params.lonDegDiff}° ${params.lonDirection}): ${params.lonDegDiff}° × 4 min/° = ${lonMinutesTime} min (${formatMinutesToHHMM(lonMinutesTime)})`,
      `3) Horário solar deslocado (${params.lonDirection === "E" ? "+ Leste" : "- Oeste"}): ${fmtClock(params.baseUtcMinutes)} ${params.lonDirection === "E" ? "+" : "-"} ${formatMinutesToHHMM(lonMinutesTime)} = ${fmtClock(shiftedUtc)}`,
      `4) Hora Legal (Fuso ${params.timezoneOffsetHours >= 0 ? "+" : ""}${params.timezoneOffsetHours}h): ${fmtClock(params.baseUtcMinutes)} UTC → ${fmtClock(localMin)} HLE`,
    ],
    result: `Distância = ${distNm.toFixed(0)} NM | Fuso/HLE = ${fmtClock(localMin)} | ΔLon = ${lonMinutesTime} min`,
    verification: `Leste é sempre mais tarde (+); Oeste é sempre mais cedo (-) em relação a Greenwich.`,
  };
}

/**
 * 3. Vento e velocidades (Seção 7): Triângulo do vento trigonométrico
 */
export function solveWindTriangle(params: {
  courseDeg: number; // RV (0..360)
  tasKt: number;
  windFromDeg: number; // Direção DE ONDE sopra
  windSpeedKt: number;
}): FormulaStepResult {
  const rv = ((params.courseDeg % 360) + 360) % 360;
  const wFrom = ((params.windFromDeg % 360) + 360) % 360;
  const tas = Math.max(10, params.tasKt);
  const vw = Math.max(0, params.windSpeedKt);

  // Ângulo entre vento (de onde vem) e rota (para onde vai):
  // Se wFrom == rv -> vento de proa puro!
  let relRad = ((wFrom - rv) * Math.PI) / 180;
  // Normaliza para [-pi, pi]
  while (relRad > Math.PI) relRad -= 2 * Math.PI;
  while (relRad < -Math.PI) relRad += 2 * Math.PI;

  const headwind = vw * Math.cos(relRad); // + = proa, - = cauda
  const crosswind = vw * Math.sin(relRad); // + = vento vem da direita (empurra p/ esquerda -> ACD +)

  const ratio = Math.max(-0.99, Math.min(0.99, crosswind / tas));
  const acdRad = Math.asin(ratio);
  const acdDeg = (acdRad * 180) / Math.PI;

  const gs = Math.max(1, tas * Math.cos(acdRad) - headwind);
  const pv = ((Math.round(rv + acdDeg) % 360) + 360) % 360;

  const windType =
    Math.abs(headwind) < 0.5
      ? "través puro"
      : headwind > 0
      ? `proa (${headwind.toFixed(1)} kt)`
      : `cauda (${Math.abs(headwind).toFixed(1)} kt)`;

  const crossSide =
    Math.abs(crosswind) < 0.5
      ? "sem componente de través"
      : crosswind > 0
      ? `pela direita (${crosswind.toFixed(1)} kt)`
      : `pela esquerda (${Math.abs(crosswind).toFixed(1)} kt)`;

  return {
    title: "Triângulo de Velocidades — Vento, ACD, Proa Verdadeira e GS",
    formula: "V_proa = Vw·cos(α) | V_través = Vw·sen(α) | sen(ACD) = V_través ÷ TAS | GS = TAS·cos(ACD) - V_proa",
    units: "graus (°) e nós (kt)",
    steps: [
      `1) Ângulo relativo do vento α = ${wFrom}° - ${rv}° = ${((relRad * 180) / Math.PI).toFixed(0)}°`,
      `2) Componente longitudinal: ${windType}`,
      `3) Componente de través: ${crossSide}`,
      `4) Ângulo de Correção de Deriva (ACD): ${acdDeg >= 0 ? "+" : ""}${acdDeg.toFixed(1)}° (aproar ${acdDeg >= 0 ? "à direita" : "à esquerda"} contra o vento)`,
      `5) Proa Verdadeira (PV): ${rv}° + (${acdDeg >= 0 ? "+" : ""}${acdDeg.toFixed(1)}°) = ${String(pv === 0 ? 360 : pv).padStart(3, "0")}°`,
      `6) Velocidade no Solo (GS): ${gs.toFixed(1)} kt`,
    ],
    result: `PV = ${String(pv === 0 ? 360 : pv).padStart(3, "0")}° | ACD = ${acdDeg >= 0 ? "+" : ""}${Math.round(acdDeg)}° | GS = ${gs.toFixed(1)} kt`,
    verification: `Conferência física: vento de ${windType} ${headwind > 0 ? "reduz" : headwind < 0 ? "aumenta" : "pouco altera"} a GS em relação à TAS (${tas} kt). Deriva real tem sinal oposto ao ACD (${acdDeg >= 0 ? "-" : "+"}${Math.abs(Math.round(acdDeg))}°).`,
  };
}

/**
 * 4. Cartas e escala (Seção 7)
 */
export function solveChartScale(params: {
  mapDistanceCm: number;
  scaleDenominator: number;
}): FormulaStepResult {
  const cm = Math.max(0, params.mapDistanceCm);
  const factor = Math.max(1, params.scaleDenominator);
  const realCm = cm * factor;
  const realKm = realCm / 100_000;
  const realNm = realKm / 1.852;

  return {
    title: "Distância Real na Carta Aeronáutica",
    formula: "D_real = d_carta × Fator da Escala  |  km = cm ÷ 100.000  |  NM = km ÷ 1,852",
    units: "cm na carta -> cm reais -> km -> NM",
    steps: [
      `1) Multiplicação pela escala 1:${factor.toLocaleString("pt-BR")}: ${cm.toFixed(2)} cm × ${factor.toLocaleString("pt-BR")} = ${realCm.toLocaleString("pt-BR")} cm`,
      `2) Conversão para quilômetros: ${realCm.toLocaleString("pt-BR")} ÷ 100.000 = ${realKm.toFixed(2)} km`,
      `3) Conversão para milhas náuticas: ${realKm.toFixed(2)} km ÷ 1,852 = ${realNm.toFixed(2)} NM`,
    ],
    result: `${realKm.toFixed(2)} km (${realNm.toFixed(2)} NM)`,
    verification: `1 cm nesta carta equivale a ${(factor / 100_000).toFixed(2)} km (${(factor / 100_000 / 1.852).toFixed(2)} NM). Confira sempre a escala impressa na carta.`,
  };
}

/**
 * 5. Altitudes e desempenho (Seção 7)
 */
export function solveAltitudesAndPerformance(params: {
  elevationFt: number;
  qnhHpa: number;
  oatCelsius: number;
}): FormulaStepResult {
  const elev = params.elevationFt;
  const qnh = params.qnhHpa;
  const oat = params.oatCelsius;

  const pa = elev + (1013.2 - qnh) * 30;
  const tIsa = 15 - 2 * (pa / 1000);
  const isaDev = oat - tIsa;
  const da = pa + 120 * isaDev;

  return {
    title: "Altitude-Pressão (PA), Desvio ISA e Altitude-Densidade (DA)",
    formula: "PA = Elev + (1013,2 - QNH) × 30  |  T_ISA = 15 - 2×(PA/1000)  |  DA ≈ PA + 120 × (OAT - T_ISA)",
    units: "ft, hPa e °C",
    steps: [
      `1) Altitude-Pressão (PA): ${elev} + (1013,2 - ${qnh.toFixed(1)}) × 30 = ${Math.round(pa)} ft`,
      `2) Temperatura ISA na PA: 15 - 2 × (${(pa / 1000).toFixed(2)}) = ${tIsa.toFixed(1)} °C`,
      `3) Desvio ISA: ${oat.toFixed(1)} - (${tIsa.toFixed(1)}) = ${isaDev >= 0 ? "+" : ""}${isaDev.toFixed(1)} °C`,
      `4) Altitude-Densidade (DA): ${Math.round(pa)} + 120 × (${isaDev.toFixed(1)}) = ${Math.round(da)} ft`,
    ],
    result: `PA = ${Math.round(pa).toLocaleString("pt-BR")} ft | Desvio = ISA ${isaDev >= 0 ? "+" : ""}${isaDev.toFixed(1)} °C | DA ≈ ${Math.round(da).toLocaleString("pt-BR")} ft`,
    verification:
      da > elev
        ? `DA maior que a elevação: ar menos denso → maior corrida de decolagem e menor razão de subida.`
        : `DA menor ou igual à elevação: ar mais denso que o padrão.`,
    warning:
      "Regra da Seção 7: Para distância exata de decolagem/pouso ou razão de subida, use sempre as tabelas e gráficos do Manual de Voo (POH) da aeronave quando fornecidos — nunca substitua tabelas do manual por fórmulas genéricas.",
  };
}
