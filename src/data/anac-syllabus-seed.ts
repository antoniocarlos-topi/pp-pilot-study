import type { DisciplineCode, ValidationStatus } from "@/types/domain";

export interface SeedSource {
  key: string;
  title: string;
  url: string;
  version_or_date: string;
  consulted_at: string;
  is_official: boolean;
  notes: string;
}

export interface SeedTopic {
  title: string;
  description: string;
  validation_status: ValidationStatus;
  subtopics?: string[];
}

export interface SeedModule {
  title: string;
  description: string;
  validation_status: ValidationStatus;
  source_key: string;
  topics: SeedTopic[];
}

export interface SeedDiscipline {
  code: DisciplineCode;
  slug: string;
  name: string;
  description: string;
  manual_priority_weight: number;
  is_initial_highest_priority: boolean;
  sort_order: number;
  historical_reference: {
    percentage: number;
    is_approximate: boolean;
    approximate_context: string | null;
    notes: string;
  };
  modules: SeedModule[];
}

export const VERIFIED_ANAC_SOURCES: SeedSource[] = [
  {
    key: "anac_is_00_003h",
    title: "ANAC — Instrução Suplementar nº 00-003 (IS 00-003H): Exames Teóricos",
    url: "https://www.gov.br/anac/pt-br/assuntos/legislacao/acervo-normativo/is/is-00-003",
    version_or_date: "Revisão IS 00-003H",
    consulted_at: "2026-12-08",
    is_official: true,
    notes:
      "Confirma as 5 disciplinas da banca de Piloto Privado (REG, MET, NAV, TV, CT), 20 questões por matéria, mínimo de 70% por matéria e 3 horas totais de exame.",
  },
  {
    key: "anac_is_141_007",
    title: "ANAC — Instrução Suplementar nº 141-007 (Programas de Instrução - RBAC 61/141)",
    url: "https://www.gov.br/anac",
    version_or_date: "Vigente conforme portal ANAC",
    consulted_at: "2026-12-08",
    is_official: true,
    notes:
      "Diretrizes de programas de instrução por competências e objetivos de aprendizagem. Tópicos granulares marcados como pendentes de validação devem ser conferidos contra o Apêndice D da IS 00-003H.",
  },
];

/**
 * Estrutura inicial das 5 disciplinas de Piloto Privado (ANAC).
 * - A existência e nomenclatura das 5 matérias está confirmada na IS 00-003H.
 * - Módulos/assuntos detalhados são estruturados como referência didática inicial e marcados como
 *   'pending_validation' até conferência pelo estudante contra o Apêndice D vigente da IS 00-003H.
 */
