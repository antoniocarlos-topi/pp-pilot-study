-- PP PILOT STUDY - Migration 008: Catálogo de 26 Aulas Estruturadas (REG, MET, NAV, TV, CTA)
-- Segue estritamente o Padrão Obrigatório da Seção 8 e Seção 10 do Guia Ampliado PPA/ANAC.

INSERT INTO public.lessons (
  slug, subject_code, module_title, topic_title, official_reference,
  is_complementary, is_calculation, difficulty, estimated_minutes, order_index,
  summary, content_markdown, definitions, diagram_key, solved_examples, key_takeaways
) VALUES
-- =========================
-- REG (5 AULAS)
-- =========================
(
  'reg-organizacao-documentos',
  'REG',
  'Regras gerais, autoridades e documentos',
  'Organização da Aviação Civil, Licenças (RBAC 61), CMA (RBAC 67) e Documentos Obrigatórios',
  'ANAC IS 00-003H (Ap. D) • CBA (Lei 7.565/86) • RBAC 61, 67 e 91',
  FALSE, FALSE, 'easy', 35, 1,
  'Visão completa das autoridades aeronáuticas (OACI/ICAO, ANAC, DECEA, COMAER, CENIPA), prerrogativas e limitações do Piloto Privado de Avião (PPA), validade do CMA e porte obrigatório de documentos a bordo.',
  '### Estrutura Institucional\nA **OACI (ICAO)** estabelece normas e práticas recomendadas internacionais (SARPs nos Anexos 1 a 19 da Convenção de Chicago de 1944). No Brasil:\n- **ANAC**: agência reguladora civil — certificação, licenças, habilitações, aeronavegabilidade e fiscalização.\n- **DECEA**: órgão do COMAER responsável pelo controle do espaço aéreo (SISCEAB), publicações AIS (AIP, NOTAM, ROTAER) e serviços ATS.\n- **CENIPA**: investigação e prevenção de acidentes aeronáuticos (SIPAER), sem caráter punitivo.\n\n### Prerrogativas e Limitações do PPA (RBAC 61)\nO titular de licença de **Piloto Privado (PP)** pode atuar como piloto em comando (PIC) ou copiloto em voos **não remunerados** (sem fins comerciais). Para transportar passageiros, deve cumprir a **experiência recente**: pelo menos **3 decolagens e 3 pousos** nos últimos **90 dias** na mesma categoria/classe (à noite, os 3 pousos/decolagens devem ser noturnos).\n\n### Documentos Obrigatórios a Bordo (RBAC 91)\nAntes de cada voo, o PIC deve verificar a validade e o porte de: **Certificado de Matrícula (CM)**, **Certificado de Aeronavegabilidade (CA)**, **Manual de Voo / AFM**, **Diário de Bordo**, **Apólice de Seguro (RETA)**, além de sua **Licença / CHT**, **CMA** (2ª classe ou superior para PPA) e documento de identidade.',
  '[
    {"term": "ANAC", "definition": "Agência Nacional de Aviação Civil; regula e fiscaliza a aviação civil, licenças e aeronaves no Brasil."},
    {"term": "DECEA", "definition": "Departamento de Controle do Espaço Aéreo; gerencia o SISCEAB, controle de tráfego e informações aeronáuticas."},
    {"term": "CENIPA", "definition": "Centro de Investigação e Prevenção de Acidentes Aeronáuticos; foco exclusivo na prevenção (SIPAER)."},
    {"term": "CMA (RBAC 67)", "definition": "Certificado Médico Aeronáutico; para Piloto Privado exige-se no mínimo 2ª Classe (validade até 5 anos abaixo de 40 anos, 2 anos entre 40-49, 1 ano a partir de 50)."}
  ]'::jsonb,
  NULL,
  '[
    {
      "title": "Experiência recente para voo com passageiros",
      "statement": "Um piloto privado realizou seu último voo há 105 dias. Hoje pretende levar um amigo em voo local diurno. Ele pode decolar com o passageiro?",
      "formula": "Regra RBAC 61.31 / Experiência recente = mínimo 3 pousos e 3 decolagens nos últimos 90 dias",
      "units": "dias / pousos e decolagens",
      "substitution": "105 dias > 90 dias (experiência recente vencida)",
      "result": "Não pode transportar passageiros.",
      "verification": "Deve realizar primeiro 3 decolagens e 3 pousos solo (ou com instrutor habilitado) em condições diurnas para restabelecer os 90 dias.",
      "notes": "A licença em si não vence; o que exige revalidação periódica é a habilitação de classe/tipo (ex.: MNTE) e o CMA."
    }
  ]'::jsonb,
  '[
    "PPA nunca pode exercer atividade aérea remunerada.",
    "Experiência recente com passageiros: 3 decolagens e 3 pousos nos últimos 90 dias.",
    "CENIPA investiga para prevenir — nunca para punir ou apurar culpa jurídica.",
    "Documentos da aeronave: CM, CA, AFM/POH, Diário de Bordo e Seguro RETA."
  ]'::jsonb
),
(
  'reg-regras-do-ar-preferencia',
  'REG',
  'Regras do ar e regras de voo',
  'Regras do Ar, Direito de Passagem, Luzes e Prevenção de Colisões',
  'ICA 100-12 • Anexo 2 OACI • IS 00-003H (Ap. D)',
  FALSE, FALSE, 'easy', 30, 2,
  'Responsabilidade do piloto em comando, regras de prevenção de colisões em voo e no solo, hierarquia de direito de passagem e luzes aeronáuticas obrigatórias.',
  '### Autoridade do Piloto em Comando (PIC)\nO PIC tem autoridade final sobre a operação da aeronave e é responsável por cumprir as Regras do Ar, podendo delas se afastar somente quando absolutamente necessário por motivo de segurança.\n\n### Direito de Passagem (ICA 100-12)\n- **Aproximação de frente**: ambas as aeronaves alteram o rumo para a **direita**.\n- **Convergência (mesmo nível)**: a aeronave que tiver a outra à sua **direita** cede passagem. **Hierarquia por categoria** (da maior para a menor prioridade): **Balão → Planador → Dirigível → Aeronave rebocando objeto → Avião/Helicóptero (motorizados)**.\n- **Ultrapassagem**: aeronave ultrapassada tem direito de passagem; a ultrapassadora desvia pela **direita** (ângulo de aproximação traseira inferior a 70°).\n- **Pouso**: aeronave em aproximação final ou pousando tem preferência sobre as em voo e no solo; entre duas em aproximação, a mais **baixa** tem preferência.\n- **Emergência**: aeronave em emergência tem prioridade absoluta.\n\n### Luzes Aeronáuticas\nDo pôr ao nascer do sol (ou quando determinado): **luzes de navegação** (vermelha na ponta da asa esquerda, verde na direita, branca na cauda) e **luzes anticolisão** (beacon/strobe) devem permanecer acesas.',
  '[
    {"term": "Convergência", "definition": "Trajetórias que se cruzam no mesmo nível; cede passagem quem vê a outra aeronave à sua direita (respeitando a hierarquia de categorias)."},
    {"term": "Luzes de Navegação", "definition": "Vermelha (bombordo/esquerda), Verde (boreste/direita) e Branca (cauda)."},
    {"term": "Aeronave Ultrapassadora", "definition": "Aproxima-se por trás em ângulo menor que 70° com o plano de simetria; deve desviar pela direita."}
  ]'::jsonb,
  'reg_right_of_way',
  '[
    {
      "title": "Convergência entre categorias distintas",
      "statement": "Um avião monomotor voando no mesmo nível avista um planador convergindo à sua esquerda. Quem tem o direito de passagem?",
      "formula": "Hierarquia de categorias prevalece sobre a regra direita/esquerda",
      "units": "Prioridade operacional",
      "substitution": "Planador > Aeronave propulsada a motor",
      "result": "O planador tem direito de passagem; o avião deve desviar.",
      "verification": "A regra da direita só se aplica entre aeronaves da mesma categoria."
    }
  ]'::jsonb,
  '[
    "Frente a frente: ambas guinam para a DIREITA.",
    "Convergência (mesma categoria): quem está à DIREITA tem a preferência.",
    "Ordem de prioridade: Balão > Planador > Dirigível > Reboque > Motorizadas.",
    "Ultrapassagem: desvie sempre pela DIREITA."
  ]'::jsonb
),
(
  'reg-vfr-vmc-altimetria-semicircular',
  'REG',
  'Regras do ar e regras de voo',
  'Mínimos VMC, VFR Diurno/Noturno, Altimetria (QNH/QFE/QNE) e Regra Semicircular',
  'ICA 100-12 • IS 00-003H (Ap. D)',
  FALSE, TRUE, 'medium', 45, 3,
  'Condições meteorológicas visuais (VMC), limites do voo VFR diurno/noturno e VFR especial, uso correto de QNH, QFE e QNE (1013,2 hPa) e seleção de níveis de cruzeiro pela regra semicircular.',
  '### Condições VMC e Voo VFR\nEm espaço aéreo típico abaixo do FL100 (classes C, D, E, F, G conforme publicação): visibilidade mínima de **5 km** (ou **8 km** no/acima do FL100), distância de nuvens **1.500 m horizontal / 1.000 ft vertical** (em classe G abaixo de 3.000 ft AMSL ou 1.000 ft AGL: livre de nuvens e avistando o solo). Para pouso/decolagem em aeródromo controlado (CTR/ATZ): **teto ≥ 1.500 ft** e **visibilidade ≥ 5 km**.\n- **VFR Especial**: autorizado pelo APP/TWR apenas **diurno**, aeronave com rádio, até **140 kt**, **teto ≥ 1.000 ft** e **visibilidade ≥ 3.000 m**.\n- **VFR Noturno**: exige aeronave homologada, piloto habilitado, aeródromos balizados/iluminados e, fora de TMA/CTR, voo restrito ao raio de **27 NM (50 km)** do aeródromo de partida (salvo requisitos de rota previstos).\n\n### Altimetria Operacional\n- **QNH**: pressão reduzida ao nível médio do mar (indica **Altitude** — usado abaixo da Altitude de Transição).\n- **QFE**: pressão na elevação do aeródromo (indica **Altura** sobre a pista).\n- **QNE (1013,2 hPa / 29,92 inHg)**: pressão padrão (indica **Nível de Voo — FL** — usado no ou acima do Nível de Transição).\n\n### Regra Semicircular VFR (acima de 3.000 ft AGL até FL145)\n- **Rumo Magnético 000° a 179°**: FLs **ímpares + 500 ft** (FL 035, 055, 075, 095, 115, 135).\n- **Rumo Magnético 180° a 359°**: FLs **pares + 500 ft** (FL 045, 065, 085, 105, 125, 145).',
  '[
    {"term": "QNH", "definition": "Ajuste de altímetro para pressão ao nível médio do mar; lê-se Altitude."},
    {"term": "QNE", "definition": "Ajuste padrão de 1013,2 hPa; lê-se Nível de Voo (FL)."},
    {"term": "Altitude de Transição (TA)", "definition": "Altitude na qual ou abaixo da qual a posição vertical é controlada por referência à altitude (QNH)."},
    {"term": "VFR Especial", "definition": "Voo VFR autorizado pelo controle dentro de CTR/TMA abaixo dos mínimos VMC padrão (teto >= 1.000 ft, vis >= 3.000 m, diurno)."}
  ]'::jsonb,
  'reg_semicircular_altimetry',
  '[
    {
      "title": "Seleção de Nível de Cruzeiro VFR",
      "statement": "Uma aeronave voará em voo VFR de cruzeiro com Rumo Magnético (RM) = 245° acima de 3.000 ft AGL. Qual é um nível de voo VFR válido?",
      "formula": "RM 180° a 359° -> FL par + 500 ft (ex.: FL 045, FL 065, FL 085, FL 105)",
      "units": "graus magnéticos / Flight Level (centenas de pés)",
      "substitution": "RM = 245° está entre 180° e 359° (semicírculo Oeste/Par)",
      "result": "FL 045, FL 065, FL 085, FL 105, FL 125 ou FL 145.",
      "verification": "O dígito das dezenas (04, 06, 08...) é PAR e termina em 5 (500 ft), padrão VFR."
    }
  ]'::jsonb,
  '[
    "VFR padrão em aeródromo: teto >= 1.500 ft e visibilidade >= 5 km.",
    "VFR Especial: somente diurno, teto >= 1.000 ft, vis >= 3.000 m, com autorização ATC.",
    "QNH = Altitude; QFE = Altura; QNE (1013,2 hPa) = Nível de Voo (FL).",
    "Semicircular VFR: 000°-179° ÍMPAR+500 (035, 055...); 180°-359° PAR+500 (045, 065...)."
  ]'::jsonb
),
(
  'reg-espaco-aereo-ats-circuito',
  'REG',
  'Espaço aéreo e serviços ATS',
  'Espaço Aéreo (Classes A–G), Estruturas (FIR/TMA/CTR/ATZ), Órgãos ATS e Circuito de Tráfego',
  'ICA 100-37 • ICA 100-12 • IS 00-003H (Ap. D)',
  FALSE, FALSE, 'medium', 40, 4,
  'Classificação do espaço aéreo brasileiro (Classes A a G), limites de FIR/TMA/CTR/ATZ, áreas restritas/proibidas/perigosas, atribuições de ACC/APP/TWR/AFIS e pernas do circuito de tráfego padrão.',
  '### Classes de Espaço Aéreo\n- **Classe A**: somente **IFR**, com autorização e separação ATC (não permite VFR).\n- **Classe B**: IFR e VFR, separação ATC entre todas as aeronaves, exige autorização e rádio.\n- **Classe C**: IFR e VFR; ATC separa IFR-IFR e IFR-VFR; VFR recebe informação de tráfego sobre outros VFR; exige autorização e rádio.\n- **Classe D**: IFR e VFR; ATC separa apenas IFR-IFR; VFR recebe informação de tráfego; exige autorização e rádio.\n- **Classe E**: IFR e VFR; IFR requer autorização e é separado de outros IFR; VFR não precisa de autorização ATC.\n- **Classe F**: assessoramento IFR e FIS.\n- **Classe G**: espaço aéreo **não controlado**; presta apenas Serviço de Informação de Voo (FIS) e Alerta.\n*Regra geral de velocidade*: máximo **250 kt IAS** abaixo do FL100 (salvo exceções).\n\n### Áreas Especiais\n- **SBR-P (Proibida)**: voo proibido.\n- **SBR-R (Restrita)**: voo permitido somente sob condições especificadas.\n- **SBR-D (Perigosa)**: contém atividades perigosas em horários determinados.\n\n### Circuito de Tráfego Padrão\nCurvas sempre pela **esquerda** (salvo indicação diferente em carta/ROTAER): **1. Perna contra o vento** → **2. Perna de través** → **3. Perna do vento** (paralela à pista em sentido oposto ao pouso) → **4. Perna base** → **5. Reta final**.',
  '[
    {"term": "ATZ / CTR / TMA", "definition": "ATZ: Zona de Tráfego de Aeródromo; CTR: Zona de Controle (protege chegadas/saídas IFR); TMA: Área de Controle Terminal."},
    {"term": "AFIS (Rádio)", "definition": "Serviço de Informação de Voo de Aeródromo não controlado; fornece informações úteis, mas NÃO emite autorizações ATC."},
    {"term": "Esteira de Turbulência", "definition": "Vórtices gerados por aeronaves maiores; em pouso atrás de aeronave pesada, manter-se acima da trajetória dela e tocar além do ponto de toque dela."}
  ]'::jsonb,
  'reg_traffic_circuit',
  '[
    {
      "title": "Separação em Espaço Aéreo Classe D",
      "statement": "Em uma CTR Classe D, duas aeronaves VFR estão voando sob controle da Torre. O controlador garante separação entre elas?",
      "formula": "Classe D: ATC separa IFR de IFR; VFR recebe apenas informação de tráfego",
      "units": "Regras de espaço aéreo",
      "substitution": "Ambas em VFR dentro de Classe D",
      "result": "Não há separação ATC entre VFR e VFR; a Torre fornece informação de tráfego e o piloto mantém a separação visual.",
      "verification": "Apenas nas Classes B (e A para IFR) há separação ATC para VFR entre si."
    }
  ]'::jsonb,
  '[
    "Classe A é exclusiva IFR; Classe G é totalmente não controlada.",
    "AFIS (Rádio) informa vento/pista/tráfego, mas NÃO autoriza nem controla.",
    "Circuito padrão tem todas as curvas pela ESQUERDA.",
    "Limite padrão abaixo do FL100: 250 kt IAS."
  ]'::jsonb
),
(
  'reg-fraseologia-plano-voo-notam',
  'REG',
  'Sinais, luzes, plano de voo e fraseologia',
  'Plano de Voo, NOTAM, Alfabeto Fonético, Sinais Luminosos, Transponder e Emergência',
  'ICA 100-11 • MCA 100-16 • IS 00-003H (Ap. D)',
  FALSE, FALSE, 'medium', 35, 5,
  'Preenchimento e encerramento do Plano de Voo (FPL/NTV), leitura de NOTAM, sinais luminosos da TWR, códigos de transponder e procedimentos de falha de comunicação e emergência.',
  '### Plano de Voo (ICA 100-11)\n- **FPL (Completo)**: apresentado com pelo menos **45 minutos** de antecedência ao EOBT (se decolar de AD controlado/AFIS, ou conforme regras). Validade: **45 minutos** após EOBT.\n- **NTV (Notificação de Voo)**: permitida em voos VFR locais ou que permaneçam inteiramente em espaço G/condições específicas.\n- **Encerramento**: obrigatório após o pouso em aeródromo sem ATS (via telefone/sala AIS/órgão ATS) para evitar acionamento desnecessário do Serviço de Alerta (SAR).\n\n### Códigos Transponder (Modo A/C)\n- **2000**: Voo IFR sem código designado.\n- **7500**: Interferência ilícita (sequestro).\n- **7600**: Falha de comunicações.\n- **7700**: Emergência geral (Mayday / Pan-Pan).\n\n### Sinais Luminosos da Torre (em voo / no solo)\n- **Verde Contínua**: Em voo = livre para pouso | No solo = livre para decolagem.\n- **Vermelha Contínua**: Em voo = dê passagem, continue no circuito | No solo = pare.\n- **Vermelha Intermitente**: Em voo = aeródromo impraticável, não pouse | No solo = afaste-se da pista em uso.\n- **Branca Intermitente**: No solo = regresse ao estacionamento.',
  '[
    {"term": "Cotejamento (Readback)", "definition": "Repetição literal de autorizações ATC críticas (pista em uso, espera antes da pista, níveis/altitudes, QNH, código transponder, proas)."},
    {"term": "MAYDAY vs PAN-PAN", "definition": "MAYDAY (3x) indica Socorro (perigo grave e iminente); PAN-PAN (3x) indica Urgência (segurança da aeronave/ocupante, sem perigo imediato)."},
    {"term": "NOTAM", "definition": "Aviso aos aeronavegantes sobre alterações temporárias ou urgentes em auxílios, pistas, espaços aéreos ou procedimentos."}
  ]'::jsonb,
  NULL,
  '[
    {
      "title": "Falha de Comunicações em Voo VFR",
      "statement": "Em voo VFR dentro de espaço controlado, o rádio falha por completo. Qual código transponder acionar e qual conduta seguir?",
      "formula": "Código SSR 7600 + manter VMC + pousar no aeródromo adequado mais próximo + observar sinais luminosos",
      "units": "Procedimento de emergência/comunicação",
      "substitution": "Voo VFR com falha bilateral",
      "result": "Selecionar 7600 no transponder, manter voo em VMC, pousar no aeródromo mais próximo adequado (observando luzes da TWR se controlado) e notificar o ATS após o pouso.",
      "verification": "Em VFR não se deve entrar em IMC durante falha de comunicação."
    }
  ]'::jsonb,
  '[
    "Transponder: 7500 (Sequestro), 7600 (Falha de Rádio), 7700 (Emergência).",
    "Sempre cotejar pista em uso, altitudes/níveis, QNH, proas e transponder.",
    "Luz vermelha intermitente em voo = aeródromo impraticável, não pouse.",
    "FPL tem validade de 45 min após EOBT."
  ]'::jsonb
),

