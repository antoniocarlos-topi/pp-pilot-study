-- PP PILOT STUDY - Migration 010: Banco de Questões NAV (16) + TV (16) + CTA (16) com Gabarito Protegido no Servidor

-- ============================================================
-- NAV — 16 QUESTÕES (Fácil / Médio / Difícil, reforço em cálculos)
-- ============================================================
INSERT INTO public.questions (id, subject_code, lesson_id, topic_slug, topic_title, statement, option_a, option_b, option_c, option_d, difficulty, source, is_calculation)
VALUES
(
  '33000000-0001-4000-8000-000000000001', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-terra-coordenadas-fusos'),
  'nav-terra-coordenadas-fusos', 'Coordenadas Geográficas e Fusos Horários',
  'Sobre o mesmo meridiano (045° 00'' W), qual é a distância em milhas náuticas (NM) entre as latitudes 19° 15'' S e 22° 45'' S?',
  '180 NM',
  '210 NM',
  '230 NM',
  '330 NM',
  'easy', 'Banco Didático PPA / Guia Seção 7', TRUE
),
(
  '33000000-0001-4000-8000-000000000002', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-terra-coordenadas-fusos'),
  'nav-terra-coordenadas-fusos', 'Coordenadas Geográficas e Fusos Horários',
  'A Terra gira 360° em 24 horas. Qual o intervalo de tempo equivalente a uma diferença de longitude de 1° e de 15°?',
  '1° = 1 minuto; 15° = 15 minutos',
  '1° = 4 minutos; 15° = 1 hora',
  '1° = 15 minutos; 15° = 4 horas',
  '1° = 60 segundos; 15° = 1 hora',
  'easy', 'Banco Didático PPA / Guia Seção 7', FALSE
),
(
  '33000000-0001-4000-8000-000000000003', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-terra-coordenadas-fusos'),
  'nav-terra-coordenadas-fusos', 'Coordenadas Geográficas e Fusos Horários',
  'Uma aeronave decola de São Paulo (fuso -3) às 15:20 HLE e realiza um voo com duração de 3h 15min até Manaus (fuso -4). Qual será a hora UTC e a hora legal (HLE) em Manaus no pouso?',
  '18:35 UTC e 14:35 HLE',
  '21:35 UTC e 17:35 HLE',
  '21:35 UTC e 18:35 HLE',
  '22:35 UTC e 18:35 HLE',
  'medium', 'Banco Didático PPA / Guia Seção 7', TRUE
),
(
  '33000000-0001-4000-8000-000000000004', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-cartas-escala-projecoes'),
  'nav-cartas-escala-projecoes', 'Cartas Aeronáuticas, Escalas e Projeções',
  'Em uma carta aeronáutica WAC na escala 1:1.000.000, a distância medida entre dois pontos é de 12,5 cm. Qual é a distância real aproximada em quilômetros e em milhas náuticas?',
  '12,5 km (6,75 NM)',
  '125 km (67,5 NM)',
  '250 km (135 NM)',
  '62,5 km (33,7 NM)',
  'medium', 'Banco Didático PPA / Guia Seção 7', TRUE
),
(
  '33000000-0001-4000-8000-000000000005', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-cartas-escala-projecoes'),
  'nav-cartas-escala-projecoes', 'Cartas Aeronáuticas, Escalas e Projeções',
  'Qual afirmação diferencia corretamente ortodromia e loxodromia na navegação aérea?',
  'A loxodromia é a menor distância entre dois pontos e cruza os meridianos em ângulos variáveis',
  'A ortodromia é um arco de círculo máximo (menor distância), enquanto a loxodromia cruza todos os meridianos com ângulo constante',
  'Na projeção de Mercator, a ortodromia é sempre uma linha reta perfeita em qualquer direção',
  'Ortodromia e loxodromia são idênticas em qualquer rota Leste-Oeste no hemisfério Sul',
  'medium', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '33000000-0001-4000-8000-000000000006', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-magnetismo-proas-rumos'),
  'nav-magnetismo-proas-rumos', 'Magnetismo, Proas e Rumos',
  'Um piloto planeja manter um Rumo Verdadeiro (RV) = 085° em uma região onde a Declinação Magnética (Dmg) é 21° W. Qual será o Rumo Magnético (RM) correspondente?',
  '064°',
  '085°',
  '106°',
  '286°',
  'easy', 'Banco Didático PPA / IS 00-003H', TRUE
),
(
  '33000000-0001-4000-8000-000000000007', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-magnetismo-proas-rumos'),
  'nav-magnetismo-proas-rumos', 'Magnetismo, Proas e Rumos',
  'Dado PV = 352°, Dmg = 18° W e Desvio de Bússola (Db) = 4° E, determine a Proa Magnética (PM) e a Proa Bússola (PB):',
  'PM = 334° e PB = 338°',
  'PM = 010° e PB = 006°',
  'PM = 010° e PB = 014°',
  'PM = 334° e PB = 330°',
  'hard', 'Banco Didático PPA / IS 00-003H', TRUE
),
(
  '33000000-0001-4000-8000-000000000008', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-velocidades-altitudes-instrumentos'),
  'nav-velocidades-altitudes-instrumentos', 'Velocidades e Altitudes',
  'Em um dia muito quente em aeródromo de elevada altitude e com QNH baixo (998 hPa), como se comporta a Altitude-Densidade (DA) em relação à elevação do campo, e qual o efeito na corrida de decolagem?',
  'A DA fica muito menor que a elevação, encurtando a corrida de decolagem',
  'A DA fica igual à elevação, sem efeito no desempenho',
  'A DA fica muito maior que a elevação, aumentando significativamente a distância de decolagem e reduzindo a razão de subida',
  'A DA depende apenas do vento de través e não da temperatura',
  'easy', 'Banco Didático PPA / Guia Seção 7', FALSE
),
(
  '33000000-0001-4000-8000-000000000009', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-velocidades-altitudes-instrumentos'),
  'nav-velocidades-altitudes-instrumentos', 'Velocidades e Altitudes',
  'Um aeródromo está a 1.500 ft de elevação com QNH = 1003,2 hPa e temperatura ambiente OAT = +28 °C. Qual é a Altitude-Pressão (PA) e a Altitude-Densidade (DA) aproximada?',
  'PA = 1.200 ft; DA ≈ 2.800 ft',
  'PA = 1.800 ft; DA ≈ 3.792 ft',
  'PA = 1.800 ft; DA ≈ 1.500 ft',
  'PA = 2.500 ft; DA ≈ 4.500 ft',
  'hard', 'Banco Didático PPA / Guia Seção 7', TRUE
),
(
  '33000000-0001-4000-8000-000000000010', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-triangulo-vento-cr3-e6b'),
  'nav-triangulo-vento-cr3-e6b', 'Triângulo do Vento, CR-3/E6-B e Consumo',
  'Uma aeronave percorre 180 NM com Velocidade no Solo (GS) de 120 kt. Qual é o tempo de voo?',
  '1h 15min',
  '1h 30min',
  '1h 45min',
  '2h 00min',
  'easy', 'Banco Didático PPA / Guia Seção 7', TRUE
),
(
  '33000000-0001-4000-8000-000000000011', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-triangulo-vento-cr3-e6b'),
  'nav-triangulo-vento-cr3-e6b', 'Triângulo do Vento, CR-3/E6-B e Consumo',
  'Com consumo horário de 40 L/h e 150 litros de combustível utilizável a bordo, qual a autonomia total aproximada e quanto combustível será consumido em um voo de 1h 45min?',
  'Autonomia 3h 45min; consumo 70 L',
  'Autonomia 3h 30min; consumo 65 L',
  'Autonomia 4h 00min; consumo 80 L',
  'Autonomia 3h 45min; consumo 85 L',
  'medium', 'Banco Didático PPA / Guia Seção 7', TRUE
),
(
  '33000000-0001-4000-8000-000000000012', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-triangulo-vento-cr3-e6b'),
  'nav-triangulo-vento-cr3-e6b', 'Triângulo do Vento, CR-3/E6-B e Consumo',
  'Uma aeronave deseja voar no Rumo Verdadeiro (RV) = 360° (Norte) e encontra um vento soprando DE 270° (Oeste). Para manter a rota pretendida sem derivar para Leste, o piloto deve aplicar um ACD para qual lado?',
  'Para a direita (+), resultando em PV > 000°',
  'Para a esquerda (-), resultando em PV < 360° (aproando contra o vento)',
  'Nenhum ACD é necessário porque o vento de 270° é de cauda',
  'Deve aumentar a potência sem alterar a proa',
  'medium', 'Banco Didático PPA / Guia Seção 4', FALSE
),
(
  '33000000-0001-4000-8000-000000000013', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-triangulo-vento-cr3-e6b'),
  'nav-triangulo-vento-cr3-e6b', 'Triângulo do Vento, CR-3/E6-B e Consumo',
  'Em uma perna de navegação de 135 NM, o piloto percorreu os primeiros 45 NM em exatamente 25 minutos. Qual é a GS real calculada e o tempo total estimado para os 135 NM mantendo a mesma GS?',
  'GS = 90 kt; tempo total = 1h 30min',
  'GS = 108 kt; tempo total = 1h 15min',
  'GS = 115 kt; tempo total = 1h 10min',
  'GS = 100 kt; tempo total = 1h 21min',
  'medium', 'Banco Didático PPA / CR-3 & E6-B', TRUE
),
(
  '33000000-0001-4000-8000-000000000014', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-planejamento-vfr-pc-pnr-radio'),
  'nav-planejamento-vfr-pc-pnr-radio', 'Planejamento VFR, PC/PNR e Radionavegação',
  'Em uma rota de 240 NM, a GS na ida é 100 kt e a GS de retorno é 140 kt. A que distância da origem localiza-se o Ponto Crítico (PC)?',
  '100 NM',
  '120 NM',
  '140 NM',
  '160 NM',
  'hard', 'Banco Didático PPA / Navegação Estimada', TRUE
),
(
  '33000000-0001-4000-8000-000000000015', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-planejamento-vfr-pc-pnr-radio'),
  'nav-planejamento-vfr-pc-pnr-radio', 'Planejamento VFR, PC/PNR e Radionavegação',
  'Considerando autonomia segura de 4 horas, GS_ida = 150 kt e GS_retorno = 100 kt, qual é a distância do Ponto de Não Retorno (PNR) a partir da origem?',
  '200 NM',
  '240 NM',
  '250 NM',
  '300 NM',
  'hard', 'Banco Didático PPA / Navegação Estimada', TRUE
),
(
  '33000000-0001-4000-8000-000000000016', 'NAV',
  (SELECT id FROM public.lessons WHERE slug = 'nav-planejamento-vfr-pc-pnr-radio'),
  'nav-planejamento-vfr-pc-pnr-radio', 'Planejamento VFR, PC/PNR e Radionavegação',
  'Sobre o sistema VOR (VHF Omnidirectional Range), é correto afirmar que:',
  'Opera em média frequência (MF) e sofre forte interferência de trovoadas',
  'Suas radiais são linhas magnéticas que saem (FROM) da estação e a propagação ocorre em linha de visada (VHF)',
  'Indica sempre o rumo relativo em relação ao nariz da aeronave como o ADF',
  'Fornece diretamente a distância oblíqua sem necessidade de DME',
  'medium', 'Banco Didático PPA / Radionavegação', FALSE
),

