# Animadversio · Apoio de Mesa para Owlbear Rodeo

## Introdução ao Animadversio

Animadversio não é meramente uma palavra aleatória. A palavra latina *animadversio* (genitivo: *animadversionis*) deriva do verbo *animadvertere* — “voltar o espírito ou a atenção para”, “perceber”, “repreender” ou “punir”. Ela captura a essência de seu aspecto punitivo e o harmoniza com a proposta de uma experiência cooperativa em RPG. Afinal, Animadversio soa mais acolhedor do que chamar o sistema de S.P.A.N.C.I.P., não é mesmo?

### O que é Animadversio?

Animadversio é um sistema de RPG que combina simplicidade, flexibilidade e um enfoque punitivo, adaptável a qualquer cenário imaginável — seja medieval, futurista, de horror, entre outros. No coração de suas regras está a premissa de que toda ação tem consequências.

### Recompensa ou punição: a essência

Erros, decisões impulsivas, má sorte nos dados ou até mesmo ataques mal executados podem levar a severas punições. Contudo, o mesmo princípio vale para conquistas gloriosas. Animadversio representa a busca por ordem, harmonia e equilíbrio, em que perda e conquista são duas faces da mesma moeda.

Mais do que um sistema voltado para vitórias individuais, Animadversio promove a cooperação e a construção coletiva de narrativas. Aqui, os jogadores se unem para moldar a história, influenciando tanto seu desenvolvimento quanto seu desfecho.

### Dinâmica de jogo: narrativa e interpretação no centro

Em Animadversio, os jogadores assumem papéis fictícios e interpretam personagens com características físicas, personalidades, histórias e motivações próprias. Dentro de um mundo imaginário, representam ativamente ações, diálogos e comportamentos. As regras existem para dar suporte à narrativa, não para sobrecarregá-la com cálculos complexos ou detalhes realistas.

As principais diretrizes do sistema são:

- **Linguagem acessível:** números simples e regras fáceis de lembrar.
- **Foco na narrativa interativa:** a história e os personagens são os protagonistas.
- **Cooperação como prioridade:** união dos jogadores para superar desafios.

### Inspirações e origem do sistema

Animadversio não nasceu do zero. Foi moldado a partir de experiências com sistemas consagrados como *Chamado de Cthulhu*, *Rastro de Cthulhu*, *Vampiro: A Máscara* e *Legacy*. Cada um deixou sua marca no Animadversio, seja na criação de personagens, na construção de fichas ou nas mecânicas de exploração e investigação.

### Por que escolher Animadversio?

Animadversio tem uma única missão: servir a mestres e jogadores apaixonados por narrativas envolventes. Ele elimina complexidades desnecessárias, permitindo que a história — e não as regras — esteja sempre em destaque.

Se você busca um sistema que:

- Foque na narrativa interativa;
- Seja simples, claro e cooperativo;
- Ofereça um toque punitivo para adicionar tensão e significado às decisões;

então Animadversio pode ser o que você procura.

Com fichas autoexplicativas, mecânicas simplificadas e um compromisso com a criação de histórias memoráveis, Animadversio convida mestres e jogadores a explorar mundos imaginários sem perder o ritmo da narrativa. Seja bem-vindo a um universo onde o equilíbrio entre punição e recompensa molda o destino de cada aventura.

## A extensão para Owlbear Rodeo

Este projeto está no início e reúne as ferramentas de mesa planejadas para Animadversio.

**Créditos:** Animadversio é o sistema de RPG; **SrBubolisco** é o mestre e criador do sistema. A identidade visual do sistema está incluída nos arquivos públicos da extensão.

### Observações da versão 0.5.11

- Empate contra uma MS foi removido: resultado igual ou superior à MS é sucesso em avisos e histórico.
- Cada ficha permite configurar o bônus escolhido em cada Grau de Autodefesa (12, 15 e 18); o efeito do maior Grau alcançado é aplicado e consumido pelo próximo uso pertinente.
- União e Ataque Crítico coletivos estão disponíveis no Combate. Cada participante paga MOB, perde o turno mesmo em fracasso e a mesa só pode fazer uma ação coletiva por rodada.
- Ao chegar a 0 VIT, Personagem ou NPC inicia Sobrevida. Cada clique resolve uma tentativa de 1D6; 3 ou mais sobrevive, e três fracassos causam morte. O resultado é mostrado à mesa e gravado no Histórico.
- O Mestre pode manter o Histórico completo até a virada do dia. Nessa virada os registros são arquivados para exportação; sem a opção, ficam os 100 registros mais recentes.
- Rolagens de jogadores exigem uma ficha vinculada ao próprio usuário, a aba Rolagens e uma MS publicada. Avisos recebidos têm validação de formato, limites e deduplicação.

