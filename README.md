# Alma Missionária

Landing page institucional em português para cuidado terapêutico cristão em grupo, exclusivo para missionários atualmente em campo.

## Desenvolvimento

Site estático HTML, CSS e JavaScript, sem dependências externas de runtime. Para testar localmente:

```sh
python3 -m http.server 8080
```

Abra http://localhost:8080. Publicação na Vercel: preset Other, raiz do repositório, sem comando de build. O formulário encaminha dados voluntariamente ao WhatsApp profissional, não grava dados em banco e não confirma vaga automaticamente. O contato é configurável na constante CONTACT de script.js. Antes de campanhas, valide número, regras dos grupos, política de privacidade e fluxos de atendimento.

## Imagens

`assets/andre.jpg`: retrato profissional reaproveitado do repositório do próprio idealizador, andreschuindt/inspiragente.
`assets/hero.webp`: fotografia editorial ilustrativa, gerada por IA; não representa participante real.
