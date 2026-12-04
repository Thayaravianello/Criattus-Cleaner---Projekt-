# Criattus Solutions Cleaner — Full-Stack Portal Gaste & Admin

Este é o repositório completo e unificado da plataforma **Criattus Solutions Cleaner**, uma aplicação de alta fidelidade para serviços de limpeza residencial de luxo e ecológica na Alemanha. O sistema possui um portal completo para clientes (Gutscheine, acompanhamento e perfil) e um portal administrativo unificado para controle de clientes, agendamentos, orçamentos e relatórios de limpeza.

---

## 🏗️ Arquitetura do Sistema

A aplicação foi estruturada em um padrão **Full-Stack unificado (SPA + API)** de uma única porta para simplificar o desenvolvimento local, compilação e deploy:

- **Frontend**: Single Page Application (SPA) construída com **React 19**, **Vite 6** e estilizada com **Tailwind CSS**.
- **Backend**: Servidor **Express (Node.js)** robusto rodando em TypeScript com `tsx`, que gerencia endpoints de API, uploads e intermediação com provedores.
- **Banco de Dados**: Gerenciado via **Firebase Firestore** para persistência distribuída em tempo-real.
- **Envio de E-mails**: Integrado com a API da **Resend** para e-mails institucionais e notificações automáticas de agendamentos/redirecionamentos em sandbox.
- **Uploads Permanentes**: Integrado com a infraestrutura S3-compatível do **Cloudflare R2** com fallback automático para armazenamento local.
- **Assistente AI**: Integrada com o SDK da **Google Gemini API** (`@google/genai`) para chatbots e interações automatizadas com o sistema de suporte.

---

## 🚀 Como Rodar Localmente (VS Code)

Siga os passos abaixo após exportar e extrair o arquivo ZIP do projeto:

### 1. Pré-requisitos
- Ter o **Node.js** instalado (Recomendado v18+ ou v22+).
- Editor de código de sua preferência (**VS Code** altamente recomendado).

### 2. Instalação e Execução
Abra o terminal na pasta raiz do projeto e execute:

```bash
# 1. Instalar todas as dependências do Frontend e Backend
npm install

# 2. Criar e configurar as variáveis de ambiente
cp .env.example .env
```