### Observações da versão 0.5.10

- As ligações entre tokens exibem uma ponta de seta posicionada antes da borda do token de destino, indicando a direção da ação.
- A escolha Ataque ou Ajuda fica registrada já no token de origem: Ataque desenha a linha vermelha e Ajuda desenha a linha verde. O aviso confirma o tipo e o sentido da ligação.

### Observações da versão 0.5.9

- As ligações entre tokens agora são criadas com dois cliques (origem e destino), sem arrastar tokens. Notificações confirmam a origem e a criação da linha; clicar no vazio ou pressionar Esc cancela a seleção.
- O reposicionamento das linhas é agrupado durante mudanças na cena para reduzir atualizações de sincronização na sala.

### Observações da versão 0.5.8

- As setas entre tokens consultam somente os dois tokens envolvidos após o gesto; o reposicionamento das linhas é agrupado durante movimentos para reduzir atualizações de sincronização.

### Observações da versão 0.5.7

- O Mestre pode guardar todos os registros até a virada do dia e exportar os dias arquivados em `.txt`. Com a opção desligada, o Histórico mantém os 100 registros ativos mais recentes.
- A carta organiza a identificação em duas linhas e aceita retrato enviado ou imagem do token. O cabeçalho mostra personagem e controlador na primeira linha, raça e arquétipo na segunda.
- Fichas antigas com atributos e recursos zerados agora inicializam seus recursos derivados pelos atributos, preservando valores já gastos nas fichas atuais.
- Fichas de inimigo têm uma aba própria para cadastrar ataques. A HDC inimiga é calculada como ND × 3; a MS automática e a iniciativa usam essa HDC.
- O Mestre pode ligar dois tokens com uma linha de ataque (vermelha) ou ajuda (verde); as linhas acompanham o movimento das peças e podem ser removidas em conjunto.

### Observações da versão 0.5.6

- VIT, SAN, HDC, TDP, PDM e Nível aparecem em destaque, nessa ordem, no início da ficha e da carta. Inimigos mostram VIT, ND, TDP e Nível.
- VIT e SAN explicam seus limites calculados por VIG e IND. VIT, SAN, MOB, EXE, HAB e FOR acompanham os atributos e não ultrapassam seus máximos permitidos.
- Os controles locais de ocultar/revelar usam os ícones de olho enviados. Atributos, recursos, condições, tipos de rolagem e os destaques HDC/ND, TDP e PDM exibem explicações ao passar o cursor ou focar com teclado. TDP explica absorção de dano e suas fontes; HDC explica aptidão de combate; PDM explica experiência para subir de nível; ND explica dificuldade/perigo e o cálculo da MS inimiga.
- As condições Assustado(a), Exausto(a), Ferido(a), Doente, Drogado(a) e Viciado(a) aplicam reduções automaticamente; desmarcá-las restaura apenas os pontos reduzidos por aquela condição. Ícones de condições ativas aparecem nas cartas e junto aos tokens.
- Fichas de inimigos têm a aba Recompensas para cadastrar seis resultados. Ao derrotar o inimigo, o sistema rola 1D6 e adiciona o item ao inventário de quem deu o golpe final.
- O Mestre pode publicar de uma a três MS, digitadas ou sorteadas. Os testes de jogadores só ficam disponíveis na aba Rolagem Animadversio após a publicação.
- Os modificadores ficam atrás de um botão MOD ao lado de cada rolagem. A configuração compartilhada de Rolamento Personalizado aceita 1D6 a 6D6, atributo e MOD.
- Testes, MS e rolagens de dano exibem avisos compartilhados por cinco segundos; o dano final também informa a redução por TDP. Os avisos não substituem o Histórico.
- O inspetor abre após um segundo sobre o token, mostra o tipo da ficha e os dados principais, e fecha ao mover o cursor ou clicar fora.

### Observações da versão 0.5.4

- O inventário da carta mostra o item mais recente e recolhe os anteriores até que o jogador os revele.
- A ficha e a carta têm busca rápida, texto maior e controles mais adequados para telas de celular.
- Cada jogador pode recolher ou ocultar seções apenas na própria visualização; essas preferências ficam salvas localmente.
- A ferramenta **Examinar token** abre um resumo após manter o cursor sobre uma peça por três segundos. Ative-a pela barra da extensão ou pelo botão na ficha.

### Observações da versão 0.5.3

