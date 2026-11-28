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

**Créditos:** Animadversio é o sistema de RPG; **Bubô** é o nome da editora/produtora; **SrBubolisco** é o mestre e criador do sistema. As duas logos oficiais estão incluídas nos arquivos públicos da extensão.

### Observações da versão 0.3.1

- As fichas vinculadas são guardadas nos metadados dos Characters da cena. O combate e a ordem de iniciativa são guardados nos metadados da cena para sincronizar a mesa.
- Há fichas separadas para Personagem, NPC e Inimigo. Personagem e NPC usam HDC; somente Inimigos usam ND. A ficha troca ao selecionar um Character e o Mestre recebe uma ficha nova vinculada ao selecionar um Character sem ficha.
- O Mestre escolhe os dados exibidos na carta, incluindo Arquétipo, HDC, ND, TDP, traços psicológicos e armas ou ataques com explicações.
- O Mestre pode liberar edição por grupos de campos para o jogador vinculado à ficha.
- A aba Rolagens tem MOD independente para cada tipo de ação e permite sortear MS/alvo com 1D6 a 6D6 + MOD.
- O menu de contexto do Character oferece “Rolar Dados”, “Rolar Iniciativa” (mestre), “Efetuar ataque” e a carta.
- Iniciativa: 1D6 + HDC para jogadores e aliados; 1D6 + ND para inimigos. Empates rolam novamente automaticamente. Ao encerrar o último turno, EXE retorna ao máximo e uma nova rodada de iniciativa começa.
- Ataque: 2D6 + VIG + MOD contra MS do inimigo (ND × 3). Em um acerto, o SDL rola 1D6 e calcula o dano da arma + MOD − TDP; cabeça dobra, tórax acrescenta 1D6, braços reduzem ND/TDP no próximo dano e pernas fazem o alvo perder o próximo turno.
- Ataque inimigo: o alvo tenta Autodefesa com 2D6 + DES + MOD contra MS do inimigo e paga 2 EXE. Em uma falha, o dano do ataque é reduzido pelo TDP; a perda de SAN da passiva pode ser cadastrada junto ao ataque.
- Autodefesa e Ajuda custam 2 e 3 EXE, respectivamente, mesmo quando falham. Ajuda permite o mestre escolher a quantidade de D6 para a MS aleatória. O EXE recupera no encerramento da rodada.
- A extensão atualiza VIT e SAN nos Characters; VIT (e SAN de personagens que não são inimigos) aparece como legenda abaixo do token, inclusive em fichas vinculadas anteriormente.
- Os botões A−/A+ alteram o tamanho da interface e os controles de janela redimensionam a janela da extensão.
- O Owlbear controla a posição e o modo das janelas flutuantes; a API da extensão não oferece comandos para arrastá-las, destacá-las em uma aba separada ou mudar para uma janela independente.
- A interface preserva uma ficha local de prévia fora do Owlbear. O ícone WebP e as logos SVG oficiais estão incluídos.
- Se a inicialização falhar, a tela mostra a etapa e os detalhes do erro para facilitar o diagnóstico.
- Os limiares da ficha também se aplicam: ataque 12+ triplica o dano, 15+ acrescenta 1D6 e 18+ faz o alvo perder o próximo turno; Autodefesa 12+/15+/18+ concede ataque extra, 2D6 de TDP provisório e resultado no próximo DDC; Ajuda 12+/15+/18+ concede 2D6 de dano no próximo ataque, cura adicional de 1D6 e redução adicional de dano de 1D6. Efeitos específicos de armas e condições que variam por carta continuam descritos na ficha.
- A versão 0.3.1 reúne fichas por tipo, troca automática por seleção, permissões de edição, rolagens configuráveis, carta controlada pelo Mestre, iniciativa e resolução automática das ações de combate comuns. A legenda VIT/SAN é construída pelo SDK do Owlbear para manter o formato de texto aceito pela cena.