-- ============================================================
-- TV — 16 QUESTÕES (Fácil / Médio / Difícil)
-- ============================================================
(
  '44000000-0001-4000-8000-000000000001', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-aerodinamica-bernoulli-perfil'),
  'tv-aerodinamica-bernoulli-perfil', 'Princípios de Aerodinâmica e Perfil',
  'Pelo Princípio de Bernoulli aplicado ao extradorso de um aerofólio em escoamento subsônico:',
  'O ar acelera e sua pressão estática aumenta',
  'O ar desacelera e sua pressão estática diminui',
  'O ar acelera e sua pressão estática diminui, contribuindo para a sustentação',
  'A pressão estática permanece idêntica à do intradorso em qualquer ângulo de ataque',
  'easy', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '44000000-0001-4000-8000-000000000002', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-aerodinamica-bernoulli-perfil'),
  'tv-aerodinamica-bernoulli-perfil', 'Princípios de Aerodinâmica e Perfil',
  'Qual é a definição correta de Ângulo de Ataque (AoA)?',
  'Ângulo fixo entre a corda da asa e o eixo longitudinal da fuselagem',
  'Ângulo formado entre o eixo longitudinal da aeronave e a linha do horizonte',
  'Ângulo formado entre a corda do aerofólio e a direção do vento relativo',
  'Ângulo de inclinação das asas em relação ao plano horizontal (diedro)',
  'easy', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '44000000-0001-4000-8000-000000000003', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-sustentacao-arrasto-hipersustentadores'),
  'tv-sustentacao-arrasto-hipersustentadores', 'Sustentação, Arrasto e Hipersustentadores',
  'Em voo reto e nivelado em velocidade constante, se a velocidade aerodinâmica dobrar (mantendo a sustentação igual ao peso), o arrasto parasita e o arrasto induzido irão, respectivamente:',
  'Dobrar e cair pela metade',
  'Quadruplicar (4×) e cair para um quarto (1/4)',
  'Cair para 1/4 e quadruplicar (4×)',
  'Permanecer constantes',
  'medium', 'Banco Didático PPA / IS 00-003H', TRUE
),
(
  '44000000-0001-4000-8000-000000000004', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-sustentacao-arrasto-hipersustentadores'),
  'tv-sustentacao-arrasto-hipersustentadores', 'Sustentação, Arrasto e Hipersustentadores',
  'Qual o principal benefício aerodinâmico do Efeito Solo quando uma aeronave voa a menos de uma envergadura de altura sobre a pista?',
  'Aumento acentuado do arrasto induzido e da velocidade de estol',
  'Redução dos vórtices de ponta de asa e do arrasto induzido, aumentando a eficiência da sustentação',
  'Eliminação completa do arrasto parasita da fuselagem',
  'Inversão do sentido dos comandos de profundor',
  'medium', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '44000000-0001-4000-8000-000000000005', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-sustentacao-arrasto-hipersustentadores'),
  'tv-sustentacao-arrasto-hipersustentadores', 'Sustentação, Arrasto e Hipersustentadores',
  'Qual dispositivo hipersustentador instalado no bordo de ataque energiza a camada limite e permite ao aerofólio atingir ângulos de ataque críticos maiores antes do estol?',
  'Spoiler',
  'Compensador (trim tab)',
  'Slat / Slot',
  'Leme de direção',
  'easy', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '44000000-0001-4000-8000-000000000006', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-sustentacao-arrasto-hipersustentadores'),
  'tv-sustentacao-arrasto-hipersustentadores', 'Sustentação, Arrasto e Hipersustentadores',
  'Na curva polar de arrasto, a velocidade de máxima razão Sustentação/Arrasto (L/D_máx) ocorre exatamente quando:',
  'O arrasto induzido é igual ao arrasto parasita (arrasto total mínimo)',
  'O arrasto parasita é zero',
  'A aeronave atinge a velocidade máxima de mergulho (Vne)',
  'Os flapes estão totalmente estendidos em potência máxima',
  'hard', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '44000000-0001-4000-8000-000000000007', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-estol-parafuso-fator-carga'),
  'tv-estol-parafuso-fator-carga', 'Estol, Parafuso e Fator de Carga',
  'Um avião entra em estol exclusivamente quando:',
  'A potência do motor cai abaixo de 50% da máxima',
  'O ângulo de ataque crítico da asa é ultrapassado',
  'O nariz da aeronave fica acima da linha do horizonte',
  'A velocidade no solo (GS) cai abaixo de 60 kt',
  'easy', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '44000000-0001-4000-8000-000000000008', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-estol-parafuso-fator-carga'),
  'tv-estol-parafuso-fator-carga', 'Estol, Parafuso e Fator de Carga',
  'Em voo nivelado, a velocidade de estol (Vs) de um avião é 60 kt. Em curva nivelada coordenada com 60° de inclinação (n = 2,0 G), qual será aproximadamente a nova velocidade de estol?',
  '60 kt',
  '72 kt',
  '85 kt',
  '120 kt',
  'medium', 'Banco Didático PPA / IS 00-003H', TRUE
),
(
  '44000000-0001-4000-8000-000000000009', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-estol-parafuso-fator-carga'),
  'tv-estol-parafuso-fator-carga', 'Estol, Parafuso e Fator de Carga',
  'Qual condição operacional propicia a entrada inadvertida em parafuso durante a curva da perna base para a final?',
  'Curva aberta com excesso de velocidade e pouco leme',
  'Curva derrapada (excesso de leme para dentro da curva) combinada com baixa velocidade e alto ângulo de ataque',
  'Voo nivelado em cruzeiro com CG ligeiramente à frente',
  'Descida com velocidade de manobra (Va) e asas niveladas',
  'medium', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '44000000-0001-4000-8000-000000000010', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-estabilidade-comandos-cg'),
  'tv-estabilidade-comandos-cg', 'Estabilidade, Eixos e Comandos',
  'Os movimentos de arfagem, rolamento e guinada ocorrem respectivamente em torno dos eixos:',
  'Longitudinal, lateral e vertical',
  'Vertical, longitudinal e lateral',
  'Lateral, longitudinal e vertical',
  'Lateral, vertical e longitudinal',
  'easy', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '44000000-0001-4000-8000-000000000011', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-estabilidade-comandos-cg'),
  'tv-estabilidade-comandos-cg', 'Estabilidade, Eixos e Comandos',
  'Qual o objetivo construtivo do ângulo de diedro positivo nas asas de uma aeronave?',
  'Aumentar a estabilidade direcional no eixo vertical',
  'Promover estabilidade lateral (tende a nivelar as asas durante uma glissada)',
  'Reduzir a velocidade máxima de manobra',
  'Eliminar a necessidade de profundor no pouso',
  'medium', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '44000000-0001-4000-8000-000000000012', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-estabilidade-comandos-cg'),
  'tv-estabilidade-comandos-cg', 'Estabilidade, Eixos e Comandos',
  'Ao iniciar uma curva à direita apenas com os ailerons, o nariz da aeronave tende inicialmente a guinar para a esquerda (guinada adversa). Esse fenômeno ocorre porque:',
  'O aileron que desce na asa esquerda gera mais sustentação e, consequentemente, maior arrasto induzido que a asa direita',
  'O leme de direção se move automaticamente para a esquerda',
  'O motor gira no sentido anti-horário reduzindo a sustentação direita',
  'A asa direita entra em estol de ponta de asa imediatamente',
  'hard', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '44000000-0001-4000-8000-000000000013', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-desempenho-pb-mach'),
  'tv-desempenho-pb-mach', 'Desempenho e Peso e Balanceamento',
  'Logo após a decolagem, existindo um obstáculo elevado no prolongamento da pista, qual velocidade o piloto deve manter para obter o maior ganho de altitude por distância horizontal percorrida?',
  'Vy (melhor razão de subida)',
  'Vx (melhor ângulo de subida)',
  'Vne (velocidade nunca exceder)',
  'Va (velocidade de manobra)',
  'medium', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '44000000-0001-4000-8000-000000000014', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-desempenho-pb-mach'),
  'tv-desempenho-pb-mach', 'Desempenho e Peso e Balanceamento',
  'Uma aeronave tem massa total de 2.000 lb antes de carregar 100 lb no bagageiro (braço 120 in). Se o CG anterior estava a 80 in do datum, qual será o novo CG após embarcar a bagagem?',
  '80,0 in',
  '81,9 in',
  '84,5 in',
  '90,0 in',
  'hard', 'Banco Didático PPA / Peso e Balanceamento', TRUE
),
(
  '44000000-0001-4000-8000-000000000015', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-estabilidade-comandos-cg'),
  'tv-estabilidade-comandos-cg', 'Estabilidade, Eixos e Comandos',
  'Comparando um carregamento com CG próximo ao limite dianteiro versus próximo ao limite traseiro, um CG muito dianteiro provoca:',
  'Menor estabilidade longitudinal, comandos muito leves e menor velocidade de estol',
  'Maior estabilidade longitudinal, comandos mais pesados no profundor, maior velocidade de estol e maior distância de pouso',
  'Impossibilidade de recuperar um parafuso',
  'Redução do arrasto de compensação e maior alcance',
  'hard', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '44000000-0001-4000-8000-000000000016', 'TV',
  (SELECT id FROM public.lessons WHERE slug = 'tv-desempenho-pb-mach'),
  'tv-desempenho-pb-mach', 'Desempenho e Peso e Balanceamento',
  'A velocidade local do som na atmosfera (referência para o número Mach) depende diretamente de qual grandeza física do ar?',
  'Apenas da pressão estática',
  'Exclusivamente da temperatura do ar',
  'Apenas da umidade relativa',
  'Da área alar da aeronave',
  'medium', 'Banco Didático PPA / IS 00-003H', FALSE
),

