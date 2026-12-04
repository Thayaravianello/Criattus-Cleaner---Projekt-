# Backend - Criattus Solutions Cleaner 🧼

Este é um projeto de backend robusto, modular e escalável, desenvolvido em **Node.js + Express** para suportar integrações com **Supabase (Banco de dados PostgreSQL)**, **Resend (Envio de e-mails)** e publicação ágil no **Render**.

O projeto foi totalmente planejado para que, ao exportá-lo para o VS Code, você precise do menor esforço possível para conectar o frontend, realizar o deploy e colocar a operação em produção.

---

## 🚀 Arquitetura do Projeto

A estrutura foi organizada seguindo excelentes padrões de design de software:

```
backend/
├── src/
│   ├── server.js               # Evento inicial e ativação do Express
│   ├── controllers/            # Controladores de requisições de API
│   │   ├── admin.controller.js
│   │   ├── booking.controller.js
│   │   ├── contact.controller.js
│   │   ├── quote.controller.js
│   │   └── voucher.controller.js
│   ├── routes/                 # Definições de rotas express
│   │   ├── admin.routes.js
│   │   ├── booking.routes.js
│   │   ├── contact.routes.js
│   │   ├── quote.routes.js
│   │   └── voucher.routes.js
│   ├── services/               # Camada de serviços (Resend, Supabase, Vouchers)
│   │   ├── resend.service.js
│   │   ├── supabase.service.js
│   │   └── voucher.service.js
│   ├── middleware/             # Filtros de requisições (Auth, CORS, Erros)
│   │   ├── auth.middleware.js
│   │   ├── cors.middleware.js
│   │   └── error.middleware.js
│   └── utils/                  # Utilitários globaux
│       ├── generateVoucherCode.js
│       └── validation.js       # Schemas de validação Zod
├── package.json
├── .env.example
├── render.yaml                 # Configuração de Deploy Declarativo para o Render
└── README.md                   # Esta documentação detalhada
```

---

## 🛠️ Instalação e Desenvolvimento Local

### 1. Pré-requisitos
* Ter o **Node.js** instalado (Recomendado v18+)
* Ter o **npm** ou **yarn** instalado

### 2. Passo a Passo de Execução
1. Abra a pasta `backend/` no seu terminal favorito ou VS Code.
2. Copie o arquivo `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```
3. Instale as dependências:
   ```bash
   npm install
   ```
4. Execute em modo de desenvolvimento (com recarga automática via `nodemon`):
   ```bash
   npm run dev
   ```
5. Para rodar em modo de produção:
   ```bash
   npm start
   ```

O servidor começará a rodar em `http://localhost:5000` (ou na porta configurada no seu `.env`).

---

## 🗄️ Estrutura de Banco de Dados (Supabase)

Para configurar seu PostgreSQL no Supabase, crie as seguintes tabelas acessando o painel em **SQL Editor** no painel da sua conta e rodando este script SQL completo:

```sql
-- 1. Tabela de Clientes (customers)
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  company_name VARCHAR(255),
  customer_type VARCHAR(100) DEFAULT 'Privatkunde',
  address TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabela de Vouchers (vouchers)
CREATE TABLE IF NOT EXISTS vouchers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(100) UNIQUE NOT NULL,
  voucher_type VARCHAR(150) NOT NULL, -- '1 Stunde Reinigung kostenlos' ou '10% Rabatt im ersten Monat'
  status VARCHAR(50) DEFAULT 'noch_nicht_aktiviert', -- 'aktiv', 'noch_nicht_aktiviert', 'benutzt', 'abgelaufen', 'storniert'
  customer_id UUID REFERENCES customers (id) ON DELETE SET NULL,
  customer_name VARCHAR(255),
  customer_email VARCHAR(255),
  customer_phone VARCHAR(50),
  company_name VARCHAR(255),
  service_type VARCHAR(255),
  discount_type VARCHAR(50), -- 'Hour' ou 'Percentage'
  discount_value NUMERIC(10, 2), -- 1 ou 10
  valid_until DATE,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  internal_notes TEXT
);

-- 3. Tabela de Mensagens de Contato (contact_requests)
CREATE TABLE IF NOT EXISTS contact_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  service_type VARCHAR(255),
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tabela de Pedidos de Orçamento (quote_requests)
CREATE TABLE IF NOT EXISTS quote_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  address TEXT NOT NULL,
  service_type VARCHAR(255) NOT NULL,
  property_size NUMERIC(10,2) NOT NULL,
  rooms INT DEFAULT 0,
  bathrooms INT DEFAULT 0,
  frequency VARCHAR(100) NOT NULL,
  message TEXT,
  estimated_price NUMERIC(10,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabela de Agendamentos / Reservas (bookings)
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers (id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  service_type VARCHAR(255) NOT NULL,
  address TEXT NOT NULL,
  date DATE NOT NULL,
  time VARCHAR(50) NOT NULL,
  notes TEXT,
  voucher_code VARCHAR(100),
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'confirmed', 'completed', 'canceled'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

---

## ✉️ Configuração e Integração com o Resend

O **Resend** é utilizado para enviar e-mails transacionais elegantes com templates em alemão.

### Como configurar o Resend:
1. Registre uma conta gratuita em [resend.com](https://resend.com).
2. Vá para **Domains** no menu esquerdo e adicione o seu domínio oficial (ex: `criattussolution.com`).
3. Adicione as chaves DNS geradas pelo Resend (TXT, MX) no painel do seu registrador de domínio para verificar a autenticidade.
4. Obtenha uma chave de API na aba **API Keys**.
5. No arquivo `.env` do seu backend, configure:
   ```env
   RESEND_API_KEY=re_sua_chave_aqui
   RESEND_FROM_EMAIL=reini@criattussolution.com  # Deve corresponder ao seu domínio verificado
   ADMIN_RECEIVER_EMAIL=thayarasoaresferreira@gmail.com # Para onde os alertas de novos leads serão enviados
   ```

*Nota: Se você não configurar a chave `RESEND_API_KEY`, o backend rodará em modo Mock temporário, imprimindo todo o corpo do e-mail simulado diretamente no log do console sem crashar a aplicação.*

---

## ☁️ Deploy no Render (Node Web Service)

Criamos uma configuração declarativa baseada em `render.yaml` que agiliza o processo para você.

### Método 1: Pelo arquivo render.yaml (Recomendado)
1. Crie uma conta no [Render](https://render.com).
2. Conecte sua conta do GitHub ao Render.
3. Clique em **New +** e selecione **Blueprint**.
4. Selecione o repositório contendo seu projeto. O Render lerá automaticamente o arquivo `render.yaml` na raiz do backend e criará todos os recursos e campos de variáveis necessários de forma agrupada!
5. Preencha as propriedades necessárias no painel que ele solicitar e clique em Deploy.

### Método 2: Deploy manual passo a passo
1. Clique em **New +** no painel do Render e selecione **Web Service**.
2. Conecte seu repositório de código.
3. Configure os seguintes parâmetros de execução:
   * **Name**: `criattus-cleaner-backend`
   * **Language**: `Node`
   * **Root Directory**: `backend` (importante se você manter o frontend e o backend no mesmo repositório do Github!)
   * **Build Command**: `npm install`
   * **Start Command**: `npm start`
   * **Plan**: `Free`
4. Na seção **Advanced**, adicione as variáveis de ambiente baseadas no `.env` (ex: `RESEND_API_KEY`, `SUPABASE_URL`, etc.).
5. Clique em **Create Web Service**.

---

## 🔌 Conectando o Frontend ao Backend

No lado do Frontend, fornecemos um serviço mapeado em `src/services/api.js`. Quando você realizar o deploy no Render, ele te dará uma URL do tipo `https://criattus-cleaner-backend.onrender.com`.

No seu arquivo `.env` do Frontend (no VS Code), apenas altere a URL base de chamadas de API:

```env
VITE_API_BASE_URL=https://sua-url-do-backend.onrender.com
```

### Exemplos rápidos de testes de rotas da API em JSON:

#### 1. Criar novo Lead de Contato (`POST /api/contact`)
```json
{
  "name": "Alex Müller",
  "email": "alex.mueller@example.de",
  "phone": "+49 176 9991112",
  "serviceType": "Büroreinigung",
  "message": "Hallo, ich hätte gerne ein wöchentliches Angebot für unser Büro mit ca. 120m² Fläche."
}
```

#### 2. Calcular Orçamento (`POST /api/quote`)
```json
{
  "name": "Maria Fischer",
  "email": "maria.fischer@gmx.at",
  "phone": "+49 152 777666",
  "address": "Rosenheimer Str. 12, 81669 München",
  "serviceType": "Private Haushaltsreinigung",
  "propertySize": 85,
  "rooms": 3,
  "bathrooms": 1,
  "frequency": "Einmalig",
  "message": "Nur eine Grundreinigung nach Renovierungsarbeiten.",
  "estimatedPrice": 145
}
```

#### 3. Criar Gutschein no Painel Admin (`POST /api/vouchers/create`)
```json
{
  "voucher_type": "1 Stunde Reinigung kostenlos",
  "status": "aktiv",
  "customer_name": "Peter Becker",
  "customer_email": "peter.becker@beispiel.de",
  "customer_phone": "+49 172 888777",
  "valid_until": "2026-10-31",
  "internal_notes": "Aktion für treuen Kunden"
}
```

---

¡Tudo pronto e preparado! Dessa forma, seu projeto está totalmente orquestrado e seguro para se conectar instantaneamente no VS Code. 🧼🌟