-- =========================
-- MET (5 AULAS)
-- =========================
(
  'met-atmosfera-isa-altimetria',
  'MET',
  'Atmosfera e pressão',
  'Camadas da Atmosfera, Atmosfera Padrão (ISA), Pressão e Erros Altimétricos',
  'ANAC IS 00-003H (Ap. D) • ICA 105-15',
  FALSE, TRUE, 'medium', 40, 6,
  'Composição da atmosfera (78% N2, 21% O2), troposfera/tropopausa/estratosfera, parâmetros ISA ao nível do mar, gradiente térmico padrão e cálculo de desvio ISA e erros altimétricos.',
  '### Estrutura Vertical da Atmosfera\nComposição seca: **78% Nitrogênio**, **21% Oxigênio** e **1% outros gases**. O vapor d''água varia até ~4% e é decisivo para o tempo meteorológico.\n- **Troposfera**: camada mais baixa (até ~8 km nos polos e ~16–18 km no equador), onde ocorrem quase todos os fenômenos meteorológicos e a temperatura **diminui** com a altitude.\n- **Tropopausa**: camada de transição onde cessa o resfriamento vertical (isotermia).\n- **Estratosfera**: acima da tropopausa, contém a camada de ozônio.\n\n### Atmosfera Padrão (ISA)\n- **Nível médio do mar (MSL)**: Pressão = **1013,2 hPa** (29,92 inHg), Temperatura = **+15 °C**, Densidade = **1,225 kg/m³**.\n- **Gradiente térmico padrão**: **-2 °C a cada 1.000 ft** (ou -0,65 °C/100 m) até a tropopausa (-56,5 °C a 36.090 ft).\n- **Gradiente bárico aproximado**: pressão cai **1 hPa a cada ~30 ft** próximos à superfície (9 m).\n\n### Erros Altimétricos por Pressão e Temperatura\n- Voando de **Alta para Baixa pressão** (sem reajustar QNH): a aeronave estará mais **baixa** do que indica o altímetro (**"De alta para baixa, cuidado que abaixa"**).\n- Voando de **Quente para Frio**: a aeronave também fica mais **baixa** que o indicado.',
  '[
    {"term": "ISA (International Standard Atmosphere)", "definition": "Modelo padrão: 1013,2 hPa, +15 °C ao nível do mar e gradiente de -2 °C/1.000 ft."},
    {"term": "Isóbara", "definition": "Linha que une pontos de igual pressão atmosférica reduzida ao nível médio do mar."},
    {"term": "Gradiente de Pressão", "definition": "Variação horizontal da pressão por distância; quanto mais próximas as isóbaras, maior o gradiente e mais forte o vento."}
  ]'::jsonb,
  'met_isa_layers',
  '[
    {
      "title": "Temperatura ISA e Desvio ISA em voo",
      "statement": "Uma aeronave cruza no FL 080 (8.000 ft) onde a temperatura externa real (OAT) é +5 °C. Qual a temperatura ISA e o desvio ISA?",
      "formula": "T_ISA = 15 - (2 × Altitude_em_milhares_de_ft) | Desvio = OAT - T_ISA",
      "units": "°C e milhares de pés",
      "substitution": "T_ISA = 15 - (2 × 8) = 15 - 16 = -1 °C | Desvio = +5 - (-1) = +6 °C",
      "result": "T_ISA = -1 °C; Desvio = ISA +6 °C (atmosfera mais quente que o padrão).",
      "verification": "Se está +6 °C acima da ISA, a densidade do ar é menor que a padrão (altitude-densidade maior)."
    }
  ]'::jsonb,
  '[
    "ISA ao nível do mar: 1013,2 hPa, +15 °C, queda de 2 °C/1.000 ft.",
    "1 hPa ≈ 30 ft perto do solo.",
    "De Alta para Baixa pressão ou de Quente para Frio = aeronave voando mais BAIXA que a indicada."
  ]'::jsonb
),
(
  'met-ventos-circulacao-shear',
  'MET',
  'Ventos e circulação',
  'Circulação Geral, Coriolis, Vento de Superfície, Brisas, Ventos de Montanha e Wind Shear',
  'ANAC IS 00-003H (Ap. D)',
  FALSE, FALSE, 'medium', 35, 7,
  'Formação do vento pelo gradiente de pressão, desvio de Coriolis nos hemisférios Sul e Norte, influência do atrito na superfície, brisas marítima/terrestre, ventos anabático/catabático e cisalhamento (wind shear).',
  '### Forças que Governam o Vento\n1. **Força do Gradiente de Pressão (FGP)**: empurra o ar da **Alta** para a **Baixa** pressão, perpendicular às isóbaras.\n2. **Força de Coriolis**: desvia o movimento para a **ESQUERDA no Hemisfério Sul** e para a **DIREITA no Hemisfério Norte** (nula no equador).\n   - No **Hemisfério Sul**: em volta de um centro de **Baixa pressão (ciclone)**, o vento gira no sentido **horário** e convergente; na **Alta pressão (anticiclone)**, gira no sentido **anti-horário** e divergente.\n3. **Atrito (até ~2.000–3.000 ft AGL)**: reduz a velocidade do vento e diminui Coriolis, fazendo o vento cruzar as isóbaras em direção à baixa pressão.\n\n### Ventos Locais\n- **Brisa Marítima (dia)**: terra aquece mais rápido (baixa relativa) → vento sopra do **mar para a terra**.\n- **Brisa Terrestre (noite)**: terra esfria mais rápido → vento sopra da **terra para o mar**.\n- **Vento Anabático (dia)**: sobe a encosta aquecida.\n- **Vento Catabático (noite)**: ar frio e denso desce a encosta.\n\n### Wind Shear (Tesoura de Vento)\nMudança brusca de direção e/ou velocidade do vento em curta distância. É crítica na aproximação final e decolagem (associada a microbursts, frentes e inversões térmicas).',
  '[
    {"term": "Lei de Buys-Ballot (Hemisfério Sul)", "definition": "De costas para o vento no Hemisfério Sul, a Baixa pressão está à sua DIREITA (oposto ao Hemisfério Norte)."},
    {"term": "Wind Shear", "definition": "Variação súbita na velocidade ou direção do vento em curto espaço horizontal ou vertical."},
    {"term": "Efeito Föhn / Orografia", "definition": "Ar sobe a encosta (barlavento), resfria, condensa/precipita e desce seco e aquecido pelo outro lado (sotavento), gerando ondas de montanha e turbulência."}
  ]'::jsonb,
  'met_wind_circulation',
  '[
    {
      "title": "Rotação de Ciclone vs Anticiclone no Brasil (Hemisfério Sul)",
      "statement": "Em uma carta sinótica sobre o Sul do Brasil observa-se um centro de Baixa Pressão (B). Como o vento circula em superfície em torno desse centro?",
      "formula": "Hemisfério Sul: Baixa Pressão -> sentido HORÁRIO + convergência",
      "units": "Sentido de circulação",
      "substitution": "Brasil fica majoritariamente no Hemisfério Sul; Coriolis desvia para a esquerda.",
      "result": "Circulação horária convergindo para o centro da baixa pressão (favorecendo ascendência e nebulosidade).",
      "verification": "Convergência em superfície gera movimento ascendente de ar, formando nuvens e mau tempo."
    }
  ]'::jsonb,
  '[
    "No Hemisfério Sul: Baixa = horário/convergente (mau tempo); Alta = anti-horário/divergente (tempo bom).",
    "Brisa marítima ocorre de DIA (mar -> terra); terrestre à NOITE (terra -> mar).",
    "Atrito reduz velocidade e desvia o vento cruzando as isóbaras para a baixa."
  ]'::jsonb
),
(
  'met-umidade-nuvens-nevoeiro',
  'MET',
  'Nuvens, precipitação e visibilidade',
  'Umidade, Ponto de Orvalho, Estabilidade, Classificação de Nuvens e Nevoeiros',
  'ANAC IS 00-003H (Ap. D)',
  FALSE, TRUE, 'medium', 40, 8,
  'Processos de condensação, ponto de orvalho, razão adiabática seca e úmida, gêneros de nuvens (estratiformes vs cumuliformes), tipos de nevoeiro e estimativa de base de nuvens convectivas.',
  '### Umidade e Estabilidade\n- **Ponto de Orvalho (Td)**: temperatura à qual o ar precisa ser resfriado (a pressão constante) para atingir **100% de umidade relativa (saturação)**.\n- **Razão Adiabática Seca**: ar não saturado que sobe resfria a **3 °C / 1.000 ft** (1 °C / 100 m).\n- **Razão Adiabática Úmida (Saturada)**: ~**1,5 °C / 1.000 ft**.\n- **Ar Instável**: favorece correntes verticais, turbulência, boa visibilidade fora das nuvens e nuvens **cumuliformes** (CU, TCU, CB).\n- **Ar Estável**: resiste a movimentos verticais, gera visibilidade reduzida (névoa/nevoeiro) e nuvens **estratiformes** (ST, SC, NS, AS).\n\n### Classificação das Nuvens\n- **Altas** (> 20.000 ft, cristais de gelo): **CI** (Cirrus), **CS** (Cirrostratus), **CC** (Cirrocumulus).\n- **Médias** (6.500–20.000 ft): **AS** (Altostratus), **AC** (Altocumulus), **NS** (Nimbostratus — precipitação contínua).\n- **Baixas** (< 6.500 ft): **ST** (Stratus — garoa/teto baixo), **SC** (Stratocumulus).\n- **Desenvolvimento Vertical**: **CU** (Cumulus), **TCU** (Towering Cumulus), **CB** (Cumulonimbus — trovoadas, granizo, microburst).\n\n### Nevoeiros (Visibilidade < 1.000 m)\n- **Radiação**: noites de céu claro, vento fraco e alta umidade.\n- **Advecção**: ar quente e úmido sobre superfície fria.\n- **Orográfico / Vapor / Frontal**. (Névoa úmida BR: visibilidade ≥ 1.000 m e ≤ 5.000 m).',
  '[
    {"term": "Nevoeiro (FG) vs Névoa Úmida (BR)", "definition": "FG (Fog): visibilidade horizontal < 1.000 m. BR (Mist): visibilidade entre 1.000 m e 5.000 m por gotículas de água."},
    {"term": "Spread (T - Td)", "definition": "Diferença entre temperatura do ar e ponto de orvalho; quanto menor o spread, maior o risco de nevoeiro ou nuvens baixas."},
    {"term": "Nimbostratus (NS) vs Cumulonimbus (CB)", "definition": "NS produz chuva contínua/estável; CB produz pancadas fortes, trovoadas, raios, granizo e turbulência severa."}
  ]'::jsonb,
  NULL,
  '[
    {
      "title": "Estimativa da base de nuvens convectivas (Cumulus)",
      "statement": "Em um aeródromo, a temperatura na superfície é 28 °C e o ponto de orvalho é 20 °C. Estime a altura aproximada da base das nuvens Cumulus.",
      "formula": "Base (ft AGL) ≈ (T - Td) × 400 (ou 125 m por °C de spread)",
      "units": "°C e pés (ft AGL)",
      "substitution": "Spread = 28 - 20 = 8 °C -> Base ≈ 8 × 400 = 3.200 ft AGL",
      "result": "Aproximadamente 3.200 ft AGL (cerca de 1.000 m).",
      "verification": "A taxa de convergência entre adiabática seca (3 °C/1.000 ft) e queda do ponto de orvalho (0,5 °C/1.000 ft) é ~2,5 °C por 1.000 ft (1 °C a cada 400 ft)."
    }
  ]'::jsonb,
  '[
    "Spread (T - Td) próximo de zero indica alta probabilidade de saturação e nevoeiro.",
    "Ar instável = nuvens cumuliformes (CU, TCU, CB) e pancadas; Ar estável = estratiformes (ST, NS) e névoa.",
    "FG < 1.000 m | BR entre 1.000 m e 5.000 m."
  ]'::jsonb
),
(
  'met-frentes-massas-trovoadas-gelo',
  'MET',
  'Frentes e fenômenos perigosos',
  'Massas de Ar, Frentes, Trovoadas (CB), Microburst, CAT e Formação de Gelo',
  'ANAC IS 00-003H (Ap. D)',
  FALSE, FALSE, 'hard', 40, 9,
  'Características das massas de ar, sequência de nuvens em frentes fria, quente, estacionária e oclusa, estágios da trovoada, microburst, turbulência em ar claro (CAT) e tipos de gelo em aeronaves.',
  '### Frentes Meteorológicas\n- **Frente Fria**: ar frio avança sob ar quente, empurrando-o bruscamente para cima. Deslocamento rápido, faixa estreita de mau tempo intenso, nuvens **CU / TCU / CB**, pancadas, trovoadas e giro brusco do vento; após a passagem, melhora rápida da visibilidade e queda de temperatura.\n- **Frente Quente**: ar quente avança suavemente sobre ar frio. Faixa extensa (centenas de km à frente), sequência clássica **CI → CS → AS → NS**, chuva contínua e teto baixo.\n- **Frente Oclusa**: frente fria alcança uma frente quente.\n- **Linha de Instabilidade (Squall Line)**: faixa estreita e violenta de CBs à frente de uma frente fria.\n\n### Trovoadas (Estágios do CB)\n1. **Cumulus (Formação)**: apenas correntes **ascendentes**.\n2. **Maturidade**: correntes **ascendentes e descendentes** simultâneas, início da chuva, raios, granizo, rajadas e **microburst** (fase mais perigosa!).\n3. **Dissipação**: predomínio de correntes **descendentes** e enfraquecimento.\n\n### Formação de Gelo em Aeronaves\nOcorre quando há **umidade visível** (água líquida super-resfriada) e temperatura ≤ **0 °C** (mais crítico entre 0 °C e -15 °C):\n- **Gelo Claro (Cristalino/Vítreo)**: gotas grandes em nuvens cumuliformes; pesado, liso, transparente e de difícil remoção (mais perigoso).\n- **Escarcha (Opaco/Amorfo)**: gotas pequenas em estratiformes; quebradiço, opaco e áspero.\n- **Geada**: sublimação direta do vapor sobre a fuselagem fria estacionada; prejudica sustentação na decolagem (deve ser totalmente removida!).',
  '[
    {"term": "Microburst", "definition": "Corrente descendente intensa e localizada (< 4 km) associada a CBs que gera wind shear severo próximo ao solo."},
    {"term": "CAT (Clear Air Turbulence)", "definition": "Turbulência em ar claro associada a correntes de jato e forte cisalhamento em altitude, sem nuvens visíveis."},
    {"term": "Gelo Claro vs Escarcha", "definition": "Claro = gotas grandes/CB (transparente, pesado, perigoso). Escarcha = gotas pequenas/ST (opaco, áspero)."}
  ]'::jsonb,
  'met_fronts_profile',
  '[
    {
      "title": "Sequência de nuvens antes de uma Frente Quente",
      "statement": "Um piloto observa sucessivamente Cirrus (CI), depois Cirrostratus (CS), depois Altostratus (AS) baixando o teto até Nimbostratus (NS) com chuva contínua. Qual sistema se aproxima?",
      "formula": "Sequência gradual CI -> CS -> AS -> NS = rampa suave de Frente Quente",
      "units": "Classificação sinótica",
      "substitution": "Nebulosidade estratiforme progressiva + precipitação contínua",
      "result": "Aproximação de uma Frente Quente.",
      "verification": "Frentes frias apresentam rampa íngreme e evolução rápida para nuvens cumuliformes (CU/TCU/CB)."
    }
  ]'::jsonb,
  '[
    "Frente Fria: rápida, rampa íngreme, CB, pancadas e melhora rápida após passagem.",
    "Frente Quente: lenta, rampa suave, CI -> CS -> AS -> NS e chuva contínua.",
    "Trovoada em Maturidade = correntes ascendentes + descendentes (fase mais severa).",
    "Gelo Claro (CB) é mais perigoso que Escarcha; Geada deve ser removida antes da decolagem."
  ]'::jsonb
),
(
  'met-metar-taf-sigwx',
  'MET',
  'Informações e produtos meteorológicos',
  'Decodificação Prática de METAR, SPECI, TAF, SIGMET/AIRMET e Cartas SIGWX',
  'REDEMET • MCA 105-2 • IS 00-003H (Ap. D)',
  FALSE, FALSE, 'medium', 40, 10,
  'Leitura completa dos grupos do METAR/SPECI e TAF (vento, visibilidade, tempo presente, nuvens, T/Td, QNH, tendências BECMG/TEMPO/PROB), além do uso de SIGMET, AIRMET e cartas SIGWX no briefing VFR.',
  '### Estrutura do METAR / SPECI\nExemplo: `METAR SBMT 141700Z 14012G22KT 4000 -RA BR SCT012 BKN025CB 22/20 Q1011=`\n1. **Identificação e Hora**: `SBMT` (Campo de Marte) dia `14` às `17:00 UTC` (`Z`).\n2. **Vento**: `14012G22KT` = direção verdadeira **140°**, velocidade **12 kt**, rajadas (**G**) de **22 kt**. (`VRB` = variável; `00000KT` = calmo).\n3. **Visibilidade**: `4000` = 4.000 metros (`9999` = 10 km ou mais). `CAVOK` = visibilidade ≥ 10 km, sem nuvens abaixo de 5.000 ft (ou MSA), sem CB/TCU e sem tempo significativo.\n4. **Tempo Presente**: `-RA` = chuva leve; `BR` = névoa úmida (`TS` = trovoada, `FG` = nevoeiro, `+SHRA` = pancada forte).\n5. **Nuvens (altura em centenas de pés AGL)**: `FEW` (1–2/8), `SCT` (3–4/8), **`BKN` (5–7/8 — constitui TETO!)**, **`OVC` (8/8 — constitui TETO!)**. `BKN025CB` = teto a **2.500 ft** com Cumulonimbus.\n6. **Temperatura/Orvalho e Ajuste**: `22/20` = T 22 °C, Td 20 °C (`M02` = -2 °C). `Q1011` = QNH **1011 hPa**.\n\n### TAF, SIGMET e AIRMET\n- **TAF**: previsão terminal (validade típica 12h a 30h). Grupos de mudança: `BECMG` (gradual e permanente), `TEMPO` (flutuações temporárias < 1h), `FM` (a partir de), `PROB30/40` (probabilidade).\n- **SIGMET**: aviso de fenômenos severos em rota (CB, turbulência/gelo severo, cinzas vulcânicas).\n- **AIRMET**: fenômenos significativos em níveis baixos (até FL100/150) que afetam especialmente voos VFR.',
  '[
    {"term": "Teto (Ceiling)", "definition": "Altura da base da camada mais baixa de nuvens que cubra mais da metade do céu: BKN (5-7/8) ou OVC (8/8), ou VV (céu obscurecido)."},
    {"term": "CAVOK", "definition": "Visibilidade >= 10 km, ausência de nuvens abaixo de 5.000 ft (ou MSA mais alta), sem CB/TCU e sem fenômenos significativos."},
    {"term": "SPECI", "definition": "Informe meteorológico especial emitido fora do horário padrão quando ocorrem mudanças significativas de tempo."}
  ]'::jsonb,
  NULL,
  '[
    {
      "title": "Verificação de mínimos VFR a partir de METAR",
      "statement": "Analise: METAR SBSP 141500Z 16010KT 4500 HZ SCT010 BKN012 24/18 Q1016. O aeródromo está operando em condições VMC padrão?",
      "formula": "VMC padrão em AD controlado: Visibilidade >= 5.000 m E Teto (BKN/OVC) >= 1.500 ft",
      "units": "metros e pés (ft AGL)",
      "substitution": "Visibilidade = 4.500 m (< 5.000 m) | Teto = BKN012 = 1.200 ft (< 1.500 ft)",
      "result": "NÃO está em VMC padrão (está abaixo dos mínimos VFR, podendo operar VFR Especial se autorizado e >= 3.000 m / 1.000 ft).",
      "verification": "SCT010 não é teto; o teto é definido por BKN012 (1.200 ft)."
    }
  ]'::jsonb,
  '[
    "Somente BKN (5-7/8), OVC (8/8) ou VV constituem TETO; FEW e SCT não formam teto.",
    "Direção do vento no METAR é VERDADEIRA (em relação ao Norte Verdadeiro).",
    "Vento informado pela Torre (TWR) na fonia é MAGNÉTICO (alinhado com a pista)."
  ]'::jsonb
),

