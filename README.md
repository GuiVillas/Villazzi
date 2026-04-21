# 🌌 Universe Blox Ticket Bot

Bot de tickets para Discord com sistema de seleção de categorias, atendimento por admins e logs.

---

## 📋 Funcionalidades

- ✅ Painel de tickets com **menu de seleção** (igual ao print)
- ✅ Categorias: Suporte, Denúncias, Comprar, Pedir Stock, Vender
- ✅ Canal privado criado automaticamente para cada ticket
- ✅ Botão **"Atender"** para admins/suporte reivindicarem o ticket
- ✅ Botão **"Fechar Ticket"** com confirmação
- ✅ Canal de **logs** para registrar tickets fechados
- ✅ Proteção: usuário não pode abrir 2 tickets ao mesmo tempo

---

## 🛠️ Configuração Inicial

### 1. Criar o Bot no Discord

1. Acesse [discord.com/developers/applications](https://discord.com/developers/applications)
2. Clique em **"New Application"** → dê um nome
3. Vá em **"Bot"** → clique em **"Add Bot"**
4. Ative as 3 opções em **"Privileged Gateway Intents"**:
   - `PRESENCE INTENT`
   - `SERVER MEMBERS INTENT`
   - `MESSAGE CONTENT INTENT`
5. Copie o **Token** (guarde com segredo!)
6. Vá em **"OAuth2 > General"** e copie o **Client ID**

### 2. Convidar o Bot para seu Servidor

Acesse esta URL (substitua `SEU_CLIENT_ID`):
```
https://discord.com/api/oauth2/authorize?client_id=SEU_CLIENT_ID&permissions=8&scope=bot+applications.commands
```
*(Permissão 8 = Administrador — recomendado para facilitar)*

### 3. Pegar os IDs necessários

Ative o **Modo Desenvolvedor** no Discord:
`Configurações → Avançado → Modo Desenvolvedor`

- **Guild ID**: clique com botão direito no servidor → *Copiar ID*
- **Category ID**: crie uma categoria chamada "🎫 Tickets" → clique direito → *Copiar ID*
- **Admin Role ID**: clique direito no cargo de admin/suporte → *Copiar ID*
- **Log Channel ID**: crie um canal #logs-tickets → clique direito → *Copiar ID*

### 4. Configurar o .env

Copie `.env.example` para `.env` e preencha:
```env
TOKEN=seu_token_aqui
CLIENT_ID=seu_client_id_aqui
GUILD_ID=id_do_servidor_aqui
TICKET_CATEGORY_ID=id_da_categoria_aqui
ADMIN_ROLE_ID=id_do_cargo_admin_aqui
LOG_CHANNEL_ID=id_do_canal_logs_aqui
```

---

## 🚀 Como Rodar Localmente

```bash
# Instalar dependências
npm install

# Iniciar o bot
npm start
```

---

## 🌐 Hospedagem GRATUITA 24/7

### Opção 1: Railway (Recomendado ⭐)

1. Crie uma conta em [railway.app](https://railway.app)
2. Clique em **"New Project" → "Deploy from GitHub repo"**
3. Faça upload do código (ou conecte ao GitHub)
4. Vá em **"Variables"** e adicione todas as variáveis do `.env`
5. O bot sobe automaticamente!

> Railway oferece **$5/mês grátis** — suficiente para um bot 24/7.

### Opção 2: Render

1. Crie uma conta em [render.com](https://render.com)
2. Clique em **"New" → "Background Worker"**
3. Conecte seu repositório GitHub
4. **Build Command:** `npm install`
5. **Start Command:** `node src/index.js`
6. Adicione as variáveis de ambiente
7. Deploy!

> ⚠️ No plano gratuito do Render, o serviço "dorme" após inatividade. Use Railway para 24/7.

### Opção 3: Koyeb

1. Crie conta em [koyeb.com](https://koyeb.com)
2. **"Create App" → "GitHub"** → selecione o repositório
3. Adicione as variáveis de ambiente
4. Deploy gratuito e sem sleep!

---

## 📖 Como Usar

### Criar o painel de tickets:
```
/ticket-panel
```
*(apenas administradores podem usar)*

Isso vai criar o embed com o menu de seleção no canal atual.

### Fechar um ticket manualmente:
```
/fechar-ticket
```
*(apenas admins/suporte)*

### Fluxo do ticket:
1. Usuário seleciona a categoria no menu
2. Canal privado é criado automaticamente
3. Admin clica **"📋 Atender"** para reivindicar
4. Qualquer um dos dois pode clicar **"🔒 Fechar Ticket"**
5. Canal é deletado após 5 segundos + log registrado

---

## 🎨 Personalização

Para **adicionar/remover categorias**, edite `src/utils/ticketConfig.js`:

```js
{
  value: 'suporte',         // ID interno (sem espaços)
  label: 'Suporte',         // Nome exibido no menu
  description: 'Ajuda...',  // Descrição no menu
  emoji: '🔴',              // Emoji do menu
  color: 0xED4245,          // Cor do embed (hex)
  title: '🔴 Suporte',      // Título do embed do canal
}
```

---

## ❓ Problemas Comuns

| Erro | Solução |
|------|---------|
| `Missing Permissions` | Certifique que o bot tem permissão de gerenciar canais na categoria |
| Comandos não aparecem | Verifique o `GUILD_ID` no `.env` |
| Canal não criado na categoria | Verifique o `TICKET_CATEGORY_ID` |
| Bot offline | Verifique o `TOKEN` |
"# Villazzi" 
"# Villazzi" 