- HDC, TDP e PDM aparecem em destaque no início da ficha e no topo da carta; para Inimigos, o destaque mostra ND e TDP.
- PDM significa Pontos de Melhoria (experiência para avançar de nível) e não pode ser usado como custo de ação.
- Cada ficha aceita até três feitiços: um Básico, um Forte e um Épico. A extensão limita novas fichas e normaliza registros antigos para manter uma única categoria de cada tipo.

### Observações da versão 0.5.2

- Resultados recentes e registro de combate reiniciam a lista quando uma nova entrada chega após completar 20. O botão de limpar resultados afeta somente a lista local; limpar o registro de combate apaga apenas o registro curto compartilhado. Nenhum dos dois apaga o Histórico.
- O inventário agora tem itens com nome, quantidade, peso/custo de MOB e descrição opcional. Textos antigos são mantidos como nomes de itens na migração.
- Há um atalho **Inventário** ao lado de **Ficha** na navegação rápida da janela flutuante.

### Observações da versão 0.5.1

- O tipo da ficha (Personagem, NPC ou Inimigo) aparece no primeiro bloco da aba Ficha. Para tokens sem ficha, a ficha só é criada e vinculada depois de escolher o tipo e clicar em “Criar/vincular ficha”.
- O Arquétipo começa vazio; o valor padrão antigo “Guardiã(o)” também é limpo ao carregar uma ficha.
- O campo separado “Reserva máxima de Execução (EXE)” foi removido. A reserva máxima continua sendo derivada automaticamente do recurso EXE para a recuperação no início da rodada.

### Observações da versão 0.5.0

- A ficha tem a aba **Armamentos**, com espaço para no máximo dois itens; cada um guarda nome, dano, raridade e regras/explicações.
- O menu do token usa os atalhos “Abrir ficha” e “Abrir carta”. As janelas de ficha não recriam os menus de contexto; cada abertura recebe uma instância própria para continuar funcionando depois de fechar.
- A aba **Histórico** registra cálculos de combate, incluindo dados, fórmulas, margens, custos, efeitos e dano aplicado. Sem a opção de retenção do Mestre, mantém os 100 registros ativos mais recentes; com a opção ativa, arquiva o dia completo na virada da data para exportação.
- Jogadores têm intervalo de 1,5 segundo entre rolagens rápidas, também compartilhado entre janelas desta extensão no mesmo navegador.
- A Margem de Sucesso (MS) dos Inimigos é calculada como **1D6 + HDC**, e HDC = ND × 3. O ND reduzido por efeito temporário é aplicado antes do cálculo da HDC efetiva.

- Personagens e NPCs têm duas ações por turno; Inimigos fazem um ataque no turno. Ataque, Autodefesa, Ajuda e Habilidade situacional custam uma ação; Feitiço custa duas. Só uma Habilidade situacional e um ataque normal podem ser usados no mesmo turno, salvo ataque extra concedido por uma regra.
- Os custos de Ataque, Autodefesa e Ajuda são configuráveis na ficha. O modelo começa com os valores da ficha de referência: 2 EXE, 0 EXE e 1 EXE. Habilidades configuram seu recurso/custo; Feitiços cobram MAL, ENE e SAN cadastrados.
- Recursos são debitados quando a ação é tentada, mesmo se o teste falhar. Ao gastar as ações do turno, a extensão avança a iniciativa; no fim da rodada, recupera a reserva máxima de EXE e rola nova iniciativa.
- Para atacar ou se defender contra um Inimigo, a extensão rola a Margem de Sucesso como 1D6 + HDC (ND × 3). O ataque rola 2D6 + VIG + MOD; a Autodefesa rola 2D6 + DES + MOD.
- Ataques bem-sucedidos rolam dano da arma + MOD, aplicam o Sistema de Dano Localizado (SDL) e descontam TDP (valores negativos aumentam o dano, como na ficha Kat enviada). Cabeça dobra o dano; tórax soma 2D6; braços reduzem ND do Inimigo ou TDP do alvo em 1; pernas fazem o alvo perder o próximo turno.
- No ataque, resultado 12–14 (Grau 3) concede um Ponto Vital extra (+1D6) e uma segunda rolagem de SDL; 15–17 (Grau 2) triplica o dano; 18 ou mais (Grau 1) faz o alvo perder o próximo turno. A arma também mostra o grau do dano rolado: máximo, um abaixo ou dois abaixo.
- A descrição da arma pode informar redução de MS no formato “redução (-4) MS” e bônus de ataque “Se (15) - ...”. Bônus comuns de multiplicador, dano adicional, recuperação de recurso, perda de turno e Ponto Vital extra são aplicados automaticamente. Habilidades e Feitiços também têm campos para escolher efeitos estruturados, além da descrição narrativa.
- Autodefesa bem-sucedida ao ser atacado evita dano; Esquiva, Defesa e Fuga são opções de narração. Uma Autodefesa escolhida como ação prepara a esquiva para o próximo ataque recebido.