-- =========================
-- NAV (6 AULAS — DETALHAMENTO REFORÇADO DE CÁLCULOS)
-- =========================
(
  'nav-terra-coordenadas-fusos',
  'NAV',
  'Fundamentos, Terra e fusos horários',
  'Forma da Terra, Coordenadas Geográficas, Unidades e Fusos Horários (UTC / Hora Legal)',
  'ANAC IS 00-003H (Ap. D) • Guia Seção 4 e 7',
  FALSE, TRUE, 'medium', 45, 11,
  'Paralelos e meridianos, conversão de arcos de latitude em milhas náuticas (1° = 60 NM; 1'' = 1 NM), rotação terrestre (15°/h = 1°/4 min) e cálculo passo a passo de hora UTC e hora local.',
  '### Coordenadas e Relações Fundamentais\n- **Latitude (0° a 90° N/S)**: medida sobre os meridianos a partir do Equador.\n  - **1° de latitude ≈ 60 NM** | **1'' (minuto) de latitude ≈ 1 NM**.\n- **Longitude (0° a 180° E/W)**: medida sobre o Equador/paralelos a partir do Meridiano de Greenwich.\n- **Unidades Aeronáuticas**: `1 NM = 1.852 m = 1,852 km`; `1 ft = 0,3048 m`; `1 SM (milha terrestre) = 1.609 m`; `1 kt = 1 NM/h`.\n\n### Tempo, Longitude e Fusos Horários\nA Terra gira 360° em 24 horas:\n- **15° de longitude = 1 hora**\n- **1° de longitude = 4 minutos de tempo**\n- **1'' de longitude = 4 segundos de tempo**\n\n**Regra de sinal Leste / Oeste**:\n- **Leste (E)**: horário **ADIANTADO** em relação a Greenwich (**UTC + fuso**).\n- **Oeste (W)**: horário **ATRASADO** em relação a Greenwich (**UTC - fuso**). Ex.: Brasília (`045° W`) está no fuso **-3h (UTC-3)**.\n- Para converter **Hora Local → UTC**: se Oeste, **SOMA** o fuso; se Leste, **SUBTRAI** o fuso.',
  '[
    {"term": "Círculo Máximo", "definition": "Círculo na superfície terrestre cujo plano passa pelo centro da Terra (Equador e todos os meridianos)."},
    {"term": "Hora UTC (Zulu)", "definition": "Tempo Universal Coordenado no meridiano 000° (Greenwich), usado em todo plano de voo e METAR."},
    {"term": "Hora Legal (HLE)", "definition": "Hora oficial adotada em um fuso horário pelo país (em múltiplos inteiros de 15° ou ajustada politicamente)."}
  ]'::jsonb,
  'nav_lat_lon_timezones',
  '[
    {
      "title": "Distância Norte-Sul entre latitudes",
      "statement": "Qual a distância em NM entre o ponto A (18° 20'' S, 045° 00'' W) e o ponto B (21° 50'' S, 045° 00'' W)?",
      "formula": "ΔLat (em minutos) = |Lat_B - Lat_A| × 60''/° | Distância = ΔLat_min × 1 NM/''",
      "units": "graus, minutos de arco e NM",
      "substitution": "21° 50'' - 18° 20'' = 3° 30'' = (3 × 60) + 30 = 210''",
      "result": "210 NM.",
      "verification": "Mesmo meridiano (045° 00'' W) e mesmo hemisfério (S): subtrai-se e multiplica-se 1'' = 1 NM."
    },
    {
      "title": "Conversão Hora Local ↔ UTC (Longitude)",
      "statement": "Uma aeronave decola de Recife (fuso -3 / 045°W) às 14:30 HLE e pousa após 2h40min de voo em ponto no fuso -4 (060°W). Qual a hora local e a hora UTC do pouso?",
      "formula": "UTC = HLE_Oeste + |Fuso| | HLE_destino = UTC - |Fuso_destino|",
      "units": "HH:mm",
      "substitution": "Decolagem UTC = 14:30 + 3h = 17:30Z | Pouso UTC = 17:30Z + 2h40 = 20:10Z | Pouso HLE (-4) = 20:10 - 4h = 16:10 HLE",
      "result": "Pouso às 20:10 UTC (16:10 HLE no destino).",
      "verification": "Faz sentido físico: voando para Oeste ganha-se 1 hora de fuso; 14:30 + 2h40 - 1h = 16:10."
    }
  ]'::jsonb,
  '[
    "1° de latitude = 60 NM; 1'' de latitude = 1 NM.",
    "15° de longitude = 1h; 1° = 4 min; 1'' = 4 seg.",
    "Sempre converta tudo para UTC antes de somar tempos de voo cruzando fusos!"
  ]'::jsonb
),
(
  'nav-cartas-escala-projecoes',
  'NAV',
  'Cartas aeronáuticas — leitura e trabalho gráfico',
  'Cartas WAC, Escala Numérica/Gráfica, Projeções Cartográficas e Ortodromia vs Loxodromia',
  'ANAC IS 00-003H (Ap. D) • Guia Seção 4 e 7',
  FALSE, TRUE, 'medium', 35, 12,
  'Uso de cartas visuais WAC (1:1.000.000), cálculo de distância com escala numérica e gráfica, características das projeções de Mercator, Lambert e Polar, além de ortodromia e loxodromia.',
  '### Escala em Cartas Aeronáuticas\n`Escala = Distância na Carta (d) ÷ Distância Real (D)` → Logo: **`D = d × Fator da Escala`**.\n- A **Carta WAC** tem escala padrão **1:1.000.000** (`1 cm na carta = 1.000.000 cm reais = 10 km ≈ 5,4 NM`).\n- Atenção: nunca presumir que toda carta tem a mesma escala; sempre conferir a legenda e a escala gráfica!\n\n### Projeções Cartográficas\n- **Mercator (Cilíndrica Conforme)**: paralelos e meridianos retos perpendiculares; a **loxodromia** é uma reta. Excelente em baixas latitudes; distorce escalas em altas latitudes (exige medir na escala lateral de latitude média).\n- **Lambert Conforme Cônica**: meridianos convergem aos polos; excelente em médias latitudes; a reta aproxima uma **ortodromia** (menor distância entre dois pontos).\n- **Estereográfica Polar**: usada acima de 80° de latitude.\n\n### Loxodromia vs Ortodromia\n- **Loxodromia**: corta todos os meridianos sob o **mesmo ângulo** (rumo constante), mais fácil de navegar, porém mais longa.\n- **Ortodromia**: arco de círculo máximo — **menor distância** entre dois pontos na esfera, mas muda de rumo constantemente.',
  '[
    {"term": "Ortodromia", "definition": "Trajetória de menor distância entre dois pontos sobre a esfera terrestre (arco de círculo máximo)."},
    {"term": "Loxodromia", "definition": "Linha que cruza todos os meridianos com ângulo constante (rumo constante)."},
    {"term": "Curvas de Nível (Hipsometria)", "definition": "Linhas que unem pontos de igual elevação do terreno em relação ao nível médio do mar."}
  ]'::jsonb,
  NULL,
  '[
    {
      "title": "Cálculo de distância real por escala numérica",
      "statement": "Em uma carta na escala 1:500.000, a distância medida entre dois aeródromos é de 14,8 cm. Qual a distância real em km e em NM?",
      "formula": "D_real = d_carta × Fator | km = cm / 100.000 | NM = km / 1,852",
      "units": "cm, km e NM",
      "substitution": "D_cm = 14,8 × 500.000 = 7.400.000 cm = 74 km | D_NM = 74 ÷ 1,852 ≈ 39,96 NM",
      "result": "74 km (aproximadamente 40 NM).",
      "verification": "Na escala 1:500.000, 1 cm = 5 km -> 14,8 × 5 = 74 km. Correto!"
    }
  ]'::jsonb,
  '[
    "WAC padrão = 1:1.000.000 (1 cm = 10 km ≈ 5,4 NM).",
    "Mercator: loxodromia é reta; medir distância na escala lateral da latitude média.",
    "Lambert: ortodromia é praticamente reta (menor distância)."
  ]'::jsonb
),
(
  'nav-magnetismo-proas-rumos',
  'NAV',
  'Magnetismo, proas e rumos',
  'Magnetismo Terrestre, Declinação (Dmg), Desvio de Bússola e Conversões PV/PM/PB & RV/RM/RB',
  'ANAC IS 00-003H (Ap. D) • Guia Seção 4 e 7',
  FALSE, TRUE, 'medium', 40, 13,
  'Diferença entre Norte Verdadeiro (NV), Norte Magnético (NM) e Norte Bússola (NB), linhas isogônicas e agônicas, conversão entre rumos/proas verdadeiros, magnéticos e bússola.',
  '### Os Três Nortes e Ângulos de Referência\n- **Norte Verdadeiro (NV)**: polo geográfico da Terra.\n- **Norte Magnético (NM)**: direção das linhas de campo magnético terrestre. A diferença angular entre NV e NM é a **Declinação Magnética (Dmg)** (linhas de mesma Dmg na carta chamam-se **isogônicas**; Dmg = 0° é a **agônica**).\n- **Norte Bússola (NB)**: indicação da bússola a bordo após interferências magnéticas da aeronave (**Desvio de Bússola — Db**).\n\n### Fórmulas de Conversão (Regra do Símbolo)\nUse sempre a convenção padrão: **W (Oeste) = negativo (-)** ou **"Oeste é Melhor (soma), Leste é Pior (subtrai)"** ao passar de Verdadeiro → Magnético → Bússola!\n- **RM = RV + Dmg(W)** | **RM = RV - Dmg(E)**\n- **PM = PV + Dmg(W)** | **PM = PV - Dmg(E)**\n- **PB = PM + Db(W)** | **PB = PM - Db(E)**\n*Prova real*: `RV = RM - Dmg(W)` (no Brasil a Dmg é quase toda **W**, ex.: 21°W, logo `RM = RV + 21°`!).',
  '[
    {"term": "Declinação Magnética (Dmg)", "definition": "Ângulo entre o Norte Verdadeiro e o Norte Magnético no local (E ou W)."},
    {"term": "Desvio de Bússola (Db)", "definition": "Erro residual da bússola magnética causado por campos elétricos e ferrosos da própria aeronave."},
    {"term": "Rumo vs Proa", "definition": "Rumo (RV/RM) é a direção da trajetória pretendida ou real sobre o solo; Proa (PV/PM/PB) é para onde o nariz da aeronave aponta."}
  ]'::jsonb,
  'nav_compass_headings',
  '[
    {
      "title": "Conversão completa RV → RM → PM → PB",
      "statement": "Deseja-se voar num Rumo Verdadeiro (RV) = 350°. A carta mostra Dmg = 20° W, o vento exige uma Correção de Deriva (ACD) = -6° (esquerda), e o cartão de desvios indica Db = 3° E. Calcule RM, PV, PM e PB.",
      "formula": "RM = RV + Dmg(W) | PV = RV + ACD | PM = RM + ACD | PB = PM - Db(E)",
      "units": "graus (001° a 360°)",
      "substitution": "RM = 350° + 20° = 370° -> 010° | PV = 350° - 6° = 344° | PM = 010° - 6° = 004° | PB = 004° - 3° = 001°",
      "result": "RM = 010°, PV = 344°, PM = 004°, PB = 001°.",
      "verification": "Conferindo PV -> PM: 344° + 20°(W) = 364° = 004°. Bate exatamente!"
    }
  ]'::jsonb,
  '[
    "De Verdadeiro para Magnético: W SOMA (+), E SUBTRAI (-).",
    "De Magnético para Bússola: Db(W) SOMA (+), Db(E) SUBTRAI (-).",
    "Sempre normalize ângulos somando ou subtraindo 360° (ex.: 370° = 010°)."
  ]'::jsonb
),
(
  'nav-velocidades-altitudes-instrumentos',
  'NAV',
  'Velocidades, altitudes e instrumentos',
  'IAS, CAS, EAS, TAS e GS; Altitudes Indicada, Pressão, Densidade e Verdadeira',
  'ANAC IS 00-003H (Ap. D) • Guia Seção 4 e 7',
  FALSE, TRUE, 'medium', 40, 14,
  'Relações e erros entre velocidade indicada (IAS), calibrada (CAS), equivalente (EAS), verdadeira (TAS/VA) e no solo (GS/VS), além do cálculo prático de altitude-pressão e altitude-densidade.',
  '### Escada das Velocidades\n1. **IAS (VI)**: velocidade lida diretamente no velocímetro (afetada por erro de instrumento e posição).\n2. **CAS (VC)**: IAS corrigida dos erros de instrumento e instalação/posição.\n3. **EAS (VE)**: CAS corrigida para compressibilidade (relevante em altas velocidades).\n4. **TAS (VA — Velocidade Verdadeira)**: velocidade real da aeronave em relação à **massa de ar**. Aumenta com a altitude porque o ar fica menos denso (~**2% a mais por 1.000 ft** de altitude-densidade sobre a CAS).\n5. **GS (VS — Velocidade no Solo)**: TAS combinada vetorialmente com o vento (`GS = TAS ± componente de vento`).\n\n### Altitudes e Desempenho (Guia Seção 7)\n- **Altitude Pressão (PA)**: `PA ≈ Elevação + (1013,2 - QNH) × 30` (em pés).\n- **Altitude Densidade (DA)**: `DA ≈ PA + 120 × (OAT - T_ISA)`.\n*Atenção (Seção 7)*: em exercícios de desempenho com tabelas específicas do manual da aeronave (POH), usar os valores da tabela/gráfico do manual em vez de fórmulas genéricas!',
  '[
    {"term": "TAS (VA)", "definition": "Velocidade Aerodinâmica Verdadeira: velocidade da aeronave através do ar; é a entrada para o triângulo de velocidades."},
    {"term": "GS (VS)", "definition": "Ground Speed (Velocidade no Solo): velocidade real sobre o terreno, usada para calcular tempo de voo e ETE."},
    {"term": "Altitude-Densidade (DA)", "definition": "Altitude na atmosfera padrão correspondente à densidade do ar atual; quanto maior a DA, menor o desempenho de motor, hélice e asa."}
  ]'::jsonb,
  NULL,
  '[
    {
      "title": "Cálculo de Altitude-Pressão, T_ISA e Altitude-Densidade",
      "statement": "Um aeródromo está a 2.000 ft de elevação, com QNH = 1003,2 hPa e temperatura externa OAT = +31 °C. Calcule PA e DA aproximada.",
      "formula": "PA = Elev + (1013,2 - QNH) × 30 | T_ISA = 15 - 2×(PA/1000) | DA ≈ PA + 120 × (OAT - T_ISA)",
      "units": "pés (ft), hPa e °C",
      "substitution": "PA = 2.000 + (1013,2 - 1003,2)×30 = 2.000 + 300 = 2.300 ft | T_ISA = 15 - 2×2,3 = 10,4 °C | DA ≈ 2.300 + 120×(31 - 10,4) = 2.300 + 2.472 = 4.772 ft",
      "result": "PA ≈ 2.300 ft; DA ≈ 4.772 ft.",
      "verification": "Pressão baixa (QNH < 1013,2) + calor alto (+20,6 °C acima da ISA) elevam muito a altitude-densidade, alongando a corrida de decolagem."
    }
  ]'::jsonb,
  '[
    "IAS/CAS mede pressão dinâmica; TAS é velocidade real no ar (~+2% por 1.000 ft); GS é velocidade sobre o solo.",
    "Ar quente + alta elevação + QNH baixo = Altitude-Densidade muito alta (pior desempenho).",
    "Sempre priorizar tabelas/gráficos do POH quando fornecidos."
  ]'::jsonb
),
(
  'nav-triangulo-vento-cr3-e6b',
  'NAV',
  'Vento, deriva e computador de voo CR-3 / E6-B',
  'Triângulo do Vento, Deriva, ACD, Regra de Três no CR-3/E6-B, Distância, Tempo e Combustível',
  'ANAC IS 00-003H (Ap. D) • Guia Seção 4 e 7',
  FALSE, TRUE, 'hard', 50, 15,
  'Resolução gráfica e algébrica do triângulo de velocidades, convenção de sinais de deriva e ACD, uso das faces de cálculo e vento do CR-3/E6-B, fórmulas D=V×T, consumo horário e autonomia.',
  '### Fórmulas Fundamentais (Seção 7)\n- **Distância, Velocidade e Tempo**: `D = V × T` | `T = D ÷ V` | `V = D ÷ T` (use sempre `V = GS` em NM/h e `T` em horas decimais: `horas = minutos ÷ 60`).\n- **Consumo e Autonomia**:\n  - `Combustível Consumido = Consumo Horário × Tempo`\n  - `Autonomia = Combustível Utilizável ÷ Consumo Horário` (sempre verificar separadamente reservas legais VFR: dia = +30 min, noite = +45 min!).\n\n### Deriva, ACD e Triângulo de Velocidades\n- **Vento (direção DE ONDE sopra)**: vento de proa reduz a GS; vento de cauda aumenta a GS; vento de través empurra a aeronave para o lado oposto.\n- **Deriva (D)**: ângulo entre Proa e Rota real (`Rota = Proa + Deriva`). Se o vento vem da esquerda, deriva é para a **direita (+)**.\n- **ACD (Ângulo de Correção de Deriva)**: correção aplicada na proa para anular o vento e manter o rumo pretendido (**sinal oposto à deriva**! `PV = RV + ACD`). Se o vento sopra da esquerda, você aproa para a **esquerda (-)**.\n- **No CR-3 / E6-B**: Face de Cálculo (escala externa = distância/combustível, escala interna = tempo em min, índice `60` = taxa horária em kt ou L/h). Face do Vento (disco giratório + cursor/grommet para plotar direção/intensidade do vento e ler ACD e GS).',
  '[
    {"term": "Deriva", "definition": "Desvio angular da trajetória real sobre o solo em relação à proa mantida, causado pelo vento."},
    {"term": "ACD (WCA)", "definition": "Ângulo de Correção de Deriva: guinada contra o vento aplicada à rota desejada para obter a Proa Verdadeira (PV = RV + ACD)."},
    {"term": "Índice 60 (CR-3/E6-B)", "definition": "Marca de referência (1 hora = 60 minutos) na escala interna do computador de voo para alinhar velocidade (kt) ou consumo (L/h)."}
  ]'::jsonb,
  'nav_wind_triangle',
  '[
    {
      "title": "Tempo, distância, conversão e consumo de combustível",
      "statement": "Uma aeronave voará 165 NM com GS = 110 kt e consumo de 36 litros/hora. Calcule o tempo de voo (em horas e minutos) e o combustível necessário para a etapa (sem considerar reserva).",
      "formula": "T = D ÷ GS | Minutos = T_h × 60 | Combustível = Consumo_horário × T_h",
      "units": "NM, kt (NM/h), horas/min e litros",
      "substitution": "T = 165 ÷ 110 = 1,5 h = 1h 30min (90 min) | Combustível = 36 × 1,5 = 54 litros",
      "result": "Tempo = 1h 30min; Combustível da etapa = 54 litros.",
      "verification": "Em 1h consome 36 L; em mais 0,5h (30 min) consome 18 L -> 36 + 18 = 54 L."
    },
    {
      "title": "Componentes de vento e ACD aproximado",
      "statement": "Deseja-se manter RV = 090° com TAS = 120 kt. O vento informado sopra de 120° com 20 kt. Calcule as componentes aproximadas de proa/cauda e través, o sinal do ACD e a GS aproximada.",
      "formula": "Ângulo relativo α = |120° - 090°| = 30° pela direita | Vento proa = Vw×cos(30°) | Vento través = Vw×sin(30°)",
      "units": "graus e nós (kt)",
      "substitution": "cos(30°) ≈ 0,866 -> Proa = 20 × 0,866 ≈ 17,3 kt | sin(30°) = 0,5 -> Través da direita = 20 × 0,5 = 10 kt | GS ≈ 120 - 17,3 ≈ 103 kt | ACD para direita (+): sin(ACD) ≈ 10/120 -> ACD ≈ +5°",
      "result": "GS ≈ 103 kt; ACD ≈ +5° (PV ≈ 095°).",
      "verification": "Vento da direita (120° vs 090°) empurra para esquerda, logo deve-se aproar à DIREITA (+5° -> PV 095°) e como está 30° à frente, reduz a GS."
    }
  ]'::jsonb,
  '[
    "Sempre converta minutos em horas decimais dividindo por 60 (ex.: 45 min = 0,75 h).",
    "Vento é sempre indicado DE ONDE SOPRA; para corrigir deriva, aproe CONTRA o vento.",
    "No CR-3/E6-B, alinhe o índice 60 com a velocidade (GS) ou consumo horário para ler qualquer tempo/distância."
  ]'::jsonb
),
(
  'nav-planejamento-vfr-pc-pnr-radio',
  'NAV',
  'Planejamento VFR, PC/PNR e radionavegação',
  'Planejamento de Voo VFR, Ponto Crítico (PC), Ponto de Não Retorno (PNR) e Auxílios (NDB/VOR/DME/GNSS)',
  'ANAC IS 00-003H (Ap. D) • Guia Seção 4 e 7',
  FALSE, TRUE, 'hard', 45, 16,
  'Etapas completas do planejamento estimado VFR (origem, destino, alternativa, combustível total com reservas), fórmulas e interpretação do Ponto Crítico (PC) e Ponto de Não Retorno (PNR), e noções de ADF/VOR/DME/GNSS.',
  '### Ponto Crítico (PC / Equitime Point)\nPonto na rota a partir do qual o **tempo para prosseguir ao destino** é igual ao **tempo para retornar à origem** (considerando vento em ida e retorno):\n- `D_PC = (D_total × GS_retorno) ÷ (GS_ida + GS_retorno)`\n- `T_PC = D_PC ÷ GS_ida`\n\n### Ponto de Não Retorno (PNR / Point of Safe Return)\nPonto máximo ao longo da rota até onde a aeronave pode avançar e ainda retornar ao aeródromo de partida dentro da **autonomia segura disponível** (`A`, já descontadas as reservas!):\n- `D_PNR = (A × GS_ida × GS_retorno) ÷ (GS_ida + GS_retorno)`\n- `T_PNR = D_PNR ÷ GS_ida`\n\n### Radionavegação e Auxílios (Nível PPA)\n- **NDB / ADF**: ondas de média frequência (LF/MF); o ponteiro do ADF aponta o **Rumo Relativo (QRB)** para a estação (`RM para estação = PM + QRB`). Sofre efeito noturno, de montanha e tempestades.\n- **VOR**: opera em VHF (108,0–117,95 MHz), livre de estática atmosférica, alcance linha-de-visada. Informa **radiais** (linhas magnéticas que **saem** da estação) e indicação **TO / FROM**.\n- **DME**: mede distância oblíqua (slant range) em NM até a estação.\n- **GNSS (GPS)**: navegação por satélite em 3D (requer mínimo de 4 satélites para posição + hora).',
  '[
    {"term": "Ponto Crítico (PC)", "definition": "Ponto de tempo igual para seguir ao destino ou regressar; não depende do combustível disponível."},
    {"term": "Ponto de Não Retorno (PNR)", "definition": "Distância máxima de ida garantindo combustível suficiente para retornar com segurança à origem."},
    {"term": "Radial VOR", "definition": "Direção magnética saindo (FROM) da estação VOR (001° a 360°)."}
  ]'::jsonb,
  NULL,
  '[
    {
      "title": "Cálculo de Ponto Crítico (PC) e PNR",
      "statement": "Trecho de 300 NM com GS_ida = 120 kt e GS_retorno = 80 kt. Autonomia utilizável segura (já descontada reserva) = 3,5 horas. Calcule D_PC e D_PNR.",
      "formula": "D_PC = (D × GS_ret) ÷ (GS_ida + GS_ret) | D_PNR = (A × GS_ida × GS_ret) ÷ (GS_ida + GS_ret)",
      "units": "NM, kt e horas",
      "substitution": "D_PC = (300 × 80) ÷ (120 + 80) = 24.000 ÷ 200 = 120 NM | D_PNR = (3,5 × 120 × 80) ÷ 200 = 33.600 ÷ 200 = 168 NM",
      "result": "PC a 120 NM (1h00 de voo); PNR a 168 NM (1h24 de voo).",
      "verification": "No PNR (168 NM): ida leva 168/120 = 1,4h; retorno leva 168/80 = 2,1h; soma = 1,4 + 2,1 = 3,5h exatos!"
    }
  ]'::jsonb,
  '[
    "PC divide o TEMPO igual entre ir e voltar (em vento de proa na ida, o PC desloca-se para mais perto do destino).",
    "PNR depende diretamente da autonomia segura (já descontando reservas VFR).",
    "ADF = QDM/QRB em MF; VOR = VHF linha de visada com radiais magnéticas saindo da estação."
  ]'::jsonb
),

