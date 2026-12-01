# Ferramentas, funções e regras da extensão

**Projeto:** Animadversio – Apoio de Mesa para Owlbear Rodeo  
**Versão documentada:** 0.5.17  
**Revisão estática:** 01/12/2026

Este documento descreve o comportamento encontrado no código-fonte nesta data. Ele registra tanto as regras implementadas quanto diferenças entre o que a interface explica e o que o código executa. A análise original foi estática. Esta atualização documenta cenários, aventuras e personalização dos modelos de ficha; os fluxos de interface precisam de validação dentro de uma sala Owlbear antes da publicação.

## Visão geral

A extensão roda como uma aplicação web dentro do Owlbear Rodeo e usa o SDK oficial da plataforma. A interface e as regras ficam principalmente em `src/main.js`; o visual fica em `src/style.css`. O Owlbear é usado para ler e gravar tokens, metadados da cena, jogadores, menus, ferramentas, popovers e mensagens da mesa.

### Onde os dados ficam

- **Ficha:** metadados do token de personagem na cena, incluindo atributos, recursos, condições, inventário, equipamento, feitiços, habilidades, permissões de edição e campos visíveis na carta. Cada token mantém fichas separadas em `sheetsByScenario`, usando o cenário e a aventura ativos. Dados antigos sem aventura são migrados para a aventura em andamento.
- **Combate e histórico:** metadados compartilhados da cena, organizados por cenário e aventura. Iniciativa, turno, MS, rolagem personalizada, registro curto e histórico de uma aventura não são carregados nos outros.
- **Modelos do cenário:** metadados da cena em `scenarioTemplates`, compartilhados entre as aventuras daquele cenário. Incluem nomes personalizados, custos comuns por arquétipo, seis a nove ações situacionais e catálogo geral de armamentos.
- **Aventuras e cenários personalizados:** metadados da cena em `adventures` e `customScenarios`. Não são um catálogo global: mesas novas criam suas próprias campanhas. As duas aventuras que já existiam são migradas apenas nas mesas que já guardavam dados da campanha.
- **Preferências locais:** `localStorage` do navegador para tamanho da janela, escala de fonte, seções ocultas/recolhidas e intervalo entre rolagens daquele navegador.
- **Avisos de rolagem:** mensagens no canal de broadcast da extensão, que são mostradas em avisos temporários para a mesa.

Ocultar um campo da carta ou usar o ícone de olho é uma preferência de apresentação. A ficha inteira continua nos metadados compartilhados do token. Isso não protege informação secreta contra outros participantes que consigam consultar os dados da cena.

## Cenários

Ao iniciar uma mesa sem cenário registrado, o Mestre escolhe o cenário; depois escolhe uma aventura existente ou cria uma nova. Os demais participantes aguardam as escolhas do Mestre. O logo e o nome Animadversio voltam à tela inicial de cenários. Cada aventura usa um conjunto próprio de fichas, combate e histórico. O modelo e as personalizações pertencem ao cenário, compartilhados entre suas aventuras na mesa.

- **Pernopóla:** sugere Cerrenos (Humanos), Pozuns (Antropozoomórficos), Rafin's (Elfos solares), Mavin's (Elfos lunares), Yázarus (Vampiros) e Diminus (Halfling); arquétipos Combatente, Alquimista, Elementarista, Guardiã(o), Tríade e Artífice. Convocação de Outro Mundo é uma aventura da mesa pessoal e usa o modelo deste cenário.
- **Cenário Personalizado:** cenário inicial da campanha Ilha de Nokmä. Sugere Humanos, Combatente, Socorrista, Explorador, Estrategista, Agente e Bastião; inclui o campo de identidade “Essência”. A aventura Ilha de Nokmä é pessoal da mesa e utiliza este modelo de ficha.
- **CyberKan** e **Neras:** aparecem como “Em desenvolvimento” e não podem ser selecionados para criar fichas ou iniciar combate nesta versão. Suas listas de identidade estão registradas para a implementação futura.

O Mestre pode criar cenários e aventuras, enviar uma logo para cada um, editar nomes de recursos e ações, alterar a categoria exibida para Feitiço/Poder/Magia/Técnica, definir custos de Ataque/Autodefesa/Ajuda por arquétipo e montar um catálogo de armamentos. O modelo do cenário oferece seis espaços de Ações Situacionais, ampliáveis até nove; cada uma aceita nome, descrição, raça permitida, recurso pago e custo. Para um talento racial sem custo de HAB, desligue “Cobra custo de HAB”. A ação configurada pode ser importada para a ficha e aparecer como habilidade ativa no combate; ações com raça indicada só ficam disponíveis para fichas daquela raça. Essas mudanças nos nomes afetam a apresentação; os códigos internos continuam estáveis para não alterar cálculos. Custos configurados no modelo são copiados à ficha quando seu arquétipo é escolhido. Armamentos do catálogo são copiados à ficha escolhida pelo jogador/Mestre.

## Ferramentas disponíveis

### Ficha e carta

- **Ficha:** cria ou vincula uma ficha a um token; o primeiro campo é o tipo: Personagem, NPC ou Inimigo. Permite editar identificação, atributos, recursos, condições, inventário, antecedentes, descrição, feitiços, habilidades, armamentos, ataques inimigos e recompensas.
- **Inventário:** registra itens estruturados com nome, quantidade, custo/peso de MOB e descrição. A recompensa de inimigo também pode acrescentar um item aqui.
- **Carta:** mostra a apresentação pública da ficha. O Mestre escolhe os campos compartilhados pela carta; retrair ou ocultar uma seção por meio do olho afeta só a visualização local.
- **Busca na ficha:** filtra rapidamente conteúdo da ficha/carta por texto.
- **Preferências visuais:** controles de tamanho da fonte e dimensão da janela; preferências de recolhimento/ocultação ficam locais ao participante.
- **Imagem:** a ficha pode usar a imagem do token ou uma imagem enviada pelo usuário. O arquivo é limitado a 8 MB; a imagem decodificada é limitada a 8.192 px por lado e 32 milhões de pixels, redimensionada e convertida para WebP (ou JPEG como alternativa).
- **Menu de contexto do token:** abre ficha, rolagens, combate ou carta; também oferece iniciativa e efetuar ataque conforme o papel do usuário.

