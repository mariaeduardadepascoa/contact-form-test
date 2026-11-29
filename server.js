require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

function isEmailValid(email) {
    // Verifica se o email está definido e não é muito longo
    if (!email || email.length > 254) return false;
    // Usa uma única verificação de regex para as partes padrão do email
    if (!emailRegex.test(email)) return false;
    // Divide uma vez e realiza verificações de comprimento nas partes
    const parts = email.split('@');
    if (parts[0].length > 64) return false;
    // Realiza verificações de comprimento nas partes do domínio
    const domainParts = parts[1].split('.');
    if (domainParts.some(part => part.length > 63)) return false;
    // Se todas as verificações passarem, o email é válido
    return true;
}

// Middleware
app.use(express.static('public'));
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'contactform.html'));
});

// Função para verificar o reCAPTCHA
async function verifyRecaptcha(token) {
    const recaptchaSecret = process.env.RECAPTCHA_SECRET_KEY;
    const recaptchaUrl = `https://www.google.com/recaptcha/api/siteverify?secret=${recaptchaSecret}&response=${token}`;
    const response = await fetch(recaptchaUrl, { method: 'POST' });
    const result = await response.json();
    return result.success;
}

// Endpoint para lidar com submissão de formulário e enviar email
app.post('/send-email', async (req, res) => {
    const {
        name,
        email,
        subject,
        message,
        'g-recaptcha-response': recaptchaToken
    } = req.body;

    if (!name || !email || !subject || !message || !recaptchaToken) {
        return res.status(400).json({
            status: 'error',
            message: 'Campos obrigatórios faltando!'
        });
    }

    // Verifica o reCAPTCHA
    const isRecaptchaValid = await verifyRecaptcha(recaptchaToken);

    if (!isRecaptchaValid) {
        return res.status(400).json({
            status: 'error',
            message: 'Verificação do reCAPTCHA falhou. Por favor, tente novamente.'
        });
    }

    // Valida o email
    if (!isEmailValid(email)) {
        return res.status(400).json({
            status: 'error',
            message: 'Email não é válido. Por favor, tente novamente!'
        });
    }

    // Cria um objeto de transporte
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        secure: false, // use false para STARTTLS; true para SSL na porta 465
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        }
    });

    // Configura o objeto mailOptions
    const mailOptions = {
        from: process.env.EMAIL_FROM,
        to: process.env.EMAIL_TO,
        replyTo: email,
        subject: subject,
        text: `From: ${name}\nEmail:${email}\n\n${message}`
    };

    // Envia o email
    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.log('Erro:', error);
            return res.status(500).json({
                status: 'error',
                message: 'Falha ao enviar email devido a erro no servidor.'
            });
        } else {
            console.log('Email enviado: ' + info.response);
            return res.status(200).json({
                status: 'success',
                message: 'Email enviado com sucesso'
            });
        }
    });
});

app.listen(PORT, () => {
    console.log(`Servidor funcionando na porta ${PORT}`);
});