-- =========================
-- TV (5 AULAS)
-- =========================
(
  'tv-aerodinamica-bernoulli-perfil',
  'TV',
  'Princípios de aerodinâmica',
  'Pressão Estática/Dinâmica, Princípio de Bernoulli, Newton e Geometria do Perfil',
  'ANAC IS 00-003H (Ap. D) • Guia Seção 5',
  FALSE, FALSE, 'easy', 35, 17,
  'Base física da sustentação: escoamento em tubo de Venturi, equação da continuidade, Bernoulli, 3ª Lei de Newton, partes do aerofólio e distinção essencial entre ângulo de incidência e ângulo de ataque.',
  '### Bernoulli, Continuidade e Newton\n- **Equação da Continuidade**: em escoamento subsônico incompressível, `A₁ × V₁ = A₂ × V₂` — quando a área se estreita (extradorso curvo da asa / garganta do Venturi), a **velocidade aumenta**.\n- **Princípio de Bernoulli**: `P_estática + P_dinâmica = constante`. Onde a velocidade aumenta (extradorso), a **pressão estática diminui**.\n- **3ª Lei de Newton**: o perfil deflete o fluxo de ar para baixo (**downwash**), gerando reação igual e oposta para cima (**Sustentação**).\n\n### Geometria do Perfil (Não Confundir!)\n- **Corda**: linha reta ligando o **bordo de ataque** ao **bordo de fuga**.\n- **Ângulo de Incidência**: ângulo fixo de construção entre a corda da asa e o eixo longitudinal do avião.\n- **Ângulo de Ataque (AoA / α)**: ângulo aerodinâmico entre a **corda** e a direção do **vento relativo**. É variável pelo piloto e determina diretamente o $C_L$ e o estol!',
  '[
    {"term": "Vento Relativo", "definition": "Fluxo de ar paralelo e em sentido oposto à trajetória de voo da aeronave."},
    {"term": "Ângulo de Ataque (AoA)", "definition": "Ângulo formado entre a corda do aerofólio e o vento relativo; o estol ocorre sempre ao ultrapassar o AoA crítico."},
    {"term": "Ângulo de Incidência", "definition": "Ângulo geométrico fixo entre a corda da asa e o eixo longitudinal da fuselagem."}
  ]'::jsonb,
  'tv_airfoil_forces',
  '[
    {
      "title": "Diferenciação entre Trajetória, Incidência e Ataque",
      "statement": "Durante uma descida com nariz baixo, o piloto reduz potência e puxa o manche aumentando o ângulo de ataque até o limite crítico. O que define o ângulo de ataque nesse instante?",
      "formula": "AoA = Ângulo(Corda, Vento Relativo)",
      "units": "Conceito aerodinâmico",
      "substitution": "O vento relativo é sempre oposto à trajetória real de deslocamento.",
      "result": "É o ângulo entre a corda da asa e o vento relativo (oposto à trajetória descendente), independentemente da atitude do nariz em relação ao horizonte.",
      "verification": "Por isso o avião pode estolar em qualquer atitude (nariz alto, nivelado ou até picado/invertido) se o AoA crítico for excedido."
    }
  ]'::jsonb,
  '[
    "Extradorso: maior velocidade do ar -> menor pressão estática (Bernoulli) + deflexão do ar para baixo (Newton).",
    "Vento relativo é sempre oposto à trajetória real de voo.",
    "Incidência é construtivo (fixo); Ângulo de Ataque varia conforme a manobra."
  ]'::jsonb
),
(
  'tv-sustentacao-arrasto-hipersustentadores',
  'TV',
  'Forças e sustentação',
  'Quatro Forças, Equação da Sustentação, Arrasto Parasita vs Induzido, Efeito Solo e Flapes',
  'ANAC IS 00-003H (Ap. D) • Guia Seção 5',
  FALSE, FALSE, 'medium', 40, 18,
  'Equilíbrio das quatro forças em voo reto nivelado não acelerado, fatores da fórmula de sustentação, polar de arrasto (induzido vs parasita, L/D máximo), vórtices de ponta de asa, efeito solo e hipersustentadores.',
  '### Equação da Sustentação e Arrasto\n$$L = \\frac{1}{2} \\rho V^2 S C_L \\qquad D = \\frac{1}{2} \\rho V^2 S C_D$$\nOnde `ρ` = densidade do ar, `V` = TAS, `S` = área alar e `C_L`/`C_D` dependem do perfil e do ângulo de ataque.\n- **Arrasto Induzido ($D_i$)**: consequência inevitável da sustentação (vórtices de ponta de asa). É **maior em baixas velocidades / altos ângulos de ataque** (proporcional a $1/V^2$).\n- **Arrasto Parasita ($D_p$)**: atrito de superfície, forma e interferência. Aumenta rapidamente com o **quadrado da velocidade** ($\\propto V^2$).\n- **Velocidade de Máxima Eficiência Aerodinâmica ($L/D_{\\text{máx}}$)**: ocorre onde **$D_i = D_p$** (mínimo arrasto total — ponto de melhor alcance e melhor razão de planeio!).\n\n### Efeito Solo e Hipersustentadores\n- **Efeito Solo** (abaixo de ~1 envergadura de altura): reduz os vórtices de ponta de asa e o **arrasto induzido**, gerando mais sustentação para menor potência.\n- **Flapes**: aumentam a curvatura (e às vezes a área), elevando **$C_{L\\text{máx}}$** (menor velocidade de estol) e também o arrasto (útil para aproximação mais íngreme sem ganhar velocidade).\n- **Slats / Slots**: energizam a camada limite no bordo de ataque, permitindo voar com **maior ângulo de ataque crítico** antes do estol.',
  '[
    {"term": "Arrasto Induzido", "definition": "Arrasto gerado pela produção de sustentação e vórtices de ponta de asa; diminui quando a velocidade aumenta."},
    {"term": "Razão L/D máxima", "definition": "Ponto da polar de arrasto onde o arrasto total é mínimo (arrasto parasita = arrasto induzido), dando o melhor planeio."},
    {"term": "Efeito Solo", "definition": "Redução do downwash e do arrasto induzido quando a aeronave voa a menos de uma envergadura do solo."}
  ]'::jsonb,
  'tv_drag_curve',
  '[
    {
      "title": "Comportamento do arrasto ao dobrar a velocidade",
      "statement": "Em voo nivelado, se o piloto dobra a velocidade aerodinâmica (de 70 kt para 140 kt), o que ocorre com o arrasto parasita e com o arrasto induzido?",
      "formula": "Dp ∝ V² | Di ∝ 1 / V²",
      "units": "Proporcionalidade física",
      "substitution": "V passa a 2V -> Dp fica 2² = 4 vezes maior; Di fica 1/2² = 1/4 do valor original",
      "result": "Arrasto parasita quadruplica (4×) e arrasto induzido cai a um quarto (1/4).",
      "verification": "Por isso em alta velocidade o arrasto parasita domina completamente a potência requerida."
    }
  ]'::jsonb,
  '[
    "Em voo reto nivelado não acelerado: L = W e T = D.",
    "Baixa velocidade = predomina arrasto INDUZIDO; Alta velocidade = predomina arrasto PARASITA.",
    "Flape aumenta C_L_máx e arrasto; Slat adia o estol para ângulos de ataque maiores."
  ]'::jsonb
),
(
  'tv-estol-parafuso-fator-carga',
  'TV',
  'Estol, manobras e fator de carga',
  'Estol, Parafuso, Curvas Coordenadas, Fator de Carga (n) e Envelope de Voo',
  'ANAC IS 00-003H (Ap. D) • Guia Seção 5',
  FALSE, TRUE, 'medium', 45, 19,
  'Causa única do estol (ângulo crítico), sintomas e recuperação, parafuso (autorrotação assimétrica), relação entre inclinação (bank angle), fator de carga n = 1/cos(φ) e aumento da velocidade de estol.',
  '### Estol e Parafuso\nO estol acontece **sempre e exclusivamente** quando o **ângulo de ataque crítico** é ultrapassado — independente da velocidade indicada ou atitude! A recuperação exige **reduzir o ângulo de ataque** (ceder o manche à frente) e aplicar potência suavemente.\n- **Parafuso**: estol **assimétrico** (uma asa estola mais que a outra com derrapagem/guinada). Recuperação padrão (PARE): **P**otência em marcha lenta → **A**ilerons neutros → **R**udder (leme) oposto à rotação → **E**levator (profundor) à frente para quebrar o estol.\n\n### Curva Coordenada e Fator de Carga (n)\nEm curva nivelada coordenada com ângulo de inclinação `φ`:\n- **Fator de Carga**: `n = L / W = 1 / cos(φ)`\n  - `φ = 0° → n = 1,0 G`\n  - `φ = 45° → n = 1,41 G`\n  - **`φ = 60° → n = 2,00 G`** (dobra a carga estrutural!)\n- **Nova Velocidade de Estol**: **`V_S(curva) = V_S × √n`**\n  - A 60° de inclinação (`n = 2`), a velocidade de estol aumenta em `√2 ≈ 1,414` (**+41,4%**)!',
  '[
    {"term": "Fator de Carga (n)", "definition": "Razão entre a sustentação total e o peso real da aeronave (n = L / W), medido em múltiplos da gravidade (G)."},
    {"term": "Velocidade de Manobra (Va)", "definition": "Velocidade máxima na qual deflexões bruscas e totais de comandos não sobrecarregam a estrutura porque a asa estola antes de atingir o limite estrutural."},
    {"term": "Glissada vs Derrapagem", "definition": "Glissada = nariz para fora da curva (pouco leme para a inclinação); Derrapagem = nariz para dentro da curva (excesso de leme, mais perigosa perto do estol)."}
  ]'::jsonb,
  'tv_load_factor',
  '[
    {
      "title": "Fator de carga e velocidade de estol em curva a 60°",
      "statement": "Um avião possui velocidade de estol em voo nivelado (V_S) = 50 kt. Se realizar uma curva nivelada coordenada com 60° de inclinação (bank), quais serão o fator de carga e a nova velocidade de estol?",
      "formula": "n = 1 / cos(φ) | V_S_curva = V_S × √n",
      "units": "graus, G e nós (kt)",
      "substitution": "cos(60°) = 0,5 -> n = 1 / 0,5 = 2,0 G | V_S_curva = 50 × √2 ≈ 50 × 1,414 = 70,7 kt",
      "result": "Fator de carga n = 2,0 G; Velocidade de estol = 70,7 kt (~71 kt).",
      "verification": "Aumento de ~41% na velocidade de estol; mantendo 65 kt nivelado a 60° de inclinação, a aeronave já estola!"
    }
  ]'::jsonb,
  '[
    "O estol ocorre SEMPRE pelo excesso de Ângulo de Ataque Crítico (não pela velocidade isolada).",
    "Em curva nivelada a 60°: n = 2 G e V_S sobe 41% (× 1,414).",
    "Derrapagem em baixa velocidade (ex.: curva base-final com excesso de leme) é causa clássica de parafuso inadvertido."
  ]'::jsonb
),
(
  'tv-estabilidade-comandos-cg',
  'TV',
  'Estabilidade e controle',
  'Eixos, Estabilidade Estática/Dinâmica, Diedro, Enflechamento, Comandos e Guinada Adversa',
  'ANAC IS 00-003H (Ap. D) • Guia Seção 5',
  FALSE, FALSE, 'medium', 35, 20,
  'Os três eixos de rotação e seus comandos primários, diferença entre estabilidade estática e dinâmica, influência do CG e CP na estabilidade longitudinal, diedro, enflechamento e guinada adversa.',
  '### Eixos, Movimentos e Comandos Primários\n- **Eixo Lateral (Transversal)**: movimento de **Arfagem** (picar/cabrar) → comandado pelo **Profundor**.\n- **Eixo Longitudinal**: movimento de **Rolamento / Bancagem** → comandado pelos **Ailerons**.\n- **Eixo Vertical**: movimento de **Guinada** → comandado pelo **Leme de Direção**.\n\n### Estabilidade Estática vs Dinâmica\n- **Estabilidade Estática**: tendência **inicial** de retornar (positiva), permanecer (neutra) ou afastar-se (negativa) do equilíbrio.\n- **Estabilidade Dinâmica**: comportamento **ao longo do tempo** (oscilações amortecidas = positiva).\n- **Longitudinal**: depende da posição do **CG em relação ao CP**. **CG à frente** torna o avião **mais estável** e pesado de comandos (maior V_S e maior consumo). **CG muito atrás** torna o avião **instável** e dificulta recuperação de estol/parafuso!\n- **Lateral**: favorecida por **diedro positivo**, asa alta (efeito quilha) e enflechamento positivo.\n- **Direcional**: garantida principalmente pelo **estabilizador vertical** (efeito biruta).\n\n### Guinada Adversa\nAo comandar curva para a direita, o aileron esquerdo desce (mais sustentação + **mais arrasto induzido**), puxando o nariz inicialmente para a **esquerda**. Corrige-se coordenando **leme** para o lado da curva (ou usando ailerons diferenciais/Frise).',
  '[
    {"term": "Guinada Adversa", "definition": "Tendência do nariz guinar no sentido oposto à curva devido ao maior arrasto induzido do aileron abaixado na asa que sobe."},
    {"term": "Diedro Positivo", "definition": "Inclinação das asas para cima da raiz até as pontas; produz estabilidade lateral restauradora em glissada."},
    {"term": "Compensador (Trim Tab)", "definition": "Pequena superfície secundária que alivia as forças nos comandos do piloto mantendo a atitude desejada."}
  ]'::jsonb,
  'tv_axes_stability',
  '[
    {
      "title": "Efeito de CG muito traseiro vs muito dianteiro",
      "statement": "Em relação ao envelope de CG, por que um carregamento com CG além do limite traseiro é extremamente perigoso?",
      "formula": "Menor braço de momento estabilizador = menor estabilidade longitudinal estática",
      "units": "Estabilidade e controle",
      "substitution": "CG recuado aproxima ou ultrapassa o CP/ponto neutro",
      "result": "Reduz drasticamente a estabilidade longitudinal, torna os comandos muito sensíveis e pode impedir a recuperação de um estol ou parafuso.",
      "verification": "CG à frente exige mais força de cauda para baixo, aumentando o peso aparente e a velocidade de estol, mas mantém boa estabilidade."
    }
  ]'::jsonb,
  '[
    "Lateral -> Arfagem (Profundor) | Longitudinal -> Rolamento (Ailerons) | Vertical -> Guinada (Leme).",
    "CG dianteiro = mais estável, mais pesado e V_S maior; CG traseiro = menos estável e perigoso no parafuso.",
    "Diedro positivo e asa alta estabilizam lateralmente; estabilizador vertical estabiliza direcionalmente."
  ]'::jsonb
),
(
  'tv-desempenho-pb-mach',
  'TV',
  'Desempenho, peso e balanceamento e alta velocidade',
  'Subida (Vx/Vy), Planeio, Peso e Balanceamento (CG) e Noções de Compressibilidade / Mach',
  'ANAC IS 00-003H (Ap. D) • Guia Seção 5 e 7',
  FALSE, TRUE, 'medium', 40, 21,
  'Diferença entre Vx (melhor ângulo) e Vy (melhor razão de subida), alcance e autonomia, cálculo de braço/momento/CG em peso e balanceamento, efeito de altitude-densidade e noções introdutórias de número Mach.',
  '### Desempenho em Subida, Cruzeiro e Planeio\n- **$V_X$ (Melhor Ângulo de Subida)**: maior ganho de altitude por **distância** horizontal (usada para livrar obstáculos logo após a decolagem).\n- **$V_Y$ (Melhor Razão de Subida)**: maior ganho de altitude por **tempo** (pés/min).\n- **Alcance (Distância)** vs **Autonomia (Tempo)**: máxima autonomia requer menor fluxo de combustível (menor potência requerida); máximo alcance ocorre próximo de $L/D_{\\text{máx}}$ (ajustado pelo vento).\n- **Teto Absoluto**: altitude onde a razão de subida cai a **0 ft/min**. **Teto de Serviço**: onde a razão cai a **100 ft/min** (aviões a pistão).\n\n### Peso e Balanceamento (Centro de Gravidade)\n$$\\text{Momento} = \\text{Peso} \\times \\text{Braço} \\qquad \\text{CG} = \\frac{\\sum \\text{Momentos}}{\\sum \\text{Pesos}}$$\n\n### Alta Velocidade e Número Mach (Noções)\n`Mach (M) = TAS ÷ Velocidade do Som local (a)`. A velocidade do som depende exclusivamente da **temperatura absoluta** do ar (diminui com a altitude na troposfera porque a temperatura cai!). Compressibilidade torna-se perceptível acima de ~0,3–0,4 Mach e ondas de choque surgem próximo ao Mach crítico ($M_{CRIT}$).',
  '[
    {"term": "Vx vs Vy", "definition": "Vx = melhor ângulo de subida (ganho por distância); Vy = melhor razão de subida (ganho por tempo)."},
    {"term": "Braço e Momento", "definition": "Braço é a distância de um item ao plano de referência (datum); Momento = Peso × Braço."},
    {"term": "Número Mach", "definition": "Razão entre a velocidade verdadeira da aeronave (TAS) e a velocidade local do som (que varia com a temperatura)."}
  ]'::jsonb,
  NULL,
  '[
    {
      "title": "Cálculo do Centro de Gravidade (CG)",
      "statement": "Um avião tem peso básico vazio de 1.500 lb no braço 82 in. Embarcam piloto+passageiro (340 lb no braço 85 in) e combustível (200 lb no braço 95 in). Qual o peso total e o CG?",
      "formula": "Momento = Peso × Braço | CG = ΣMomentos ÷ ΣPesos",
      "units": "libras (lb) e polegadas (in)",
      "substitution": "M1 = 1500×82 = 123.000 | M2 = 340×85 = 28.900 | M3 = 200×95 = 19.000 | ΣM = 170.900 lb·in | ΣP = 1500+340+200 = 2.040 lb | CG = 170.900 ÷ 2.040 ≈ 83,77 in",
      "result": "Peso Total = 2.040 lb; CG = 83,77 in atrás do datum.",
      "verification": "O CG resultante (83,77 in) está entre o menor braço (82 in) e o maior (95 in), fisicamente coerente."
    }
  ]'::jsonb,
  '[
    "Vx livra obstáculos; Vy ganha altitude mais rápido.",
    "CG = Soma dos Momentos ÷ Soma dos Pesos (sempre entre o menor e o maior braço!).",
    "Velocidade do som depende apenas da TEMPERATURA do ar (cai na subida na troposfera)."
  ]'::jsonb
),