### Rolagens Animadversio

O Mestre pode definir de uma a três MS. Para cada uma, pode informar o valor ou rolar entre 1D6 e 6D6. Ao publicar, os jogadores podem selecionar uma das MS disponíveis. Os testes predefinidos usam 2D6, um atributo e o modificador (MOD) daquela ação. O Mestre também pode configurar um Rolamento Personalizado com nome, de 1 a 6D6, atributo e MOD.

As rolagens recentes aparecem na aba e são limitadas às 20 entradas mais recentes. Ao chegar ao limite, a próxima rolagem inicia uma nova lista local; o Histórico compartilhado não é apagado por isso. Um aviso de resultado é transmitido à mesa e permanece visível por aproximadamente 5 segundos.

**Regra de acesso atual:** jogadores precisam estar na aba Rolagens, ter uma ficha vinculada ao próprio usuário, esperar o Mestre publicar pelo menos uma MS e respeitar um intervalo local de 1,5 segundo. O Mestre não passa por esses bloqueios. A comparação é sempre `resultado final ≥ MS`; igualdade é sucesso, sem resultado de empate.

### Combate

- **Iniciativa:** o Mestre inicia a rodada. Cada combatente rola 1D6 mais seu bônus; empates são rerrolados até 100 vezes e, persistindo, a ordem é desempata pelo identificador do token.
- **Turnos e ações:** Personagens e NPCs têm até 2 pontos de ação por turno; Inimigos têm 1. Feitiços custam 2 pontos; outras ações individuais custam 1. Há limite de um ataque comum e uma habilidade situacional por turno, salvo ataque extra concedido por efeito. O custo de recurso de Ataque, Autodefesa e Ajuda é configurável na ficha. Ações coletivas usam os turnos completos dos participantes e têm regra própria abaixo.
- **Resolução:** o Mestre executa as ações pelo painel de combate. Jogadores só podem resolver, por esse painel, ações do próprio personagem vinculado; inimigos e NPCs sem jogador vinculado ficam sob controle do Mestre.
- **Bônus por Grau:** cada ficha pode escolher efeitos na sequência Ataque, Autodefesa e Ajuda, com limites 12, 15 e 18. Só o maior Grau alcançado é aplicado. Os efeitos padrão seguem a ficha física; rolagens adicionais dos bônus de Ataque/Ajuda também geram avisos para a mesa.
- **Ações coletivas:** União e Ataque Crítico aceitam Personagens/NPCs que ainda não iniciaram seu turno na rodada. Exigem pelo menos dois participantes, incluindo quem está no turno atual, e um Inimigo como alvo. Cada participante paga 3 MOB na União ou 4 MOB no Ataque Crítico, e perde as duas ações do turno mesmo se o teste falhar. Há no máximo uma ação coletiva por rodada.
- **Avanço de rodada:** o Mestre avança a ordem. Ao encerrar a rodada, o código recupera a Execução conforme a reserva configurada e rola a iniciativa da rodada seguinte.
- **Registro do combate:** guarda as últimas 20 entradas, com rolagens e resultados de combate. O botão Limpar registro limpa apenas esta lista; o Histórico permanece.

### Histórico

O histórico compartilhado registra fórmulas, resultados, margens, iniciativa, custos, efeitos, dano e alterações de recursos. O botão de exportação gera um arquivo TXT. O Mestre pode habilitar “Guardar todos os registros do dia”.

**Comportamento da opção:** a data é calculada no fuso `America/Sao_Paulo`. Com a opção desligada, a lista ativa mantém no máximo 100 registros. Ligada, guarda todos os registros até a próxima virada de data; então a extensão arquiva os registros por dia, limpa a lista ativa e desliga a opção. O botão Exportar gera um TXT com os registros ativos e arquivados. Exportar não apaga dados; o Mestre pode apagar os arquivos arquivados pelo controle próprio. A virada é detectada na próxima leitura/gravação da extensão, não por uma pergunta ao fechar o Owlbear.

### Examinar token

A ferramenta de fundo registra uma inspeção ao manter o cursor sobre um token por cerca de 1 segundo. Exibe tipo, nome, condições ativas, raça, arquétipo, nível, VIT e dados de combate (HDC ou ND/MS para inimigos e TDP), respeitando a configuração de visibilidade da carta para participantes; o Mestre vê os campos. Os ícones de condição aparecem logo abaixo do nome. A janela fecha quando o cursor deixa o token ou quando a inspeção é encerrada.

### Ajuda contextual e organização da ficha

As explicações curtas aparecem em uma dica flutuante ao passar o cursor sobre o título do campo. O botão `?` abre uma caixa com a explicação completa e um exemplo. Na ficha de Inimigo, Dados de combate permite editar ND e MS fixa e mostra a HDC calculada por ND × 3. As escolhas de Bônus por Grau aparecem na ordem Ataque, Autodefesa e Ajuda.

### Ligar tokens

Ferramenta do Mestre para indicar relações entre tokens. Selecione a origem e depois o destino. Ataque usa linha vermelha com direção da origem para o alvo; ajuda usa linha verde. As linhas acompanham o movimento dos tokens e a escala da grade. Escape cancela uma seleção pendente; existe também uma ação para limpar as ligações da cena.

### Condições

As condições podem ser marcadas na ficha e seus ícones marfim de alto contraste são sincronizados em pequenos grupos abaixo do rótulo dos tokens. Eles acompanham o movimento da peça. A ficha/carta e a janela Examinar Token também mostram os ícones quando o campo correspondente está visível. Penalidades numéricas são aplicadas ao marcar e a redução registrada é restaurada ao desmarcar, respeitando o limite atual do recurso.

## Atributos, recursos e valores de combate

### Atributos