**Observação:** o efeito específico associado aos graus de dano da arma não estava definido nas regras enviadas. O sistema calcula e registra o grau; efeitos de armas configurados na descrição ou nos campos estruturados são aplicados separadamente.

### Observações da versão 0.3.9

- O texto sob os tokens agora acompanha o tamanho da peça: em uma grade de 5 ft, um token de 15 ft recebe fonte 60. Há um tamanho mínimo para manter a leitura. Um tamanho definido manualmente no Owlbear é preservado.
- As abas Ficha, Rolagens, Combate e Carta ficam presas no topo da janela enquanto o conteúdo rola. O menu do botão direito do token oferece atalhos para cada aba, além de iniciativa e ataque.
- “Abrir ficha” abre a ficha editável vinculada ao token; “Abrir carta” mostra a carta pública do personagem.
- “Efetuar ataque” abre Combate com o token escolhido como atacante; selecione o alvo e resolva a ação para o sistema calcular acerto, dano, modificador e TDP.

### Observações da versão 0.3.8

- A lista de jogadores atualiza quando alguém entra ou sai da sala. Quem abre a extensão aparece pelo nome; jogadores que ainda não abriram aparecem com um identificador curto. Escolher alguém no campo “Jogador responsável” agora vincula a ficha ao token, mesmo que ainda não houvesse ficha criada.
- Esse vínculo libera a ficha Animadversio conforme as permissões dadas pelo Mestre. Para restringir quem pode mover o token, a propriedade do personagem também precisa ser atribuída no menu nativo do Owlbear.

### Observações da versão 0.3.7

- A ficha ganhou abas de Feitiços e Habilidades, com edição de categoria, nível, custos, testes, descrições e efeitos. O Mestre pode controlar a edição por grupo e escolher o que aparece na carta.

### Observações da versão 0.3.6

- As fichas vinculadas ficam nos metadados das peças de personagem da cena. Há fichas separadas para Personagem, NPC e Inimigo, e a ficha acompanha a peça selecionada.
- A interface e as cartas usam “Personagem”. Habilidade de Combate (HDC), Nível de Dificuldade (ND), Margem de Sucesso (MS) e Modificador (MOD) aparecem com seus nomes explicados.
- A ficha coloca Taxa de Proteção (TDP) junto de HDC ou ND. Os recursos editáveis são Vitalidade (VIT), Sanidade (SAN), Execução (EXE), Energia (ENE/MANA), Mobilidade (MOB), Fortúnio (FOR), Maldição (MAL) e Habilidade (HAB); PDA e PDS não aparecem.
- A ficha tem abas separadas para os dados, Inventário, Antecedentes e Descrição. O conteúdo pode ser editado conforme as permissões configuradas pelo Mestre; o Mestre também escolhe se essas seções aparecem na carta.
- Na carta, Antecedentes e Descrição começam recolhidos e podem ser expandidos pelo leitor.
- A aba Rolagens tem modificadores separados para cada ação, incluindo Sentido Apurado e Manipulação, ambas com 2D6 + Sorte + modificador. O alvo pode ser digitado ou sorteado com 1D6 a 6D6 + modificador.
- O Mestre escolhe o que aparece na carta, incluindo Arquétipo, HDC ou ND, TDP, traços psicológicos e armas ou ataques com explicações. Também pode liberar edição por grupos para o jogador vinculado.
- O menu de contexto da peça oferece “Rolar Dados”, “Rolar Iniciativa” (mestre), “Efetuar ataque” e abrir a ficha.
- Iniciativa: 1D6 + HDC para jogadores e aliados; 1D6 + HDC (ND × 3) para inimigos. Empates são rerrolados automaticamente. Ao encerrar o último turno, EXE retorna ao máximo e uma nova rodada começa.
- Ataques e autodefesas seguem as rolagens da ficha; o dano de armas recebe MOD e é reduzido por TDP. As regiões de dano localizado aplicam efeitos imediatos ou no próximo turno conforme as regras.
- Nome, VIT e SAN do personagem aparecem na legenda do token; inimigos exibem nome e VIT.
- A interface permite ajustar o tamanho do texto e da janela. A posição e o modo das janelas continuam sob controle do Owlbear.
- A prévia local continua disponível fora do Owlbear. O ícone WebP e as logos SVG oficiais estão incluídos.
