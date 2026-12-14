-- PP PILOT STUDY - Migration 009: Banco de Questões REG (16) + MET (16) com Gabarito Protegido no Servidor

-- ============================================================
-- REG — 16 QUESTÕES (Fácil / Médio / Difícil)
-- ============================================================
INSERT INTO public.questions (id, subject_code, lesson_id, topic_slug, topic_title, statement, option_a, option_b, option_c, option_d, difficulty, source, is_calculation)
VALUES
(
  '11000000-0001-4000-8000-000000000001', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-organizacao-documentos'),
  'reg-organizacao-documentos', 'Organização da Aviação Civil, Licenças e Documentos',
  'Qual órgão brasileiro tem como finalidade exclusiva a investigação e prevenção de acidentes aeronáuticos, sem caráter punitivo ou judicial?',
  'ANAC (Agência Nacional de Aviação Civil)',
  'DECEA (Departamento de Controle do Espaço Aéreo)',
  'CENIPA (Centro de Investigação e Prevenção de Acidentes Aeronáuticos)',
  'SAC (Secretaria de Aviação Civil)',
  'easy', 'Banco Didático PPA / CBA & SIPAER', FALSE
),
(
  '11000000-0001-4000-8000-000000000002', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-organizacao-documentos'),
  'reg-organizacao-documentos', 'Organização da Aviação Civil, Licenças e Documentos',
  'Segundo o RBAC 61, para que um Piloto Privado (PPA) possa transportar passageiros em voo diurno, ele deve ter realizado nos últimos 90 dias, na mesma categoria e classe, no mínimo:',
  '1 decolagem e 1 pouso',
  '3 decolagens e 3 pousos',
  '5 decolagens e 5 pousos',
  '10 horas de voo em instrução',
  'easy', 'Banco Didático PPA / RBAC 61', FALSE
),
(
  '11000000-0001-4000-8000-000000000003', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-organizacao-documentos'),
  'reg-organizacao-documentos', 'Organização da Aviação Civil, Licenças e Documentos',
  'De acordo com o RBAC 67, qual a classe mínima de Certificado Médico Aeronáutico (CMA) exigida para o exercício das prerrogativas de Piloto Privado de Avião?',
  '1ª Classe apenas',
  '2ª Classe',
  '4ª Classe exclusivamente para voos noturnos',
  '5ª Classe',
  'medium', 'Banco Didático PPA / RBAC 67', FALSE
),
(
  '11000000-0001-4000-8000-000000000004', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-regras-do-ar-preferencia'),
  'reg-regras-do-ar-preferencia', 'Regras do Ar e Direito de Passagem',
  'Duas aeronaves da mesma categoria aproximam-se de frente no mesmo nível de voo, com risco de colisão. De acordo com a ICA 100-12, qual procedimento ambas devem adotar?',
  'Ambas devem alterar o rumo para a esquerda',
  'A aeronave mais leve deve subir e a mais pesada descer',
  'Ambas devem alterar o rumo para a direita',
  'A que tiver menor velocidade mantém o rumo e a outra desvia',
  'easy', 'Banco Didático PPA / ICA 100-12', FALSE
),
(
  '11000000-0001-4000-8000-000000000005', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-regras-do-ar-preferencia'),
  'reg-regras-do-ar-preferencia', 'Regras do Ar e Direito de Passagem',
  'Em voo de convergência no mesmo nível entre aeronaves de categorias diferentes, qual ordem decrescente de prioridade (direito de passagem) está correta?',
  'Avião > Planador > Balão > Dirigível',
  'Balão > Planador > Dirigível > Aeronave propulsada a motor',
  'Dirigível > Balão > Avião > Planador',
  'Planador > Balão > Helicóptero > Dirigível',
  'medium', 'Banco Didático PPA / ICA 100-12', FALSE
),
(
  '11000000-0001-4000-8000-000000000006', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-regras-do-ar-preferencia'),
  'reg-regras-do-ar-preferencia', 'Regras do Ar e Direito de Passagem',
  'Durante o voo noturno, as luzes de navegação instaladas nas pontas das asas esquerda e direita de um avião possuem, respectivamente, as cores:',
  'Verde na esquerda e vermelha na direita',
  'Branca na esquerda e vermelha na direita',
  'Vermelha na esquerda e verde na direita',
  'Âmbar na esquerda e verde na direita',
  'easy', 'Banco Didático PPA / ICA 100-12', FALSE
),
(
  '11000000-0001-4000-8000-000000000007', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-vfr-vmc-altimetria-semicircular'),
  'reg-vfr-vmc-altimetria-semicircular', 'Mínimos VMC, Altimetria e Regra Semicircular',
  'Para pouso ou decolagem VFR padrão em aeródromo localizado dentro de uma CTR/ATZ, os mínimos meteorológicos de teto e visibilidade são, respectivamente:',
  '1.000 ft e 3.000 m',
  '1.500 ft e 5.000 m',
  '2.000 ft e 8.000 m',
  '500 ft e 1.500 m',
  'medium', 'Banco Didático PPA / ICA 100-12', FALSE
),
(
  '11000000-0001-4000-8000-000000000008', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-vfr-vmc-altimetria-semicircular'),
  'reg-vfr-vmc-altimetria-semicircular', 'Mínimos VMC, Altimetria e Regra Semicircular',
  'Quando o altímetro está ajustado com a pressão padrão (1013,2 hPa / QNE), ele indica ao piloto:',
  'Altura em relação à pista de pouso',
  'Altitude verdadeira sobre o terreno',
  'Nível de voo (Flight Level — FL)',
  'Altitude-densidade corrigida pela temperatura',
  'easy', 'Banco Didático PPA / ICA 100-12', FALSE
),
(
  '11000000-0001-4000-8000-000000000009', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-vfr-vmc-altimetria-semicircular'),
  'reg-vfr-vmc-altimetria-semicircular', 'Mínimos VMC, Altimetria e Regra Semicircular',
  'Uma aeronave em voo VFR de cruzeiro acima de 3.000 ft AGL mantém Rumo Magnético (RM) = 135°. Segundo a tabela semicircular VFR, qual dos níveis abaixo é válido para esse voo?',
  'FL 065',
  'FL 075',
  'FL 080',
  'FL 085',
  'medium', 'Banco Didático PPA / ICA 100-12', TRUE
),
(
  '11000000-0001-4000-8000-000000000010', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-vfr-vmc-altimetria-semicircular'),
  'reg-vfr-vmc-altimetria-semicircular', 'Mínimos VMC, Altimetria e Regra Semicircular',
  'Sobre o Voo VFR Especial em áreas terminais ou zonas de controle brasileiras, assinale a alternativa correta:',
  'Pode ser realizado tanto de dia quanto à noite sem rádio',
  'Exige autorização do órgão ATC, ocorre somente no período diurno, com teto mínimo de 1.000 ft e visibilidade mínima de 3.000 m',
  'Permite velocidade de até 250 kt com visibilidade de 1.500 m',
  'Dispensa contato bilateral com a Torre ou Controle de Aproximação',
  'hard', 'Banco Didático PPA / ICA 100-12', FALSE
),
(
  '11000000-0001-4000-8000-000000000011', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-espaco-aereo-ats-circuito'),
  'reg-espaco-aereo-ats-circuito', 'Espaço Aéreo, Serviços ATS e Circuito',
  'Em qual classe de espaço aéreo brasileiro é permitido o voo VFR sem necessidade de autorização ATC e sem serviço de controle de tráfego aéreo (apenas FIS e Alerta)?',
  'Classe A',
  'Classe C',
  'Classe D',
  'Classe G',
  'easy', 'Banco Didático PPA / ICA 100-37', FALSE
),
(
  '11000000-0001-4000-8000-000000000012', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-espaco-aereo-ats-circuito'),
  'reg-espaco-aereo-ats-circuito', 'Espaço Aéreo, Serviços ATS e Circuito',
  'Qual a diferença operacional entre um espaço aéreo Classe C e um espaço aéreo Classe D para voos VFR?',
  'Na Classe C o VFR não precisa de rádio; na Classe D precisa',
  'Na Classe C o ATC separa IFR de VFR; na Classe D o ATC separa apenas IFR de IFR, fornecendo informação de tráfego aos VFR',
  'Na Classe D não é permitida a entrada de aeronaves VFR',
  'Na Classe C o ATC separa VFR de VFR e IFR de IFR igualmente',
  'hard', 'Banco Didático PPA / ICA 100-37', FALSE
),
(
  '11000000-0001-4000-8000-000000000013', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-espaco-aereo-ats-circuito'),
  'reg-espaco-aereo-ats-circuito', 'Espaço Aéreo, Serviços ATS e Circuito',
  'No circuito de tráfego padrão de um aeródromo, a perna voada paralelamente à pista em sentido oposto ao do pouso denomina-se:',
  'Perna contra o vento',
  'Perna de través',
  'Perna do vento',
  'Perna base',
  'medium', 'Banco Didático PPA / ICA 100-12', FALSE
),
(
  '11000000-0001-4000-8000-000000000014', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-fraseologia-plano-voo-notam'),
  'reg-fraseologia-plano-voo-notam', 'Plano de Voo, Transponder e Fraseologia',
  'Em caso de falha total das comunicações bilaterais em voo, qual código de 4 dígitos o piloto deve selecionar no transponder (Modo A/C)?',
  '7500',
  '7600',
  '7700',
  '2000',
  'easy', 'Banco Didático PPA / ICA 100-12', FALSE
),
(
  '11000000-0001-4000-8000-000000000015', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-fraseologia-plano-voo-notam'),
  'reg-fraseologia-plano-voo-notam', 'Plano de Voo, Transponder e Fraseologia',
  'Uma aeronave no circuito de tráfego com falha de rádio observa um sinal luminoso VERMELHO INTERMITENTE emitido pela Torre de Controle. Qual o significado desse sinal?',
  'Livre para pousar na pista em uso',
  'Dê passagem a outra aeronave e continue no circuito',
  'Aeródromo impraticável — não pouse',
  'Regresse imediatamente ao pátio de estacionamento',
  'medium', 'Banco Didático PPA / ICA 100-12', FALSE
),
(
  '11000000-0001-4000-8000-000000000016', 'REG',
  (SELECT id FROM public.lessons WHERE slug = 'reg-fraseologia-plano-voo-notam'),
  'reg-fraseologia-plano-voo-notam', 'Plano de Voo, Transponder e Fraseologia',
  'Após a apresentação de um Plano de Voo Completo (FPL) para voo VFR, qual é o prazo padrão de validade desse plano a partir da hora estimada de calços fora (EOBT)?',
  '15 minutos',
  '30 minutos',
  '45 minutos',
  '60 minutos',
  'hard', 'Banco Didático PPA / ICA 100-11', FALSE
),