Os atributos disponíveis para Personagens e NPCs são Cognição (COG), Destreza (DES), Índole (IND), Interação (INT), Vigor (VIG) e Sorte (SOR). A interface sugere valores de 0 a 6. Inimigos usam ND em vez dos atributos de personagem.

### Recursos calculados a partir de atributos

| Recurso | Atributo(s) | Valor máximo calculado |
|---|---|---|
| VIT | VIG | 0–2: 9; 3–4: 15; 5–6: 21 |
| SAN | IND | 0–2: 9; 3–4: 15; 5–6: 21 |
| MOB | DES | 0–2: 6; 3–4: 9; 5–6: 12 |
| EXE | maior faixa entre COG e INT | 0–2: 6; 3–4: 9; 5–6: 12 |
| HAB | maior faixa entre COG e DES | 0–2: 6; 3–4: 9; 5–6: 12 |
| FOR | SOR | 1–2: 6; 3–4: 9; 5–6: 12 |

Se o recurso estiver vazio, a ficha recebe o máximo calculado. Ao mudar o atributo, um recurso que estava cheio acompanha o novo máximo; se estiver acima do novo máximo, é reduzido. Valores atuais também são limitados ao intervalo de zero até o máximo. SOR igual a zero não produz um máximo de FOR no código.

ENE, MAL, TDP e PDM não são derivados automaticamente. A explicação da ficha diz que ENE depende de raça/artefatos e MAL de tomos, mas os valores permanecem editáveis conforme as permissões. TDP e PDM também são informados manualmente.

### Combate de inimigos

- **HDC do inimigo:** ND × 3, usado como bônus de iniciativa e base da MS inimiga.
- **MS de inimigo:** se houver MS fixa na ficha, ela tem prioridade. Sem MS fixa, o cálculo é 1D6 + (ND × 3). Redução de ND pendente afeta o próximo cálculo e depois é consumida.
- **Iniciativa:** Personagem/NPC usa 1D6 + HDC; Inimigo usa 1D6 + ND × 3.

### Testes predefinidos

Todos usam 2D6 e somam o atributo e o MOD indicado. Quando há MS publicada, o total maior ou igual à MS é sucesso.

| Ação | Atributo | Uso descrito |
|---|---|---|
| Ataque | VIG | Atacar um inimigo; também tem regra de dano e SDL |
| Autodefesa | DES | Esquiva, defesa ou fuga contra inimigo |
| Ajuda | IND | Curar, proteger ou apoiar outro personagem/NPC |
| Percepção | COG | Interpretar estímulos e pistas sensoriais |
| Conversação | INT | Diálogo, charme, persuasão, intimidação ou malandragem |
| Sorte | SOR | Teste de Sorte pedido pelo Mestre |
| Sentido Apurado | SOR | Buscar informação sensorial oculta; pode custar SAN e afetar mania/fobia/trauma |
| Manipulação | SOR | Buscar fato, dica ou segredo, com custo/efeito narrativo |

### Condições e penalidades automatizadas

| Condição | Efeito automático implementado |
|---|---|
| Assustado(a) | SAN −3 |
| Exausto(a) | EXE, MOB, HAB e ENE −3 |
| Ferido(a) | EXE, VIT e MOB −3 |
| Doente | VIT, SAN, EXE, ENE, MOB, FOR, MAL e HAB −3 |
| Drogado(a) | Os mesmos oito recursos −6 |
| Viciado(a) | Os mesmos oito recursos −9 |
| Insano(a) | Marca condição/ícone; a criação do trauma não é automática e aguarda a lista de manias/fobias definida pelo Mestre |
| Inconsciente | Marca condição/ícone e impede ação de combate |
| Morto(a) | Quando a VIT de Personagem/NPC chega a 0 por dano, ajuste manual ou penalidade de condição, recebe Morto(a) e inicia Sobrevida; o Mestre também pode marcar a condição manualmente, zerando a VIT. O dono da ficha ou o Mestre rola uma tentativa por vez: 1D6, com 3–6 como sucesso. Um sucesso remove Morto(a), deixa Inconsciente e mantém VIT 0. Três fracassos (1–2 em cada dado) mantêm Morto(a) e encerram a Sobrevida. Cada tentativa gera aviso para a mesa e entrada no Histórico. |

Ao remover condição com penalidade numérica, a extensão devolve a quantidade que ela própria havia reduzido, até o limite derivado aplicável. Se outras mudanças ocorrerem enquanto a condição estiver marcada, a restauração usa o valor registrado para aquela condição.

## Regras de combate automatizadas

### Ataques de personagem/NPC contra inimigos

O Mestre escolhe atacante, alvo e armamento. O teste de ataque usa 2D6 + VIG + MOD contra a MS do inimigo. A descrição do armamento pode reduzir a MS. Em sucesso, o dano configurado é rolado e o SDL define a localização/efeito: cabeça multiplica o dano por 2; tronco soma 2D6; braço reduz ND do inimigo ou TDP do alvo; perna pode fazer o alvo perder o próximo turno. O dano final considera TDP e proteções/reduções temporárias. Uma arma pode declarar gatilhos de sucesso para multiplicador, dano adicional, pular turno ou recuperar recursos.

Cada ficha permite escolher qual bônus de Ataque será usado em cada Grau. Os limites são 12, 15 e 18 e só o Grau mais alto é aplicado. O padrão segue a ficha física: Grau 1 incapacita o alvo e faz perder o próximo turno; Grau 2 triplica o dano; Grau 3 rola um Ponto Vital extra e um SDL adicional. A ficha também pode oferecer SDL extra opcional para arma que indique Ponto Vital extra. Em todos os testes, resultado igual à MS já é sucesso.

### Ataques de inimigo

O ataque usa a MS do inimigo, fixa ou calculada a partir de ND. O personagem/NPC alvo pode fazer Autodefesa com DES. Uma esquiva preparada pode evitar o próximo ataque. Se o ataque atingir, a extensão calcula dano, TDP e SAN perdida conforme configuração do ataque.

### Ajuda

