# Caixa de pedidos: como instalar (uma vez só)

Isto cria o "recebedor": um pedacinho de programa no Google dela que guarda os pedidos
e as fotos que as clientes mandam pelo link. Leva uns 10 minutos.
Precisa ser feito **logado na conta Google dela** (as fotos ficam no Drive dela).

## 1. Criar o recebedor
1. Abra https://script.google.com e toque em **Novo projeto**.
2. Apague o que já estiver no editor e cole **todo** o conteúdo do arquivo `recebedor.gs`.
3. Na primeira linha de código, troque `TROQUE-ESTA-SENHA` por uma senha só sua
   (ex.: `lingerie-2027-xyz`). Guarde essa senha: o app vai pedir.
4. Toque em **Salvar** (ícone de disquete).

## 2. Autorizar o Drive (uma vez)
1. No editor, na lista ao lado de **Executar**, escolha a função **autorizar**.
2. Clique em **Executar** (não em Depuração).
3. Na janela que abrir: **Revisar permissões** → conta → **Avançado** → **Acessar (não seguro)** → **Permitir**.
4. Confira no Drive: nasce a pasta **Pedidos recebidos (link)**.

## 3. Publicar
1. Toque em **Implantar → Nova implantação**.
2. Em "Tipo", escolha **App da Web**.
3. **Executar como:** *Eu* (a conta dela).
4. **Quem pode acessar:** *Qualquer pessoa*.
5. Toque em **Implantar**. O Google vai pedir autorização (acesso ao Drive): aceite.
   Se aparecer "app não verificado", toque em *Avançado → Acessar (não seguro)*: é o seu próprio programa.
6. Copie o **URL do app da Web** (termina em `/exec`).

## 4. Ligar no app
1. No app, abra **Vendas** e toque em **Pedidos pelo link das clientes**.
2. Cole o URL (ou só o código do meio dele) e a senha, e coloque o WhatsApp dela. **Salvar**.
3. O app mostra o **Link para as clientes**. Toque em **Copiar link** e mande para as clientes.

## Como funciona no dia a dia
- A cliente abre o link, preenche e tira as fotos das etiquetas.
- Em **Vendas** aparece "📥 N pedidos novos". Toque, veja o pedido e toque em **Aceitar**.
- O app abre o **Lançar venda** já preenchido (cliente, peças, valor e fotos). Confira o lote e lance.
- Se a cliente não estiver cadastrada, ela é cadastrada com o nome e o WhatsApp que mandou.

## Cuidados
- Quem tem o link consegue mandar pedido. Mande só para as clientes. Se vazar, publique de novo
  (Implantar → Gerenciar implantações → Nova versão) ou crie uma nova implantação e gere um link novo.
- A **senha** protege a leitura: sem ela ninguém vê os pedidos nem as fotos.
- Os pedidos aceitos vão para a subpasta "Aceitos", dentro da pasta "Pedidos recebidos (link)" no Drive dela.
  Os descartados vão para a lixeira do Drive e somem sozinhos em 30 dias.
- Se mudar o código do `recebedor.gs` depois, é preciso **publicar uma nova versão**
  (Implantar → Gerenciar implantações → lápis → Versão: Nova versão).
