import type { DisciplineCode, ValidationStatus } from "@/types/domain";

export const SYLLABUS_CATALOG_VERSION = "2026-12-10-anac-is00-003h-ppa-v2";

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
    title: "ANAC — Instrução Suplementar nº 00-003H (Exames Teóricos, Apêndices C e D)",
    url: "https://pergamum.anac.gov.br/pergamum/vinculos/IS00-003H.pdf",
    version_or_date: "Portaria nº 16.119/SIA (30/12/2024, vigência 01/03/2025)",
    consulted_at: "2026-12-10",
    is_official: true,
    notes:
      "Estrutura oficial da banca de Piloto Privado de Avião (PPA): 5 provas (REG, MET, NAV, TV, CTA), 20 questões cada, mínimo de 70% por matéria e objetivos de aprendizagem no Apêndice D.",
  },
  {
    key: "anac_portaria_9592",
    title: "ANAC — Anexo I à Portaria nº 9.592/SPL (Objetivos de Aprendizado — Exame PPA)",
    url: "https://www.anac.gov.br/assuntos/legislacao/legislacao-1/portarias/2023/anexo-i-a-portaria-no-9-592-spl-de-21-de-outubro-de-2022-no-exame-ppa",
    version_or_date: "Portaria nº 9.592/SPL (publicado 03/10/2023)",
    consulted_at: "2026-12-10",
    is_official: true,
    notes:
      "Detalhamento oficial item a item dos objetivos de aprendizado avaliados nas provas de TV, MET, NAV, CTA e REG para Piloto Privado de Avião.",
  },
  {
    key: "anac_rbac_is141",
    title: "ANAC — RBAC nº 61, RBAC nº 67, RBAC nº 91 e IS nº 141-007",
    url: "https://www.gov.br/anac/pt-br/assuntos/legislacao",
    version_or_date: "Acervo normativo vigente ANAC",
    consulted_at: "2026-12-10",
    is_official: true,
    notes:
      "Requisitos para licença de Piloto Privado (RBAC 61 Subparte D), Certificado Médico Aeronáutico CMA (RBAC 67), regras gerais de operação (RBAC 91) e programas de instrução (IS 141-007).",
  },
  {
    key: "decea_trafego",
    title: "DECEA — ICA 100-12 (Regras do Ar), ICA 100-11 (Plano de Voo), ICA 100-37 (ATS) e MCA 100-16 (Fraseologia)",
    url: "https://publicacoes.decea.mil.br/",
    version_or_date: "Publicações vigentes DECEA / MCA 100-16",
    consulted_at: "2026-12-10",
    is_official: true,
    notes:
      "Normas brasileiras de tráfego aéreo aplicáveis ao voo VFR, classificação do espaço aéreo, mínimos VMC, plano de voo e fraseologia padrão.",
  },
  {
    key: "decea_met",
    title: "DECEA / REDEMET — Meteorologia Aeronáutica (ICA 105-15 / MCA 105-2)",
    url: "https://www.redemet.aer.mil.br/",
    version_or_date: "Publicações vigentes DECEA / Rede de Meteorologia",
    consulted_at: "2026-12-10",
    is_official: true,
    notes:
      "Códigos e previsões meteorológicas aeronáuticas (METAR, SPECI, TAF, SIGMET, AIRMET, GAMET, cartas SIGWX) e rede de centros meteorológicos.",
  },
  {
    key: "cenipa_sipaer",
    title: "CENIPA / COMAER — Decreto nº 9.540/2018, NSCA 3-13 e ICA 3-7 (SIPAER)",
    url: "https://www.gov.br/cenipa",
    version_or_date: "Normativos vigentes SIPAER",
    consulted_at: "2026-12-10",
    is_official: true,
    notes:
      "Investigação e prevenção de acidentes aeronáuticos no Brasil, reporte voluntário (RELPREV) e cultura de segurança operacional.",
  },
];

/**
 * Grade curricular completa e desduplicada para Piloto Privado de Avião (ANAC PPA).
 * Combina os objetivos oficiais publicados pela ANAC (IS 00-003H + Portaria 9.592/SPL),
 * normas do DECEA/CENIPA e tópicos recorrentes de simulados/provas sem repetição.
 */