Ajuda usa 2D6 + IND + MOD contra uma MS sorteada entre 1D6 e 6D6. O efeito escolhido pode curar VIT, proteger contra dano futuro ou reduzir ND do inimigo no próximo ataque recebido. Cada ficha também pode escolher o bônus de Ajuda por Grau (12/15/18): cura adicional de 1D6, +2D6 de dano no próximo ataque do aliado ou redução de 1D6 no próximo dano do aliado. Só o maior Grau alcançado é aplicado. Esses bônus exigem alvo aliado e não se aplicam quando Ajuda é usada para apoiar contra um inimigo.

### Autodefesa e Graus escolhidos pelo jogador

Autodefesa usa 2D6 + DES + MOD contra a MS inimiga. Quando o teste tem sucesso, a ficha aplica apenas o maior Grau atingido: Grau 1 em 12–14, Grau 2 em 15–17 e Grau 3 a partir de 18. Cada ficha escolhe separadamente para cada Grau entre +1D6 no próximo teste de combate, +2D6 de TDP temporário contra o próximo dano, ataque extra no próximo turno ou nenhum efeito automático. O dono da ficha pode editar as escolhas sem depender da permissão geral de edição de combate. O dado extra de TDP é consumido pelo próximo dano recebido; o DDC é consumido pelo próximo teste de combate; o ataque extra é usado no próximo turno elegível.

Os efeitos de Ataque e Ajuda usam os mesmos limites de Grau e também podem ser escolhidos individualmente na ficha. Ataque oferece incapacitar o alvo, triplicar o dano ou rolar Ponto Vital/SDL extra. Ajuda oferece cura adicional, dano adicional ao próximo ataque do aliado ou redução de dano recebida pelo aliado. Apenas o maior Grau alcançado resolve efeito.

### Ações coletivas

União usa 2D6 + INT + MOD contra 1D6 de MS aleatória; Ataque Crítico usa 2D6 + INT, sem MOD, contra 1D6. São necessárias pelo menos duas fichas elegíveis, incluindo o combatente no turno atual. Em ambas, cada participante paga o custo fixo de MOB (3 na União, 4 no Crítico) e perde as duas ações do turno, mesmo em fracasso. Uma ação coletiva consumida bloqueia outra até a próxima rodada. Em sucesso, União reduz o ND do Inimigo em 1 para dois participantes, 2 para três ou 3 para quatro ou mais, recalculando a HDC como ND × 3. Ataque Crítico prepara dano final multiplicado por 2, 3 ou 4 conforme a quantidade de participantes no próximo ataque bem-sucedido contra o alvo.

### Feitiços e habilidades

- **Feitiços:** no máximo um Básico, um Forte e um Épico. Cada um pode consumir MAL, ENE e SAN, usa dois pontos de ação e pode ter teste e efeito configurados (dano, cura, proteção, redução de ND/TDP ou perda de turno). A descrição orienta a narrativa; apenas o tipo de efeito estruturado é aplicado automaticamente.
- **Habilidades:** podem ser passivas ou ativas; as ativas precisam estar adquiridas para uso em combate. O custo, atributo de teste e efeito são configuráveis. O sistema permite até uma habilidade situacional por turno. Habilidades passivas ficam descritas na ficha e não são aplicadas automaticamente.
- **Efeitos de texto:** algumas regras podem ser detectadas a partir de padrões da descrição (como redução de MS, multiplicador ou dano adicional), mas texto livre não é um mecanismo geral de interpretação de regras.

### Recompensas de inimigo derrotado

Ao reduzir VIT de inimigo de um valor acima de zero para zero, a extensão faz uma rolagem automática de 1D6 na tabela de seis recompensas cadastradas e adiciona o resultado ao inventário do personagem que causou o dano final, se for identificável. O código marca a recompensa como reclamada para evitar repetir no mesmo registro de ficha do inimigo. Se não for possível identificar um personagem vencedor ou a tabela não tiver item, não há item para conceder.

## Auditoria estática

### Riscos, controles e limites atuais

| Tema | Estado atual | Limite residual |
|---|---|---|
| Rolagem de jogador | A rolagem exige ficha cujo `ownerPlayerId` corresponda ao jogador atual, aba Rolagens, MS publicada e intervalo de 1,5 s. | A validação é feita no cliente; não resiste a um cliente modificado que envie mensagens ou altere metadados diretamente. |
| Limpeza do registro de combate | O botão só aparece para o Mestre e o callback valida novamente o papel. | As permissões finais de gravação também dependem do Owlbear e do papel real na sala. |
| Avisos de rolagem recebidos | Payload tem campos permitidos, textos/totais limitados, no máximo 20 avisos por janela de 5 s e IDs deduplicados. O conteúdo é escapado antes de entrar na interface. | Não há validação criptográfica da identidade ou da rolagem de origem; os avisos são informativos, não prova de resultado legítimo. |
| Privacidade das fichas | Olhos e campos públicos alteram a apresentação. | Todos os dados da ficha ficam em metadados compartilhados da cena/token; ocultar visualmente não protege segredos. |
| Histórico do dia | A virada de data arquiva o dia selecionado; sem seleção, a lista ativa mantém até 100 entradas. | Arquivos de dias anteriores ficam no metadado da cena até o Mestre apagá-los e podem crescer. A detecção ocorre na próxima leitura/gravação, no fuso de São Paulo; não há aviso ao fechar o Owlbear. |
| Imagem de ficha | Arquivo limitado a 8 MB antes da decodificação; dimensões e área verificadas depois da decodificação; saída WebP/JPEG rasterizada. | Uma imagem comprimida de dimensões extremas ainda pode consumir recursos durante a decodificação antes da checagem de pixels. |
| Dependências e publicação | Não há `package-lock.json`; o workflow usa `npm install` e ações do GitHub com tags de versão. | Builds futuros podem resolver versões transitivas diferentes; não foi feita consulta atual a bases de CVE nem verificação de assinatura/SHA das ações. |
| Fontes e imagens remotas | Há fallback de fonte e o token pode fornecer a imagem do retrato. | Carregar fontes Google e imagens remotas depende de serviços externos e pode revelar requisições ao terceiro. |
| Autoridade das regras | As permissões e validações ajudam no uso normal da extensão. | Não há servidor próprio; bloqueios de UI, cooldowns e resultados calculados no navegador não são uma barreira antitrapaça. |

