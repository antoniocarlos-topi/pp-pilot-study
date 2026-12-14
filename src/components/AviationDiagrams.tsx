"use client";

import React from "react";

export function AviationDiagram({ diagramKey }: { diagramKey: string | null }) {
  if (!diagramKey) return null;

  switch (diagramKey) {
    case "reg_right_of_way":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 210" className="w-full h-auto" role="img" aria-label="Regras de Direito de Passagem">
            <rect x="0" y="0" width="640" height="210" rx="8" fill="#070c17" />
            <text x="16" y="24" fill="#67e8f9" fontSize="12" fontWeight="bold">1. Aproximação de Frente (Ambas à Direita)</text>
            <line x1="35" y1="68" x2="115" y2="68" stroke="#38bdf8" strokeWidth="2.5" />
            <path d="M115,68 C135,68 145,88 165,88" fill="none" stroke="#34d399" strokeWidth="2.5" strokeDasharray="4 3" />
            <polygon points="168,88 160,84 160,92" fill="#34d399" />
            <line x1="255" y1="68" x2="175" y2="68" stroke="#f59e0b" strokeWidth="2.5" />
            <path d="M175,68 C155,68 145,48 125,48" fill="none" stroke="#34d399" strokeWidth="2.5" strokeDasharray="4 3" />
            <polygon points="122,48 130,44 130,52" fill="#34d399" />
            <text x="35" y="110" fill="#94a3b8" fontSize="11">Desvio simultâneo para a DIREITA</text>

            <line x1="310" y1="15" x2="310" y2="195" stroke="#1e293b" strokeWidth="1.5" />
            <text x="330" y="24" fill="#67e8f9" fontSize="12" fontWeight="bold">2. Convergência &amp; Ultrapassagem</text>
            <line x1="355" y1="145" x2="435" y2="95" stroke="#f59e0b" strokeWidth="2.5" />
            <polygon points="438,93 429,94 433,101" fill="#f59e0b" />
            <line x1="470" y1="155" x2="435" y2="95" stroke="#34d399" strokeWidth="2.5" />
            <text x="330" y="172" fill="#cbd5e1" fontSize="11">Mesma categoria: quem está à DIREITA tem preferência</text>
            <text x="330" y="190" fill="#94a3b8" fontSize="11">Hierarquia: Balão &gt; Planador &gt; Dirigível &gt; Reboque &gt; Motor</text>
          </svg>
          <figcaption className="text-[11px] text-slate-400">
            Esquema ICA 100-12: prevenção de colisões em aproximação frontal, convergência e hierarquia de categorias.
          </figcaption>
        </figure>
      );

    case "reg_semicircular_altimetry":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 220" className="w-full h-auto" role="img" aria-label="Regra Semicircular VFR e Altimetria">
            <rect x="0" y="0" width="640" height="220" rx="8" fill="#070c17" />
            <circle cx="155" cy="115" r="78" fill="#0f172a" stroke="#334155" strokeWidth="2" />
            <path d="M155,37 A78,78 0 0,1 155,193 Z" fill="#0ea5e9" fillOpacity="0.18" />
            <path d="M155,37 A78,78 0 0,0 155,193 Z" fill="#f59e0b" fillOpacity="0.18" />
            <line x1="155" y1="30" x2="155" y2="200" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="143" y="25" fill="#e2e8f0" fontSize="11" fontWeight="bold">000°</text>
            <text x="143" y="212" fill="#e2e8f0" fontSize="11" fontWeight="bold">180°</text>
            <text x="172" y="102" fill="#67e8f9" fontSize="11" fontWeight="bold">000°–179°</text>
            <text x="168" y="119" fill="#cbd5e1" fontSize="10">ÍMPAR + 500</text>
            <text x="166" y="135" fill="#94a3b8" fontSize="10">FL 035, 055, 075...</text>
            <text x="86" y="102" fill="#fbbf24" fontSize="11" fontWeight="bold">180°–359°</text>
            <text x="86" y="119" fill="#cbd5e1" fontSize="10">PAR + 500</text>
            <text x="84" y="135" fill="#94a3b8" fontSize="10">FL 045, 065, 085...</text>

            <rect x="295" y="28" width="320" height="165" rx="8" fill="#0f172a" stroke="#1e293b" />
            <text x="312" y="52" fill="#67e8f9" fontSize="12" fontWeight="bold">Altimetria Operacional (VFR)</text>
            <text x="312" y="78" fill="#34d399" fontSize="11" fontWeight="bold">QNE = 1013,2 hPa → Nível de Voo (FL)</text>
            <text x="312" y="96" fill="#94a3b8" fontSize="10">Usado no ou acima do Nível de Transição (TL)</text>
            <line x1="312" y1="112" x2="595" y2="112" stroke="#334155" strokeDasharray="5 3" />
            <text x="312" y="133" fill="#38bdf8" fontSize="11" fontWeight="bold">QNH = Pressão ao Nível do Mar → Altitude</text>
            <text x="312" y="151" fill="#94a3b8" fontSize="10">Usado na ou abaixo da Altitude de Transição (TA)</text>
            <text x="312" y="176" fill="#fbbf24" fontSize="11" fontWeight="bold">QFE = Pressão da Pista → Altura sobre AD</text>
          </svg>
          <figcaption className="text-[11px] text-slate-400">
            Tabela semicircular VFR (acima de 3.000 ft AGL até FL 145) baseada em Rumo Magnético (RM) e referências QNH/QFE/QNE.
          </figcaption>
        </figure>
      );

    case "reg_traffic_circuit":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 210" className="w-full h-auto" role="img" aria-label="Circuito de Tráfego Padrão">
            <rect x="0" y="0" width="640" height="210" rx="8" fill="#070c17" />
            {/* Pista */}
            <rect x="200" y="135" width="240" height="22" rx="3" fill="#334155" stroke="#94a3b8" />
            <text x="292" y="150" fill="#ffffff" fontSize="11" fontWeight="bold">PISTA (09 / 27)</text>
            {/* Vento */}
            <text x="530" y="150" fill="#38bdf8" fontSize="11" fontWeight="bold">← VENTO</text>
            {/* Circuito pela esquerda */}
            <path d="M440,146 L525,146 L525,48 L115,48 L115,146 L195,146" fill="none" stroke="#22d3ee" strokeWidth="2.5" strokeDasharray="6 3" />
            <polygon points="198,146 189,141 189,151" fill="#22d3ee" />
            <text x="455" y="134" fill="#cbd5e1" fontSize="10">1. Contra o Vento</text>
            <text x="532" y="96" fill="#cbd5e1" fontSize="10">2. Través</text>
            <text x="255" y="38" fill="#34d399" fontSize="11" fontWeight="bold">3. Perna do Vento (sentido oposto ao pouso)</text>
            <text x="35" y="96" fill="#cbd5e1" fontSize="10">4. Perna Base</text>
            <text x="122" y="175" fill="#fbbf24" fontSize="10" fontWeight="bold">5. Reta Final (Pouso)</text>
          </svg>
          <figcaption className="text-[11px] text-slate-400">
            Circuito de tráfego padrão: todas as curvas são executadas pela ESQUERDA (salvo indicação contrária em carta/ROTAER).
          </figcaption>
        </figure>
      );

    case "met_isa_layers":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 210" className="w-full h-auto" role="img" aria-label="Camadas da Atmosfera e ISA">
            <rect x="0" y="0" width="640" height="210" rx="8" fill="#070c17" />
            <rect x="20" y="20" width="600" height="50" fill="#1e1b4b" fillOpacity="0.6" />
            <rect x="20" y="70" width="600" height="16" fill="#312e81" fillOpacity="0.8" />
            <rect x="20" y="86" width="600" height="104" fill="#0c4a6e" fillOpacity="0.45" />
            <text x="35" y="48" fill="#c7d2fe" fontSize="12" fontWeight="bold">ESTRATOSFERA (camada de ozônio; T estabiliza / sobe)</text>
            <text x="35" y="82" fill="#fde68a" fontSize="11" fontWeight="bold">TROPOPAUSA (~36.090 ft na ISA / T ≈ -56,5 °C — Isotermia)</text>
            <text x="35" y="118" fill="#67e8f9" fontSize="12" fontWeight="bold">TROPOSFERA (fenômenos meteorológicos; T cai -2 °C / 1.000 ft)</text>
            <text x="35" y="142" fill="#cbd5e1" fontSize="11">Pressão cai ~1 hPa a cada 30 ft próximos à superfície</text>
            <text x="35" y="176" fill="#34d399" fontSize="12" fontWeight="bold">MSL (Nível do Mar ISA): 1013,2 hPa | +15 °C | 1,225 kg/m³</text>
          </svg>
          <figcaption className="text-[11px] text-slate-400">
            Perfil vertical da Atmosfera Padrão (ISA) — 78% Nitrogênio, 21% Oxigênio, 1% outros gases.
          </figcaption>
        </figure>
      );

    case "met_wind_circulation":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 200" className="w-full h-auto" role="img" aria-label="Circulação no Hemisfério Sul">
            <rect x="0" y="0" width="640" height="200" rx="8" fill="#070c17" />
            <circle cx="165" cy="100" r="65" fill="#7f1d1d" fillOpacity="0.25" stroke="#f87171" strokeWidth="2" />
            <text x="155" y="106" fill="#fca5a5" fontSize="20" fontWeight="bold">B</text>
            <path d="M165,35 A65,65 0 0,1 228,110" fill="none" stroke="#fca5a5" strokeWidth="2.5" />
            <polygon points="228,114 222,105 233,105" fill="#fca5a5" />
            <text x="58" y="185" fill="#fca5a5" fontSize="11" fontWeight="bold">BAIXA (HS): Horário + Convergente (mau tempo)</text>

            <circle cx="470" cy="100" r="65" fill="#064e3b" fillOpacity="0.25" stroke="#34d399" strokeWidth="2" />
            <text x="460" y="106" fill="#6ee7b7" fontSize="20" fontWeight="bold">A</text>
            <path d="M470,35 A65,65 0 0,0 407,110" fill="none" stroke="#6ee7b7" strokeWidth="2.5" />
            <polygon points="407,114 402,105 413,105" fill="#6ee7b7" />
            <text x="360" y="185" fill="#6ee7b7" fontSize="11" fontWeight="bold">ALTA (HS): Anti-horário + Divergente (tempo bom)</text>
          </svg>
          <figcaption className="text-[11px] text-slate-400">
            Circulação dos ventos em superfície no Hemisfério Sul (desvio de Coriolis para a esquerda + efeito do atrito).
          </figcaption>
        </figure>
      );

    case "met_fronts_profile":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 200" className="w-full h-auto" role="img" aria-label="Frente Fria vs Frente Quente">
            <rect x="0" y="0" width="640" height="200" rx="8" fill="#070c17" />
            <text x="20" y="24" fill="#38bdf8" fontSize="12" fontWeight="bold">Frente Fria (Rampa Íngreme → CB / Pancadas)</text>
            <polygon points="20,175 180,175 120,90 20,90" fill="#1d4ed8" fillOpacity="0.35" stroke="#60a5fa" />
            <text x="40" y="145" fill="#93c5fd" fontSize="11">Ar Frio →</text>
            <ellipse cx="170" cy="70" rx="45" ry="32" fill="#334155" stroke="#94a3b8" />
            <text x="155" y="75" fill="#fde047" fontSize="12" fontWeight="bold">CB</text>
            <text x="20" y="192" fill="#94a3b8" fontSize="10">Faixa estreita, evolução rápida, melhora após passagem</text>

            <line x1="315" y1="15" x2="315" y2="190" stroke="#1e293b" strokeWidth="1.5" />
            <text x="335" y="24" fill="#fb7185" fontSize="12" fontWeight="bold">Frente Quente (Rampa Suave → CI→CS→AS→NS)</text>
            <polygon points="335,175 615,175 615,120" fill="#1e3a8a" fillOpacity="0.35" stroke="#60a5fa" />
            <text x="515" y="160" fill="#93c5fd" fontSize="11">Ar Frio</text>
            <text x="360" y="110" fill="#fda4af" fontSize="11">Ar Quente desliza →</text>
            <text x="355" y="70" fill="#cbd5e1" fontSize="11">NS  ←  AS  ←  CS  ←  CI</text>
            <text x="335" y="192" fill="#94a3b8" fontSize="10">Faixa extensa, chuva contínua, teto baixo</text>
          </svg>
          <figcaption className="text-[11px] text-slate-400">
            Corte vertical comparativo entre Frente Fria (instabilidade rápida e CBs) e Frente Quente (estratificação gradual).
          </figcaption>
        </figure>
      );

    case "nav_lat_lon_timezones":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 190" className="w-full h-auto" role="img" aria-label="Fusos Horários e Coordenadas">
            <rect x="0" y="0" width="640" height="190" rx="8" fill="#070c17" />
            <line x1="320" y1="25" x2="320" y2="165" stroke="#34d399" strokeWidth="2.5" />
            <text x="275" y="20" fill="#34d399" fontSize="11" fontWeight="bold">Greenwich (000° UTC)</text>
            <rect x="40" y="45" width="260" height="95" rx="6" fill="#0f172a" stroke="#38bdf8" />
            <text x="65" y="72" fill="#38bdf8" fontSize="12" fontWeight="bold">OESTE (W) = HORA MENOR (-)</text>
            <text x="65" y="95" fill="#cbd5e1" fontSize="11">Ex.: 045° W (Brasília) = UTC - 3h</text>
            <text x="65" y="116" fill="#94a3b8" fontSize="11">Para achar UTC: HLE + Fuso</text>

            <rect x="340" y="45" width="260" height="95" rx="6" fill="#0f172a" stroke="#f59e0b" />
            <text x="365" y="72" fill="#fbbf24" fontSize="12" fontWeight="bold">LESTE (E) = HORA MAIOR (+)</text>
            <text x="365" y="95" fill="#cbd5e1" fontSize="11">Ex.: 030° E = UTC + 2h</text>
            <text x="365" y="116" fill="#94a3b8" fontSize="11">Para achar UTC: HLE - Fuso</text>
            <text x="125" y="176" fill="#e2e8f0" fontSize="11" fontWeight="bold">
              15° Lon = 1h | 1° Lon = 4 min | 1&apos; Lon = 4 s  •••  1° Lat = 60 NM | 1&apos; Lat = 1 NM
            </text>
          </svg>
        </figure>
      );

    case "nav_compass_headings":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 175" className="w-full h-auto" role="img" aria-label="Conversão PV PM PB e RV RM">
            <rect x="0" y="0" width="640" height="175" rx="8" fill="#070c17" />
            <rect x="25" y="40" width="130" height="58" rx="8" fill="#0f172a" stroke="#38bdf8" />
            <text x="48" y="65" fill="#38bdf8" fontSize="12" fontWeight="bold">RV / PV</text>
            <text x="42" y="84" fill="#94a3b8" fontSize="10">Norte Verdadeiro</text>

            <line x1="155" y1="69" x2="235" y2="69" stroke="#22d3ee" strokeWidth="2" />
            <polygon points="238,69 230,64 230,74" fill="#22d3ee" />
            <text x="165" y="57" fill="#fbbf24" fontSize="10" fontWeight="bold">+Dmg(W) / -Dmg(E)</text>

            <rect x="240" y="40" width="145" height="58" rx="8" fill="#0f172a" stroke="#34d399" />
            <text x="272" y="65" fill="#34d399" fontSize="12" fontWeight="bold">RM / PM</text>
            <text x="262" y="84" fill="#94a3b8" fontSize="10">Norte Magnético</text>

            <line x1="385" y1="69" x2="465" y2="69" stroke="#22d3ee" strokeWidth="2" />
            <polygon points="468,69 460,64 460,74" fill="#22d3ee" />
            <text x="392" y="57" fill="#fbbf24" fontSize="10" fontWeight="bold">+Db(W) / -Db(E)</text>

            <rect x="470" y="40" width="145" height="58" rx="8" fill="#0f172a" stroke="#a78bfa" />
            <text x="518" y="65" fill="#c4b5fd" fontSize="12" fontWeight="bold">PB</text>
            <text x="495" y="84" fill="#94a3b8" fontSize="10">Norte Bússola</text>

            <text x="105" y="135" fill="#cbd5e1" fontSize="11">PV = RV + ACD   |   PM = RM + ACD   |   No retorno (B → M → V), inverta os sinais!</text>
          </svg>
        </figure>
      );

    case "nav_wind_triangle":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 205" className="w-full h-auto" role="img" aria-label="Triângulo de Velocidades">
            <rect x="0" y="0" width="640" height="205" rx="8" fill="#070c17" />
            {/* Vetor TAS (Proa) */}
            <line x1="90" y1="155" x2="430" y2="55" stroke="#38bdf8" strokeWidth="3" />
            <polygon points="434,54 423,52 426,62" fill="#38bdf8" />
            <text x="200" y="88" fill="#38bdf8" fontSize="12" fontWeight="bold">TAS (Proa Verdadeira — PV)</text>

            {/* Vetor Vento */}
            <line x1="434" y1="54" x2="520" y2="155" stroke="#fbbf24" strokeWidth="3" />
            <polygon points="522,157 513,152 521,146" fill="#fbbf24" />
            <text x="472" y="95" fill="#fbbf24" fontSize="12" fontWeight="bold">Vento (W/V)</text>

            {/* Vetor GS (Rota) */}
            <line x1="90" y1="155" x2="520" y2="155" stroke="#34d399" strokeWidth="3" />
            <polygon points="524,155 514,150 514,160" fill="#34d399" />
            <text x="245" y="177" fill="#34d399" fontSize="12" fontWeight="bold">GS (Rumo Verdadeiro — RV)</text>
            <text x="155" y="143" fill="#e2e8f0" fontSize="11">ACD = ângulo entre RV e PV (contra o vento)</text>
          </svg>
        </figure>
      );

    case "tv_airfoil_forces":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 205" className="w-full h-auto" role="img" aria-label="Perfil Aerodinâmico e Ângulo de Ataque">
            <rect x="0" y="0" width="640" height="205" rx="8" fill="#070c17" />
            {/* Vento relativo */}
            <line x1="45" y1="135" x2="210" y2="115" stroke="#67e8f9" strokeWidth="2" strokeDasharray="5 3" />
            <polygon points="214,114 205,111 206,120" fill="#67e8f9" />
            <text x="45" y="156" fill="#67e8f9" fontSize="11">Vento Relativo (oposto à trajetória)</text>

            {/* Aerofólio inclinado */}
            <path d="M220,105 C265,60 400,72 485,120 C395,128 265,124 220,105 Z" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
            <line x1="220" y1="105" x2="485" y2="120" stroke="#fbbf24" strokeWidth="1.5" strokeDasharray="3 3" />
            <text x="495" y="124" fill="#fbbf24" fontSize="11">Corda</text>
            <text x="250" y="64" fill="#34d399" fontSize="11" fontWeight="bold">Extradorso: +Velocidade, -Pressão (Bernoulli)</text>

            {/* Sustentação e Arrasto */}
            <line x1="330" y1="95" x2="330" y2="25" stroke="#34d399" strokeWidth="2.5" />
            <polygon points="330,20 325,30 335,30" fill="#34d399" />
            <text x="340" y="34" fill="#34d399" fontSize="11" fontWeight="bold">Sustentação (L)</text>

            <line x1="330" y1="95" x2="430" y2="83" stroke="#f87171" strokeWidth="2.5" />
            <polygon points="434,82 424,78 426,88" fill="#f87171" />
            <text x="440" y="86" fill="#f87171" fontSize="11" fontWeight="bold">Arrasto (D)</text>
          </svg>
        </figure>
      );

    case "tv_drag_curve":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 205" className="w-full h-auto" role="img" aria-label="Polar de Arrasto">
            <rect x="0" y="0" width="640" height="205" rx="8" fill="#070c17" />
            <line x1="65" y1="25" x2="65" y2="170" stroke="#475569" strokeWidth="2" />
            <line x1="65" y1="170" x2="585" y2="170" stroke="#475569" strokeWidth="2" />
            {/* Dp (cresce com V^2) */}
            <path d="M90,165 Q280,152 540,42" fill="none" stroke="#f87171" strokeWidth="2.5" />
            <text x="470" y="50" fill="#f87171" fontSize="11" fontWeight="bold">Parasita (∝ V²)</text>
            {/* Di (cai com 1/V^2) */}
            <path d="M90,42 Q190,140 540,164" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
            <text x="95" y="36" fill="#38bdf8" fontSize="11" fontWeight="bold">Induzido (∝ 1/V²)</text>
            {/* Total */}
            <path d="M100,32 Q255,155 540,32" fill="none" stroke="#34d399" strokeWidth="3" />
            <circle cx="265" cy="96" r="5" fill="#fbbf24" />
            <line x1="265" y1="96" x2="265" y2="170" stroke="#fbbf24" strokeDasharray="4 3" />
            <text x="215" y="188" fill="#fbbf24" fontSize="11" fontWeight="bold">L/D máx (Di = Dp → Melhor Planeio)</text>
          </svg>
        </figure>
      );

    case "tv_load_factor":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 190" className="w-full h-auto" role="img" aria-label="Fator de Carga em Curva">
            <rect x="0" y="0" width="640" height="190" rx="8" fill="#070c17" />
            <line x1="160" y1="115" x2="160" y2="175" stroke="#f87171" strokeWidth="2.5" />
            <text x="168" y="168" fill="#f87171" fontSize="11" fontWeight="bold">Peso (W)</text>
            <line x1="160" y1="115" x2="225" y2="30" stroke="#34d399" strokeWidth="2.5" />
            <text x="230" y="38" fill="#34d399" fontSize="11" fontWeight="bold">Sustentação Total (L)</text>
            <line x1="160" y1="115" x2="160" y2="30" stroke="#64748b" strokeDasharray="4 3" />
            <text x="172" y="65" fill="#fbbf24" fontSize="11">φ</text>
            <line x1="95" y1="75" x2="225" y2="155" stroke="#94a3b8" strokeWidth="4" />

            <rect x="315" y="25" width="295" height="140" rx="8" fill="#0f172a" stroke="#1e293b" />
            <text x="332" y="50" fill="#67e8f9" fontSize="12" fontWeight="bold">Curva Nivelada: n = 1 / cos(φ)</text>
            <text x="332" y="76" fill="#cbd5e1" fontSize="11">• φ = 0°  → n = 1,00 G → Vs × 1,00</text>
            <text x="332" y="98" fill="#cbd5e1" fontSize="11">• φ = 45° → n = 1,41 G → Vs × 1,19</text>
            <text x="332" y="120" fill="#fbbf24" fontSize="11" fontWeight="bold">• φ = 60° → n = 2,00 G → Vs × 1,414 (+41%)</text>
            <text x="332" y="146" fill="#94a3b8" fontSize="10">Vs_curva = Vs × √n</text>
          </svg>
        </figure>
      );

    case "tv_axes_stability":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 190" className="w-full h-auto" role="img" aria-label="Três Eixos da Aeronave">
            <rect x="0" y="0" width="640" height="190" rx="8" fill="#070c17" />
            <rect x="25" y="30" width="185" height="130" rx="8" fill="#0f172a" stroke="#38bdf8" />
            <text x="42" y="58" fill="#38bdf8" fontSize="12" fontWeight="bold">Eixo Longitudinal</text>
            <text x="42" y="84" fill="#e2e8f0" fontSize="11">Movimento: Rolamento</text>
            <text x="42" y="106" fill="#34d399" fontSize="11">Comando: Ailerons</text>
            <text x="42" y="132" fill="#94a3b8" fontSize="10">Estabilidade: Diedro (+)</text>

            <rect x="228" y="30" width="185" height="130" rx="8" fill="#0f172a" stroke="#fbbf24" />
            <text x="245" y="58" fill="#fbbf24" fontSize="12" fontWeight="bold">Eixo Lateral</text>
            <text x="245" y="84" fill="#e2e8f0" fontSize="11">Movimento: Arfagem</text>
            <text x="245" y="106" fill="#34d399" fontSize="11">Comando: Profundor</text>
            <text x="245" y="132" fill="#94a3b8" fontSize="10">Estabilidade: Posição do CG</text>

            <rect x="430" y="30" width="185" height="130" rx="8" fill="#0f172a" stroke="#a78bfa" />
            <text x="447" y="58" fill="#c4b5fd" fontSize="12" fontWeight="bold">Eixo Vertical</text>
            <text x="447" y="84" fill="#e2e8f0" fontSize="11">Movimento: Guinada</text>
            <text x="447" y="106" fill="#34d399" fontSize="11">Comando: Leme</text>
            <text x="447" y="132" fill="#94a3b8" fontSize="10">Estabilidade: Estab. Vertical</text>
          </svg>
        </figure>
      );

    case "cta_airframe_parts":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 185" className="w-full h-auto" role="img" aria-label="Estruturas de Fuselagem">
            <rect x="0" y="0" width="640" height="185" rx="8" fill="#070c17" />
            <rect x="25" y="25" width="185" height="135" rx="8" fill="#0f172a" stroke="#64748b" />
            <text x="40" y="50" fill="#e2e8f0" fontSize="12" fontWeight="bold">Treliça Tubular</text>
            <text x="40" y="75" fill="#94a3b8" fontSize="10">Tubos de aço soldados</text>
            <text x="40" y="95" fill="#94a3b8" fontSize="10">suportam cargas; tela apenas</text>
            <text x="40" y="112" fill="#94a3b8" fontSize="10">dá forma aerodinâmica.</text>

            <rect x="228" y="25" width="185" height="135" rx="8" fill="#0f172a" stroke="#38bdf8" />
            <text x="243" y="50" fill="#38bdf8" fontSize="12" fontWeight="bold">Monocoque</text>
            <text x="243" y="75" fill="#94a3b8" fontSize="10">Revestimento (casca) e</text>
            <text x="243" y="95" fill="#94a3b8" fontSize="10">cavernas absorvem TODA carga</text>
            <text x="243" y="112" fill="#fbbf24" fontSize="10">(sem longarinas).</text>

            <rect x="430" y="25" width="185" height="135" rx="8" fill="#0f172a" stroke="#34d399" />
            <text x="445" y="50" fill="#34d399" fontSize="12" fontWeight="bold">Semimonocoque</text>
            <text x="445" y="75" fill="#cbd5e1" fontSize="10">Revestimento trabalhante +</text>
            <text x="445" y="95" fill="#cbd5e1" fontSize="10">cavernas + longarinas e</text>
            <text x="445" y="112" fill="#cbd5e1" fontSize="10">reforçadores (stringers).</text>
          </svg>
        </figure>
      );

    case "cta_four_stroke":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 185" className="w-full h-auto" role="img" aria-label="Ciclo 4 Tempos">
            <rect x="0" y="0" width="640" height="185" rx="8" fill="#070c17" />
            {[
              { x: 20, t: "1. Admissão", d1: "Pistão DESCE", d2: "Adm: ABERTA", d3: "Esc: Fechada", c: "#38bdf8" },
              { x: 175, t: "2. Compressão", d1: "Pistão SOBE", d2: "Adm: Fechada", d3: "Esc: Fechada", c: "#fbbf24" },
              { x: 330, t: "3. Combustão ★", d1: "Pistão DESCE", d2: "PRODUZ TRABALHO", d3: "Ambas Fechadas", c: "#34d399" },
              { x: 485, t: "4. Escapamento", d1: "Pistão SOBE", d2: "Adm: Fechada", d3: "Esc: ABERTA", c: "#f87171" },
            ].map((s) => (
              <g key={s.t}>
                <rect x={s.x} y="25" width="138" height="130" rx="8" fill="#0f172a" stroke={s.c} />
                <text x={s.x + 12} y="50" fill={s.c} fontSize="11.5" fontWeight="bold">{s.t}</text>
                <text x={s.x + 12} y="80" fill="#e2e8f0" fontSize="10.5">{s.d1}</text>
                <text x={s.x + 12} y="104" fill="#cbd5e1" fontSize="10">{s.d2}</text>
                <text x={s.x + 12} y="124" fill="#94a3b8" fontSize="10">{s.d3}</text>
              </g>
            ))}
            <text x="155" y="175" fill="#94a3b8" fontSize="11">Ciclo completo = 2 voltas do virabrequim (720°) • Ignição ocorre pouco antes do PMS</text>
          </svg>
        </figure>
      );

    case "cta_pitot_static":
      return (
        <figure className="rounded-xl border border-slate-800 bg-[#070c17] p-4 space-y-2">
          <svg viewBox="0 0 640 190" className="w-full h-auto" role="img" aria-label="Sistema Pitot-Estático">
            <rect x="0" y="0" width="640" height="190" rx="8" fill="#070c17" />
            <rect x="25" y="25" width="175" height="52" rx="6" fill="#0f172a" stroke="#38bdf8" />
            <text x="42" y="48" fill="#38bdf8" fontSize="12" fontWeight="bold">Tubo de Pitot</text>
            <text x="42" y="66" fill="#94a3b8" fontSize="10">Pressão Total (Est + Din)</text>

            <rect x="25" y="110" width="175" height="52" rx="6" fill="#0f172a" stroke="#fbbf24" />
            <text x="42" y="133" fill="#fbbf24" fontSize="12" fontWeight="bold">Tomada Estática</text>
            <text x="42" y="151" fill="#94a3b8" fontSize="10">Apenas Pressão Estática</text>

            {/* Conexões */}
            <line x1="200" y1="51" x2="320" y2="42" stroke="#38bdf8" strokeWidth="2" />
            <line x1="200" y1="136" x2="320" y2="55" stroke="#fbbf24" strokeWidth="2" />
            <line x1="200" y1="136" x2="320" y2="96" stroke="#fbbf24" strokeWidth="2" />
            <line x1="200" y1="136" x2="320" y2="148" stroke="#fbbf24" strokeWidth="2" />

            <rect x="320" y="20" width="290" height="44" rx="6" fill="#0f172a" stroke="#34d399" />
            <text x="336" y="40" fill="#34d399" fontSize="12" fontWeight="bold">Velocímetro (ASI)</text>
            <text x="336" y="56" fill="#cbd5e1" fontSize="10">Pitot + Estática (mede P_dinâmica)</text>

            <rect x="320" y="74" width="290" height="44" rx="6" fill="#0f172a" stroke="#94a3b8" />
            <text x="336" y="94" fill="#e2e8f0" fontSize="12" fontWeight="bold">Altímetro</text>
            <text x="336" y="110" fill="#94a3b8" fontSize="10">Somente Estática (cápsula aneroide)</text>

            <rect x="320" y="128" width="290" height="44" rx="6" fill="#0f172a" stroke="#94a3b8" />
            <text x="336" y="148" fill="#e2e8f0" fontSize="12" fontWeight="bold">Variômetro (VSI / Climb)</text>
            <text x="336" y="164" fill="#94a3b8" fontSize="10">Somente Estática (tubo capilar)</text>
          </svg>
        </figure>
      );

    default:
      return null;
  }
}