-- =========================
-- CTA (5 AULAS)
-- =========================
(
  'cta-aeronaves-estruturas-trem-pouso',
  'CTA',
  'Aeronaves e estruturas',
  'Classificação (CBA), Aeródinos vs Aeróstatos, Estruturas, Asas, Empenagem e Trem de Pouso',
  'ANAC IS 00-003H (Ap. D) • CBA • Guia Seção 6',
  FALSE, FALSE, 'easy', 35, 22,
  'Definição legal de aeronave, diferença entre aeróstatos e aeródinos, tipos de fuselagem (treliça, monocoque, semimonocoque), classificação das asas, empenagem e tipos de trem de pouso.',
  '### Conceitos e Classificação\n- **Aeronave (CBA)**: todo aparelho manobrável em voo que possa sustentar-se e circular no espaço aéreo mediante reações aerodinâmicas, apto a transportar pessoas ou coisas.\n- **Aeróstatos** (mais leves que o ar, princípio de **Arquimedes**): balões e dirigíveis.\n- **Aeródinos** (mais pesados que o ar, **3ª Lei de Newton / Bernoulli**): aviões, planadores, helicópteros.\n\n### Estruturas da Fuselagem\n1. **Tubular / Treliça**: tubos de aço soldados (comum em treinadores clássicos revestidos com tela).\n2. **Monocoque**: revestimento (casca) + cavernas suportam **todos** os esforços estruturais (sem longarinas).\n3. **Semimonocoque** (mais usada em aviões metálicos modernos): revestimento trabalhante + **cavernas** (dão forma) + **longarinas e reforçadores/stringers** (absorvem flexão e torção).\n\n### Asas e Trem de Pouso\n- Quanto à fixação: **Cantilever** (sem estais externos, esforços internos na longarina) vs **Semicantilever** (com estais/montantes).\n- Quanto ao trem de pouso: **Fixo** ou **Retrátil**; **Triciclo** (bequilha no nariz, melhor visibilidade no táxi e menor tendência ao cavalo-de-pau) vs **Convencional** (roda de cauda).',
  '[
    {"term": "Monocoque vs Semimonocoque", "definition": "Monocoque apoia toda carga na casca e cavernas; Semimonocoque adiciona longarinas e stringers para maior resistência e tolerância a danos."},
    {"term": "Asa Cantilever", "definition": "Asa autossustentada sem montantes ou estais externos."},
    {"term": "Trem Triciclo", "definition": "Trem principal atrás do CG e roda auxiliar no nariz; reduz tendência ao cavalo-de-pau."}
  ]'::jsonb,
  'cta_airframe_parts',
  '[
    {
      "title": "Identificação de esforços na estrutura semimonocoque",
      "statement": "Em uma fuselagem metálica semimonocoque, quais componentes longitudinais trabalham em conjunto com as cavernas e o revestimento para suportar os esforços de flexão?",
      "formula": "Semimonocoque = Revestimento trabalhante + Cavernas + Longarinas/Reforçadores",
      "units": "Estrutura aeronáutica",
      "substitution": "Monocoque não possui longarinas.",
      "result": "Longarinas e reforçadores longitudinais (stringers).",
      "verification": "As cavernas dão o formato transversal da fuselagem, enquanto longarinas e revestimento suportam as cargas longitudinais."
    }
  ]'::jsonb,
  '[
    "Aeróstatos = Arquimedes (empuxo); Aeródinos = sustentação aerodinâmica.",
    "Semimonocoque combina revestimento + cavernas + longarinas/stringers.",
    "Trem triciclo tem CG à frente do trem principal (estabilidade direcional no solo)."
  ]'::jsonb
),
(
  'cta-motor-pistao-4tempos-helices',
  'CTA',
  'Grupo motopropulsor',
  'Motor a Pistão, Ciclo 4 Tempos, Motores a Reação e Hélices (Passo Fixo vs Variável)',
  'ANAC IS 00-003H (Ap. D) • Guia Seção 6',
  FALSE, FALSE, 'medium', 40, 23,
  'Ciclo teórico e real de quatro tempos (admissão, compressão, combustão/tempo motor, escapamento), tipos de motores a reação (turbojato, turbofan, turboélice) e funcionamento de hélices de passo fixo e constante.',
  '### Ciclo de Quatro Tempos (Otto)\nEm 2 voltas do eixo de manivelas (720°), ocorrem 4 tempos — **apenas 1 tempo produz trabalho (3º tempo)**:\n1. **Admissão**: pistão **desce** (PMS → PMI), válvula de admissão **aberta**, escapamento fechada.\n2. **Compressão**: pistão **sobe** (PMI → PMS), **ambas as válvulas fechadas**; mistura comprimida e centelha ocorre pouco antes do PMS (avanço de ignição).\n3. **Combustão / Expansão (Tempo Motor)**: gases em expansão empurram o pistão para baixo, **ambas fechadas**.\n4. **Escapamento**: pistão **sobe**, válvula de escapamento **aberta**.\n\n### Motores a Reação (Noções)\n- **Turbojato**: todo o ar passa pelo núcleo (compressor → câmara → turbina → bocal). Alta velocidade, menor eficiência em baixas velocidades.\n- **Turbofan**: possui grande **fan** frontal gerando fluxo frio externo (bypass); mais silencioso e econômico em cruzeiro subsônico.\n- **Turboélice**: turbina a gás acionando uma hélice via caixa de redução; excelente eficiência em baixas/médias velocidades.\n\n### Hélices\nA pá da hélice é um **aerofólio rotativo** (torcida da raiz para a ponta para manter ângulo de ataque uniforme ao longo do raio!).\n- **Passo Fixo**: otimizado para subida ou cruzeiro.\n- **Passo Variável / Velocidade Constante**: o governador ajusta o ângulo da pá para manter **RPM constante** escolhida pelo piloto; a potência é lida pela **Pressão de Admissão (MAP)**.',
  '[
    {"term": "Avanço de Ignição", "definition": "Disparo da centelha ligeiramente antes do PMS no final da compressão para que a pressão máxima ocorra logo após o PMS."},
    {"term": "Passo Geométrico vs Passo Efetivo", "definition": "Passo geométrico é o avanço teórico da hélice em 1 volta; passo efetivo é o avanço real; a diferença é o recuo (slip)."},
    {"term": "Motor Turboélice", "definition": "Motor a turbina onde a maior parte da potência é convertida em torque para acionar uma hélice."}
  ]'::jsonb,
  'cta_four_stroke',
  '[
    {
      "title": "Regra de operação em hélice de passo variável (velocidade constante)",
      "statement": "Para aumentar a potência em um avião equipado com hélice de velocidade constante, em qual ordem o piloto deve atuar nas manetes?",
      "formula": "Para aumentar potência: Primeiro RPM (Hélice), depois MAP (Manete de Potência). Para reduzir: Primeiro MAP, depois RPM.",
      "units": "Procedimento de motor",
      "substitution": "Evita alta pressão de admissão (MAP) com baixa RPM (sobrecarga/detonação).",
      "result": "Avançar primeiro a manete de passo (aumentar RPM), depois avançar a manete de potência (aumentar MAP).",
      "verification": "Regra clássica de proteção do motor contra detonação e altas pressões nos cilindros."
    }
  ]'::jsonb,
  '[
    "Ciclo 4 tempos = 2 voltas (720°) do virabrequim; apenas a combustão/expansão gera trabalho.",
    "Pá da hélice tem torção para equalizar o ângulo de ataque da raiz até a ponta.",
    "Turbofan = bypass (fan); Turboélice = hélice acionada por turbina."
  ]'::jsonb
),
(
  'cta-sistemas-combustivel-ignicao-lubrificacao',
  'CTA',
  'Sistemas da aeronave — complemento didático',
  'Combustível, Carburação/Gelo, Magnetos, Lubrificação e Sistema Elétrico',
  'Guia Seção 6 e 10 (Complemento Didático PPA)',
  TRUE, FALSE, 'medium', 40, 24,
  'Sistemas essenciais de motor a pistão abordados como complemento didático: alimentação por gravidade/bombas, formação e prevenção de gelo no carburador, ignição dupla por magnetos, lubrificação e sistema elétrico.',
  '*(Nota de escopo — Seção 10: item marcado como complemento didático para consolidar entendimento técnico e preparação ampla.)*\n\n### Sistema de Combustível e Carburação\n- **Alimentação**: por **gravidade** (asas altas) ou por **bombas** (mecânica acionada pelo motor + elétrica auxiliar para partida/decolagem/pouso).\n- **Gelo no Carburador**: causado pela queda de temperatura no Venturi (efeito de expansão + vaporização do combustível). Pode ocorrer mesmo em dias quentes (**até +20 °C/+25 °C**) com alta umidade! Sintoma em hélice de passo fixo: **queda gradual de RPM** e aspereza. Ação: aplicar **ar quente do carburador** (a RPM cai inicialmente pelo ar quente menos denso e depois sobe ao derreter o gelo!).\n\n### Ignição (Dupla e Independente)\nUsa **dois magnetos** independentes da bateria/alternador (cada cilindro tem 2 velas). Mesmo com falha elétrica total da bateria/alternador, o motor **continua funcionando**. No teste de magnetos antes da decolagem, seleciona-se L e R separadamente verificando a queda de RPM dentro dos limites do manual.\n\n### Lubrificação e Sistema Elétrico\n- **Óleo**: lubrifica, **refrigera** partes internas, veda e limpa. Alta temperatura + baixa pressão indicam falha grave (risco de travamento).\n- **Elétrico**: Bateria (12V ou 24V CC, partida e reserva) + Alternador/Gerador (alimenta barramentos e recarrega bateria em voo) protegidos por disjuntores/fusíveis.',
  '[
    {"term": "Magneto", "definition": "Gerador autônomo de alta tensão acionado mecanicamente pelo motor, independente da bateria."},
    {"term": "Gelo no Carburador", "definition": "Formação de gelo na garganta do Venturi/borboleta devido ao resfriamento por expansão e vaporização da gasolina."},
    {"term": "AVGAS 100LL", "definition": "Gasolina de aviação com 100 octanas, baixo teor de chumbo e coloração AZUL."}
  ]'::jsonb,
  NULL,
  '[
    {
      "title": "Teste de magnetos e queda de RPM",
      "statement": "Durante o teste de magnetos antes da decolagem, ao passar da posição BOTH para LEFT, a rotação do motor não sofre nenhuma queda (0 RPM de queda). Qual a causa mais provável?",
      "formula": "Queda normal esperada ao desligar 1 magneto = ~50 a 150 RPM (conforme manual); 0 RPM = o outro magneto está aterrado/inativo ou chave com fio de terra rompido",
      "units": "RPM",
      "substitution": "BOTH -> LEFT sem queda significa que o magneto RIGHT não estava funcionando ou o LEFT ficou sempre ligado (fio P-lead aberto).",
      "result": "Anomalia no circuito de aterramento (P-lead aberto no magneto direito — magneto sempre quente!) ou magneto direito inoperante; NÃO decolar sem manutenção.",
      "verification": "Se a queda for ZERO, há falha no sistema de ignição/chave e risco de disparo acidental da hélice no solo."
    }
  ]'::jsonb,
  '[
    "Magnetos funcionam sem bateria nem alternador.",
    "Gelo no carburador pode ocorrer mesmo com +20 °C ambiente se houver umidade.",
    "AVGAS 100LL é AZUL; querosene JET-A1 é incolor/palha."
  ]'::jsonb
),
(
  'cta-sistemas-hidraulico-pneumatico-comandos',
  'CTA',
  'Sistemas da aeronave — complemento didático',
  'Sistemas Hidráulico, Pneumático/Vácuo, Arrefecimento, Comandos e Inspeção Pré-Voo',
  'Guia Seção 6 e 10 (Complemento Didático PPA)',
  TRUE, FALSE, 'easy', 30, 25,
  'Princípios de transmissão hidráulica (Pascal), bombas de vácuo para giroscópios, arrefecimento a ar com aletas e cowl flaps, ligação mecânica dos comandos de voo e inspeção pré-voo segundo o manual da aeronave.',
  '*(Nota de escopo — Seção 10: complemento didático de preparação técnica.)*\n\n### Sistemas Hidráulico e Pneumático/Vácuo\n- **Hidráulico** (Princípio de Pascal): utiliza fluido incompressível sob pressão (geralmente avermelhado MIL-H-5606 em aviação leve) para acionar **freios**, **trem de pouso retrátil** e, em certos modelos, flapes.\n- **Vácuo / Pneumático**: bomba de vácuo acionada pelo motor cria sucção para girar os rotores do **Horizonte Artificial** e **Giro Direcional** (em aeronaves tradicionais sem sistema totalmente elétrico/AHRS).\n\n### Arrefecimento e Escapamento\nMotores aeronáuticos a pistão convencionais são refrigerados principalmente a **ar** (aletas nos cilindros, defletores/baffles e **cowl flaps** abertos em subida para maximizar o fluxo de ar). O sistema de escapamento conduz gases quentes e pode aquecer o ar da cabine via mufla (exige inspeção rigorosa contra rachaduras e risco de monóxido de carbono!).\n\n### Inspeção Pré-Voo\nDeve seguir rigorosamente o **checklist do Manual de Voo (POH/AFM)**: drenagem de combustível (água/sedimentos), verificação do nível de óleo, pinos de controle, tubos de Pitot/tomadas estáticas desobstruídos, pneus, freios e documentação.',
  '[
    {"term": "Cowl Flaps", "definition": "Flapes de capota ajustáveis que aumentam a saída de ar de refrigeração do motor (abertos na subida e fechados na descida para evitar choque térmico)."},
    {"term": "Bomba de Vácuo", "definition": "Bomba acionada pelo motor que gera depressão de ar para acionar giroscópios de atitude e rumo."},
    {"term": "Drenagem de Combustível", "definition": "Coleta pré-voo pelos drenos inferiores para remover água (mais densa que a AVGAS) e verificar a cor do combustível."}
  ]'::jsonb,
  NULL,
  '[
    {
      "title": "Ação ao detectar água no dreno de combustível",
      "statement": "Ao drenar o tanque direito na inspeção pré-voo, o piloto nota gotículas transparentes no fundo do copo separadas abaixo da AVGAS azul. O que fazer?",
      "formula": "Água tem densidade ~1,0 g/cm³ > AVGAS ~0,72 g/cm³ -> acumula no fundo",
      "units": "Inspeção pré-voo",
      "substitution": "Água no combustível pode apagar o motor em voo.",
      "result": "Continuar drenando os tanques e o seletor/gascolator até sair apenas combustível limpo e azul; se persistir, cancelar o voo e acionar manutenção.",
      "verification": "Nunca decolar com contaminação de água."
    }
  ]'::jsonb,
  '[
    "Cowl flaps abertos na subida (alta potência, baixa velocidade); fechados na descida.",
    "Vazamento na mufla de escapamento pode introduzir monóxido de carbono (CO) na cabine.",
    "Sempre seguir o checklist oficial do POH da aeronave."
  ]'::jsonb
),
(
  'cta-instrumentos-pitot-estatico-giroscopios',
  'CTA',
  'Instrumentos e equipamentos — complemento didático',
  'Instrumentos Pitot-Estáticos, Giroscópicos, Bússola Magnética e Instrumentos do Motor',
  'ANAC IS 00-003H (Ap. D) • Guia Seção 4 e 6',
  FALSE, FALSE, 'medium', 40, 26,
  'Funcionamento e falhas dos instrumentos Pitot-Estáticos (Velocímetro, Altímetro, Variômetro), princípios dos giroscópios (Rigidez e Precessão) e erros clássicos da bússola magnética.',
  '### Sistema Pitot-Estático\nO **Tubo de Pitot** capta **Pressão Total** (`Estática + Dinâmica`); a **Tomada Estática** capta apenas **Pressão Estática**:\n- **Velocímetro (ASI)**: recebe **Pitot + Estática** (mede `P_total - P_estática = P_dinâmica`).\n- **Altímetro**: recebe apenas **Estática** (cápsula aneroide expande quando a pressão estática cai).\n- **Variômetro (VSI)**: recebe apenas **Estática** através de um tubo capilar calibrado (mede taxa de variação de pressão).\n*Entupimentos*: se o **Pitot** entupir totalmente (impacto + dreno), o velocímetro age como **altímetro** (indica velocidade maior ao subir e menor ao descer!). Se a **Tomada Estática** entupir, Altímetro e Variômetro congelam, e o Velocímetro indica **menor que a real** ao subir.\n\n### Instrumentos Giroscópicos\nBaseados em **Rigidez no Espaço** e **Precessão**:\n- **Horizonte Artificial (Atitude)** e **Giro Direcional**: geralmente acionados por **vácuo** (sujeito a precessão; o giro direcional deve ser alinhado com a bússola periodicamente).\n- **Turn Coordinator / Pau e Bola**: geralmente **elétrico** (redundância caso falhe a bomba de vácuo!).\n\n### Erros da Bússola Magnética\n- **Erro de Aceleração (ANDS)**: no Hemisfério Norte (N) acelera -> Norte; no **Hemisfério Sul**, em proas E/W, acelerar/desacelerar desvia o cartão (por inclinação magnética).\n- **Erro de Curva**: leitura confiável apenas em voo **reto, nivelado e velocidade constante**.',
  '[
    {"term": "Pressão Dinâmica", "definition": "Diferença entre Pressão Total (Pitot) e Pressão Estática; único parâmetro medido pelo velocímetro."},
    {"term": "Rigidez Giroscópica", "definition": "Propriedade do rotor girando em alta velocidade de manter seu eixo orientado em direção fixa no espaço."},
    {"term": "Arcos do Velocímetro", "definition": "Branco (operação com flapes), Verde (operação normal), Amarelo (precaução / ar calmo), Linha Vermelha (Vne - nunca exceder)."}
  ]'::jsonb,
  'cta_pitot_static',
  '[
    {
      "title": "Diagnóstico de entupimento da Tomada Estática",
      "statement": "Em subida, o piloto percebe que o altímetro parou de subir, o variômetro travou em zero e o velocímetro passou a indicar velocidade cada vez menor. O que falhou?",
      "formula": "Tomada estática entupida -> P_estática interna congelada; na subida P_total cai -> (P_total - P_estática_congelada) diminui!",
      "units": "Instrumentos de voo",
      "substitution": "Altímetro e VSI travados = falta variação estática. Velocímetro caindo na subida = P_estática presa em valor alto.",
      "result": "Entupimento da Tomada Estática.",
      "verification": "Se disponível na aeronave, abrir a fonte estática alternativa da cabine para restaurar as indicações."
    }
  ]'::jsonb,
  '[
    "Pitot + Estática -> Velocímetro | Somente Estática -> Altímetro e Variômetro.",
    "Arco Branco = flapes (Vso a Vfe) | Verde = normal | Amarelo = cautela | Vermelho = Vne.",
    "Turn coordinator normalmente é elétrico; Horizonte e Giro Direcional costumam ser a vácuo."
  ]'::jsonb
)
ON CONFLICT (slug) DO UPDATE SET
  subject_code = EXCLUDED.subject_code,
  module_title = EXCLUDED.module_title,
  topic_title = EXCLUDED.topic_title,
  official_reference = EXCLUDED.official_reference,
  is_complementary = EXCLUDED.is_complementary,
  is_calculation = EXCLUDED.is_calculation,
  difficulty = EXCLUDED.difficulty,
  estimated_minutes = EXCLUDED.estimated_minutes,
  order_index = EXCLUDED.order_index,
  summary = EXCLUDED.summary,
  content_markdown = EXCLUDED.content_markdown,
  definitions = EXCLUDED.definitions,
  diagram_key = EXCLUDED.diagram_key,
  solved_examples = EXCLUDED.solved_examples,
  key_takeaways = EXCLUDED.key_takeaways;