### Proteções encontradas

- Não encontrei chamadas a `eval`, criação dinâmica de funções, URLs `javascript:` ou scripts inline no código da aplicação.
- Textos variáveis interpolados na marcação são, em geral, processados por `htmlEscape`; avisos inline usam texto, não HTML fornecido pelo usuário.
- A imagem enviada é rasterizada em canvas e exportada como WebP ou JPEG, o que evita reaproveitar diretamente marcação ativa de SVG enviada como arquivo. Há limite de 8 MB por arquivo e validação posterior das dimensões/pixels.
- Os fluxos de feitiço, armamento e ação fazem validações de campos antes de aplicar vários efeitos estruturados. Isso reduz erro acidental, mas não substitui uma verificação autoritativa de cliente.

### Inconsistências corrigidas nesta revisão

1. **Empate contra MS:** removido da classificação; igualdade com a MS agora é sucesso nos avisos e no Histórico.
2. **Graus de bônus:** Ataque, Autodefesa e Ajuda permitem escolher um efeito por Grau (12/15/18); somente o maior Grau alcançado é aplicado. A resolução de Ajuda usa o resultado do próprio teste para identificar o Grau, sem depender de uma variável inexistente.
3. **Ícones de condição:** os SVGs usam cor marfim para fundos escuros; os marcadores atuais ficam abaixo do rótulo dos tokens e acompanham seu movimento. A inspeção flutuante também mostra ícones e nomes das condições ativas.
4. **Ações coletivas:** União e Ataque Crítico foram adicionados com custo fixo por participante, perda dos turnos e limite de uma por rodada.
5. **Sobrevida:** ao chegar a 0 VIT, Personagens e NPCs iniciam tentativas, uma por vez; cada resultado é comunicado e três fracassos causam morte. O trauma de Insano(a) continua pendente da lista que o Mestre enviará.
6. **Histórico “do dia”:** agora detecta a virada da data local na próxima leitura/gravação, arquiva o dia e reseta a seleção de retenção.

### Código ou arquivos sem uso aparente

As classificações abaixo vêm de busca estática de referências no repositório; uma referência indireta do Owlbear ou carregada externamente pode mudar a conclusão.

- `public/logo-bubo.svg` e `public/icon.svg`: nenhuma referência encontrada no código, HTML ou manifesto atual; continuam copiados para a publicação por estarem dentro de `public/`.
- `debug.log`: contém mensagens locais do Crashpad/Chromium (falhas de pipe), não é consumido pela extensão e não aparece no fluxo de publicação.
- Seletores CSS sem referência na marcação da aplicação: `.card-collapsible`, `.card-logo-frame`, `.card-tags`, `.combat-stat-grid`, `.equipment-field`, `.modifier-field`, `.roll-heading`, `.roll-modifier-grid`, `.sigil`, `.target-control` e `.target-roll-panel`. Confirmar antes de remover porque estilos podem ser preparados para elementos ainda não ativados.
- Declarações sem uso aparente: `canEdit` e `CARD_DEFAULT_COLLAPSED`.
- `runtime.hoverCloseTimer` só é limpo/redefinido; não foi encontrada atribuição de temporizador a essa propriedade.
- `combat.pendingTDP` é mantido por compatibilidade e lido/zerado ao aplicar dano, mas não foi encontrada atribuição atual de bônus a ele.
- As entradas `ACTION_EXPLANATIONS.union` e `ACTION_EXPLANATIONS.critical` não têm leitura direta encontrada; as ações coletivas agora têm a própria interface e resolução.
- O parâmetro `key` de `performConfiguredTest` não é usado; a inclusão de feitiço também contém uma chamada duplicada a `scheduleSave()`.

## Arquivos do projeto

| Arquivo/pasta | Função |
|---|---|
| `src/main.js` | Interface, integração com Owlbear, armazenamento e regras da extensão. |
| `src/style.css` | Estilos da ficha, carta, rolagens, combate, avisos e ferramentas de tela. Inclui importação de fontes externas. |
| `index.html` | Documento inicial que carrega a aplicação. |
| `public/manifest.json` | Identidade, versão, URLs e dimensões usadas pelo catálogo do Owlbear. |
| `public/Animadversio.webp` | Ícone usado no manifesto e menus de contexto. |
| `public/inspect-token.svg` | Ícone da ferramenta Examinar token. |
| `public/link-token.svg` | Ícone da ferramenta de ligação entre tokens. |
| `public/conditions/*.svg` | Ícones sincronizados para as condições. |
| `public/Visivel.svg`, `public/Oculto.svg` | Ícones de visibilidade local. |
| `public/logo-animadversio.svg` | Logo da aplicação. |
| `public/scenarios/universes/*.svg` | Logos CyberKan, Neras e Pernopóla exibidas na tela de escolha de cenário. |
| `public/scenarios/adventures/*.svg` | Logos Ilha de Nokmä e Convocação de Outro Mundo exibidas na escolha de aventuras. |
| `public/scenarios/logos.json` | Mapa das logos por universo e aventura, usadas na seleção de cenário e aventura. |
| `public/logo-bubo.svg`, `public/icon.svg` | Sem referência encontrada na versão auditada; candidatos a remoção após confirmação. |
| `.github/workflows/deploy.yml` | Instala dependências, cria o build e publica o diretório gerado no GitHub Pages. |
| `package.json` | Dependências e comandos de desenvolvimento/build. |
| `vite.config.js` | Configuração do Vite e caminho-base da publicação. |
| `README.md` | Apresentação e instruções do projeto. |
| `.gitignore` | Arquivos ignorados pelo Git. |
| `debug.log` | Registro local sem uso pelo aplicativo, candidato a remoção. |

## Catálogo técnico das funções

Esta lista cobre as funções nomeadas encontradas em `src/main.js`. Funções de callback criadas dentro dos componentes são descritas junto ao recurso que as usa, em vez de listadas individualmente.