export const INITIAL_DISCIPLINES_SEED: SeedDiscipline[] = [
  {
    code: "REG",
    slug: "regulamentos-de-trafego-aereo",
    name: "Regulamentos de Tráfego Aéreo",
    description:
      "Legislação aeronáutica (CBA, RBAC 61/67/91), regras do ar VFR (ICA 100-12), espaço aéreo, serviços ATS, fraseologia (MCA 100-16), plano de voo (ICA 100-11), aeródromos e SIPAER.",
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
        title: "Sistema de Aviação Civil e Legislação",
        description: "Convenção de Chicago, OACI, órgãos nacionais, CBA, RBACs, registros, licenças e CMA.",
        validation_status: "confirmed_official",
        source_key: "anac_rbac_is141",
        topics: [
          {
            title: "Convenção de Chicago de 1944 e Soberania do Espaço Aéreo",
            description: "Contexto histórico, princípios gerais (Doc 7300), cabotagem, voos regulares vs não regulares e as cinco liberdades do ar.",
            validation_status: "confirmed_official",
            subtopics: ["Soberania e território", "2 liberdades técnicas (trânsito)", "3 liberdades comerciais"],
          },
          {
            title: "OACI/ICAO e Organizações Internacionais",
            description: "Assembleia, Conselho, Comissão de Navegação Aérea (ANC), Anexos 1 a 19, SARPs, Documentos e organismos (IATA, CLAC, SRVSOP).",
            validation_status: "confirmed_official",
          },
          {
            title: "Organização da Aviação Civil Brasileira",
            description: "Papel e atribuições da ANAC (Lei 11.182/2005), do DECEA, do COMAER, da SAC e do CENIPA.",
            validation_status: "confirmed_official",
          },
          {
            title: "Marco Regulatório e Hierarquia de Publicações",
            description: "Código Brasileiro de Aeronáutica (Lei 7.565/1986), Lei do Aeronauta (Lei 13.475/2017), RBAC, IS, ICA, MCA e AIC.",
            validation_status: "confirmed_official",
          },
          {
            title: "Marcas de Nacionalidade, Matrícula e Aeronavegabilidade",
            description: "Prefixos brasileiros (PP, PR, PT, PU, PS), RAB, Certificado de Matrícula (CM) e Certificado de Aeronavegabilidade (CA — Anexo 7 e 8).",
            validation_status: "confirmed_official",
          },
          {
            title: "Licenças, Habilitações e Experiência Recente (RBAC 61)",
            description: "Prerrogativas e limitações do Piloto Privado (PPA), habilitações de classe/tipo (MNTE/MLTE), revalidação e 3 pousos/decolagens em 90 dias.",
            validation_status: "confirmed_official",
          },
          {
            title: "Certificado Médico Aeronáutico — CMA (RBAC 67)",
            description: "Classes de CMA (1ª, 2ª, 4ª e 5ª), validade por faixa etária, exigência para PPA e conduta em diminuição de aptidão médica.",
            validation_status: "confirmed_official",
          },
          {
            title: "Documentos Obrigatórios a Bordo e Responsabilidades do PIC",
            description: "Porte obrigatório (CM, CA, NSCA/Manual de Voo, Diário de Bordo, Apólice RETA, licença, CMA, CIV) e deveres pré-voo segundo RBAC 91.",
            validation_status: "confirmed_official",
          },
          {
            title: "Proficiência Linguística (ICAO) e Restrições de Idade (RBAC 61)",
            description: "Níveis de proficiência linguística (ex.: Nível 4 operacional) em operações internacionais e limites aplicáveis a partir dos 60 anos.",
            validation_status: "confirmed_official",
          },
          {
            title: "Direito Privado Internacional (Varsóvia, Montreal 1999 e Roma)",
            description: "Responsabilidade civil por passageiros, bagagens, cargas e danos causados a terceiros na superfície, além da Facilitação (Anexo 9).",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Regras do Ar e Regras de Voo Visual (VFR)",
        description: "Prevenção de colisões, mínimos meteorológicos VMC, altimetria operacional, níveis semicirculares e operação VFR.",
        validation_status: "confirmed_official",
        source_key: "decea_trafego",
        topics: [
          {
            title: "Autoridade do PIC, Prevenção de Colisões e Circulação no Solo",
            description: "Aplicabilidade das Regras do Ar (ICA 100-12 / Anexo 2), autoridade final do piloto em comando, proibição de psicoativos e táxi no solo.",
            validation_status: "confirmed_official",
          },
          {
            title: "Regras de Direito de Passagem e Prioridades em Voo",
            description: "Aproximação de frente, convergência por categoria de aeronave, ultrapassagem e prioridade para pouso e emergência.",
            validation_status: "confirmed_official",
          },
          {
            title: "Condições para Voo VFR e Mínimos Meteorológicos VMC",
            description: "Mínimos de visibilidade (5 km / 8 km), teto (1.500 ft em AD), distância vertical/horizontal de nuvens e referências visuais com o solo.",
            validation_status: "confirmed_official",
          },
          {
            title: "VFR Especial, VFR Noturno e Diferenças VFR vs IFR",
            description: "Requisitos para VFR especial (diurno, até 140 kt, teto 1.000 ft, visibilidade 3.000 m), requisitos VFR noturno (homologação/27 NM) e mudança VFR/IFR.",
            validation_status: "confirmed_official",
          },
          {
            title: "Altimetria Operacional (QNH, QFE e QNE 1013,2 hPa)",
            description: "Uso correto de QNH, QFE e pressão padrão, definição de altitude, altura, nível de voo (FL), altitude de transição (TA) e nível de transição (TL).",
            validation_status: "confirmed_official",
          },
          {
            title: "Níveis de Cruzeiro VFR e Tabela Semicircular",
            description: "Seleção de FL/altitudes VFR por rumo magnético (000°–179° ímpares + 500 ft; 180°–359° pares + 500 ft), FL 35 a FL 145 acima de 3.000 ft AGL.",
            validation_status: "confirmed_official",
          },
          {
            title: "Limites de Velocidade, Altitudes Mínimas e Luzes da Aeronave",
            description: "Limite de 250 kt abaixo de FL100, alturas mínimas sobre cidades (1.000 ft acima do maior obstáculo em 600 m) e áreas desabitadas (500 ft), luzes de navegação e anticolisão.",
            validation_status: "confirmed_official",
          },
          {
            title: "Corredores Visuais (REA/REH) e Operação em Aeródromos",
            description: "Condições de decolagem, pouso, trânsito em rotas especiais de aeronaves (REA) e operação em aeródromos controlados e não controlados.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Espaço Aéreo e Serviços de Tráfego Aéreo (ATS)",
        description: "Classes A–G, estruturas de espaço aéreo, órgãos ATS, autorizações e circuito de tráfego.",
        validation_status: "confirmed_official",
        source_key: "decea_trafego",
        topics: [
          {
            title: "Classificação do Espaço Aéreo Brasileiro (Classes A a G)",
            description: "Regras de voo permitidas, separação prestada, requisito de autorização ATC, rádio bilateral e limites de velocidade por classe.",
            validation_status: "confirmed_official",
            subtopics: ["Classes A, B, C e D", "Classes E, F e G"],
          },
          {
            title: "Áreas Proibidas, Restritas, Perigosas e Condicionadas",
            description: "Designação (SBR-P, SBR-R, SBR-D), interpretação em cartas/NOTAM e restrições operacionais.",
            validation_status: "confirmed_official",
          },
          {
            title: "Divisões do Espaço Aéreo: FIR, UIR, CTA, TMA, CTR e ATZ",
            description: "Limites horizontais e verticais das estruturas ATS no Brasil e responsabilidades de cada espaço.",
            validation_status: "confirmed_official",
          },
          {
            title: "Serviços ATS: ATC, FIS, Alerta e Assessoramento",
            description: "Objetivos dos Serviços de Tráfego Aéreo (Anexo 11 / ICA 100-37), serviço de informação de voo (ATIS/FIS) e serviço de alerta.",
            validation_status: "confirmed_official",
          },
          {
            title: "Órgãos ATS: TWR, APP, ACC, AFIS (Rádio) e Solo/Tráfego",
            description: "Funções, jurisdição e transferência de controle entre órgãos operacionais.",
            validation_status: "confirmed_official",
          },
          {
            title: "Autorizações ATC, Separação Visual e Esteira de Turbulência",
            description: "Elementos de uma autorização ATC, coordenação de tráfego local essencial e mínimos de separação por categoria de esteira.",
            validation_status: "confirmed_official",
          },
          {
            title: "Circuito de Tráfego Padrão e Procedimentos de Entrada/Saída",
            description: "Perna contra o vento, de través, do vento, base e final; circuito padrão pela esquerda e adaptação para pista não controlada.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Fraseologia Aeronáutica, Transponder e Emergências",
        description: "MCA 100-16, comunicação bilateral, códigos SSR, falha de comunicações e interceptação.",
        validation_status: "confirmed_official",
        source_key: "decea_trafego",
        topics: [
          {
            title: "Alfabeto Fonético Internacional e Pronúncia de Algarismos (MCA 100-16)",
            description: "Soletração Alfa–Zulu, pronúncia padrão em português e inglês de frequências, níveis, proas, ajuste QNH, hora e altitude.",
            validation_status: "confirmed_official",
          },
          {
            title: "Expressões Padronizadas, Indicativos e Cotejamento Obrigatório",
            description: "Uso de AFIRMO, NEGATIVO, CIENTE, COTEJE, WILCO, STANDBY, UNABLE e lista de itens que exigem cotejamento (readback).",
            validation_status: "confirmed_official",
          },
          {
            title: "Operação de Transponder (Modos A, C, S) e Códigos Especiais",
            description: "SQUAWK IDENT, código 2000 VFR/antes de instrução e códigos de contingência: 7500 (interferência ilícita), 7600 (falha COM) e 7700 (emergência).",
            validation_status: "confirmed_official",
          },
          {
            title: "Mensagens de Socorro (MAYDAY), Urgência (PAN-PAN) e Falha COM",
            description: "Estrutura da mensagem de emergência, transmissão às cegas e conduta em falha de comunicação bilateral em VMC e IMC (ICA 100-12).",
            validation_status: "confirmed_official",
          },
          {
            title: "Interceptação de Aeronaves Civis",
            description: "Motivos de interceptação, frequência 121.5 MHz, código 7700 e interpretação de sinais visuais entre aeronave interceptadora e interceptada.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Aeródromos, Sinalização e Distâncias Declaradas",
        description: "Anexo 14 OACI: características físicas da pista, auxílios visuais, iluminação e sinais no solo.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Distâncias Declaradas, Stopway, Clearway e RESA",
            description: "Definições e diferenças entre TORA, TODA, ASDA e LDA, faixa de pista, zona desimpedida e área de parada.",
            validation_status: "confirmed_official",
            subtopics: ["TORA, TODA, ASDA e LDA", "Stopway, Clearway e cabeceira deslocada"],
          },
          {
            title: "Marcações Horizontais de Pista, Taxiway e Espera",
            description: "Cores padrão (branco em pista, amarelo em táxi/pátio), designação magnética da cabeceira, zona de toque, padrão A/B de espera e pista fechada (X).",
            validation_status: "confirmed_official",
          },
          {
            title: "Iluminação Aeronáutica, PAPI/VASIS, Farol e Biruta",
            description: "Luzes de borda/soleira/fim de pista, interpretação de PAPI (2 vermelhas / 2 brancas), farol rotativo de aeródromo e indicador de direção do vento.",
            validation_status: "confirmed_official",
          },
          {
            title: "Sinais Luminosos da TWR e Balizamento Manual no Pátio",
            description: "Significado das luzes verde, vermelha e branca (contínua/intermitente) em voo e no solo, área de sinais (halteres, T, quadrado vermelho) e sinais de pátio.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Plano de Voo e Informações Aeronáuticas (AIS/SAR)",
        description: "Preenchimento de FPL/NTV na ICA 100-11, AIP/ROTAER/NOTAM/AIRAC e fases de busca e salvamento.",
        validation_status: "confirmed_official",
        source_key: "decea_trafego",
        topics: [
          {
            title: "Obrigatoriedade, Dispensa e Tipos de Plano de Voo (ICA 100-11)",
            description: "Quando o plano de voo completo (PVC), simplificado (PVS/NTV) ou repetitivo (RPL) é obrigatório ou dispensado.",
            validation_status: "confirmed_official",
          },
          {
            title: "Antecedência, Validade, Atraso, Modificação e Encerramento",
            description: "Prazos de apresentação (45 min / 10 min), validade de 45 min após EOBT, mensagens CHG/DLA/CNL e encerramento compulsório na chegada.",
            validation_status: "confirmed_official",
          },
          {
            title: "Preenchimento dos Campos do Plano de Voo (FPL)",
            description: "Identificação da aeronave, regras (V/I/Y/Z), tipo de voo, esteira, equipamentos, EOBT, velocidade, nível, rota, EET, autonomia e pessoas a bordo.",
            validation_status: "confirmed_official",
          },
          {
            title: "Publicações AIS: AIP Brasil, ROTAER, AISWEB, Suplementos e AIC",
            description: "Estrutura do AIP (GEN, ENR, AD), consulta no ROTAER/AISWEB, suplementos AIP e cores/finalidade das Circulares de Informação Aeronáutica (AIC).",
            validation_status: "confirmed_official",
          },
          {
            title: "NOTAM, Ciclo AIRAC, SNOWTAM, ASHTAM e Consulta Pré-voo (PIB)",
            description: "Critérios de emissão de NOTAM, ciclo regular AIRAC de 28 dias e checagem obrigatória pré-voo de pistas, obstáculos e espaços aéreos.",
            validation_status: "confirmed_official",
          },
          {
            title: "Busca e Salvamento (SAR): Fases de Emergência e Sinais Solo-Ar",
            description: "Serviço de alerta, fases INCERFA, ALERFA e DETRESFA, ações da tripulação e códigos visuais solo-ar de sobrevivência.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Segurança Operacional, SIPAER e Fator Humano",
        description: "CENIPA, prevenção de acidentes, TEM/SGSO, segurança contra atos ilícitos e fisiologia básica de voo.",
        validation_status: "confirmed_official",
        source_key: "cenipa_sipaer",
        topics: [
          {
            title: "Conceitos de Acidente, Incidente, Incidente Grave e AIRPROX",
            description: "Critérios do Anexo 13 OACI e da legislação brasileira para classificar ocorrências aeronáuticas e de solo.",
            validation_status: "confirmed_official",
          },
          {
            title: "SIPAER, CENIPA e Filosofia de Prevenção (Decreto nº 9.540/2018)",
            description: "Finalidade exclusivamente preventiva das investigações, preservação de indícios, cultura justa e recomendações de segurança operacional.",
            validation_status: "confirmed_official",
          },
          {
            title: "Notificação de Ocorrências e Reporte Voluntário (ICA 3-7 / RELPREV)",
            description: "Importância da notificação imediata de acidentes/incidentes e comunicação voluntária de perigos à segurança de voo.",
            validation_status: "confirmed_official",
          },
          {
            title: "Gerenciamento de Risco, Ameaças e Erros (TEM) e Tomada de Decisão",
            description: "Modelo TEM (Threats, Errors, Undesired Aircraft States), consciência situacional e julgamento aeronáutico.",
            validation_status: "confirmed_official",
          },
          {
            title: "Segurança Contra Atos de Interferência Ilícita (AVSEC / Anexo 17)",
            description: "Controle de acesso, medidas preventivas em aeródromos e procedimentos do PIC sob interferência ilícita.",
            validation_status: "confirmed_official",
          },
          {
            title: "Fator Humano e Fisiologia Básica de Voo no VFR",
            description: "Noções de hipóxia, hiperventilação, barotrauma, desorientação espacial, ilusões visuais na aproximação e efeitos de fadiga/álcool.",
            validation_status: "complementary",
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
      "Atmosfera padrão (ISA), altimetria, estabilidade e ventos, nuvens, nevoeiros, frentes, trovoadas, gelo e decodificação de METAR, SPECI, TAF, SIGMET e cartas SIGWX.",
    manual_priority_weight: 1.0,
    is_initial_highest_priority: false,
    sort_order: 2,
    historical_reference: {
      percentage: 50,
      is_approximate: true,
      approximate_context: "Valor aproximado (~50%) de uma avaliação posterior; contexto exato não informado.",
      notes: "Referência histórica aproximada informada pelo estudante (data não informada).",
    },
    modules: [
      {
        title: "Atmosfera, Temperatura, Umidade e Rede Meteorológica",
        description: "Estrutura atmosférica, ISA, escalas térmicas, umidade e rede oficial REDEMET/DECEA.",
        validation_status: "confirmed_official",
        source_key: "decea_met",
        topics: [
          {
            title: "Rede Meteorológica Aeronáutica e Fontes Oficiais",
            description: "Papel do DECEA, REDEMET, CMA, EMS, CMV, INMET e DHN, além do dever do piloto de reportar tempo severo (AIREP especial).",
            validation_status: "confirmed_official",
          },
          {
            title: "Composição, Camadas da Atmosfera e Atmosfera Padrão (ISA)",
            description: "Proporção de gases (78% N2, 21% O2), troposfera, tropopausa, estratosfera e valores ISA ao nível do mar (15 °C, 1013,2 hPa, 2 °C/1.000 ft).",
            validation_status: "confirmed_official",
          },
          {
            title: "Temperatura: Escalas Celsius, Fahrenheit, Kelvin e Variação Vertical",
            description: "Conversões entre escalas, radiação solar/terrestre, advecção e impacto da temperatura alta na corrida de decolagem.",
            validation_status: "confirmed_official",
          },
          {
            title: "Umidade Atmosférica, Ponto de Orvalho e Condensação",
            description: "Vapor d'água, umidade absoluta vs relativa, temperatura do ponto de orvalho (Td), saturação e cálculo estimado de base de nuvens convectivas.",
            validation_status: "confirmed_official",
          },
          {
            title: "Densidade do Ar e Influência Conjunta de Temperatura, Pressão e Umidade",
            description: "Como ar quente, úmido e de baixa pressão reduz a densidade do ar, diminuindo sustentação, tração e razão de subida.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Pressão Atmosférica e Altimetria",
        description: "Sistemas báricos, barômetros, QNH/QFE/QNE, tipos de altitude e erros altimétricos.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Pressão Atmosférica, Barômetros e Unidades (hPa, inHg, mmHg)",
            description: "Barômetro de mercúrio vs aneroide, relação aproximada de 1 hPa por 30 ft na baixa troposfera e equivalência 1013,2 hPa = 29,92 inHg.",
            validation_status: "confirmed_official",
          },
          {
            title: "Variações Horizontais e Verticais da Pressão",
            description: "Isobaras, gradiente bárico horizontal, maré barométrica e relação entre pressão, temperatura e densidade.",
            validation_status: "confirmed_official",
          },
          {
            title: "Sistemas Báricos: Alta Pressão, Baixa Pressão, Cavado, Crista e Col",
            description: "Características de tempo e escoamento associadas a anticiclones (divergência/bom tempo) e ciclones (convergência/mau tempo).",
            validation_status: "confirmed_official",
          },
          {
            title: "Ajustes de Altímetro: QNH, QFE e Pressão Padrão (QNE)",
            description: "Funcionamento da janela de Kollsman e indicação no solo e em voo para cada ajuste.",
            validation_status: "confirmed_official",
          },
          {
            title: "Definições Altimétricas: Elevação, Altura, Altitudes e Nível de Voo",
            description: "Diferenciação precisa entre elevação, altura, altitude indicada, calibrada, de pressão, densidade, verdadeira, absoluta e FL.",
            validation_status: "confirmed_official",
          },
          {
            title: "Erros de Altimetria em Pressão e Temperatura Não Padrão",
            description: "Regra prática \"de alta para baixa, cuidado abaixo\" em pressão e temperatura abaixo da ISA (risco sobre terreno montanhoso).",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Estabilidade Atmosférica, Vento e Turbulência",
        description: "Processos adiabáticos, inversões térmicas, forças do vento, brisas locais e tipos de turbulência.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Estabilidade, Instabilidade e Instabilidade Condicional do Ar",
            description: "Condições de tempo estável (nuvens estratiformes, nevoeiro, pouca turbulência) vs instável (nuvens cumuliformes, boa visibilidade fora de chuva).",
            validation_status: "confirmed_official",
          },
          {
            title: "Gradientes Térmicos, Isotermia, Inversão Térmica e Razões Adiabáticas",
            description: "Gradiente adiabático seco (1 °C/100 m), úmido (~0,6 °C/100 m), ponto de orvalho (0,2 °C/100 m), superadiabático e inversão térmica.",
            validation_status: "confirmed_official",
          },
          {
            title: "Forças Atuantes sobre o Vento e Lei de Buys-Ballot",
            description: "Força do gradiente de pressão, efeito Coriolis (desvio à esquerda no Hemisfério Sul), atrito na camada limite e força centrífuga.",
            validation_status: "confirmed_official",
          },
          {
            title: "Ventos Barostrófico, Geostrófico e Circulação Geral da Atmosfera",
            description: "Equilíbrio entre forças em superfície e em altitude, direção horária/anti-horária ao redor de altas e baixas pressões.",
            validation_status: "confirmed_official",
          },
          {
            title: "Ventos Locais: Brisas Marítima/Terrestre e Ventos de Vale/Montanha",
            description: "Ciclo diurno e noturno das brisas costeiras, ventos anabáticos e catabáticos em regiões serranas.",
            validation_status: "confirmed_official",
          },
          {
            title: "Alísios, Zona de Convergência Intertropical (ZCIT) e Jatos em Altitude",
            description: "Células tropicais de circulação, encontro dos alísios na ZCIT e noções sobre correntes de jato no tempo brasileiro.",
            validation_status: "confirmed_official",
          },
          {
            title: "Turbulência Mecânica, Convectiva, Orográfica e de Céu Claro (CAT)",
            description: "Causas, ondas orográficas com nuvens lenticulares, esteira de aeronaves e cuidados operacionais.",
            validation_status: "confirmed_official",
          },
          {
            title: "Wind Shear e Componentes de Vento em Decolagem e Pouso",
            description: "Impacto do vento de proa, vento de cauda, rajadas e vento de través no desempenho e controle direcional.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Nuvens, Nevoeiros, Visibilidade e Precipitações",
        description: "Gêneros de nuvens, formação de nevoeiros, redução de visibilidade, precipitações e formação de gelo.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Formação das Nuvens e Processos de Resfriamento",
            description: "Núcleos higroscópicos de condensação, resfriamento adiabático e níveis de condensação.",
            validation_status: "confirmed_official",
          },
          {
            title: "Classificação Internacional das Nuvens (Altas, Médias, Baixas e Verticais)",
            description: "Características e altitudes típicas de Ci/Cs/Cc, As/Ac, St/Sc/Ns e desenvolvimento vertical Cu/TCU/CB.",
            validation_status: "confirmed_official",
            subtopics: ["Nuvens altas (Ci, Cs, Cc) e médias (As, Ac)", "Nuvens baixas (St, Sc, Ns) e verticais (Cu, TCU, CB)"],
          },
          {
            title: "Nevoeiro e Névoas (Úmida e Seca): Diferenças e Classificação",
            description: "Restrição abaixo de 1.000 m (FG) vs névoa úmida BR (1.000–5.000 m) e tipos de nevoeiro (radiação, advecção, encosta, frontal, vapor).",
            validation_status: "confirmed_official",
          },
          {
            title: "Visibilidade Aeronáutica, Teto e Alcance Visual da Pista (RVR)",
            description: "Definições de visibilidade horizontal, vertical, oblíqua, de aproximação e causas de redução (fumaça FU, poeira DU, bruma HZ, chuva).",
            validation_status: "confirmed_official",
          },
          {
            title: "Precipitações Líquidas e Sólidas e Associação com Nuvens",
            description: "Chuva (RA), chuvisco/garoa (DZ), granizo (GR), saraiva (GS), neve (SN), virga e características das nuvens precipitantes.",
            validation_status: "confirmed_official",
          },
          {
            title: "Formação de Gelo em Voo e no Solo: Tipos e Combate",
            description: "Gelo claro/cristal, escarcha/opaco e geada; água super-resfriada (0 °C a -20 °C), efeitos no perfil/hélice e prevenção.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Massas de Ar, Frentes e Trovoadas",
        description: "Classificação de massas de ar, sistemas frontais e estágios/riscos de tempestades convectivas.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Massas de Ar: Origem, Classificação e Regiões Brasileiras",
            description: "Massas equatoriais, tropicais, polares, continentais/marítimas, quentes/frias e estabilidade associada após o deslocamento.",
            validation_status: "confirmed_official",
          },
          {
            title: "Frentes Frias, Quentes, Estacionárias e Oclusas",
            description: "Ciclo de vida, frontogênese/frontólise, inclinação frontal e mudanças de vento, pressão, nuvens e temperatura antes e após a passagem.",
            validation_status: "confirmed_official",
          },
          {
            title: "Trovoadas: Estágios de Desenvolvimento do Cumulonimbus (CB)",
            description: "Fase de cúmulos (correntes ascendentes), maturação (ascendentes + descendentes + precipitação) e dissipação.",
            validation_status: "confirmed_official",
          },
          {
            title: "Classificação das Trovoadas: Térmicas, Orográficas, Advectivas e Frontais",
            description: "Mecanismos de disparo convectivo de massa de ar vs trovoadas dinâmicas (frentes e linhas de instabilidade).",
            validation_status: "confirmed_official",
          },
          {
            title: "Microburst, Rajadas, Granizo, Raios e Conduta Operacional",
            description: "Perigos severos próximos a CB, distância segura de desvio em voo e condições meteorológicas que inviabilizam o voo VFR.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Códigos, Cartas e Briefing Meteorológico",
        description: "Decodificação completa de METAR, SPECI, TAF, SIGMET, AIRMET, GAMET e cartas aeronáuticas.",
        validation_status: "confirmed_official",
        source_key: "decea_met",
        topics: [
          {
            title: "METAR: Decodificação Completa e Grupos Especiais",
            description: "Indicador, data/hora UTC, vento/rajadas, visibilidade/CAVOK, tempo presente, nuvens (FEW/SCT/BKN/OVC), T/Td, QNH e tendências.",
            validation_status: "confirmed_official",
          },
          {
            title: "SPECI: Critérios de Emissão e Interpretação",
            description: "Diferença entre informe regular (METAR) e especial (SPECI) diante de melhoras ou pioras significativas.",
            validation_status: "confirmed_official",
          },
          {
            title: "TAF: Previsão de Terminal e Indicadores de Mudança",
            description: "Horizonte de validade e decodificação de BECMG, TEMPO, FM, PROB30/40 e grupos de vento/visibilidade/nuvens.",
            validation_status: "confirmed_official",
          },
          {
            title: "SIGMET, AIRMET, GAMET e Avisos de Aeródromo",
            description: "Uso operacional de avisos de fenômenos perigosos em rota (FL/trovoadas/turbulência/gelo) e previsões de área para baixa altitude.",
            validation_status: "confirmed_official",
          },
          {
            title: "Cartas SIGWX, Cartas de Vento/Temperatura e Sinóticas",
            description: "Simbologia de frentes, áreas de gelo/turbulência, CB isolados/ocasionais/frequentes e leitura de vento em altitude.",
            validation_status: "confirmed_official",
          },
          {
            title: "Briefing Meteorológico Pré-voo e Tomada de Decisão Go/No-Go",
            description: "Validade temporal das informações, consulta contínua via REDEMET/VOLMET/ATIS e critérios de decisão VFR.",
            validation_status: "confirmed_official",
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
      "Geografia da Terra e coordenadas, cartas e projeções, magnetismo e proas, computador de voo (E6-B/CR-3), fusos horários, planejamento VFR e radionavegação básica.",
    manual_priority_weight: 1.0,
    is_initial_highest_priority: false,
    sort_order: 3,
    historical_reference: {
      percentage: 35,
      is_approximate: false,
      approximate_context: null,
      notes: "Referência histórica inicial informada pelo estudante (data não informada).",
    },
    modules: [
      {
        title: "A Terra, Coordenadas Geográficas e Unidades",
        description: "Geometria terrestre, latitude/longitude, cálculos de DLA/DLO, direção e unidades OACI.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "A Terra: Forma, Dimensões e Movimentos",
            description: "Geoide, esfera para fins de navegação, diâmetro equatorial vs polar e movimentos de rotação e translação.",
            validation_status: "confirmed_official",
          },
          {
            title: "Círculos Terrestres, Paralelos e Meridianos",
            description: "Círculos máximos e mínimos, Equador, Meridiano de Greenwich e Antimeridiano.",
            validation_status: "confirmed_official",
          },
          {
            title: "Coordenadas Geográficas, Colatitude e Antípodas",
            description: "Leitura, plotagem e cálculo de diferença de latitude (DLA), diferença de longitude (DLO), latitude média e coordenadas antípodas.",
            validation_status: "confirmed_official",
          },
          {
            title: "Orientação na Superfície: Rosa dos Ventos e Graus",
            description: "Pontos cardeais (N/S/E/W), colaterais, subcolaterais e relação 1° = 60 minutos = 60 NM ao longo de um círculo máximo.",
            validation_status: "confirmed_official",
          },
          {
            title: "Unidades Aeronáuticas e Conversões (NM, ST, km, ft, kt)",
            description: "Padrão OACI de distância, altitude e velocidade (1 NM = 1.852 m; 1 m = 3,28 ft) e conversões rápidas.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Cartas Aeronáuticas e Projeções",
        description: "Projeções Lambert e Mercator, ortodromia/loxodromia, escalas e simbologia VFR.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Tipos e Finalidade das Cartas VFR (WAC, CNAV, REA/REH)",
            description: "Uso das cartas visuais (WAC 1:1.000.000, CNAV 1:500.000), cartas de corredores visuais e consulta integrada ao ROTAER.",
            validation_status: "confirmed_official",
          },
          {
            title: "Escalas, Curvas de Nível, Hipsometria e Simbologia",
            description: "Cálculo com escala numérica/gráfica, leitura de elevação máxima de quadrante (MEF), obstáculos e símbolos de aeródromos.",
            validation_status: "confirmed_official",
          },
          {
            title: "Projeções Cartográficas: Mercator e Cônica de Lambert",
            description: "Propriedades conformes, representação de paralelos e meridianos e escolha da projeção conforme latitude.",
            validation_status: "confirmed_official",
          },
          {
            title: "Ortodromia e Loxodromia na Navegação Aérea",
            description: "Caminho mais curto (arco de círculo máximo) vs rumo constante (cruzamento angular constante com os meridianos).",
            validation_status: "confirmed_official",
          },
          {
            title: "Plotagem de Rotas, Medição de Distâncias e Rumos na Carta",
            description: "Uso do transferidor (plotter), medição na escala de latitudes da carta e identificação de pontos visuais de referência.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Magnetismo Terrestre, Proas e Rumos",
        description: "Declinação magnética, desvio de bússola, conversão RV/RM/RB/PV/PM/PB e deriva.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Magnetismo Terrestre, Polos e Bússola Magnética",
            description: "Linhas de força magnética, norte verdadeiro (NV), norte magnético (NM) e norte bússola (NB).",
            validation_status: "confirmed_official",
          },
          {
            title: "Declinação Magnética (DMG), Isogônicas e Desvio de Bússola (DB)",
            description: "Variação geográfica (isogônicas/agônica/isopóricas) e tabela de desvio magnético instalado na aeronave.",
            validation_status: "confirmed_official",
          },
          {
            title: "Conversões entre Rumos e Proas (RV, RM, RB, PV, PM, PB)",
            description: "Cálculo sistemático aplicando sinais E (-) / W (+) e ordem correta entre verdadeiro, magnético e bússola.",
            validation_status: "confirmed_official",
          },
          {
            title: "Deriva, Ângulo de Correção de Deriva (ACD) e Vento",
            description: "Relação angular entre rumo, proa, deriva à direita/esquerda e compensação para manter a derrota planejada.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Velocidades, Fusos Horários e Computador de Voo",
        description: "VI/VC/VA/VS, triângulo de velocidades no E6-B/CR-3, tempo, consumo e fuso UTC.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Velocidades na Navegação: IAS (VI), CAS (VC), TAS (VA) e GS (VS)",
            description: "Diferenças conceituais, conversão de VI para VA pela altitude-densidade (aprox. +2% a cada 1.000 ft) e efeito do vento na VS.",
            validation_status: "confirmed_official",
          },
          {
            title: "Computadores de Voo E6-B e CR-3: Face de Cálculo",
            description: "Regra de três circular para tempo, distância, velocidade, consumo horário, combustível total, autonomia e conversões de unidades.",
            validation_status: "confirmed_official",
          },
          {
            title: "Triângulo de Velocidades na Face de Vento",
            description: "Determinação de proa verdadeira (PV), ângulo de deriva e velocidade solo (VS) dados RV, VA e direção/intensidade do vento.",
            validation_status: "confirmed_official",
          },
          {
            title: "Fusos Horários, Hora UTC (Zulu), HLE e HLO",
            description: "Relação 15° de longitude = 1 hora (1° = 4 minutos), cálculo de hora nas longitudes, hora legal, nascer/pôr do sol (EFM).",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Navegação Estimada e Planejamento de Voo VFR",
        description: "Métodos de navegação, ficha pé-de-galinha, autonomia regulamentar, PNR/PET e desvios em rota.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Métodos de Navegação Aérea",
            description: "Navegação visual/por contato, estimada, radionavegação, eletrônica/inercial e por satélite (GNSS).",
            validation_status: "confirmed_official",
          },
          {
            title: "Planejamento de Rota e Escolha de Nível VFR",
            description: "Seleção de pontos de controle visuais, verificação de relevo/espaço aéreo/áreas restritas, alternativa e nível semicircular.",
            validation_status: "confirmed_official",
          },
          {
            title: "Preenchimento da Planilha de Navegação (Pé-de-Galinha)",
            description: "Cálculo passo a passo de subida, cruzeiro e descida (TOV, ETE, ETA, combustíveis por perna e proa magnética).",
            validation_status: "confirmed_official",
          },
          {
            title: "Perfil de Subida e Descida (TOC, TOD e Distâncias/Consumos)",
            description: "Cálculo de tempo, razão e distância até o topo de subida (TOC) e ponto ideal de descida (TOD) para o nível de cruzeiro VFR.",
            validation_status: "confirmed_official",
          },
          {
            title: "Autonomia, Reserva Regulamentar VFR (RBAC 91) e PNR / PET",
            description: "Combustível mínimo regulamentar (destino + 30 min diurno / 45 min noturno) e noções de Ponto de Não Retorno e Ponto Equidistante.",
            validation_status: "confirmed_official",
          },
          {
            title: "Correção de Rota, Perda de Orientação e Atualização em Voo",
            description: "Regra 1 em 60 (ângulo de erro de rota), estimativa revisada e procedimentos diante de desvios ou tempo adverso.",
            validation_status: "confirmed_official",
          },
          {
            title: "Estratégia e Armadilhas Clássicas de Questões de Navegação ANAC",
            description: "Erros comuns de conversão E/W na DMG, vento \"de onde sopra\", unidades (km/h vs kt, L/h vs gal/h) e fusos horários.",
            validation_status: "complementary",
          },
        ],
      },
      {
        title: "Radionavegação Básica e Radiocomunicações VFR",
        description: "Transceptor VHF, noções operacionais de NDB/ADF, VOR, DME e GNSS na navegação visual assistida.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Radiocomunicação em VHF e Alcance em Linha de Visada",
            description: "Características da faixa VHF (118,00–136,975 MHz), propagação retilínea e fórmula prática de alcance em função da altura.",
            validation_status: "confirmed_official",
          },
          {
            title: "NDB e ADF: Noções, QDM, QDR e Limitações",
            description: "Ondas médias/baixas (LF/MF), marcação relativa (MR), QDM = PM + MR e efeitos noturno, de montanha, litoral e estática.",
            validation_status: "confirmed_official",
          },
          {
            title: "VOR e DME: Radiais, TO/FROM e Distância Inclinada",
            description: "Faixa VHF (108–117,95 MHz), orientação por radiais magnéticas independendo da proa, cone de silêncio e slant range do DME.",
            validation_status: "confirmed_official",
          },
          {
            title: "GNSS / GPS na Aviação Geral VFR",
            description: "Noções de constelações de satélites, integridade RAIM e regras para uso como suporte sem dispensar a navegação visual/estimada.",
            validation_status: "complementary",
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
      "Física aplicada, aerodinâmica e forças em voo, efeitos da hélice, comandos e hipersustentadores, estabilidade, estol, fator de carga, desempenho e peso e balanceamento.",
    manual_priority_weight: 1.0,
    is_initial_highest_priority: false,
    sort_order: 4,
    historical_reference: {
      percentage: 55,
      is_approximate: false,
      approximate_context: null,
      notes: "Referência histórica inicial informada pelo estudante (data não informada).",
    },
    modules: [
      {
        title: "Física Básica Aplicada à Aerodinâmica",
        description: "Vetores, movimento, Leis de Newton, trabalho, potência, calorimetria e leis dos gases.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Grandezas Escalares, Vetoriais e Operações com Vetores",
            description: "Representação, soma vetorial, decomposição em componentes ortogonais e aplicação a forças e velocidades.",
            validation_status: "confirmed_official",
          },
          {
            title: "Movimento, Velocidade, Aceleração e Força",
            description: "Cinemática básica, unidades de medida (SI e aeronáuticas) e forças de resistência ao movimento.",
            validation_status: "confirmed_official",
          },
          {
            title: "Leis de Newton Aplicadas ao Voo",
            description: "Inércia (1ª lei), princípio fundamental F = m·a (2ª lei) e ação e reação (3ª lei) na sustentação e propulsão.",
            validation_status: "confirmed_official",
          },
          {
            title: "Trabalho, Energia e Potência",
            description: "Energia cinética e potencial (troca velocidade x altitude), trabalho mecânico, potência (HP/Watts) e cálculos simples.",
            validation_status: "confirmed_official",
          },
          {
            title: "Comportamento dos Gases, Calorimetria e Leis de Boyle e Charles",
            description: "Relação entre pressão, volume, temperatura e densidade e escalas termométricas aplicadas ao ar e motores.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Aerodinâmica e Forças do Voo",
        description: "Bernoulli, geometria do aerofólio, sustentação, peso, tração, arrasto e efeito solo.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Equação da Continuidade, Teorema de Bernoulli e Tubo de Venturi",
            description: "Relação entre velocidade de escoamento, pressão estática e pressão dinâmica no perfil aerodinâmico.",
            validation_status: "confirmed_official",
          },
          {
            title: "Geometria da Asa e Perfil Aerodinâmico",
            description: "Extradorso, intradorso, bordo de ataque, bordo de fuga, corda, linha de curvatura média, alongamento, afilamento e ângulo de incidência.",
            validation_status: "confirmed_official",
          },
          {
            title: "Vento Relativo, Ângulo de Ataque e Resultante Aerodinâmica",
            description: "Decomposição da resultante aerodinâmica em Sustentação e Arrasto, variação do centro de pressão e fórmula da sustentação.",
            validation_status: "confirmed_official",
          },
          {
            title: "As Quatro Forças: Sustentação, Peso, Tração e Arrasto",
            description: "Direção, sentido e equilíbrio em voo reto horizontal, subida, descida e curva.",
            validation_status: "confirmed_official",
          },
          {
            title: "Arrasto Parasita, Arrasto Induzido e Curva de Arrasto Total",
            description: "Variação inversa do arrasto induzido com V² vs crescimento direto do arrasto parasita e velocidade de mínimo arrasto (L/D máx).",
            validation_status: "confirmed_official",
          },
          {
            title: "Camada Limite, Separação de Fluxo, Turbilhão de Ponta de Asa e Efeito Solo",
            description: "Transição laminar/turbulenta, descolamento no ângulo crítico, vórtices de ponta de asa e redução do arrasto induzido próximo à pista.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Hélices, Comandos de Voo e Hipersustentadores",
        description: "Efeitos assimétricos da hélice, eixos imaginários, comandos primários/secundários e flapes.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Função da Hélice e Efeitos Assimétricos nas Manobras",
            description: "Torque de reação, fator P (empuxo assimétrico), esteira espiralada na cauda e precessão giroscópica.",
            validation_status: "confirmed_official",
          },
          {
            title: "Eixos da Aeronave e Movimentos (Rolagem, Arfagem e Guinada)",
            description: "Eixos longitudinal, transversal (lateral) e vertical passando pelo CG e atitudes cabrar, picar, inclinar e guinar.",
            validation_status: "confirmed_official",
          },
          {
            title: "Comandos Primários: Ailerons, Profundor, Leme e Guinada Adversa",
            description: "Atuação de cada superfície e técnicas para corrigir guinada adversa (aileron diferencial, Frise e coordenação com leme).",
            validation_status: "confirmed_official",
          },
          {
            title: "Comandos Secundários e Compensadores (Trim, Servo e Antiservo)",
            description: "Alívio das forças no manche/pedais por compensador fixo, comandável, servo e antiservo (estabilizador horizontal móvel).",
            validation_status: "confirmed_official",
          },
          {
            title: "Dispositivos Hipersustentadores: Flapes, Slots, Slats e Spoilers",
            description: "Aumento de CLmáx, redução da velocidade de estol, aumento de arrasto para aproximação (flapes simples, fenda, Fowler, ventral) e freios aerodinâmicos.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Estabilidade, Controle, Estol e Fator de Carga",
        description: "Equilíbrio estático e dinâmico, estabilidade nos três eixos, diagrama V-n, estol e parafuso.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Equilíbrio Estático e Dinâmico (Positivo, Neutro e Negativo)",
            description: "Tendência inicial e amortecimento de oscilações (fugoide e período curto / rolamento holandês).",
            validation_status: "confirmed_official",
          },
          {
            title: "Estabilidade Longitudinal, Lateral e Direcional",
            description: "Influência do CG, estabilizador horizontal/vertical, diedro positivo/negativo, enflechamento e efeito quilha da asa alta.",
            validation_status: "confirmed_official",
          },
          {
            title: "Efeitos de Potência e Altitude na Estabilidade e Controle",
            description: "Comportamento do avião diante de mudanças de potência, configuração de flapes e rarefação do ar em grandes altitudes.",
            validation_status: "confirmed_official",
          },
          {
            title: "Fator de Carga (n), Curvas e Limites Estruturais (Envelope V-n)",
            description: "Cálculo n = 1 / cos(φ) em curva nivelada (60° = 2G), limites das categorias normal, utilitária e acrobática, e velocidade de manobra Va.",
            validation_status: "confirmed_official",
          },
          {
            title: "Velocidade de Estol e Fatores que Alteram a Velocidade Crítica",
            description: "Aumento de Vs com raiz quadrada de n, peso, gelo, CG dianteiro e redução com uso de flapes ou potência.",
            validation_status: "confirmed_official",
          },
          {
            title: "Parafuso, Atitudes Anormais e Recuperação de Perda de Controle",
            description: "Condições de entrada (estol + derrapagem), fases da autorrotação e sequência padrão de recuperação segundo manual (PARE).",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Mecânica de Voo, Manobras e Desempenho",
        description: "Cruzeiro, subida, planeio, decolagem, pouso, velocidade V e gráficos do manual POH.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Voo Reto e Nivelado: Potência Necessária vs Disponível",
            description: "Regimes de 1º e 2º comando, velocidade de máximo alcance e velocidade de máxima autonomia.",
            validation_status: "confirmed_official",
          },
          {
            title: "Voo em Subida: Ângulo Máximo (Vx), Razão Máxima (Vy) e Tetos",
            description: "Excesso de potência/tração, teto de serviço, teto absoluto e efeito da altitude sobre Vx e Vy.",
            validation_status: "confirmed_official",
          },
          {
            title: "Descida, Planeio (L/D máx) e Efeito do Vento no Alcance",
            description: "Razão de planeio independente do peso (altera velocidade, não o ângulo), melhor velocidade de planeio e ajuste contra/a favor do vento.",
            validation_status: "confirmed_official",
          },
          {
            title: "Curvas Niveladas, Glissada e Derrapagem",
            description: "Equilíbrio entre sustentação inclinada e força centrífuga, uso de bolinha do inclinômetro e raio/razão de curva.",
            validation_status: "confirmed_official",
          },
          {
            title: "Decolagem e Pouso: Fases e Efeitos de Pista e Clima",
            description: "Corrida, rotação, subida inicial, arredondamento, toque; influência de altitude-densidade, temperatura, gradiente de pista, água/lama e vento.",
            validation_status: "confirmed_official",
          },
          {
            title: "Velocidades Características (V-Speeds) e Noções de Voo de Alta Velocidade",
            description: "Significado de Vs, Vs0, Vx, Vy, Va, Vfe, Vno, Vne, arcos do velocímetro e classificação subsônica, transônica e supersônica pelo Número de Mach.",
            validation_status: "confirmed_official",
          },
          {
            title: "Leitura de Gráficos e Tabelas de Performance no Manual de Voo (POH)",
            description: "Interpolação prática em ábacos de distância de decolagem/pouso, consumo e razão de subida.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Peso, Balanceamento e Centro de Gravidade",
        description: "Pesos regulamentares, momento, cálculo de CG, envelope operacional e amarração de cargas.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Pesos da Aeronave: Vazio, Básico, Operacional, PMD, PMP e Carga Útil",
            description: "Definições regulamentares, diferença entre combustível utilizável e não utilizável e limites estruturais.",
            validation_status: "confirmed_official",
          },
          {
            title: "Braço, Momento, Datum e Definição de Centro de Gravidade (CG)",
            description: "Plano de referência (datum), sinais positivo e negativo de estações e fórmula CG = Momento Total / Peso Total.",
            validation_status: "confirmed_official",
          },
          {
            title: "Cálculo Prático de Peso e Balanceamento e Uso de Gráficos",
            description: "Preenchimento de folha de carregamento, deslocamento de peso/bagagem (regra de transferência) e verificação do envelope.",
            validation_status: "confirmed_official",
          },
          {
            title: "Limites Dianteiro e Traseiro do CG e Consequências Operacionais",
            description: "CG muito à frente (pesado de nariz, menor alcance, maior velocidade de estol) vs CG muito atrás (instabilidade longitudinal e parafuso chato).",
            validation_status: "confirmed_official",
          },
          {
            title: "Procedimentos de Carregamento e Amarração de Cargas",
            description: "Distribuição segura em compartimentos de bagagem, limites de piso e prevenção de deslocamento de carga em manobras.",
            validation_status: "confirmed_official",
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
      "Estrutura da aeronave, motores convencionais 4 tempos e reação, sistemas (combustível, óleo, elétrico, hidráulico, comandos), instrumentos de bordo, princípios aerodinâmicos e manutenção preventiva.",
    manual_priority_weight: 1.0,
    is_initial_highest_priority: false,
    sort_order: 5,
    historical_reference: {
      percentage: 45,
      is_approximate: false,
      approximate_context: null,
      notes: "Referência histórica inicial informada pelo estudante (data não informada).",
    },
    modules: [
      {
        title: "Conceitos e Estrutura da Aeronave",
        description: "Classificação CBA, esforços estruturais, fuselagem, asas, empenagem e trens de pouso.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Definição Legal de Aeronave (CBA Art. 106), Aeródinos e Aeróstatos",
            description: "Diferenciação pelo princípio de sustentação (estática por Arquimedes vs dinâmica por reação aerodinâmica).",
            validation_status: "confirmed_official",
          },
          {
            title: "Esforços Estruturais e Materiais de Construção",
            description: "Tração, compressão, flexão, torção e cisalhamento atuantes em ligas de alumínio, aço e materiais compósitos.",
            validation_status: "confirmed_official",
          },
          {
            title: "Fuselagem: Tubular/Treliça, Monocoque e Semimonocoque",
            description: "Elementos estruturais (cavernas, longarinas, formers e revestimento trabalhante) e distribuição das cargas.",
            validation_status: "confirmed_official",
          },
          {
            title: "Asas: Componentes, Número de Planos, Posição e Fixação",
            description: "Longarinas e nervuras, monoplano/biplano/triplano, asa baixa/média/alta/parassol e estrutura cantilever vs semicantilever.",
            validation_status: "confirmed_official",
          },
          {
            title: "Empenagem e Superfícies de Comando na Estrutura",
            description: "Estabilizadores horizontal/vertical, profundor, estabilator, leme de direção, ailerons, flapes e compensadores.",
            validation_status: "confirmed_official",
          },
          {
            title: "Trens de Pouso: Superfície, Fixação e Posição da Roda Auxiliar",
            description: "Litoplano/hidroplano/anfíbio, fixo/retrátil/escamoteável e trem convencional (bequilha) vs triciclo (roda de nariz).",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Motores e Grupo Motopropulsor",
        description: "Motor convencional 4 tempos, carburação/injeção, magnetos, hélices e motores a reação.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Classificação de Motores Aeronáuticos e Disposição dos Cilindros",
            description: "Monomotor/multimotor, motores alternativos (em linha, opostos/boxer, radial) vs motores a reação.",
            validation_status: "confirmed_official",
          },
          {
            title: "Componentes Internos do Motor a Pistão e Ciclo de 4 Tempos",
            description: "Cilindro, pistão, anéis, biela, eixo de manivelas, cárter, comando de válvulas e tempos de admissão, compressão, combustão e escapamento.",
            validation_status: "confirmed_official",
          },
          {
            title: "Combustíveis Aeronáuticos, Octanagem e Contaminação",
            description: "AVGAS 100LL (azul), Jet A-1, octanagem/índice de desempenho e prevenção de água e sedimentos.",
            validation_status: "confirmed_official",
          },
          {
            title: "Carburador, Injeção, Mistura Ar/Combustível e Gelo no Carburador",
            description: "Mistura estequiométrica (~15:1), empobrecimento em altitude, pré-ignição, detonação e acionamento do aquecimento do carburador (Carb Heat).",
            validation_status: "confirmed_official",
          },
          {
            title: "Sistema de Ignição Dupla por Magnetos e Velas",
            description: "Independência da bateria, funcionamento dos magnetos esquerdo/direito, acoplador de impulso e teste de queda de RPM antes da decolagem.",
            validation_status: "confirmed_official",
          },
          {
            title: "Sistemas de Arrefecimento e Escapamento do Motor",
            description: "Refrigeração a ar por aletas e capotas, uso de cowl flaps e risco de vazamento de monóxido de carbono pelo aquecimento de cabine.",
            validation_status: "confirmed_official",
          },
          {
            title: "Hélices: Passo Fixo, Passo Variável, Velocidade Constante e Recuo",
            description: "Torção da pá, passo geométrico vs efetivo, recuo e coordenação entre manete de potência e manete de passo (RPM/MAP).",
            validation_status: "confirmed_official",
          },
          {
            title: "Noções de Motores a Reação: Turbojato, Turbofan e Turboélice",
            description: "Princípios de admissão, compressão, combustão e turbina e aplicações típicas na aviação.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Sistemas da Aeronave",
        description: "Combustível, óleo, elétrico, partida, hidráulico, comandos, freios, oxigênio e proteção contra fogo.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Sistema de Combustível: Alimentação por Gravidade e por Bombas",
            description: "Tanques nas asas, válvula seletora, bombas mecânica/elétrica, filtro principal, drenos, primer e suspiros.",
            validation_status: "confirmed_official",
          },
          {
            title: "Sistema de Lubrificação (Cárter Úmido e Seco)",
            description: "Funções do óleo (lubrificar, refrigerar, limpar, vedar), bombas de pressão/retorno, filtro, válvula by-pass e radiador de óleo.",
            validation_status: "confirmed_official",
          },
          {
            title: "Sistema Elétrico: Bateria, Alternador/Gerador e Proteção",
            description: "Circuitos CC (12V/24V), regulador de tensão, relé mestre, barramentos, amperímetro/voltímetro, fusíveis e disjuntores (circuit breakers).",
            validation_status: "confirmed_official",
          },
          {
            title: "Sistemas Hidráulicos e Pneumáticos Básicos",
            description: "Lei de Pascal, reservatório, bomba hidráulica, atuadores de trem de pouso/flapes/freios e bombas de vácuo pneumáticas.",
            validation_status: "confirmed_official",
          },
          {
            title: "Sistema de Comandos de Voo e Freios",
            description: "Cabos de aço, roldanas, hastes rígidas, esticadores e funcionamento de freios hidráulicos diferenciais a disco.",
            validation_status: "confirmed_official",
          },
          {
            title: "Aquecimento, Ventilação, Pressurização, Antigelo e Oxigênio",
            description: "Noções de sistemas de cabine, aquecimento de Pitot, botas pneumáticas antigelo/degelo e requisitos de oxigênio em altitude.",
            validation_status: "confirmed_official",
          },
          {
            title: "Prevenção e Combate a Incêndio na Aeronave (Classes A, B e C)",
            description: "Agentes extintores adequados (Halon, CO2, pó químico, água) e ações diante de fogo no motor, elétrico ou cabine.",
            validation_status: "complementary",
          },
        ],
      },
      {
        title: "Instrumentos de Voo, Navegação e Motor",
        description: "Pitot-estáticos, giroscópios, bússola, instrumentos de motor, arcos operacionais e telas digitais.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Sistema Pitot-Estático e Instrumentos de Pressão",
            description: "Princípio de funcionamento de Velocímetro (pressão total vs estática), Altímetro e Indicador de Velocidade Vertical (VSI/Climb).",
            validation_status: "confirmed_official",
          },
          {
            title: "Obstruções no Tubo de Pitot e nas Tomadas Estáticas",
            description: "Comportamento errôneo de velocímetro, altímetro e VSI quando o Pitot, seu dreno ou a fonte estática ficam bloqueados e uso da estática alternada.",
            validation_status: "confirmed_official",
          },
          {
            title: "Instrumentos Giroscópicos (Rigidez e Precessão)",
            description: "Alimentação por sucção (bomba de vácuo) ou elétrica no Horizonte Artificial, Giro Direcional e Turn Coordinator / Pau-e-bola.",
            validation_status: "confirmed_official",
          },
          {
            title: "Bússola Magnética: Erros de Inclinação, Aceleração (ANDS) e Curva (UNOS)",
            description: "Oscilações, erro de aceleração/desaceleração em proas Leste/Oeste e antecipação/atraso ao curvar passando pelo Norte ou Sul.",
            validation_status: "confirmed_official",
          },
          {
            title: "Instrumentos de Motor e Mostradores (Marcas e Arcos Coloridos)",
            description: "Tacômetro (RPM), pressão de admissão (MAP), pressão/temperatura do óleo, CHT/EGT, fluxo de combustível e significado de arcos verde, amarelo, branco e linha vermelha.",
            validation_status: "confirmed_official",
          },
          {
            title: "Noções de Instrumentos Eletrônicos (EFIS / PFD / MFD)",
            description: "Visão básica de telas integradas digitais (ADC, AHRS) presentes em aeronaves modernas de instrução.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Aerodinâmica e Princípios Físicos Cobrados em CTA",
        description: "Tópicos aerodinâmicos e físicos explicitamente incluídos na seção de CTA da Portaria 9.592/SPL.",
        validation_status: "confirmed_official",
        source_key: "anac_portaria_9592",
        topics: [
          {
            title: "Aplicações do Tubo de Pitot, Tubo de Venturi e Arquimedes/Bernoulli",
            description: "Relação entre pressão estática/dinâmica nos instrumentos e no venturi do carburador.",
            validation_status: "confirmed_official",
          },
          {
            title: "Eixos Imaginários, Atitudes de Voo e Superfícies em CTA",
            description: "Identificação estrutural e cinemática dos comandos primários e secundários conforme cobrado nas questões de Conhecimentos Técnicos.",
            validation_status: "confirmed_official",
          },
          {
            title: "Noções de Estabilidade, Fases do Voo e Número de Mach em CTA",
            description: "Conceito de diedro/enflechamento e classificação de regimes subsônico, transônico e supersônico aplicados à célula.",
            validation_status: "confirmed_official",
          },
        ],
      },
      {
        title: "Inspeção, Manutenção Preventiva e Segurança Técnica",
        description: "Inspeção pré-voo, manuais, manutenção preventiva autorizada ao piloto, abastecimento e panes.",
        validation_status: "confirmed_official",
        source_key: "anac_rbac_is141",
        topics: [
          {
            title: "Inspeção Pré-voo Externa e Verificações Funcionais",
            description: "Roteiro externo completo: drenagem de tanques, nível de óleo, integridade estrutural, superfície de comandos, pneus e tubo de Pitot.",
            validation_status: "confirmed_official",
          },
          {
            title: "Documentação Técnica, POH/AFM e Limitações do Fabricante",
            description: "Uso obrigatório do manual de voo aprovado, lista de equipamentos mínimos e registro de discrepâncias.",
            validation_status: "confirmed_official",
          },
          {
            title: "Manutenção Preventiva, Inspeções Periódicas e Liberação",
            description: "Diferença entre manutenção executada por oficina/MMA homologado e itens simples permitidos ao piloto privado proprietário (RBAC 43).",
            validation_status: "confirmed_official",
          },
          {
            title: "Identificação de Vazamentos, Danos e Condições Impeditivas",
            description: "Avaliação de trincas, corrosão, vazamento de óleo/combustível/fluido hidráulico e critérios de não decolagem.",
            validation_status: "confirmed_official",
          },
          {
            title: "Segurança no Abastecimento, Drenagem e Prevenção de Fogo no Solo",
            description: "Aterramento eletrostático entre caminhão e aeronave, verificação do grau do combustível e conduta em fogo na partida.",
            validation_status: "confirmed_official",
          },
          {
            title: "Atitude Diante de Pane em Solo ou em Voo Seguindo o Checklist",
            description: "Prioridade voar-navegar-comunicar e uso disciplinado dos procedimentos anormais e de emergência do fabricante.",
            validation_status: "confirmed_official",
          },
        ],
      },
    ],
  },
];
