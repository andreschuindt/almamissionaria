'use strict';
/**
 * Alma Missionária — recebimento confidencial de inscrições.
 *
 * Fluxo: formulário do site -> esta função (servidor Vercel)
 *        -> Google Apps Script (autenticado por segredo)
 *        -> documento privado no Google Drive do responsável.
 *
 * Variáveis de ambiente (somente no servidor, nunca no navegador):
 *   APPS_SCRIPT_URL    URL /exec do aplicativo da Web do Apps Script
 *   WEBHOOK_SECRET     mesmo segredo das Propriedades do script
 *   WHATSAPP_GROUP_URL link de convite do Grupo VIP (opcional;
 *                      só é devolvido após o registro confirmado)
 *
 * Nenhum dado pessoal é gravado em log por esta função.
 */

const TEMPOS = [
  'Menos de 1 ano',
  '1 a 3 anos',
  '4 a 5 anos',
  '6 a 10 anos',
  '11 a 20 anos',
  'Mais de 20 anos'
];

function texto(valor, limite, obrigatorio) {
  if (valor === undefined || valor === null) valor = '';
  if (typeof valor !== 'string') return null;
  const resultado = valor.trim();
  if (resultado.length > limite) return null;
  if (obrigatorio && !resultado) return null;
  return resultado;
}

function validar(dados) {
  if (!dados || typeof dados !== 'object') return null;
  // Campo-armadilha anti-spam: humanos não o preenchem.
  if (texto(dados.website, 200, false)) return null;

  const inscricao = {
    id: texto(dados.id, 36, true),
    nome: texto(dados.nome, 100, true),
    email: texto(dados.email, 140, true),
    whatsapp: texto(dados.whatsapp, 30, true),
    tempo: texto(dados.tempo, 50, true),
    missao: texto(dados.missao, 600, true),
    desafios: texto(dados.desafios, 2000, false),
    expectativas: texto(dados.expectativas, 1000, false),
    ativo: dados.ativo === true,
    consentimento: dados.consentimento === true,
    versaoConsentimento: dados.versaoConsentimento,
    modo: 'producao'
  };

  if (Object.values(inscricao).some(v => v === null)) return null;
  if (!/^[a-f0-9-]{36}$/i.test(inscricao.id)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inscricao.email)) return null;
  if (!/^[0-9+()\s-]{8,30}$/.test(inscricao.whatsapp)) return null;
  if (!TEMPOS.includes(inscricao.tempo)) return null;
  if (!inscricao.ativo || !inscricao.consentimento) return null;
  if (inscricao.versaoConsentimento !== '2026-12-14-v1') return null;
  return inscricao;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.status(405).json({ sucesso: false, codigo: 'METODO_INVALIDO' });
    return;
  }

  const appsScriptUrl = process.env.APPS_SCRIPT_URL;
  const segredo = process.env.WEBHOOK_SECRET;
  if (!appsScriptUrl || !segredo || segredo.length < 48) {
    res.status(503).json({ sucesso: false, codigo: 'INTEGRACAO_NAO_ATIVADA' });
    return;
  }

  let dados = req.body;
  if (typeof dados === 'string') {
    if (dados.length > 16000) {
      res.status(413).json({ sucesso: false, codigo: 'REQUISICAO_MUITO_GRANDE' });
      return;
    }
    try { dados = JSON.parse(dados); } catch (_) { dados = null; }
  }

  const inscricao = validar(dados);
  if (!inscricao) {
    res.status(400).json({ sucesso: false, codigo: 'DADOS_INVALIDOS' });
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const resposta = await fetch(appsScriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...inscricao, segredo }),
      redirect: 'follow',
      signal: controller.signal
    });
    const resultado = await resposta.json().catch(() => null);
    if (!resultado || resultado.sucesso !== true) {
      res.status(502).json({
        sucesso: false,
        codigo: (resultado && resultado.codigo) || 'FALHA_NO_RECEBIMENTO'
      });
      return;
    }

    const grupo = process.env.WHATSAPP_GROUP_URL || '';
    res.status(200).json({
      sucesso: true,
      duplicado: resultado.duplicado === true,
      redirectUrl: /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+/.test(grupo)
        ? grupo
        : null
    });
  } catch (_) {
    res.status(502).json({ sucesso: false, codigo: 'FALHA_NO_RECEBIMENTO' });
  } finally {
    clearTimeout(timeout);
  }
};