### Normalização, limites e apresentação local

- `normalizeInventoryItems`: normaliza as entradas de inventário e seus campos.
- `normalizeSpells`: normaliza feitiços e suas categorias/dados.
- `normalizeSheet`: combina uma ficha salva com os valores padrão e valida sua estrutura.
- `derivedResourceCap`: calcula os limites derivados de VIT, SAN, MOB, EXE, HAB e FOR.
- `syncDerivedResources`: atualiza limites e valores atuais a partir dos atributos.
- `normalizeEnemyAttacks`: normaliza a lista de ataques configurados para inimigos.
- `setResourceValue`: limita o valor atual de um recurso entre zero e seu máximo.
- `applyConditionPenalty`: aplica e registra a redução correspondente a uma condição.
- `applyActiveConditionPenalties`: aplica as penalidades das condições já marcadas.
- `removeConditionPenalty`: devolve a quantidade registrada ao desmarcar a condição.
- `startSurvivalIfAtZero`: quando VIT de Personagem/NPC chega a zero, marca Morto(a) e inicia a contagem de Sobrevida.
- `normalizeRewards`: assegura seis espaços de recompensa.
- `readLocalRecord`: lê a ficha local usada fora de uma sala Owlbear.
- `readUiPreferences`: recupera escala da fonte e tamanho da janela.
- `readLocalViewPreferences`: recupera preferências locais de ocultação e recolhimento.
- `saveLocalViewPreferences`: grava preferências de visualização no navegador local.
- `isLocallyHidden`: verifica se a seção foi ocultada por este participante.
- `localSectionAttributes`: prepara atributos usados pelos controles de visualização local.
- `localHideButton`: monta o botão/ícone para ocultar ou exibir uma seção.
- `restoreEyeIcon`: repõe o ícone do olho em um controle de visibilidade.
- `tooltipAttributes`: gera atributos de dica acessível para explicações.
- `showInlineNotice`: mostra mensagens de estado na interface.
- `localSectionIsCollapsed`: verifica o estado recolhido de uma seção.
- `cardSection`: cria uma seção recolhível da carta, respeitando ocultação local.
- `renderLocalViewControls`: apresenta a lista de seções ocultas localmente.
- `localPanelControls`: monta controles de recolhimento/ocultação para um painel.

### Rolagens, busca e janelas flutuantes

- `renderMsPanel`: apresenta configuração das MS ao Mestre ou seleção de MS ao jogador.
- `renderCustomRollPanel`: mostra configuração do Mestre e botão de Rolamento Personalizado.
- `getPublishedMs`: devolve as MS válidas publicadas.
- `rollOutcome`: transforma o total de uma rolagem em rótulo de resultado.
- `rollToastMarkup`: gera o conteúdo do aviso flutuante de rolagem, escapando os textos.
- `showRollToast`: mostra o aviso temporário no painel atual.
- `publishRollToast`: mostra localmente e transmite o aviso para a sala Owlbear.
- `normalizeRollToast`: permite só os tipos de aviso conhecidos, limita textos/números e normaliza os dados recebidos.
- `acceptIncomingRollToast`: aplica a janela de frequência de avisos e descarta IDs já vistos.
- `openBackgroundRollToast`: abre o aviso recebido como popover no Owlbear.
- `renderTokenInfo`: desenha a ficha compacta de inspeção do token.
- `helpIconButton`: cria o botão `?` vinculado a uma explicação e a um exemplo.
- `helpExampleForTitle`: seleciona o exemplo demonstrativo pelo código do campo.
- `openHelpDialog`: abre a caixa flutuante acessível com o texto completo e o exemplo.
- `conditionIconPosition`: calcula a posição dos ícones abaixo do rótulo do token.
- `scheduleConditionIconSync`: agrupa atualizações de ícones após mudanças na cena.
- `closeHoverPopover`: fecha o popover de inspeção ativo.
- `cancelHoverTimer`: cancela a espera de inspeção iniciada pelo ponteiro.
- `setupHoverInspector`: registra a ferramenta Examinar token e os eventos de entrada/saída.
- `collectSearchEntries`: reúne textos pesquisáveis da ficha ou carta.
- `renderQuickSearch`: apresenta a busca e seus resultados.
- `bindLocalViewControls`: conecta os controles de olho/recolhimento às preferências locais.
- `bindQuickSearch`: conecta o campo de busca aos resultados filtrados.

### Ligações entre tokens

- `tokenPoint`: calcula um ponto central do token no tabuleiro.
- `createCombatLink`: cria o item visual de linha/seta com origem, alvo e tipo.
- `combatLinkGeometry`: calcula segmentos, direção e afastamento visual da linha.
- `scheduleCombatLinkSync`: agrupa atualizações próximas para evitar sincronizações repetidas.
- `syncCombatLinks`: reconstrói as linhas conforme posição dos tokens e escala da grade.
- `createCombatLinkBetween`: grava a relação entre dois tokens e sincroniza a cena.
- `showCombatLinkNotification`: mostra instruções ou erros da ferramenta.
- `finishCombatLinkSelection`: finaliza seleção de origem e destino.
- `handleCombatLinkToolClick`: interpreta os dois cliques no modo de ligação.
- `setupCombatLinkTool`: registra ferramenta, modo, eventos e sincronização para o Mestre.

### Fichas, componentes e renderização

