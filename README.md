# Alma Missionária

Landing page institucional em português para cuidado terapêutico cristão em grupo, exclusivo para missionários atualmente em campo.

## Desenvolvimento

Site estático HTML, CSS e JavaScript, sem dependências externas de runtime, com uma função de servidor em `api/inscricao.js` para o formulário. Para testar localmente:

```sh
python3 -m http.server 8080
```

Abra http://localhost:8080. Publicação na Vercel: preset Other, raiz do repositório, sem comando de build. O formulário envia as respostas para `api/inscricao.js`, que as repassa com autenticação a um Google Apps Script responsável por registrá-las em um documento privado do Google Drive do idealizador e enviar notificação por e-mail sem dados pessoais. Após a confirmação do registro, a pessoa é direcionada ao Grupo VIP do WhatsApp. O contato direto é configurável na constante CONTACT de script.js.

Variáveis de ambiente na Vercel (produção, somente servidor): `APPS_SCRIPT_URL` (URL /exec do Apps Script), `WEBHOOK_SECRET` (mesmo segredo das Propriedades do script, mínimo 48 caracteres) e `WHATSAPP_GROUP_URL` (convite do Grupo VIP). Sem essas variáveis, o endpoint responde `INTEGRACAO_NAO_ATIVADA` e nenhum dado é registrado. Nunca coloque o segredo nem o link do grupo no código do navegador.

## Imagens

`assets/andre.jpg`: retrato profissional reaproveitado do repositório do próprio idealizador, andreschuindt/inspiragente.
`assets/hero.webp`: fotografia editorial ilustrativa, gerada por IA; não representa participante real.