-- ============================================================
-- MET — 16 QUESTÕES (Fácil / Médio / Difícil)
-- ============================================================
(
  '22000000-0001-4000-8000-000000000001', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-atmosfera-isa-altimetria'),
  'met-atmosfera-isa-altimetria', 'Atmosfera Padrão (ISA) e Altimetria',
  'Na Atmosfera Padrão (ISA) ao nível médio do mar, quais são os valores de pressão e temperatura, e o gradiente térmico vertical na troposfera?',
  '1013,2 hPa, +15 °C e queda de 2 °C a cada 1.000 ft',
  '1000,0 hPa, +20 °C e queda de 3 °C a cada 1.000 ft',
  '1013,2 hPa, 0 °C e queda de 1 °C a cada 1.000 ft',
  '1020,0 hPa, +15 °C e aumento de 2 °C a cada 1.000 ft',
  'easy', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '22000000-0001-4000-8000-000000000002', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-atmosfera-isa-altimetria'),
  'met-atmosfera-isa-altimetria', 'Atmosfera Padrão (ISA) e Altimetria',
  'Uma aeronave voa nivelada no FL 100 (10.000 ft), onde a temperatura externa real (OAT) medida é de +2 °C. Qual é a temperatura ISA para esse nível e o desvio ISA?',
  'T_ISA = +5 °C; desvio = ISA -3 °C',
  'T_ISA = -5 °C; desvio = ISA +7 °C',
  'T_ISA = -10 °C; desvio = ISA +12 °C',
  'T_ISA = -5 °C; desvio = ISA -7 °C',
  'medium', 'Banco Didático PPA / IS 00-003H', TRUE
),
(
  '22000000-0001-4000-8000-000000000003', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-atmosfera-isa-altimetria'),
  'met-atmosfera-isa-altimetria', 'Atmosfera Padrão (ISA) e Altimetria',
  'Voando de uma região de ALTA pressão para uma região de BAIXA pressão sem reajustar o altímetro (mantendo o mesmo QNH inicial), a altitude verdadeira da aeronave em relação à indicada será:',
  'Maior que a indicada pelo altímetro',
  'Igual à indicada pelo altímetro',
  'Menor que a indicada pelo altímetro',
  'Afetada apenas acima da tropopausa',
  'medium', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '22000000-0001-4000-8000-000000000004', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-ventos-circulacao-shear'),
  'met-ventos-circulacao-shear', 'Ventos, Coriolis e Circulação',
  'No Hemisfério Sul, devido à Força de Coriolis, o escoamento do vento em superfície em torno de um centro de BAIXA pressão (ciclone) ocorre no sentido:',
  'Anti-horário e divergente para fora do centro',
  'Horário e convergente para o centro',
  'Anti-horário e paralelo às isóbaras',
  'Exclusivamente de oeste para leste sem rotação',
  'medium', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '22000000-0001-4000-8000-000000000005', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-ventos-circulacao-shear'),
  'met-ventos-circulacao-shear', 'Ventos, Coriolis e Circulação',
  'Em regiões costeiras durante uma tarde ensolarada, a terra aquece mais rápido que o oceano, originando uma brisa que sopra:',
  'Da terra para o mar (brisa terrestre)',
  'Do mar para a terra (brisa marítima)',
  'Paralela ao litoral devido ao efeito Föhn',
  'De cima da serra para o vale (vento catabático)',
  'easy', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '22000000-0001-4000-8000-000000000006', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-ventos-circulacao-shear'),
  'met-ventos-circulacao-shear', 'Ventos, Coriolis e Circulação',
  'O que caracteriza o fenômeno de wind shear (cisalhamento do vento) em baixa altura?',
  'Vento calmo constante abaixo de 5 kt em toda a pista',
  'Mudança brusca na direção e/ou velocidade do vento em curta distância horizontal ou vertical',
  'Formação exclusiva de nevoeiro de radiação ao amanhecer',
  'Diminuição gradual da temperatura com o aumento da altitude',
  'easy', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '22000000-0001-4000-8000-000000000007', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-umidade-nuvens-nevoeiro'),
  'met-umidade-nuvens-nevoeiro', 'Umidade, Nuvens e Nevoeiros',
  'Qual condição atmosférica favorece a formação de nevoeiro de radiação (FG) durante a madrugada em um aeródromo continental?',
  'Vento forte, céu encoberto por Altostratus e ar muito seco',
  'Céu claro, vento fraco, resfriamento noturno intenso e pequena diferença entre temperatura e ponto de orvalho',
  'Passagem rápida de frente fria com trovoadas',
  'Forte instabilidade convectiva com nuvens Cumulonimbus',
  'medium', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '22000000-0001-4000-8000-000000000008', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-umidade-nuvens-nevoeiro'),
  'met-umidade-nuvens-nevoeiro', 'Umidade, Nuvens e Nevoeiros',
  'Em um aeródromo com temperatura do ar de 26 °C e ponto de orvalho de 19 °C, qual é a altura aproximada da base das nuvens Cumulus de formação convectiva?',
  '1.400 ft AGL',
  '2.800 ft AGL',
  '4.500 ft AGL',
  '7.000 ft AGL',
  'hard', 'Banco Didático PPA / IS 00-003H', TRUE
),
(
  '22000000-0001-4000-8000-000000000009', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-umidade-nuvens-nevoeiro'),
  'met-umidade-nuvens-nevoeiro', 'Umidade, Nuvens e Nevoeiros',
  'Nuvens estratiformes baixas que causam garoa contínua e teto reduzido, associadas a ar estável, pertencem tipicamente ao gênero:',
  'Cumulonimbus (CB)',
  'Cirrus (CI)',
  'Stratus (ST)',
  'Towering Cumulus (TCU)',
  'easy', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '22000000-0001-4000-8000-000000000010', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-frentes-massas-trovoadas-gelo'),
  'met-frentes-massas-trovoadas-gelo', 'Frentes, Trovoadas e Formação de Gelo',
  'Qual sequência clássica de nuvens anuncia a aproximação de uma Frente Quente antes da chuva contínua?',
  'CB → TCU → CU → SC',
  'CI → CS → AS → NS',
  'ST → FG → CU → CB',
  'AC → CC → TCU → CI',
  'medium', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '22000000-0001-4000-8000-000000000011', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-frentes-massas-trovoadas-gelo'),
  'met-frentes-massas-trovoadas-gelo', 'Frentes, Trovoadas e Formação de Gelo',
  'Em qual estágio da célula de trovoada (Cumulonimbus) coexistem fortes correntes ascendentes e descendentes, marcando o início da precipitação intensa e o pico de perigo (microburst, raios e granizo)?',
  'Estágio de Cumulus (formação)',
  'Estágio de Maturidade',
  'Estágio de Dissipação',
  'Estágio de Inversão Térmica',
  'easy', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '22000000-0001-4000-8000-000000000012', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-frentes-massas-trovoadas-gelo'),
  'met-frentes-massas-trovoadas-gelo', 'Frentes, Trovoadas e Formação de Gelo',
  'Qual tipo de gelo em aeronave se forma a partir de gotas grandes super-resfriadas em nuvens cumuliformes, formando uma camada lisa, transparente, pesada e extremamente aderente?',
  'Escarcha (gelo opaco)',
  'Geada matinal',
  'Gelo claro (cristalino ou vítreo)',
  'Neve granular seca',
  'medium', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '22000000-0001-4000-8000-000000000013', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-metar-taf-sigwx'),
  'met-metar-taf-sigwx', 'Decodificação de METAR, TAF e SIGWX',
  'No METAR `SBKP 141800Z 15014G25KT 3000 +TSRA FEW010 SCT020 BKN035CB 23/21 Q1012`, qual é a altura do teto reportado?',
  '1.000 ft',
  '2.000 ft',
  '3.500 ft',
  'Não há teto definido',
  'medium', 'Banco Didático PPA / REDEMET', FALSE
),
(
  '22000000-0001-4000-8000-000000000014', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-metar-taf-sigwx'),
  'met-metar-taf-sigwx', 'Decodificação de METAR, TAF e SIGWX',
  'O termo `CAVOK` inserido em um METAR ou TAF indica obrigatoriamente:',
  'Vento calmo, visibilidade de 5.000 m e ausência de chuva',
  'Visibilidade >= 10 km, nenhuma nuvem abaixo de 5.000 ft (ou MSA), ausência de CB/TCU e sem fenômenos de tempo significativo',
  'Céu totalmente claro (SKC) mesmo com nevoeiro de superfície',
  'Condição exclusiva de voo por instrumentos (IMC)',
  'medium', 'Banco Didático PPA / REDEMET', FALSE
),
(
  '22000000-0001-4000-8000-000000000015', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-metar-taf-sigwx'),
  'met-metar-taf-sigwx', 'Decodificação de METAR, TAF e SIGWX',
  'Em um TAF, o grupo `TEMPO 1822 2000 TSRA BKN012CB` significa que entre 18:00Z e 22:00Z:',
  'Haverá mudança gradual e permanente para trovoada às 22:00Z',
  'São esperadas flutuações temporárias (duração inferior a 1 hora em cada ocorrência) de visibilidade 2.000 m com trovoada e chuva',
  'Há apenas 30% de probabilidade de ocorrer chuva leve',
  'A condição anterior terminou definitivamente antes das 18:00Z',
  'hard', 'Banco Didático PPA / REDEMET', FALSE
),
(
  '22000000-0001-4000-8000-000000000016', 'MET',
  (SELECT id FROM public.lessons WHERE slug = 'met-frentes-massas-trovoadas-gelo'),
  'met-frentes-massas-trovoadas-gelo', 'Frentes, Trovoadas e Formação de Gelo',
  'A turbulência em ar claro (CAT) ocorre tipicamente em níveis elevados, longe de nuvens convectivas, estando principalmente associada a:',
  'Brisas marítimas costeiras abaixo de 2.000 ft',
  'Correntes de jato e forte cisalhamento vertical/horizontal do vento próximo à tropopausa',
  'Nevoeiros de radiação em vales fechados',
  'Apenas à passagem de frentes estacionárias em superfície',
  'hard', 'Banco Didático PPA / IS 00-003H', FALSE
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.question_answer_keys (question_id, correct_option, explanation, option_explanations, step_by_step_solution)
VALUES
(
  '11000000-0001-4000-8000-000000000001', 'C',
  'O CENIPA (órgão central do SIPAER) tem foco exclusivo na prevenção e investigação de acidentes/incidentes aeronáuticos, sem caráter punitivo.',
  '{"A":"Incorreta: a ANAC regula, certifica e fiscaliza a aviação civil.","B":"Incorreta: o DECEA controla o espaço aéreo e presta serviços ATS/AIS.","C":"Correta: o CENIPA conduz investigações SIPAER estritamente para prevenção.","D":"Incorreta: a SAC formula políticas públicas para o setor aéreo."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000002', 'B',
  'Pelo RBAC 61, o piloto em comando só pode transportar passageiros se tiver executado pelo menos 3 decolagens e 3 pousos nos últimos 90 dias na mesma categoria e classe.',
  '{"A":"Incorreta: 1 pouso/decolagem não satisfaz o requisito de 90 dias.","B":"Correta: mínimo legal de 3 decolagens e 3 pousos nos 90 dias anteriores.","C":"Incorreta: o mínimo regulamentar são 3 e não 5.","D":"Incorreta: a exigência é por número de pousos/decolagens, não 10 horas."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000003', 'B',
  'Conforme o RBAC 67, o Piloto Privado deve portar CMA de 2ª Classe (ou 1ª Classe, que é superior).',
  '{"A":"Incorreta: 1ª Classe é exigida para PC/PLA, mas PPA aceita 2ª Classe.","B":"Correta: 2ª Classe é a classe mínima para licença de Piloto Privado.","C":"Incorreta: 4ª Classe aplica-se a piloto aerodesportivo / planador / balão conforme regra específica.","D":"Incorreta: 5ª Classe aplica-se a piloto remoto (RPA) / comissário conforme enquadramento específico."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000004', 'C',
  'Na aproximação frontal (de frente) com risco de colisão, ambas as aeronaves devem alterar seu rumo para a DIREITA.',
  '{"A":"Incorreta: guinar à esquerda viola a regra internacional de tráfego.","B":"Incorreta: a regra frontal é desvio lateral para a direita, não separação por peso.","C":"Correta: ambas guinam para a direita conforme ICA 100-12 / Anexo 2.","D":"Incorreta: ambas devem atuar igualmente desviando para a direita."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000005', 'B',
  'A hierarquia de manobrabilidade na ICA 100-12 dá prioridade aos menos manobráveis: Balão > Planador > Dirigível > Aeronave rebocando objeto > Motorizadas.',
  '{"A":"Incorreta: ordem invertida (avião cede passagem a planadores e balões).","B":"Correta: sequência oficial da maior para a menor prioridade.","C":"Incorreta: balão tem prioridade sobre dirigível.","D":"Incorreta: balão tem prioridade sobre planador."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000006', 'C',
  'Padrão internacional de luzes de navegação: asa esquerda (bombordo) = VERMELHA; asa direita (boreste) = VERDE; cauda = BRANCA.',
  '{"A":"Incorreta: cores invertidas.","B":"Incorreta: branca fica na cauda, não na asa esquerda.","C":"Correta: vermelha à esquerda, verde à direita e branca na cauda.","D":"Incorreta: âmbar não é luz de ponta de asa."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000007', 'B',
  'Os mínimos VFR padrão para pouso/decolagem em aeródromo controlado são teto de 1.500 ft (450 m) e visibilidade de 5.000 m (5 km).',
  '{"A":"Incorreta: 1.000 ft e 3.000 m são os limites do VFR Especial (diurno com autorização ATC).","B":"Correta: 1.500 ft de teto e 5.000 m de visibilidade.","C":"Incorreta: 8 km de visibilidade aplica-se em voo de cruzeiro no FL100 ou acima.","D":"Incorreta: abaixo de qualquer mínimo VFR padrão."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000008', 'C',
  'O ajuste QNE (1013,2 hPa) referencia o altímetro à isóbara padrão, fazendo o instrumento indicar Nível de Voo (Flight Level — FL).',
  '{"A":"Incorreta: altura sobre a pista é indicada pelo ajuste QFE.","B":"Incorreta: altitude (em relação ao nível do mar) é indicada pelo ajuste QNH.","C":"Correta: QNE indica Nível de Voo (FL).","D":"Incorreta: altímetro não corrige temperatura nem calcula altitude-densidade."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000009', 'B',
  'Para Rumo Magnético entre 000° e 179° em voo VFR, utilizam-se níveis ÍMPARES acrescidos de 500 ft: FL 035, FL 055, FL 075, FL 095, FL 115, FL 135.',
  '{"A":"Incorreta: FL 065 é par+500 (para RM 180° a 359°).","B":"Correta: RM 135° está no semicírculo 000°-179° -> ímpar + 500 ft = FL 075.","C":"Incorreta: FL 080 é nível IFR par.","D":"Incorreta: FL 085 é par+500 (para RM 180° a 359°)."}'::jsonb,
  '{"formula":"RM 000°–179° -> FL Ímpar + 500 ft (035, 055, 075...)","units":"graus magnéticos / FL","substitution":"RM = 135° ∈ [000°, 179°]","result":"FL 075 (7.500 ft QNE)","verification":"Dezenas = 07 (ímpar), terminação 5 (VFR)."}'::jsonb
),
(
  '11000000-0001-4000-8000-000000000010', 'B',
  'O VFR Especial só ocorre mediante autorização ATC dentro de CTR/TMA, apenas de dia, com rádio bilateral, teto >= 1.000 ft, visibilidade >= 3.000 m e velocidade <= 140 kt.',
  '{"A":"Incorreta: VFR Especial é estritamente diurno e exige rádio.","B":"Correta: resume exatamente os requisitos regulamentares da ICA 100-12.","C":"Incorreta: limite é 140 kt e visibilidade >= 3.000 m.","D":"Incorreta: exige autorização expressa do órgão ATC e comunicação bilateral."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000011', 'D',
  'A Classe G é o espaço aéreo não controlado, onde se permite VFR e IFR recebendo apenas Serviço de Informação de Voo (FIS) e Alerta, sem autorização ATC.',
  '{"A":"Incorreta: Classe A é exclusiva IFR e totalmente controlada.","B":"Incorreta: Classe C exige autorização ATC para VFR.","C":"Incorreta: Classe D exige autorização ATC e rádio para VFR.","D":"Correta: Classe G não é controlada e dispensa autorização ATC."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000012', 'B',
  'Na Classe C o ATC separa IFR-IFR e IFR-VFR (VFR-VFR recebem informação de tráfego). Na Classe D o ATC separa apenas IFR-IFR e todos recebem informação de tráfego.',
  '{"A":"Incorreta: tanto C quanto D exigem rádio bilateral e autorização para VFR.","B":"Correta: a diferença chave para VFR está na separação IFR-VFR prestada em C e ausente em D.","C":"Incorreta: VFR é permitido normalmente na Classe D.","D":"Incorreta: separação VFR-VFR pelo ATC ocorre na Classe B, não na C."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000013', 'C',
  'A perna do vento é voada paralelamente à pista no sentido oposto ao do pouso.',
  '{"A":"Incorreta: perna contra o vento segue no mesmo sentido da decolagem/pouso.","B":"Incorreta: perna de través é perpendicular à pista após a decolagem.","C":"Correta: perna do vento é paralela à pista em sentido contrário ao pouso.","D":"Incorreta: perna base é perpendicular à pista antes da reta final."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000014', 'B',
  'Os códigos especiais internacionais de transponder são: 7500 (Sequestro), 7600 (Falha de Comunicações) e 7700 (Emergência).',
  '{"A":"Incorreta: 7500 indica interferência ilícita (sequestro).","B":"Correta: 7600 indica falha de comunicações.","C":"Incorreta: 7700 indica emergência geral.","D":"Incorreta: 2000 é código padrão para voo sem designação específica (ex.: VFR/IFR fora de atribuição conforme regra)."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000015', 'C',
  'Sinal luminoso vermelho intermitente dirigido a aeronave EM VOO significa "Aeródromo impraticável — não pouse".',
  '{"A":"Incorreta: livre para pousar é luz verde contínua.","B":"Incorreta: dê passagem e continue no circuito é luz vermelha contínua.","C":"Correta: vermelha intermitente em voo = aeródromo impraticável, não pouse.","D":"Incorreta: branca intermitente no solo significa regressar ao estacionamento."}'::jsonb, NULL
),
(
  '11000000-0001-4000-8000-000000000016', 'C',
  'De acordo com a ICA 100-11, o Plano de Voo apresentado tem validade de 45 minutos após a hora estimada de calços fora (EOBT).',
  '{"A":"Incorreta: 15 min não é o prazo da ICA 100-11.","B":"Incorreta: 30 min aplica-se em alguns contextos operacionais específicos, não como validade padrão do FPL.","C":"Correta: validade padrão de 45 minutos após o EOBT.","D":"Incorreta: ultrapassa o limite regulamentar de 45 min."}'::jsonb, NULL
),

-- MET KEYS
(
  '22000000-0001-4000-8000-000000000001', 'A',
  'A Atmosfera Padrão (ISA) define ao nível do mar pressão de 1013,2 hPa, temperatura de +15 °C e resfriamento vertical de 2 °C a cada 1.000 ft na troposfera.',
  '{"A":"Correta: valores oficiais da ISA ao nível médio do mar.","B":"Incorreta: 3 °C/1.000 ft é a razão adiabática seca, não o gradiente ISA.","C":"Incorreta: temperatura padrão ao MSL é +15 °C, não 0 °C.","D":"Incorreta: na troposfera a temperatura diminui (não aumenta) com a altitude."}'::jsonb, NULL
),
(
  '22000000-0001-4000-8000-000000000002', 'B',
  'No FL 100 (10.000 ft), T_ISA = 15 - (2 × 10) = -5 °C. Como OAT = +2 °C, o desvio é OAT - T_ISA = +2 - (-5) = +7 °C (ISA +7).',
  '{"A":"Incorreta: T_ISA a 10.000 ft é negativa (-5 °C), não +5 °C.","B":"Correta: T_ISA = -5 °C e Desvio = +2 - (-5) = +7 °C.","C":"Incorreta: erro no cálculo do gradiente (seria -20 °C a menos, logo 15 - 20 = -5 °C).","D":"Incorreta: sinal do desvio invertido (OAT está mais quente que a ISA, portanto positivo)."}'::jsonb,
  '{"formula":"T_ISA = 15 - 2 × (Alt_ft / 1000) | Desvio = OAT - T_ISA","units":"°C e ft","substitution":"T_ISA = 15 - 2 × 10 = -5 °C | Desvio = +2 - (-5) = +7 °C","result":"T_ISA = -5 °C; Desvio = ISA +7 °C","verification":"+2 °C é 7 °C mais quente que -5 °C."}'::jsonb
),
(
  '22000000-0001-4000-8000-000000000003', 'C',
  'Ao voar de Alta para Baixa pressão sem reajustar o altímetro, a superfície isobárica escolhida abaixa; para manter a indicação constante, o avião desce ("De alta para baixa, cuidado que abaixa").',
  '{"A":"Incorreta: isso ocorre ao voar de baixa para alta pressão.","B":"Incorreta: o altímetro passa a ter erro barométrico.","C":"Correta: a altitude real fica MENOR que a indicada no instrumento.","D":"Incorreta: o erro barométrico ocorre em qualquer nível abaixo da transição."}'::jsonb, NULL
),
(
  '22000000-0001-4000-8000-000000000004', 'B',
  'No Hemisfério Sul, Coriolis desvia o ar para a esquerda, resultando em circulação HORÁRIA e convergente em torno de centros de Baixa Pressão.',
  '{"A":"Incorreta: anti-horária e divergente é a Alta pressão no Hemisfério Sul.","B":"Correta: Baixa pressão no Hemisfério Sul gira no sentido horário e converge para o centro.","C":"Incorreta: o atrito na superfície faz cruzar as isóbaras para o centro da baixa.","D":"Incorreta: há circulação rotacional bem definida."}'::jsonb, NULL
),
(
  '22000000-0001-4000-8000-000000000005', 'B',
  'Durante o dia, o continente aquece rapidamente criando uma baixa pressão relativa; o ar mais frio e denso sobre o oceano sopra do mar para a terra (brisa marítima).',
  '{"A":"Incorreta: a brisa terrestre ocorre à noite (terra -> mar).","B":"Correta: brisa marítima diurna sopra do mar para a terra.","C":"Incorreta: efeito Föhn ocorre em cadeias de montanhas.","D":"Incorreta: vento catabático ocorre à noite descendo encostas."}'::jsonb, NULL
),
(
  '22000000-0001-4000-8000-000000000006', 'B',
  'Wind shear é a variação brusca de direção e/ou intensidade do vento em curta distância horizontal ou vertical.',
  '{"A":"Incorreta: vento calmo é o oposto de cisalhamento.","B":"Correta: definição técnica de wind shear.","C":"Incorreta: descreve nevoeiro de radiação.","D":"Incorreta: descreve o gradiente térmico normal."}'::jsonb, NULL
),
(
  '22000000-0001-4000-8000-000000000007', 'B',
  'O nevoeiro de radiação forma-se por resfriamento noturno da superfície sob céu claro, vento fraco e alta umidade relativa (T próximo de Td).',
  '{"A":"Incorreta: vento forte e céu nublado impedem o resfriamento radiativo e dissipam o nevoeiro.","B":"Correta: reúne todas as condições clássicas do nevoeiro de radiação.","C":"Incorreta: frente fria traz vento forte e mistura vertical.","D":"Incorreta: instabilidade e CBs impedem formação de nevoeiro de radiação."}'::jsonb, NULL
),
(
  '22000000-0001-4000-8000-000000000008', 'B',
  'Usando a fórmula prática de nuvens convectivas: Base (ft AGL) ≈ (T - Td) × 400. Com T = 26 °C e Td = 19 °C, spread = 7 °C -> 7 × 400 = 2.800 ft AGL.',
  '{"A":"Incorreta: corresponderia a um spread de apenas 3,5 °C.","B":"Correta: (26 - 19) × 400 = 7 × 400 = 2.800 ft AGL.","C":"Incorreta: valor superestimado para 7 °C de spread.","D":"Incorreta: usou fator 1.000 em vez de 400."}'::jsonb,
  '{"formula":"Base (ft AGL) ≈ (T - Td) × 400","units":"°C e ft AGL","substitution":"(26 - 19) × 400 = 7 × 400 = 2.800 ft","result":"2.800 ft AGL","verification":"Taxa de aproximação T/Td na ascensão convectiva é ~2,5 °C/1.000 ft (1 °C a cada 400 ft)."}'::jsonb
),
(
  '22000000-0001-4000-8000-000000000009', 'C',
  'Stratus (ST) são nuvens baixas estratiformes formadas em ar estável, produzindo teto baixo e garoa contínua.',
  '{"A":"Incorreta: CB é nuvem de grande desenvolvimento vertical em ar instável.","B":"Incorreta: Cirrus são nuvens altas fibrosas de cristais de gelo.","C":"Correta: Stratus gera garoa e teto baixo em massa de ar estável.","D":"Incorreta: TCU é nuvem cumuliforme de ar instável."}'::jsonb, NULL
),
(
  '22000000-0001-4000-8000-000000000010', 'B',
  'Na aproximação de uma Frente Quente, o ar quente desliza em rampa suave sobre o ar frio, produzindo a sequência progressiva CI → CS → AS → NS.',
  '{"A":"Incorreta: nuvens cumuliformes são típicas de frente fria ou instabilidade.","B":"Correta: sequência clássica estratiforme da frente quente.","C":"Incorreta: não corresponde à rampa frontal quente.","D":"Incorreta: sequência desordenada."}'::jsonb, NULL
),
(
  '22000000-0001-4000-8000-000000000011', 'B',
  'O estágio de Maturidade inicia-se quando a chuva atinge o solo, trazendo correntes ascendentes e descendentes simultâneas, raios, granizo e microburst.',
  '{"A":"Incorreta: no estágio de Cumulus há apenas correntes ascendentes.","B":"Correta: a Maturidade concentra a maior severidade e correntes opostas.","C":"Incorreta: na Dissipação predominam apenas correntes descendentes e enfraquecimento.","D":"Incorreta: não é um estágio de trovoada."}'::jsonb, NULL
),
(
  '22000000-0001-4000-8000-000000000012', 'C',
  'O gelo claro (cristalino) forma-se por gotas grandes super-resfriadas que escorrem antes de congelar totalmente, criando uma camada transparente, pesada e muito difícil de remover.',
  '{"A":"Incorreta: escarcha vem de gotas pequenas e é opaca/áspera.","B":"Incorreta: geada forma-se por sublimação na fuselagem parada.","C":"Correta: gelo claro é típico de gotas grandes em nuvens cumuliformes e é o mais perigoso.","D":"Incorreta: neve seca não adere formando gelo cristalino."}'::jsonb, NULL
),
(
  '22000000-0001-4000-8000-000000000013', 'C',
  'Teto é definido pela camada mais baixa com cobertura BKN (5-7/8) ou OVC (8/8). FEW e SCT não constituem teto; portanto o teto é BKN035 = 3.500 ft.',
  '{"A":"Incorreta: FEW010 (1-2/8) não constitui teto.","B":"Incorreta: SCT020 (3-4/8) não constitui teto.","C":"Correta: BKN035CB é a primeira camada BKN/OVC, correspondendo a 3.500 ft AGL.","D":"Incorreta: existe camada BKN035CB reportada."}'::jsonb, NULL
),
(
  '22000000-0001-4000-8000-000000000014', 'B',
  'CAVOK substitui visibilidade >= 10 km, tempo presente e nuvens quando não há nuvens abaixo de 5.000 ft (ou MSA mais alta), nem CB/TCU, nem tempo significativo.',
  '{"A":"Incorreta: CAVOK exige visibilidade >= 10 km, não 5.000 m.","B":"Correta: definição padrão ICAO de CAVOK.","C":"Incorreta: com nevoeiro a visibilidade é < 1.000 m, incompatível com CAVOK.","D":"Incorreta: CAVOK indica excelente condição visual (VMC)."}'::jsonb, NULL
),
(
  '22000000-0001-4000-8000-000000000015', 'B',
  'No TAF, `TEMPO` indica flutuações temporárias das condições previstas com duração inferior a 1 hora em cada ocorrência dentro do período informado.',
  '{"A":"Incorreta: mudança gradual permanente é `BECMG`.","B":"Correta: `TEMPO` significa flutuações temporárias < 1h.","C":"Incorreta: probabilidade de 30% é `PROB30`.","D":"Incorreta: mudança definitiva a partir de um horário é `FM`."}'::jsonb, NULL
),
(
  '22000000-0001-4000-8000-000000000016', 'B',
  'A CAT (Clear Air Turbulence) ocorre em ar limpo em altos níveis devido a fortes gradientes de vento (cisalhamento) associados às correntes de jato.',
  '{"A":"Incorreta: brisas marítimas são fenômenos de baixa altitude.","B":"Correta: associada a jet streams e cisalhamento em altitude.","C":"Incorreta: nevoeiro ocorre em ar estável e calmo.","D":"Incorreta: frentes estacionárias em superfície não causam CAT em altos níveis."}'::jsonb, NULL
)
ON CONFLICT (question_id) DO NOTHING;