export const INITIAL_DISCIPLINES_SEED: SeedDiscipline[] = [
  {
    code: "REG",
    slug: "regulamentos-de-trafego-aereo",
    name: "Regulamentos de Tráfego Aéreo",
    description:
      "Normas, regras do ar (VFR), classificação do espaço aéreo, serviços ATS, plano de voo, fraseologia e legislação aeronáutica.",
    manual_priority_weight: 1.6,
    is_initial_highest_priority: true,
    sort_order: 1,
    historical_reference: {
      percentage: 40,
      is_approximate: false,
      approximate_context: null,
      notes: "Referência histórica inicial informada pelo estudante (data não informada).",
    },
    modules: [
      {
        title: "Estrutura da Aviação Civil e Legislação Básica",
        description: "OACI, ANAC, DECEA e noções do Código Brasileiro de Aeronáutica.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Organização da Aviação Civil (OACI, ANAC e DECEA)",
            description: "Convenção de Chicago, anexos OACI e autoridades aeronáuticas brasileiras.",
            validation_status: "pending_validation",
            subtopics: ["Convenção de Chicago e Liberdades do Ar", "Atribuições ANAC e DECEA"],
          },
          {
            title: "Documentação Obrigatória e Licenças (RBAC 61)",
            description: "Documentos da aeronave e habilitações/CMA da tripulação.",
            validation_status: "pending_validation",
          },
        ],
      },
      {
        title: "Regras do Ar e Espaço Aéreo Brasileiro",
        description: "Regras de Voo Visual (VFR), VMC, prioridades e classes de espaço aéreo.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Classificação do Espaço Aéreo (Classes A a G)",
            description: "Separação, serviços ATS prestados, limites de velocidade e requisitos de rádio/transponder.",
            validation_status: "pending_validation",
            subtopics: ["Espaços A, B, C, D", "Espaços E, F, G", "ATZ, CTR, TMA, CTA e FIR"],
          },
          {
            title: "Regras de Voo Visual (VFR) e Mínimos VMC",
            description: "Mínimos de visibilidade, teto, distância de nuvens e altitudes mínimas.",
            validation_status: "pending_validation",
          },
          {
            title: "Direito de Passagem, Prioridades e Luzes",
            description: "Convergência, ultrapassagem, aproximação frontal e sinais luminosos.",
            validation_status: "pending_validation",
          },
        ],
      },
      {
        title: "Plano de Voo, Serviços ATS e Fraseologia",
        description: "Preenchimento de plano de voo VFR, controle, informação, alerta e comunicações.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Plano de Voo VFR (FPL e NTV)",
            description: "Apresentação, antecedência, validade, alteração, cancelamento e encerramento.",
            validation_status: "pending_validation",
          },
          {
            title: "Fraseologia Padrão e Emergências",
            description: "Alfabeto fonético, chamadas iniciais, códigos transponder e socorro/urgência.",
            validation_status: "pending_validation",
          },
        ],
      },
    ],
  },
  {
    code: "NAV",
    slug: "navegacao-aerea",
    name: "Navegação Aérea",
    description:
      "Coordenadas, cartografia, magnetismo terrestre, triângulo de ventos, computador de voo (E6B), fusos horários e navegação visual/estimada.",
    manual_priority_weight: 1.0,
    is_initial_highest_priority: false,
    sort_order: 2,
    historical_reference: {
      percentage: 35,
      is_approximate: false,
      approximate_context: null,
      notes: "Referência histórica inicial informada pelo estudante (data não informada).",
    },
    modules: [
      {
        title: "A Terra, Coordenadas e Fusos Horários",
        description: "Latitude, longitude, antípodas, hora UTC (Zulu), hora legal e hora local.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Coordenadas Geográficas e Círculos Terrestres",
            description: "Equador, meridianos, paralelos, diferenças de latitude/longitude e distância em NM.",
            validation_status: "pending_validation",
          },
          {
            title: "Fusos Horários e Conversão UTC / Hora Legal",
            description: "Cálculo de fuso horário, nascer/pôr do sol e passagem por meridianos.",
            validation_status: "pending_validation",
          },
        ],
      },
      {
        title: "Cartografia e Magnetismo Terrestre",
        description: "Projeções Lambert e Mercator, escalas, declinação magnética e desvio bússola.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Cartas Aeronáuticas VFR (WAC / Carta Visual)",
            description: "Projeções conformes, escalas e simbologia aeronáutica.",
            validation_status: "pending_validation",
          },
          {
            title: "Magnetismo: Norte Verdadeiro, Magnético e Bússola",
            description: "Conversões entre RV, RM, PV, PM e PB usando DMG e DB.",
            validation_status: "pending_validation",
          },
        ],
      },
      {
        title: "Triângulo de Ventos e Computador de Voo (E6B)",
        description: "Cálculos de proa, deriva, GS, TAS, tempo, consumo de combustível e autonomia.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Triângulo de Velocidades e Correção de Deriva",
            description: "Relação entre RV, PV, vento, ângulo de deriva e velocidade solo (GS).",
            validation_status: "pending_validation",
          },
          {
            title: "Computador de Voo (E6B) e Planejamento VFR",
            description: "Velocidade aerodinâmica (VA/TAS), consumo, autonomia, distância e pé-de-galinha.",
            validation_status: "pending_validation",
          },
        ],
      },
    ],
  },
  {
    code: "CTA",
    slug: "conhecimentos-tecnicos-de-aeronaves",
    name: "Conhecimentos Técnicos de Aeronaves",
    description:
      "Estrutura da aeronave, motor a pistão 4 tempos, sistemas de combustível, ignição, lubrificação, elétrico, hélices e instrumentos.",
    manual_priority_weight: 1.0,
    is_initial_highest_priority: false,
    sort_order: 3,
    historical_reference: {
      percentage: 45,
      is_approximate: false,
      approximate_context: null,
      notes: "Referência histórica inicial informada pelo estudante (data não informada).",
    },
    modules: [
      {
        title: "Estrutura e Trem de Pouso",
        description: "Fuselagem, asas, empenagem, superfícies e trens de pouso.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Tipos de Estrutura (Treliça, Monocoque e Semimonocoque)",
            description: "Esforços estruturais (tração, compressão, torção, flexão e cisalhamento).",
            validation_status: "pending_validation",
          },
          {
            title: "Trem de Pouso, Freios e Superfícies",
            description: "Configuração triciclo e convencional, amortecimento e comandos.",
            validation_status: "pending_validation",
          },
        ],
      },
      {
        title: "Grupo Motopropulsor e Sistemas do Motor",
        description: "Ciclo Otto 4 tempos, alimentação, ignição por magnetos, lubrificação e arrefecimento.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Motor a Pistão 4 Tempos e Componentes",
            description: "Admissão, compressão, combustão/expansão e escapamento.",
            validation_status: "pending_validation",
          },
          {
            title: "Sistemas de Alimentação, Combustível e Formação de Gelo no Carburador",
            description: "Mistura ar-combustível, AVGAS 100LL, detonação, pré-ignição e aquecimento do carburador.",
            validation_status: "pending_validation",
          },
          {
            title: "Sistema de Ignição (Magnetos), Lubrificação e Sistema Elétrico",
            description: "Ignição dupla independente, bateria, alternador e controle de temperatura/pressão de óleo.",
            validation_status: "pending_validation",
          },
        ],
      },
      {
        title: "Hélices e Instrumentos de Bordo",
        description: "Hélices de passo fixo/variável e instrumentos barométricos, giroscópicos e do motor.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Hélices (Passo Fixo e Passo Variável)",
            description: "Passo geométrico, passo efetivo, recuo e controle de rotação.",
            validation_status: "pending_validation",
          },
          {
            title: "Instrumentos Barométricos e Giroscópicos",
            description: "Sistema Pitot-Estático (velocímetro, altímetro, climb) e giroscópios (horizonte, direcional, pau-e-bola).",
            validation_status: "pending_validation",
          },
        ],
      },
    ],
  },
  {
    code: "MET",
    slug: "meteorologia",
    name: "Meteorologia",
    description:
      "Atmosfera padrão (ISA), pressão e altimetria, temperatura/umidade, ventos, nuvens, nevoeiros, frentes, trovoadas, gelo e METAR/TAF.",
    manual_priority_weight: 1.0,
    is_initial_highest_priority: false,
    sort_order: 4,
    historical_reference: {
      percentage: 50,
      is_approximate: true,
      approximate_context: "Valor aproximado (~50%) de uma avaliação posterior; contexto exato não informado.",
      notes: "Referência histórica aproximada informada pelo estudante (data não informada).",
    },
    modules: [
      {
        title: "Atmosfera, Pressão, Altimetria e Temperatura",
        description: "Camadas atmosféricas, ISA, QNH/QFE/QNE, umidade e estabilidade.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Atmosfera Padrão (ISA) e Camadas Atmosféricas",
            description: "Troposfera, tropopausa, estratosfera e gradiente térmico padrão.",
            validation_status: "pending_validation",
          },
          {
            title: "Pressão Atmosférica e Altimetria (QNH, QFE e QNE)",
            description: "Erros altimétricos por variação de pressão e temperatura, nível de transição e altitude de transição.",
            validation_status: "pending_validation",
          },
          {
            title: "Umidade, Ponto de Orvalho e Estabilidade Atmosférica",
            description: "Processos adiabáticos, condensação, inversão térmica e instabilidade.",
            validation_status: "pending_validation",
          },
        ],
      },
      {
        title: "Ventos, Nuvens, Massas de Ar e Frentes",
        description: "Circulação atmosférica, classificação de nuvens, nevoeiros e sistemas frontais.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Circulação Geral, Ventos e Brisas",
            description: "Gradiente bárico, Coriolis, atrito, lei de Buys-Ballot, brisas marítima/terrestre e de vale/montanha.",
            validation_status: "pending_validation",
          },
          {
            title: "Nuvens e Nevoeiros",
            description: "Classificação internacional (gêneros), formação e tipos de nevoeiros.",
            validation_status: "pending_validation",
          },
          {
            title: "Massas de Ar e Frentes (Fria, Quente, Oclusa e Estacionária)",
            description: "Características do tempo associado antes, durante e após a passagem frontal.",
            validation_status: "pending_validation",
          },
        ],
      },
      {
        title: "Fenômenos Severos e Códigos Meteorológicos",
        description: "Trovoadas, turbulência, formação de gelo, METAR, SPECI, TAF e SIGMET.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Trovoadas, Turbulência, Windshear e Formação de Gelo",
            description: "Estágios da trovoada, tipos de gelo (claro, escarcha, geada) e riscos operacionais.",
            validation_status: "pending_validation",
          },
          {
            title: "Decodificação de METAR, SPECI, TAF e Cartas SIGWX",
            description: "Leitura operacional de boletins, previsões e avisos meteorológicos.",
            validation_status: "pending_validation",
          },
        ],
      },
    ],
  },
  {
    code: "TV",
    slug: "teoria-de-voo",
    name: "Teoria de Voo",
    description:
      "Física aplicada, perfis aerodinâmicos, sustentação e arrasto, comandos de voo, hipersustentadores, estabilidade, estol e fator de carga.",
    manual_priority_weight: 1.0,
    is_initial_highest_priority: false,
    sort_order: 5,
    historical_reference: {
      percentage: 55,
      is_approximate: false,
      approximate_context: null,
      notes: "Referência histórica inicial informada pelo estudante (data não informada).",
    },
    modules: [
      {
        title: "Aerodinâmica Básica e Forças em Voo",
        description: "Bernoulli, Newton, perfis alares, sustentação e arrasto.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Princípios Físicos e Geometria da Asa",
            description: "Teorema de Bernoulli, equação da continuidade, corda, envergadura, perfil e ângulo de ataque.",
            validation_status: "pending_validation",
          },
          {
            title: "Sustentação, Arrasto (Induzido e Parasita) e Voo Nivelado",
            description: "Equilíbrio de forças, velocidade de máximo alcance e máxima autonomia.",
            validation_status: "pending_validation",
          },
        ],
      },
      {
        title: "Comandos de Voo, Hipersustentadores e Estabilidade",
        description: "Eixos da aeronave, superfícies primárias/secundárias, flaps, slats e estabilidade.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Comandos Primários, Compensadores e Hipersustentadores",
            description: "Ailerons (guinada adversa), profundor, leme, flaps e spoilers.",
            validation_status: "pending_validation",
          },
          {
            title: "Estabilidade Estática e Dinâmica (Longitudinal, Lateral e Direcional)",
            description: "Diedro, enflechamento, efeito quilha e papel do CG na estabilidade.",
            validation_status: "pending_validation",
          },
        ],
      },
      {
        title: "Manobras, Estol e Peso e Balanceamento",
        description: "Subida, descida, curva, fator de carga, estol, parafuso e limites de CG.",
        validation_status: "pending_validation",
        source_key: "anac_is_00_003h",
        topics: [
          {
            title: "Estol, Parafuso e Fator de Carga em Curvas",
            description: "Ângulo crítico, aumento da velocidade de estol com inclinação e envelope de voo.",
            validation_status: "pending_validation",
          },
          {
            title: "Peso e Balanceamento (Centro de Gravidade)",
            description: "Momento, braço, limites dianteiro/traseiro do CG e efeitos no desempenho.",
            validation_status: "pending_validation",
          },
        ],
      },
    ],
  },
];