- `normalizeSettings`: valida o cenário ativo e as permissões de edição compartilhadas configuradas pelo Mestre.
- `allScenarios`: combina cenários fixos do sistema e cenários personalizados da sala.
- `getScenario`: encontra a configuração de um cenário pelo identificador.
- `getAdventure`: encontra a aventura ativa dentro das aventuras compartilhadas na sala.
- `getScenarioTemplate`: monta os nomes personalizados, custos por arquétipo, seis a nove ações situacionais e catálogo de armamentos do cenário, com valores padrão.
- `resourceLabel`, `actionLabel`, `spellLabel`, `spellLabelPlural`: obtêm os nomes apresentados ao usuário a partir do modelo do cenário.
- `scenarioScopeKey`: gera a chave combinada de cenário e aventura usada para separar as fichas e o combate.
- `getScenarioSheet`: localiza a ficha salva para a aventura ativa; dados antigos de cenário são mantidos ligados à aventura legada.
- `recordForScenario`: cria a visão do registro do token correspondente ao cenário ativo.
- `storeScenarioSheet`: grava a ficha daquela aventura sem apagar fichas de outras aventuras do mesmo token.
- `readScenarioCombatState`: lê o combate e histórico da aventura solicitada; o estado legado segue a aventura anterior.
- `storeScenarioCombatState`: grava o estado de combate e histórico por cenário e aventura nos metadados da cena.
- `renderScenarioPicker`: mostra a tela inicial de cenários, aventura atual e formulário de cenário personalizado.
- `renderAdventurePicker`: lista as aventuras do cenário e permite criar uma aventura com logo.
- `selectAdventure`: ativa e carrega a aventura escolhida.
- `renderScenarioTemplateEditor`: edita os rótulos, custos por arquétipo e catálogo de armamentos do modelo compartilhado do cenário.
- `situationalActionMatchesRace`, `availableSituationalActions`: filtra talentos raciais e seleciona as ações situacionais do modelo que podem ser adicionadas à ficha ou usadas no combate.
- `safeLogoSource`: aceita logos locais da extensão e imagens carregadas como dados rasterizados.
- `createRecordId`: cria identificadores de cenário e aventura.
- `renderScenarioDevelopment`: explica que o cenário escolhido ainda não pode ser usado e permite retornar à seleção.
- `scenarioContextMarkup`: mostra o cenário e aventura ativos no cabeçalho e oferece a troca ao Mestre.
- `selectScenario`: salva o cenário e abre a lista de aventuras sem carregar ainda uma ficha.
- `identityProfileField`: apresenta sugestões editáveis de raça e arquétipo, sem impedir valores personalizados.
- `activeRecord`: obtém o vínculo da ficha atualmente selecionada.
- `canEdit`: verifica se o usuário pode editar a ficha inteira; sem uso encontrado na versão auditada.
- `canEditField`: verifica se o usuário pode editar um grupo de campos.
- `canManageOwnedRule`: permite ao Mestre ou ao dono da ficha escolher os Graus de Ataque, Autodefesa e Ajuda ou resolver Sobrevida.
- `inputField`: cria campos de entrada com rótulo, valor, limites e permissão.
- `playerOptions`: constrói opções de jogador responsável.
- `normalizePartyPlayers`: padroniza os dados da lista de participantes.
- `actorTypeLabel`: transforma o tipo interno de ficha em rótulo.
- `sheetTitle`: devolve o título da ficha conforme o tipo.
- `getCombatants`: carrega somente os tokens com ficha do cenário ativo.
- `parseWeapons`: converte armamentos antigos/textuais para a estrutura atual.
- `parseEnemyAttacks`: converte ataques de inimigos em entradas estruturadas.
- `renderWeaponOptions`: cria as opções de armamento para a ação selecionada.
- `renderActionCostEditor`: exibe configuração de custo das ações comuns.
- `renderGradeBonusEditor`: cria os três seletores de bônus (limites 12/15/18) para uma ação.
- `renderGradeBonusEditors`: apresenta os seletores na ordem Ataque (1), Autodefesa (2) e Ajuda (3).
- `renderEnemyCombatEditor`: permite editar ND e MS fixa e mostra a HDC derivada do ND.
- `fieldTitleMarkup`: monta títulos acessíveis com dica flutuante e botão de ajuda.
- `textareaField`: monta campos de texto longo com título, dica e explicação completa.
- `renderWeaponEditor`: exibe edição dos armamentos de personagem/NPC.
- `renderEnemyAttackEditor`: exibe ataques configurados para inimigos.
- `renderInventoryEditor`: exibe edição do inventário.
- `renderRewardsEditor`: exibe a tabela de seis recompensas.
- `renderSpellEditor`: exibe edição de feitiços.
- `renderAbilityEditor`: exibe edição de habilidades.
- `renderCombatOrder`: apresenta ordem de iniciativa e turno.
- `renderCombatLog`: apresenta as entradas recentes do combate.
- `renderHistory`: apresenta histórico persistente e compatibilidade com registros antigos.
- `getCardStats`: monta dados e seções da carta com regras de visibilidade.
- `cardMarkup`: compõe a marcação completa da carta.
- `renderCard`: atualiza a visualização da carta.
- `render`: desenha a interface da extensão conforme a aba e o tipo de ficha.
- `renderRollList`: monta a lista local de resultados recentes.
- `addRecentRoll`: adiciona resultado à lista local limitada a 20.
- `renderStartupLoading`: mostra carregamento inicial.
- `renderStartupError`: mostra erro de inicialização e permite recarregar.
- `portraitDataUrl`: limita, decodifica, redimensiona e converte a imagem enviada para WebP/JPEG.
- `bindEvents`: conecta botões, formulários, abas e ações da aplicação.

### Salvamento, itens da cena e integração Owlbear

- `scheduleSave`: agenda salvamento automático após alterações.
- `flushPendingSave`: conclui qualquer salvamento pendente antes de uma ação.
- `saveSettings`: grava cenário ativo e permissões de edição compartilhadas nos metadados da cena.
- `applyFontScale`: aplica escala de texto da preferência local.
- `saveUiPreferences`: grava as preferências visuais locais.
- `resizeExtensionWindow`: altera as dimensões do popover/janela.
- `saveCurrentRecord`: grava a ficha do cenário ativo no token ou na prévia local, preservando as fichas dos outros cenários.
- `saveSheetForItem`: grava a ficha do cenário ativo em um token identificado.
- `tokenLabelFontSize`: escolhe tamanho do rótulo do token conforme escala.
- `applyCharacterLabel`: atualiza o texto exibido junto ao token.
- `syncConditionIcons`: adiciona, posiciona, move e remove os ícones de condições ativas abaixo do rótulo dos tokens.
- `characterLabelText`: compõe nome e recursos exibidos no rótulo.
- `ensureCharacterLabel`: mantém o rótulo do personagem ajustado ao token.
- `refreshItems`: atualiza a lista de tokens/personagens conhecidos pela extensão.
- `waitForSceneReady`: espera o Owlbear disponibilizar a cena.
- `linkSelectedCharacter`: cria ou vincula uma ficha ao token selecionado.
- `activateCharacter`: seleciona o registro da ficha e aplica o estado de edição.
- `handlePlayerSelection`: reage a mudanças de jogador selecionado/estado local.
- `setupOwlbear`: inicializa a integração, canais, menus, popovers, permissões e eventos.
- `startExtension`: inicia o aplicativo e trata falhas de inicialização.