Abra o arquivo `.env` gerado e preencha suas credenciais (veja a seção [Configuração dos Serviços](#-configuração-dos-serviços) abaixo para detalhes).

```bash
# 3. Rodar em ambiente de desenvolvimento (Frontend e Backend juntos com HMR ativo)
npm run dev
```

O servidor local iniciará em **`http://localhost:3000`**. O backend processará as rotas em `/api/*` e o Vite servirá dinamicamente o frontend na mesma porta!

---

## 📦 Compilação para Produção

Para testar o build final localmente antes de publicar ou em servidores VPS convencionais:

```bash
# 1. Compilar o Frontend React estático para a pasta dist/
npm run build

# 2. Iniciar o servidor Express de produção unificado
npm start
```

O Express identificará o `NODE_ENV=production` e servirá a pasta `dist/` estaticamente além de expor as rotas de API na porta configurada (padrão `3000`).

---

## 🛠️ Configuração dos Serviços

### 1. 🔥 Firebase Firestore (Banco de Dados)
O portal salva clientes, agendamentos, orçamentos, logs de email e configurações no Firebase Firestore de forma assíncrona.

#### Configuração:
1. Acesse o [Console do Firebase](https://console.firebase.google.com/) e crie um projeto.
2. Ative o serviço **Cloud Firestore** em modo produção ou teste. Reserve a região mais próxima (ex: `europe-west3` para Frankfurt).
3. Vá em "Configurações do Projeto" -> Adicione um aplicativo Web.
4. Copie as chaves do objeto de configuração gerado e cole no seu arquivo `.env`:
   ```env
   FIREBASE_API_KEY=AIzaSy...
   FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
   FIREBASE_PROJECT_ID=seu-projeto
   FIREBASE_STORAGE_BUCKET=seu-projeto.appspot.com
   FIREBASE_MESSAGING_SENDER_ID=123...
   FIREBASE_APP_ID=1:123...:web:...
   FIREBASE_MEASUREMENT_ID=G-...
   FIREBASE_FIRESTORE_DATABASE_ID=(default)
   ```
5. *(Opcional)* Se você possuir regras de segurança prontas, configure o arquivo `firestore.rules` incluído neste repositório.

---

### 2. 📧 Resend (Envio de E-mails)
Usado para notificar os clientes com suas credenciais de primeiro login, redefinição de senhas e confirmações de novos agendamentos criados.

#### Configuração:
1. Crie uma conta no [Resend](https://resend.com/).
2. Obtenha uma chave de API na aba "API Keys".
3. Configure as variáveis no seu `.env`:
   ```env
   RESEND_API_KEY=re_sua_chave_aqui
   # Endereço remetente verificado no Resend. Se usar o padrão grátis, deixe exatamente como onboarding@resend.dev
   RESEND_FROM="Criattus Solutions" <onboarding@resend.dev>
   # Seu email de administração para receber alertas de contatos/redirecionamento de sandbox
   RESEND_TO=thayarasoaresferreira@hotmail.com
   ```
4. **Alerta de Sandbox**: Por padrão, contas Resend sem domínio próprio verificado rodam em Modo Sandbox. Na sandbox, a API **só envia e-mails para o endereço dono da conta**. O backend integrado neste projeto possui um **redirecionador inteligente automático** que detecta se a conta está em sandbox e redireciona qualquer e-mail de cliente para você, com um banner explicativo.

---

### 3. ☁️ Cloudflare R2 (Armazenamento de Imagens)
Usado para armazenar fotos de portfólio (Antes/Depois) e comprovantes de limpeza. É um serviço compatível com a API S3 da AWS com tráfego de saída gratuito.

#### Configuração (Opcional):
*Nota: Se você não preencher estas chaves no `.env`, o servidor automaticamente salvará os arquivos na pasta física `/uploads` e os servirá estaticamente de lá. Útil para deployments simples em VPS ou contêineres persistentes.*

1. Crie uma conta na [Cloudflare](https://dash.cloudflare.com/) e ative os buckets R2.
2. Crie um novo bucket chamado (ex: `criattus-media`).
3. Vá na aba "Settings" do bucket:
   - Ative um **Subdomínio de Desenvolvimento R2** público ou monte um domínio próprio (Custom Domain). Copie essa URL pública.
   - Configure o **CORS** do bucket para permitir requisições do seu domínio (veja exemplo em "Configurações CORS R2" no final).
4. No painel principal do R2, crie um token de API (R2 API Token) com permissão de leitura/escrita e copie suas credenciais:
   ```env
   R2_ACCOUNT_ID=seu_account_id_hexadecimal
   R2_ACCESS_KEY_ID=sua_access_key
   R2_SECRET_ACCESS_KEY=sua_secret_key
   R2_BUCKET_NAME=nome-do-bucket
   R2_PUBLIC_URL=https://sua-url-publica-r2.cloudflare.com
   ```

---

### 4. 🧠 Google Gemini API (Suporte com Inteligência Artificial)
O chat no Portal de Relatórios e Suporte permite que os administradores e clientes conversem com um agente virtual inteligente treinado no escopo de serviços de limpeza eco-luxo.

#### Configuração:
1. Acesse o [Google AI Studio](https://aistudio.google.com/).
2. Obtenha uma **Gemini API Key**.
3. Adicione ao seu arquivo `.env`:
   ```env
   GEMINI_API_KEY=sua_gemini_key_aqui
   ```

---

## 📋 Lista Contas Administrativas Padrão

Por conveniência de primeiro login, o backend inicializa o banco de dados do Firestore automaticamente com as seguintes credenciais para você acessar o Admin Portal imediatamente:

- **E-Mail Administrativo**: `admincleaner@criattussolution.com`
- **Senha Administrativa**: `291508172322Vianello`

Se você quiser alterar essas credenciais na inicialização automática do banco, ajuste as variáveis de ambiente:
```env
ADMIN_EMAIL=admincleaner@criattussolution.com
ADMIN_PASSWORD=291508172322Vianello
ADMIN_TOKEN=criattus_admin_placeholder_token   # Token Bearer para segurança das rotas
```

---

## ✈️ Guia de Deploy (Hospedagem)

O aplicativo está pronto para ser implantado de forma extremamente rápida em **Render.com**, **Railway.app**, **Vercel** com Express, **VPS Dedicadas**, ou em contêineres **Google Cloud Run**.

### Opção A: Deploy no Render.com (Recomendado & Simples)
1. Crie um serviço do tipo **Web Service** no [Render](https://render.com/).
2. Conecte com seu repositório Git (GitHub ou GitLab).
3. Selecione o ambiente **Node**.
4. Configure os comandos:
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
5. Vá na aba **Environment Variables** e insira os campos do seu `.env` com as chaves reais de produção.
6. Certifique-se de que a variável `NODE_ENV` está definida como `production` para que o servidor sirva o frontend de forma unificada.

### Opção B: Deploy no VPS Tradicional (DigitalOcean / AWS EC2)
1. Clone seu código na máquina local usando SSH.
2. Instale o Node.js e o PM2 globalmente: `npm install -g pm2`.
3. Navegue até a pasta do projeto.
4. Execute `npm install` e prepare o `.env` de produção.
5. Compile o frontend: `npm run build`.
6. Use o PM2 para iniciar a aplicação e mantê-la no ar:
   ```bash
   pm2 start npm --name "criattus-portal" -- start
   pm2 save
   pm2 startup
   ```

---

## 🏁 Checklist Pós-Exportação

Ao abrir este projeto em sua própria máquina, complete os seguintes passos na ordem indicada para garantir o funcionamento total:

### No Editor local (VS Code):
- [ ] **Passo 1**: Certifique-se de que o Node.js v18 ou v22 está ativo (`node -v`).
- [ ] **Passo 2**: Instale as dependências executando `npm install`.
- [ ] **Passo 3**: Duplique o `.env.example`, mude o nome para `.env` e configure todas os seus respectivos tokens do Firebase, Resend, Gemini e Cloudflare R2.
- [ ] **Passo 4**: Execute `npm run build` para garantir que o compilador TypeScript e o bundling do Vite rodam sem erros.
- [ ] **Passo 5**: Execute `npm run dev` e acesse o painel administrativo usando as credenciais padrão do Administrador.

### No Provedor de Hospedagem (Ex: Render ou Railway):
- [ ] **Passo 1**: Conecte o repositório Git correspondente para builds contínuos automáticos.
- [ ] **Passo 2**: Configure a variável global `NODE_ENV=production` nas configurações de ambiente do provedor.
- [ ] **Passo 3**: Configure a variável `VITE_API_URL` apontando para o seu subdomínio configurado na hospedagem (Ex: `https://meu-limpador.onrender.com`).
- [ ] **Passo 4**: Certifique-se de preencher as variáveis do Firebase e da Resend para que o sistema de login, as ações do CRM e as notificações por e-mail entrem em atividade real de produção com facilidade.
- [ ] **Passo 5**: Verifique os custos e os planos de cotas de leitura de seus respectivos serviços de nuvem para precaver gargalos.

---

### *Anexo: Configuração CORS Recomendada para Cloudflare R2 (Buckets)*
Se você optar por utilizar uploads permanentes no Cloudflare R2, adicione as regras JSON abaixo na aba **CORS Policy** nas configurações do seu bucket R2, garantindo que o seu frontend em produção (ou porta localhost do desenvolvedor) consiga recuperar e renderizar imagens e relatórios de limpeza sem bloqueios de segurança do web browser:

```json
[
  {
    "AllowedOrigins": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": [],
    "MaxAgeSeconds": 3000
  }
]
```