-- ============================================================
-- CTA — 16 QUESTÕES (Fácil / Médio / Difícil)
-- ============================================================
(
  '55000000-0001-4000-8000-000000000001', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-aeronaves-estruturas-trem-pouso'),
  'cta-aeronaves-estruturas-trem-pouso', 'Aeronaves, Estruturas e Trem de Pouso',
  'Qual é a diferença fundamental entre aeróstatos e aeródinos?',
  'Aeróstatos são mais pesados que o ar; aeródinos são mais leves que o ar',
  'Aeróstatos sustentam-se pelo princípio de Arquimedes (mais leves que o ar); aeródinos sustentam-se por reações aerodinâmicas (mais pesados que o ar)',
  'Aeróstatos voam apenas com motores a reação; aeródinos apenas com motores a pistão',
  'Não existe diferença jurídica ou física no CBA',
  'easy', 'Banco Didático PPA / CBA & IS 00-003H', FALSE
),
(
  '55000000-0001-4000-8000-000000000002', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-aeronaves-estruturas-trem-pouso'),
  'cta-aeronaves-estruturas-trem-pouso', 'Aeronaves, Estruturas e Trem de Pouso',
  'Na construção aeronáutica metálica moderna, qual tipo de estrutura de fuselagem utiliza revestimento trabalhante aliado a cavernas, longarinas e reforçadores longitudinais (stringers)?',
  'Treliça tubular',
  'Monocoque pura',
  'Semimonocoque',
  'Cantilever de madeira simples',
  'easy', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '55000000-0001-4000-8000-000000000003', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-aeronaves-estruturas-trem-pouso'),
  'cta-aeronaves-estruturas-trem-pouso', 'Aeronaves, Estruturas e Trem de Pouso',
  'Uma asa que suporta todos os esforços estruturais internamente por meio de sua longarina sem o uso de montantes ou estais externos classifica-se como:',
  'Semicantilever',
  'Cantilever',
  'Biplana estaiada',
  'Parassita',
  'medium', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '55000000-0001-4000-8000-000000000004', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-motor-pistao-4tempos-helices'),
  'cta-motor-pistao-4tempos-helices', 'Motores a Pistão, Reação e Hélices',
  'Em um motor convencional a pistão de quatro tempos (ciclo Otto), quantas voltas o eixo de manivelas completa para realizar um ciclo completo e qual tempo produz trabalho útil?',
  '1 volta (360°); tempo de compressão',
  '2 voltas (720°); tempo de combustão/expansão (3º tempo)',
  '4 voltas (1440°); tempo de admissão',
  '2 voltas (720°); tempo de escapamento',
  'easy', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '55000000-0001-4000-8000-000000000005', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-motor-pistao-4tempos-helices'),
  'cta-motor-pistao-4tempos-helices', 'Motores a Pistão, Reação e Hélices',
  'Por que a pá de uma hélice apresenta torção geométrica da raiz até a ponta?',
  'Apenas para melhorar a estética e reduzir ruído no solo',
  'Porque a velocidade tangencial aumenta do cubo até a ponta, exigindo ângulos de passo menores na ponta para manter ângulo de ataque eficiente ao longo de toda a pá',
  'Para aumentar o recuo (slip) na ponta da pá',
  'Para inverter o sentido de tração em voo de cruzeiro',
  'hard', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '55000000-0001-4000-8000-000000000006', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-motor-pistao-4tempos-helices'),
  'cta-motor-pistao-4tempos-helices', 'Motores a Pistão, Reação e Hélices',
  'Qual motor aeronáutico utiliza uma turbina a gás acoplada a uma caixa de redução para acionar uma hélice, combinando alta potência com ótima eficiência em baixas e médias velocidades?',
  'Turbojato puro',
  'Turboélice',
  'Estatojato (Ramjet)',
  'Motor radial a pistão',
  'easy', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '55000000-0001-4000-8000-000000000007', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-motor-pistao-4tempos-helices'),
  'cta-motor-pistao-4tempos-helices', 'Motores a Pistão, Reação e Hélices',
  'Em aeronave equipada com hélice de velocidade constante (passo variável), qual instrumento indica diretamente a carga/pressão de trabalho selecionada pela manete de potência, enquanto a manete de passo controla a RPM?',
  'Indicador de Pressão de Admissão (Manifold Pressure — MAP)',
  'Variômetro',
  'Indicador de vácuo',
  'Amperímetro',
  'medium', 'Banco Didático PPA / IS 00-003H', FALSE
),
(
  '55000000-0001-4000-8000-000000000008', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-sistemas-combustivel-ignicao-lubrificacao'),
  'cta-sistemas-combustivel-ignicao-lubrificacao', 'Sistemas de Combustível, Ignição e Lubrificação',
  'Em caso de pane elétrica total (desligamento simultâneo da bateria e do alternador em voo), o que ocorre com o funcionamento de um motor aeronáutico convencional equipado com magnetos?',
  'O motor para imediatamente por falta de faísca nas velas',
  'O motor continua funcionando normalmente porque os magnetos são geradores mecânicos independentes do sistema elétrico da bateria',
  'Apenas um cilindro continua funcionando',
  'O passo da hélice trava em bandeira automaticamente',
  'easy', 'Banco Didático PPA / Sistemas (Comp. Didático)', FALSE
),
(
  '55000000-0001-4000-8000-000000000009', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-sistemas-combustivel-ignicao-lubrificacao'),
  'cta-sistemas-combustivel-ignicao-lubrificacao', 'Sistemas de Combustível, Ignição e Lubrificação',
  'Em voo de cruzeiro com motor a carburador e hélice de passo fixo, observa-se queda progressiva de RPM e leve aspereza do motor com umidade elevada e temperatura externa de +16 °C. Ao aplicar ar quente do carburador, o que normalmente acontece logo nos primeiros segundos?',
  'A RPM sobe instantaneamente sem qualquer oscilação',
  'A RPM cai inicialmente um pouco mais (ar quente menos denso e água do degelo) e em seguida sobe acima do valor anterior quando o gelo derrete',
  'O motor desliga em definitivo',
  'A pressão de óleo vai a zero',
  'hard', 'Banco Didático PPA / Sistemas (Comp. Didático)', FALSE
),
(
  '55000000-0001-4000-8000-000000000010', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-sistemas-combustivel-ignicao-lubrificacao'),
  'cta-sistemas-combustivel-ignicao-lubrificacao', 'Sistemas de Combustível, Ignição e Lubrificação',
  'Além de reduzir o atrito entre peças móveis, qual outra função crítica desempenha o óleo no sistema de lubrificação de motores aeronáuticos a pistão?',
  'Aumentar a octanagem da gasolina',
  'Refrigerar componentes internos do motor, vedar anéis e limpar impurezas',
  'Fornecer pressão estática ao altímetro',
  'Substituir o líquido de freios hidráulicos',
  'medium', 'Banco Didático PPA / Sistemas (Comp. Didático)', FALSE
),
(
  '55000000-0001-4000-8000-000000000011', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-sistemas-hidraulico-pneumatico-comandos'),
  'cta-sistemas-hidraulico-pneumatico-comandos', 'Sistemas Hidráulico, Vácuo, Arrefecimento e Pré-Voo',
  'Qual a finalidade operacional dos cowl flaps (flapes de capota) em motores refrigerados a ar?',
  'Controlar o ângulo de ataque da hélice em alta velocidade',
  'Regular a saída de ar de refrigeração do compartimento do motor (abertos na subida e fechados na descida para evitar resfriamento brusco)',
  'Atuar como freios aerodinâmicos durante o pouso',
  'Filtrar água do tanque de combustível antes da partida',
  'medium', 'Banco Didático PPA / Sistemas (Comp. Didático)', FALSE
),
(
  '55000000-0001-4000-8000-000000000012', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-sistemas-hidraulico-pneumatico-comandos'),
  'cta-sistemas-hidraulico-pneumatico-comandos', 'Sistemas Hidráulico, Vácuo, Arrefecimento e Pré-Voo',
  'Por que o piloto drena os pontos mais baixos dos tanques de combustível na inspeção pré-voo?',
  'Para aliviar o peso máximo de decolagem em 10%',
  'Porque a água, sendo mais densa que a gasolina de aviação (AVGAS), acumula-se no fundo dos tanques e pode causar apagamento do motor se aspirada',
  'Para aquecer os magnetos antes da partida',
  'Para pressurizar o sistema de freios hidráulicos',
  'easy', 'Banco Didático PPA / Sistemas (Comp. Didático)', FALSE
),
(
  '55000000-0001-4000-8000-000000000013', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-instrumentos-pitot-estatico-giroscopios'),
  'cta-instrumentos-pitot-estatico-giroscopios', 'Instrumentos Pitot-Estáticos, Giroscópios e Bússola',
  'Quais instrumentos de voo recebem exclusivamente a Pressão Estática para o seu funcionamento?',
  'Velocímetro, Altímetro e Bússola',
  'Altímetro e Variômetro (VSI)',
  'Velocímetro e Horizonte Artificial',
  'Giro Direcional e Turn Coordinator',
  'medium', 'Banco Didático PPA / Instrumentos', FALSE
),
(
  '55000000-0001-4000-8000-000000000014', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-instrumentos-pitot-estatico-giroscopios'),
  'cta-instrumentos-pitot-estatico-giroscopios', 'Instrumentos Pitot-Estáticos, Giroscópios e Bússola',
  'No mostrador do velocímetro (ASI), o arco branco delimita a faixa operacional de:',
  'Operação normal com flapes recolhidos',
  'Operação segura apenas em ar calmo (faixa de precaução)',
  'Operação com os flapes estendidos (entre Vso e Vfe)',
  'Velocidade nunca exceder (Vne)',
  'medium', 'Banco Didático PPA / Instrumentos', FALSE
),
(
  '55000000-0001-4000-8000-000000000015', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-instrumentos-pitot-estatico-giroscopios'),
  'cta-instrumentos-pitot-estatico-giroscopios', 'Instrumentos Pitot-Estáticos, Giroscópios e Bússola',
  'Se a tomada de pressão estática entupir completamente por gelo ou insetos durante uma subida, o que acontecerá com o altímetro, o variômetro e o velocímetro?',
  'Altímetro e variômetro congelam; o velocímetro passa a indicar uma velocidade MENOR que a real conforme a aeronave sobe',
  'Todos os três instrumentos passam a indicar zero imediatamente',
  'O altímetro continua subindo normalmente e o velocímetro marca o dobro',
  'Apenas o horizonte artificial falha',
  'hard', 'Banco Didático PPA / Instrumentos', FALSE
),
(
  '55000000-0001-4000-8000-000000000016', 'CTA',
  (SELECT id FROM public.lessons WHERE slug = 'cta-instrumentos-pitot-estatico-giroscopios'),
  'cta-instrumentos-pitot-estatico-giroscopios', 'Instrumentos Pitot-Estáticos, Giroscópios e Bússola',
  'Em aeronaves leves convencionais, por que o indicador de curva e inclinação (Turn Coordinator) costuma ser alimentado eletricamente enquanto o Horizonte Artificial e o Giro Direcional usam bomba de vácuo?',
  'Porque giroscópios elétricos não possuem rigidez no espaço',
  'Para garantir redundância parcial de instrumentos caso ocorra falha na bomba de vácuo (ou vice-versa)',
  'Porque o Turn Coordinator mede pressão dinâmica do Tubo de Pitot',
  'Para evitar o uso de bússola magnética a bordo',
  'medium', 'Banco Didático PPA / Instrumentos', FALSE
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- GABARITOS PROTEGIDOS (NAV + TV + CTA)
-- ============================================================
INSERT INTO public.question_answer_keys (question_id, correct_option, explanation, option_explanations, step_by_step_solution)
VALUES
-- NAV KEYS
(
  '33000000-0001-4000-8000-000000000001', 'B',
  'Entre 19° 15'' S e 22° 45'' S no mesmo meridiano: ΔLat = 22° 45'' - 19° 15'' = 3° 30'' = (3 × 60) + 30 = 210 minutos = 210 NM.',
  '{"A":"Incorreta: 180 NM equivale a exatamente 3° 00''.","B":"Correta: 3° 30'' = 210'' = 210 NM.","C":"Incorreta: erro de soma nos minutos de arco.","D":"Incorreta: somou erroneamente ou errou a conversão de graus."}'::jsonb,
  '{"formula":"ΔLat = |Lat2 - Lat1| | Distância (NM) = ΔLat em minutos","units":"graus, minutos de arco e NM","substitution":"22°45'' - 19°15'' = 3°30'' = 3×60 + 30 = 210''","result":"210 NM","verification":"Cada 1° = 60 NM -> 3,5° × 60 = 210 NM."}'::jsonb
),
(
  '33000000-0001-4000-8000-000000000002', 'B',
  '360° ÷ 24h = 15°/hora. Como 1h = 60 min, 60 min ÷ 15° = 4 minutos por grau de longitude.',
  '{"A":"Incorreta: 1° equivale a 4 minutos, não 1 minuto.","B":"Correta: 15° = 1 hora e 1° = 4 minutos de tempo.","C":"Incorreta: valores trocados.","D":"Incorreta: 1'' (minuto de arco) equivale a 4 segundos, não 1° = 60 seg."}'::jsonb, NULL
),
(
  '33000000-0001-4000-8000-000000000003', 'B',
  'Decolagem: 15:20 (-3) -> UTC = 15:20 + 3h = 18:20Z. Pouso UTC = 18:20Z + 3h15 = 21:35Z. Em Manaus (-4): HLE = 21:35 - 4h = 17:35 HLE.',
  '{"A":"Incorreta: esqueceu de somar as 3h15 de voo no cálculo UTC.","B":"Correta: 21:35 UTC e 17:35 HLE em Manaus (-4).","C":"Incorreta: usou fuso -3 no destino em vez de -4.","D":"Incorreta: erro na conversão inicial para UTC."}'::jsonb,
  '{"formula":"UTC = HLE_Oeste + |Fuso| | HLE_dest = UTC - |Fuso_dest|","units":"HH:mm","substitution":"Decolagem = 15:20 + 03:00 = 18:20Z | + 03:15 voo = 21:35Z | - 04:00 = 17:35 HLE","result":"21:35 UTC e 17:35 HLE","verification":"Voando para Oeste ganha-se 1h de fuso: 15:20 + 3h15 - 1h = 17:35."}'::jsonb
),
(
  '33000000-0001-4000-8000-000000000004', 'B',
  'Na escala 1:1.000.000, 1 cm = 10 km. Logo 12,5 cm = 125 km. Em NM: 125 ÷ 1,852 ≈ 67,5 NM.',
  '{"A":"Incorreta: erro de casa decimal (10x menor).","B":"Correta: 12,5 × 10 km = 125 km; 125 ÷ 1,852 ≈ 67,5 NM.","C":"Incorreta: corresponderia à escala 1:2.000.000.","D":"Incorreta: corresponderia à escala 1:500.000."}'::jsonb,
  '{"formula":"D_real = d_carta × Fator | NM = km ÷ 1,852","units":"cm, km e NM","substitution":"12,5 cm × 1.000.000 = 12.500.000 cm = 125 km | 125 ÷ 1,852 = 67,49 NM","result":"125 km (67,5 NM)","verification":"Na WAC 1:1.000.000, cada cm ≈ 5,4 NM -> 12,5 × 5,4 = 67,5 NM."}'::jsonb
),
(
  '33000000-0001-4000-8000-000000000005', 'B',
  'A ortodromia é o caminho mais curto (arco de círculo máximo, com variação de rumo); a loxodromia mantém ângulo constante com os meridianos.',
  '{"A":"Incorreta: inverteu os dois conceitos.","B":"Correta: definição exata de ortodromia e loxodromia.","C":"Incorreta: em Mercator a reta é a loxodromia, não a ortodromia (exceto Equador/meridianos).","D":"Incorreta: paralelos fora do Equador são círculos menores (loxodromias, não ortodromias)."}'::jsonb, NULL
),
(
  '33000000-0001-4000-8000-000000000006', 'C',
  'Regra de conversão Verdadeiro -> Magnético: Dmg W soma (+). RM = RV + Dmg(W) = 085° + 21° = 106°.',
  '{"A":"Incorreta: subtraiu Dmg W em vez de somar.","B":"Incorreta: ignorou a declinação magnética.","C":"Correta: 085° + 21°(W) = 106°.","D":"Incorreta: erro de 180° ou soma incorreta."}'::jsonb,
  '{"formula":"RM = RV + Dmg(W)","units":"graus","substitution":"085° + 21° = 106°","result":"RM = 106°","verification":"Conferindo: 106° - 21°(W) = 085° (RV)."}'::jsonb
),
(
  '33000000-0001-4000-8000-000000000007', 'B',
  'PM = PV + Dmg(W) = 352° + 18° = 370° -> 010°. PB = PM - Db(E) = 010° - 4° = 006°.',
  '{"A":"Incorreta: subtraiu Dmg W e somou Db E (sinais invertidos).","B":"Correta: PM = 352+18 = 010°; PB = 010-4 = 006°.","C":"Incorreta: somou Db E em vez de subtrair.","D":"Incorreta: subtraiu Dmg W."}'::jsonb,
  '{"formula":"PM = PV + Dmg(W) | PB = PM - Db(E)","units":"graus (módulo 360°)","substitution":"PM = 352° + 18° = 370° = 010° | PB = 010° - 4° = 006°","result":"PM = 010°, PB = 006°","verification":"W soma, E subtrai ao ir de V -> M -> B."}'::jsonb
),
(
  '33000000-0001-4000-8000-000000000008', 'C',
  'Calor + elevação alta + pressão baixa reduzem drasticamente a densidade do ar (elevam a DA), reduzindo potência do motor, tração da hélice e sustentação.',
  '{"A":"Incorreta: alta temperatura e baixa pressão aumentam a DA e alongam a decolagem.","B":"Incorreta: há forte degradação de desempenho.","C":"Correta: alta DA piora corrida de decolagem e razão de subida.","D":"Incorreta: DA depende de pressão (QNH/elevação), temperatura e umidade."}'::jsonb, NULL
),
(
  '33000000-0001-4000-8000-000000000009', 'B',
  'PA = 1.500 + (1013,2 - 1003,2)×30 = 1.800 ft. T_ISA(1.800 ft) = 15 - 2×1,8 = 11,4 °C. DA ≈ 1.800 + 120×(28 - 11,4) = 1.800 + 1.992 = 3.792 ft.',
  '{"A":"Incorreta: subtraiu a correção de pressão em vez de somar (QNH < 1013,2 aumenta PA).","B":"Correta: PA = 1.800 ft e DA ≈ 3.792 ft.","C":"Incorreta: desconsiderou o efeito da temperatura na DA.","D":"Incorreta: erro aritmético no fator 30 ft/hPa."}'::jsonb,
  '{"formula":"PA = Elev + (1013,2 - QNH)×30 | T_ISA = 15 - 2×(PA/1000) | DA ≈ PA + 120×(OAT - T_ISA)","units":"ft, hPa e °C","substitution":"PA = 1500 + 10×30 = 1800 ft | T_ISA = 15 - 3,6 = 11,4 °C | DA = 1800 + 120×(28 - 11,4) = 3792 ft","result":"PA = 1.800 ft; DA ≈ 3.792 ft","verification":"QNH baixo + calor forte (+16,6 °C acima da ISA) elevam a DA quase 2.000 ft acima da PA."}'::jsonb
),
(
  '33000000-0001-4000-8000-000000000010', 'B',
  'T = D ÷ V = 180 ÷ 120 = 1,5 horas = 1h 30min.',
  '{"A":"Incorreta: 1h 15min a 120 kt percorreria 150 NM.","B":"Correta: 180 ÷ 120 = 1,5h = 1h 30min.","C":"Incorreta: 1h 45min percorreria 210 NM.","D":"Incorreta: 2h percorreria 240 NM."}'::jsonb,
  '{"formula":"T = D ÷ GS | Min = (T_dec - Int) × 60","units":"NM, kt, h/min","substitution":"T = 180 ÷ 120 = 1,5 h -> 0,5 × 60 = 30 min","result":"1h 30min","verification":"120 NM na 1ª hora + 60 NM em meia hora = 180 NM."}'::jsonb
),
(
  '33000000-0001-4000-8000-000000000011', 'A',
  'Autonomia = 150 ÷ 40 = 3,75 h = 3h 45min. Consumo em 1h 45min (1,75 h) = 40 × 1,75 = 70 litros.',
  '{"A":"Correta: autonomia de 3h 45min e consumo de 70 L.","B":"Incorreta: 3,75h equivale a 3h45min (0,75×60=45), não 3h30min.","C":"Incorreta: 160 L daria 4h00min.","D":"Incorreta: 85 L equivaleria a 2h07min de consumo."}'::jsonb,
  '{"formula":"Autonomia = Comb_util ÷ Consumo | Gasto = Consumo × Tempo_h","units":"litros, L/h, horas","substitution":"Aut = 150 ÷ 40 = 3,75 h (3h 45min) | Gasto = 40 × 1,75 = 70 L","result":"3h 45min e 70 litros","verification":"1h = 40L + 45min (3/4 h) = 30L -> 70L."}'::jsonb
),
(
  '33000000-0001-4000-8000-000000000012', 'B',
  'O vento sopra DE 270° (da esquerda da rota 360°), empurrando a aeronave para a direita (Leste). Para anular a deriva, o piloto aproa CONTRA o vento, aplicando ACD negativo para a esquerda (< 360°).',
  '{"A":"Incorreta: aproar para a direita somaria com o vento, aumentando o desvio para Leste.","B":"Correta: aproa-se contra o vento (para a esquerda / Oeste).","C":"Incorreta: vento de 270° em rota 360° é vento de través puro pela esquerda (90°).","D":"Incorreta: potência altera velocidade, não corrige deriva lateral."}'::jsonb, NULL
),
(
  '33000000-0001-4000-8000-000000000013', 'B',
  'GS = 45 NM ÷ (25/60 h) = (45 × 60) ÷ 25 = 108 kt. Tempo total = 135 ÷ 108 = 1,25 h = 1h 15min.',
  '{"A":"Incorreta: 90 kt levaria 30 min para percorrer 45 NM.","B":"Correta: GS = 108 kt e tempo total = 1h 15min.","C":"Incorreta: cálculo impreciso.","D":"Incorreta: 45 NM em 25 min é mais rápido que 100 kt."}'::jsonb,
  '{"formula":"GS = D_parcial ÷ (min/60) | T_total = D_total ÷ GS","units":"NM, min, kt","substitution":"GS = (45 × 60) ÷ 25 = 108 kt | T = 135 ÷ 108 = 1,25 h = 1h 15min","result":"GS = 108 kt; Tempo total = 1h 15min","verification":"135 NM = 3 × 45 NM -> 3 × 25 min = 75 min = 1h 15min!"}'::jsonb
),
(
  '33000000-0001-4000-8000-000000000014', 'C',
  'D_PC = (D_total × GS_retorno) ÷ (GS_ida + GS_retorno) = (240 × 140) ÷ (100 + 140) = 33.600 ÷ 240 = 140 NM.',
  '{"A":"Incorreta: usou GS_ida no numerador em vez de GS_retorno.","B":"Incorreta: 120 NM seria o ponto médio apenas se não houvesse vento (GS_ida = GS_retorno).","C":"Correta: (240 × 140) ÷ 240 = 140 NM.","D":"Incorreta: valor fora da proporção."}'::jsonb,
  '{"formula":"D_PC = (D × GS_ret) ÷ (GS_ida + GS_ret)","units":"NM e kt","substitution":"D_PC = (240 × 140) ÷ (100 + 140) = 33.600 ÷ 240 = 140 NM","result":"140 NM da origem","verification":"Faltam 100 NM para o destino: seguir leva 100/100 = 1h; voltar leva 140/140 = 1h. Tempos iguais!"}'::jsonb
),
(
  '33000000-0001-4000-8000-000000000015', 'B',
  'D_PNR = (A × GS_ida × GS_retorno) ÷ (GS_ida + GS_retorno) = (4 × 150 × 100) ÷ (150 + 100) = 60.000 ÷ 250 = 240 NM.',
  '{"A":"Incorreta: 200 NM consumiria apenas 3,33 h ida+volta.","B":"Correta: D_PNR = 240 NM.","C":"Incorreta: dividiu incorretamente ou ignorou GS_retorno.","D":"Incorreta: em 300 NM gastaria 2h ida + 3h volta = 5h (> 4h disponíveis)."}'::jsonb,
  '{"formula":"D_PNR = (A × GS_ida × GS_ret) ÷ (GS_ida + GS_ret)","units":"NM, kt e horas","substitution":"(4 × 150 × 100) ÷ (150 + 100) = 60.000 ÷ 250 = 240 NM","result":"240 NM","verification":"Ida: 240/150 = 1,6h; Volta: 240/100 = 2,4h; Total = 1,6 + 2,4 = 4,0h exatos!"}'::jsonb
),
(
  '33000000-0001-4000-8000-000000000016', 'B',
  'O VOR opera na faixa VHF (linha de visada, livre de estática) e emite 360 radiais magnéticas que SAEM (FROM) da estação.',
  '{"A":"Incorreta: quem opera em LF/MF e sofre estática é o NDB/ADF.","B":"Correta: VHF linha de visada com radiais magnéticas saindo da estação.","C":"Incorreta: o VOR é independente da proa da aeronave (indica posição em relação às radiais).","D":"Incorreta: distância é fornecida pelo DME."}'::jsonb, NULL
),

-- TV KEYS
(
  '44000000-0001-4000-8000-000000000001', 'C',
  'Pela equação de Bernoulli (P_estática + P_dinâmica = cte), o aumento da velocidade do escoamento no extradorso reduz a pressão estática local, gerando sucção para cima.',
  '{"A":"Incorreta: se a velocidade aumenta, a pressão estática diminui.","B":"Incorreta: o ar acelera no extradorso devido ao efeito Venturi/continuidade.","C":"Correta: maior velocidade implica menor pressão estática no extradorso.","D":"Incorreta: a diferença de pressão entre intradorso e extradorso é a base da sustentação."}'::jsonb, NULL
),
(
  '44000000-0001-4000-8000-000000000002', 'C',
  'Ângulo de ataque (AoA) é o ângulo aerodinâmico formado entre a linha da corda do perfil e a direção do vento relativo.',
  '{"A":"Incorreta: esse é o ângulo de incidência (fixo de construção).","B":"Incorreta: esse é o ângulo de atitude / arfagem.","C":"Correta: corda vs vento relativo define o ângulo de ataque.","D":"Incorreta: descreve o diedro."}'::jsonb, NULL
),
(
  '44000000-0001-4000-8000-000000000003', 'B',
  'O arrasto parasita cresce com V² (2² = 4×) e o arrasto induzido varia inversamente com V² (1/2² = 1/4).',
  '{"A":"Incorreta: a relação é quadrática, não linear.","B":"Correta: Dp quadruplica e Di cai a um quarto.","C":"Incorreta: relações invertidas entre Dp e Di.","D":"Incorreta: ambos variam fortemente com a velocidade."}'::jsonb,
  '{"formula":"Dp ∝ V² | Di ∝ 1 / V²","units":"Proporcionalidade","substitution":"V -> 2V: Dp -> 2² = 4× | Di -> 1/2² = 1/4","result":"Parasita 4×; Induzido 1/4","verification":"Em alta velocidade o arrasto parasita domina; em baixa velocidade predomina o induzido."}'::jsonb
),
(
  '44000000-0001-4000-8000-000000000004', 'B',
  'Próximo ao solo (< 1 envergadura), a superfície bloqueia os vórtices de ponta de asa e reduz o downwash, diminuindo o arrasto induzido.',
  '{"A":"Incorreta: o efeito solo REDUZ o arrasto induzido.","B":"Correta: menos vórtices -> menor arrasto induzido e maior sustentação aparente.","C":"Incorreta: o arrasto parasita continua atuando normalmente.","D":"Incorreta: não há inversão de comandos."}'::jsonb, NULL
),
(
  '44000000-0001-4000-8000-000000000005', 'C',
  'Slats e slots no bordo de ataque reenergizam a camada limite no extradorso, retardando o descolamento do fluxo e aumentando o ângulo de ataque crítico.',
  '{"A":"Incorreta: spoiler destrói sustentação e aumenta arrasto.","B":"Incorreta: compensador alivia pressão nos comandos.","C":"Correta: slat/slot permite atingir maiores ângulos de ataque antes do estol.","D":"Incorreta: leme controla guinada."}'::jsonb, NULL
),
(
  '44000000-0001-4000-8000-000000000006', 'A',
  'O ponto de mínimo arrasto total (e máxima eficiência L/D) situa-se exatamente no cruzamento das curvas onde Arrasto Induzido = Arrasto Parasita.',
  '{"A":"Correta: Di = Dp define o ponto de menor arrasto total (melhor planeio).","B":"Incorreta: o arrasto parasita nunca é nulo com a aeronave em movimento.","C":"Incorreta: próximo à Vne o arrasto parasita é altíssimo.","D":"Incorreta: flapes aumentam bastante o arrasto parasita."}'::jsonb, NULL
),
(
  '44000000-0001-4000-8000-000000000007', 'B',
  'O estol é o descolamento severo da camada limite causado exclusivamente por exceder o ângulo de ataque crítico do aerofólio, em qualquer atitude ou velocidade.',
  '{"A":"Incorreta: o avião plana normalmente sem motor sem estolar.","B":"Correta: apenas o excesso de ângulo de ataque crítico provoca o estol.","C":"Incorreta: é possível estolar com o nariz abaixo do horizonte (ex.: curva fechada ou recuperando mergulho).","D":"Incorreta: o estol depende do vento relativo aerodinâmico e AoA, não da GS."}'::jsonb, NULL
),
(
  '44000000-0001-4000-8000-000000000008', 'C',
  'A 60° de inclinação nivelada, n = 1/cos(60°) = 2,0 G. A velocidade de estol torna-se Vs_curva = 60 × √2 ≈ 60 × 1,414 = 84,85 kt (≈ 85 kt).',
  '{"A":"Incorreta: 60 kt é a Vs com asas niveladas (1 G).","B":"Incorreta: 72 kt corresponderia a cerca de 45° de inclinação (n ≈ 1,41).","C":"Correta: 60 × √2 ≈ 85 kt.","D":"Incorreta: Vs multiplica por √n (1,414), não por n (2)."}'::jsonb,
  '{"formula":"n = 1 / cos(φ) | Vs_curva = Vs × √n","units":"graus, G e kt","substitution":"n = 1/0,5 = 2,0 G | Vs_curva = 60 × √2 ≈ 60 × 1,414 = 84,85 kt","result":"≈ 85 kt","verification":"Aumento de 41,4% sobre 60 kt -> 60 + 24,8 = 84,8 kt."}'::jsonb
),
(
  '44000000-0001-4000-8000-000000000009', 'B',
  'O parafuso ocorre por estol assimétrico: numa curva derrapada (excesso de leme para dentro) em baixa velocidade, a asa interna estola antes da externa, iniciando autorrotação.',
  '{"A":"Incorreta: velocidade alta mantém margem ampla abaixo do ângulo crítico.","B":"Correta: curva derrapada + baixa velocidade + alto AoA é o cenário clássico de parafuso.","C":"Incorreta: CG dianteiro aumenta a estabilidade e voo nivelado em cruzeiro está longe do estol.","D":"Incorreta: asas niveladas e velocidade Va não induzem estol assimétrico."}'::jsonb, NULL
),
(
  '44000000-0001-4000-8000-000000000010', 'C',
  'Arfagem ocorre no eixo Lateral (transversal); Rolamento no eixo Longitudinal; Guinada no eixo Vertical.',
  '{"A":"Incorreta: arfagem não ocorre no eixo longitudinal.","B":"Incorreta: eixos trocados.","C":"Correta: Lateral (arfagem), Longitudinal (rolamento), Vertical (guinada).","D":"Incorreta: rolamento e guinada invertidos."}'::jsonb, NULL
),
(
  '44000000-0001-4000-8000-000000000011', 'B',
  'O diedro positivo faz com que, ao escorregar (glissar) para o lado da asa baixa, essa asa receba maior ângulo de ataque relativo e gere mais sustentação, nivelando a aeronave.',
  '{"A":"Incorreta: estabilidade direcional é função do estabilizador vertical.","B":"Correta: diedro positivo é o principal recurso para estabilidade lateral.","C":"Incorreta: não tem relação com redução da Va.","D":"Incorreta: profundor continua essencial em todas as fases."}'::jsonb, NULL
),
(
  '44000000-0001-4000-8000-000000000012', 'A',
  'Ao comandar curva à direita, o aileron esquerdo desce aumentando a curvatura e a sustentação dessa asa, o que gera mais arrasto induzido à esquerda e puxa o nariz para a esquerda.',
  '{"A":"Correta: explica a origem física da guinada adversa (corrigida com o leme).","B":"Incorreta: o leme não se move sozinho para o lado oposto.","C":"Incorreta: o efeito descrito é do torque/P-factor, não da guinada adversa dos ailerons.","D":"Incorreta: a asa não estola pelo comando suave de aileron em cruzeiro."}'::jsonb, NULL
),
(
  '44000000-0001-4000-8000-000000000013', 'B',
  'Vx fornece o maior ângulo de subida (maior ganho de altura por distância horizontal), sendo a velocidade correta para livrar obstáculos após a decolagem.',
  '{"A":"Incorreta: Vy dá maior ganho por TEMPO (pés/min), não por distância.","B":"Correta: Vx = melhor ângulo de subida.","C":"Incorreta: Vne é limite estrutural máximo.","D":"Incorreta: Va é velocidade máxima de manobra."}'::jsonb, NULL
),
(
  '44000000-0001-4000-8000-000000000014', 'B',
  'Momento inicial = 2.000 × 80 = 160.000 lb·in. Momento da bagagem = 100 × 120 = 12.000 lb·in. Novo CG = (160.000 + 12.000) ÷ (2.000 + 100) = 172.000 ÷ 2.100 ≈ 81,90 in.',
  '{"A":"Incorreta: ignorou a adição da bagagem atrás do CG.","B":"Correta: 172.000 ÷ 2.100 ≈ 81,9 in.","C":"Incorreta: erro de ponderação.","D":"Incorreta: média aritmética simples sem considerar os pesos diferentes."}'::jsonb,
  '{"formula":"CG_novo = (M_inicial + M_bagagem) ÷ (P_inicial + P_bagagem)","units":"lb e polegadas (in)","substitution":"M = 2000×80 + 100×120 = 160.000 + 12.000 = 172.000 lb·in | P = 2100 lb | CG = 172.000 ÷ 2100 = 81,90 in","result":"81,9 in","verification":"Bagagem leve (100 lb) bem atrás (120 in) desloca o CG ligeiramente para trás (+1,9 in)."}'::jsonb
),
(
  '44000000-0001-4000-8000-000000000015', 'B',
  'CG dianteiro aumenta a estabilidade longitudinal, porém exige maior força descendente da cauda (aumentando peso aparente, velocidade de estol, corrida de pouso e esforço no manche).',
  '{"A":"Incorreta: essas são características de CG traseiro.","B":"Correta: resume exatamente os efeitos operacionais de um CG muito dianteiro.","C":"Incorreta: dificuldade de recuperação de parafuso ocorre com CG muito TRASEIRO.","D":"Incorreta: mais força de cauda aumenta o arrasto de compensação e reduz o alcance."}'::jsonb, NULL
),
(
  '44000000-0001-4000-8000-000000000016', 'B',
  'Nos gases ideais, a velocidade do som depende exclusivamente da temperatura absoluta (a = √(γRT)). Por isso cai à medida que subimos na troposfera.',
  '{"A":"Incorreta: pressão estática e densidade variam juntas mantendo razão constante na fórmula da velocidade do som para mesma temperatura.","B":"Correta: depende somente da temperatura do ar.","C":"Incorreta: umidade tem efeito secundário desprezível no escopo PPA.","D":"Incorreta: é propriedade do meio fluido, não da asa."}'::jsonb, NULL
),

-- CTA KEYS
(
  '55000000-0001-4000-8000-000000000001', 'B',
  'Aeróstatos (balões, dirigíveis) são mais leves que o ar e flutuam pelo empuxo de Arquimedes; aeródinos (aviões, helicópteros, planadores) sustentam-se por reações aerodinâmicas.',
  '{"A":"Incorreta: definições invertidas.","B":"Correta: distinção clássica adotada na aviação e no CBA.","C":"Incorreta: tipo de motor não define a classificação.","D":"Incorreta: há clara distinção física e legal."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000002', 'C',
  'A estrutura semimonocoque combina revestimento trabalhante, cavernas e longarinas/reforçadores (stringers), oferecendo alta resistência com menor peso.',
  '{"A":"Incorreta: treliça tubular usa tubos soldados e tela/chapas não estruturais.","B":"Incorreta: monocoque pura NÃO possui longarinas nem stringers.","C":"Correta: revestimento + cavernas + longarinas/stringers = semimonocoque.","D":"Incorreta: classificação inexistente para fuselagem metálica moderna."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000003', 'B',
  'Asas cantilever não possuem suportes externos (montantes/estais), absorvendo toda flexão e torção em sua estrutura interna (longarina e revestimento).',
  '{"A":"Incorreta: semicantilever possui montantes/estais externos.","B":"Correta: cantilever = autossustentada sem suportes externos.","C":"Incorreta: biplana estaiada usa cabos/montantes externos.","D":"Incorreta: asa parasita é um tipo de montagem em relação à fuselagem."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000004', 'B',
  'Nos motores 4 tempos (admissão, compressão, combustão/expansão e escapamento), o virabrequim gira 2 voltas (720°) e somente o 3º tempo (combustão) gera trabalho.',
  '{"A":"Incorreta: 1 volta ocorre em motores 2 tempos.","B":"Correta: 2 voltas completas (720°) e trabalho apenas na combustão/expansão.","C":"Incorreta: não são 4 voltas.","D":"Incorreta: escapamento apenas expele os gases queimados."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000005', 'B',
  'Como a ponta da pá percorre uma circunferência muito maior que a raiz na mesma rotação, sua velocidade tangencial é maior; reduzir o ângulo de passo para a ponta mantém o ângulo de ataque uniforme.',
  '{"A":"Incorreta: a função é puramente aerodinâmica de eficiência.","B":"Correta: compensa o aumento da velocidade tangencial do cubo até a ponta.","C":"Incorreta: o objetivo é maximizar eficiência e não aumentar recuo.","D":"Incorreta: reverso é feito girando a pá inteira para ângulo negativo."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000006', 'B',
  'O turboélice usa turbina a gás para gerar torque que aciona uma hélice através de caixa de redução, sendo muito eficiente em rotas regionais de baixa/média velocidade.',
  '{"A":"Incorreta: turbojato gera empuxo direto pelo jato de escapamento sem hélice.","B":"Correta: turbina acionando hélice via caixa de redução.","C":"Incorreta: ramjet não possui partes rotativas nem hélice e só funciona em alta velocidade.","D":"Incorreta: motor radial é alternativo a pistão, não a turbina."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000007', 'A',
  'Em hélices de velocidade constante, a RPM fica estabilizada pelo governador (manete da hélice), enquanto o piloto monitora a potência aplicada pelo Indicador de Pressão de Admissão (MAP).',
  '{"A":"Correta: MAP mede a pressão no coletor de admissão e reflete a carga do motor.","B":"Incorreta: variômetro mede razão de subida/descida.","C":"Incorreta: vácuo alimenta giroscópios.","D":"Incorreta: amperímetro monitora o sistema elétrico."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000008', 'B',
  'A ignição aeronáutica utiliza dois magnetos acionados mecanicamente pelo motor, totalmente independentes da bateria ou do alternador da aeronave.',
  '{"A":"Incorreta: o sistema de magnetos é autônomo em relação à bateria.","B":"Correta: o motor continua funcionando normalmente mesmo sem bateria/alternador.","C":"Incorreta: todos os cilindros continuam recebendo centelha dos magnetos.","D":"Incorreta: não há embandeiramento por pane elétrica."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000009', 'B',
  'Ao aplicar ar quente, o ar admitido é menos denso (reduzindo inicialmente ainda mais a RPM) e a água do gelo derretido entra na mistura; assim que o gelo se desfaz, a RPM sobe acima da inicial.',
  '{"A":"Incorreta: inicialmente ocorre uma queda adicional transitória.","B":"Correta: comportamento clássico esperado ao derreter gelo no carburador.","C":"Incorreta: manter o ar quente evita justamente o apagamento por bloqueio de gelo.","D":"Incorreta: pressão de óleo não se relaciona ao ar quente do carburador."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000010', 'B',
  'Nos motores aeronáuticos a pistão, o óleo lubrifica, ajuda a refrigerar partes internas (pistões/mancais), veda folgas nos anéis e transporta partículas para o filtro.',
  '{"A":"Incorreta: óleo não se mistura para alterar octanagem em motores 4T.","B":"Correta: refrigeração, vedação e limpeza são funções essenciais além da lubrificação.","C":"Incorreta: altímetro usa ar estático.","D":"Incorreta: sistemas separados com fluidos distintos."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000011', 'B',
  'Os cowl flaps abrem na subida (alta potência e baixa velocidade) para aumentar o fluxo de ar pelos cilindros, e fecham na descida (baixa potência e alta velocidade) para evitar choque térmico.',
  '{"A":"Incorreta: atuam na refrigeração do motor, não na hélice.","B":"Correta: controlam o fluxo de ar de arrefecimento do motor.","C":"Incorreta: freios aerodinâmicos são speedbrakes/spoilers.","D":"Incorreta: não têm relação com combustível."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000012', 'B',
  'Por ter densidade maior (~1,0) que a gasolina (~0,72), eventual água condensada acumula-se no fundo dos tanques e precisa ser drenada antes da partida.',
  '{"A":"Incorreta: drena-se apenas pequenas amostras até sair combustível puro.","B":"Correta: água decanta no fundo e pode apagar o motor se aspirada.","C":"Incorreta: não envolve magnetos.","D":"Incorreta: sistemas independentes."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000013', 'B',
  'Altímetro e Variômetro (VSI) recebem apenas Pressão Estática; o Velocímetro recebe Pressão Total (Pitot) + Pressão Estática.',
  '{"A":"Incorreta: velocímetro também usa Pitot e bússola é magnética.","B":"Correta: somente Altímetro e Variômetro operam exclusivamente com pressão estática.","C":"Incorreta: horizonte é giroscópico.","D":"Incorreta: ambos são giroscópicos."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000014', 'C',
  'No velocímetro: Arco Branco = operação com flapes (Vso a Vfe); Arco Verde = operação normal; Arco Amarelo = precaução (ar calmo); Linha Vermelha = Vne.',
  '{"A":"Incorreta: operação normal com flapes recolhidos é o Arco Verde.","B":"Incorreta: ar calmo / precaução é o Arco Amarelo.","C":"Correta: Arco Branco vai de Vso até Vfe.","D":"Incorreta: Vne é a linha radial vermelha."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000015', 'A',
  'Com a estática entupida na subida, a pressão interna fica congelada no valor da altitude do entupimento (maior que a estática externa): Altímetro e VSI congelam; no velocímetro (P_total - P_estática_alta), a indicação cai abaixo da real.',
  '{"A":"Correta: comportamento físico exato de falha por entupimento da tomada estática na subida.","B":"Incorreta: altímetro congela na altitude do entupimento, não zera.","C":"Incorreta: sem variação de pressão estática o altímetro não sobe.","D":"Incorreta: horizonte artificial é giroscópico (vácuo/elétrico), independente da linha estática."}'::jsonb, NULL
),
(
  '55000000-0001-4000-8000-000000000016', 'B',
  'Misturar fontes de alimentação (vácuo para Horizonte/Giro Direcional e elétrico para Turn Coordinator) garante redundância caso falhe um dos sistemas em voo.',
  '{"A":"Incorreta: todos giroscópios possuem rigidez e precessão.","B":"Correta: redundância de fontes de energia entre instrumentos críticos.","C":"Incorreta: Turn Coordinator é giroscópico, não Pitot-estático.","D":"Incorreta: a bússola magnética é obrigatória independentemente dos giroscópios."}'::jsonb, NULL
)
ON CONFLICT (question_id) DO NOTHING;