### Rolagem, histórico e combate

- `randomD6`: sorteia um dado de seis faces.
- `rollDice`: rola quantidade de dados e calcula a soma.
- `rollDamageExpression`: interpreta expressões de dano e rola os dados.
- `readCombatState`: carrega os metadados de combate e histórico do cenário ativo.
- `persistCombatState`: atualiza somente o estado do cenário ativo nos metadados compartilhados.
- `normalizeCombatState`: normaliza o histórico compartilhado, identifica virada de data, arquiva o dia anterior quando selecionado e aplica o limite de 100 registros ativos quando não selecionado.
- `historyDayKey`: produz a data para o fuso `America/Sao_Paulo`.
- `archiveHistoryEntries`: agrupa registros por dia no histórico arquivado, que será incluído no TXT exportado.
- `writeCombatState`: grava e redesenha o estado do combate.
- `combatLog`: adiciona uma entrada com data/hora ao Histórico e à lista curta de combate; mantém 100 entradas ativas se a opção diária estiver desligada.
- `initiativeBonus`: calcula HDC de personagem/NPC ou ND × 3 de inimigo para iniciativa.
- `startCombatRound`: rola iniciativa, resolve empates, prepara rodada e registra os resultados.
- `advanceCombat`: avança o turno e inicia outra rodada quando necessário.
- `spendResourceCosts`: verifica e desconta os recursos exigidos por uma ação.
- `configuredActionCost`: recupera o custo configurado para uma ação.
- `actorName`: escolhe o nome apresentado para o combatente.
- `resolveCombatAction`: valida turno, ator, alvo, limites, custos e despacha a ação de combate.
- `rollEnemyMS`: obtém a MS fixa ou calcula MS inimiga com 1D6 + ND × 3.
- `enemyMSDescription`: descreve origem e fórmula da MS do inimigo.
- `resolveCollectiveAction`: valida participantes, turnos, MOB e limite de rodada; resolve União ou Ataque Crítico.
- `rollActionCheck`: rola teste de atributo/MOD contra uma MS; acrescenta e consome DDC pendente no próximo teste de combate.
- `combatantIdentity`: prepara identificação para registros e avisos.
- `modifierForAttribute`: mapeia atributos para modificadores aplicáveis.
- `rollMSForAction`: sorteia MS aleatória com a quantidade escolhida de D6.
- `damageExpressionFromText`: encontra expressão de dados em texto de efeito/dano.
- `maxDamageFromExpression`: estima máximo de uma expressão de dano.
- `weaponDamageGrade`: classifica grau de dano de armamento.
- `weaponMSReduction`: extrai redução de MS da descrição do armamento.
- `weaponTriggerForRoll`: identifica gatilho de armamento a partir do total.
- `applyWeaponTrigger`: aplica o efeito especial identificado para o armamento.
- `applyLocalizedEffect`: aplica efeitos associados à localização do SDL.
- `applyDamageToTarget`: calcula proteção, reduções, multiplicador de dano, aviso compartilhado e a entrada de Sobrevida ao zerar VIT de Personagem/NPC; também aciona recompensa de inimigo derrotado.
- `awardDefeatReward`: rola uma recompensa e a adiciona à ficha do responsável pela derrota.
- `applyConfiguredEffect`: executa efeito estruturado de feitiço/habilidade.
- `resolveAutodefense`: executa teste defensivo e registra bônus/evitação.
- `gradeForResult`: identifica o Grau 1, 2 ou 3 pelo resultado mínimo 12, 15 ou 18.
- `publishBonusRoll`: transmite à mesa em aviso flutuante a rolagem extra de um bônus de Ataque/Ajuda.
- `applyDefenseBonuses`: executa o efeito de Autodefesa escolhido para o maior Grau alcançado.
- `resolvePlayerAttack`: executa ataque de personagem/NPC contra inimigo.
- `resolveEnemyAttack`: executa ataque de inimigo contra personagem/NPC.
- `resolveAbility`: executa teste e efeito de uma habilidade ativa.
- `resolveSpell`: desconta custos e executa teste/efeito de feitiço.
- `resolveHelp`: executa teste e efeito de Ajuda.
- `performRoll`: dispara uma ação da lista de rolagens padrão.
- `performCustomRoll`: executa a configuração de Rolamento Personalizado.
- `performConfiguredTest`: rola dados, soma atributo/MOD, compara com MS e registra o resultado.
- `claimDiceRoll`: valida aba, ficha vinculada ao jogador, MS publicada e cooldown local antes da rolagem.
- `rollSurvivalAttempt`: resolve uma tentativa de cada vez, atualiza fracassos/estado, grava o Histórico e anuncia o resultado à mesa.
- `appendRollHistory`: grava resultado/formula no Histórico compartilhado.

## Recomendações para a próxima revisão

As principais inconsistências de regra descritas acima foram corrigidas no código. Permanecem recomendações para trabalhos posteriores: validar em uma sala Owlbear com Mestre e vários jogadores; avaliar limite de tamanho para o conjunto de arquivos históricos arquivados; considerar `package-lock.json`, `npm ci` e fixação de Actions por SHA; rever imagens externas e fontes remotas; confirmar/remover apenas os candidatos a código e arquivos sem uso após verificar referências indiretas do Owlbear. A lista de trauma de Insano(a) aguarda o conteúdo do Mestre.
