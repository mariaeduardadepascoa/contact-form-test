# Formulário de contato com Node.js

Projeto de formulário de contato feito com Node.js e Express. O servidor valida os dados e o reCAPTCHA e envia a mensagem pelo SMTP do Mailtrap usando o Nodemailer.

## Requisitos

- Node.js instalado
- Uma conta Mailtrap com credenciais SMTP de envio
- Chaves do reCAPTCHA v2 configuradas para `localhost`

## Instalação

No terminal, dentro da pasta do projeto, instale as dependências:

```bash
npm install
```

## Configuração

Crie um arquivo `.env` na raiz do projeto com estas variáveis:

```env
PORT=3200
SMTP_HOST=live.smtp.mailtrap.io
SMTP_PORT=587
SMTP_USER=api
SMTP_PASS=SEU_TOKEN_SMTP_DO_MAILTRAP
EMAIL_FROM=SEU_REMETENTE_AUTORIZADO_NO_MAILTRAP
EMAIL_TO=EMAIL_QUE_RECEBERA_AS_MENSAGENS
RECAPTCHA_SECRET_KEY=SUA_SECRET_KEY_DO_RECAPTCHA
```

No Mailtrap, copie as credenciais em **Sending Domains → seu domínio → Integration → SMTP → Transactional**. Para essa configuração, `SMTP_USER` é `api` e `SMTP_PASS` é o token indicado pelo Mailtrap. O endereço de `EMAIL_FROM` precisa ser autorizado no domínio de envio. `EMAIL_TO` é o endereço que receberá as mensagens.

A site key do reCAPTCHA está no atributo `data-sitekey` de `public/contactform.html`. A `RECAPTCHA_SECRET_KEY` do `.env` é usada pelo servidor para verificar a resposta do formulário. Configure o reCAPTCHA v2 para permitir `localhost` durante o desenvolvimento.

Não compartilhe nem envie o arquivo `.env` para o GitHub. Ele está listado no `.gitignore`.

## Executar em desenvolvimento

Inicie o servidor com Nodemon:

```bash
npm run dev
```

Abra no navegador o endereço mostrado no terminal. Com `PORT=3200`, o endereço é:

```text
http://localhost:3200
```

## Envio do formulário

O formulário envia os campos para a rota `POST /send-email`. O servidor verifica se os campos foram preenchidos, valida o formato do e-mail e verifica o reCAPTCHA antes de enviar a mensagem pelo Mailtrap.
