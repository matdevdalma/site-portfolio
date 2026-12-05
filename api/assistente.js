// Função serverless (roda na Vercel, não no navegador).
// POR QUE EXISTE: a chave da API do Claude não pode ficar no JavaScript do site,
// senão qualquer pessoa copia e gasta o crédito. Aqui ela fica numa variável de
// ambiente (ANTHROPIC_API_KEY) que só o servidor enxerga.
//
// Fluxo: site envia a pergunta -> esta função valida, limita e chama o Claude -> devolve só o texto.

import Anthropic from '@anthropic-ai/sdk';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { PERFIL, INSTRUCOES } from './_conhecimento.js';

// Sites que podem chamar esta função (CORS). O GitHub Pages e os servidores locais de teste.
const ORIGENS_PERMITIDAS = [
  'https://matdevdalma.github.io',
  'http://127.0.0.1:5500', // Live Server
  'http://localhost:5500',
  'http://localhost:8000', // python -m http.server
];

// Modelo do Claude. Para gastar muito menos, troque por 'claude-haiku-5-5'.
const MODELO = 'claude-opus-5-5';

// Limites para proteger o crédito da API
const MAX_CARACTERES = 500;        // tamanho máximo de uma pergunta
const MAX_MENSAGENS = 10;          // histórico enviado ao Claude
const LIMITE_PERGUNTAS = 5;        // perguntas por visitante (por IP)...
const JANELA_MS = 24 * 60 * 60 * 1000; // ...a cada 24 horas

// Contador simples em memória. Atenção: a Vercel pode rodar várias cópias da função
// e zerar a memória entre chamadas, então isto é só uma barreira a mais
// (o navegador também conta as 5 perguntas). A proteção de verdade é o crédito
// pré-pago sem recarga automática + o limite de gasto no Console da Anthropic.
const pedidosPorIp = new Map();

function passouDoLimite(ip) {
  const agora = Date.now();
  const recentes = (pedidosPorIp.get(ip) || []).filter((t) => agora - t < JANELA_MS);
  if (recentes.length >= LIMITE_PERGUNTAS) return true;
  recentes.push(agora);
  pedidosPorIp.set(ip, recentes);
  return false;
}

// Os projetos vêm do mesmo JSON que o site usa
function carregarProjetos() {
  const caminho = path.join(process.cwd(), 'data', 'projetos.json');
  const projetos = JSON.parse(readFileSync(caminho, 'utf8'));
  return projetos.map((p) => [
    `Projeto: ${p.titulo} (${p.categoria}, ${p.status.progresso}% · ${p.status.texto})`,
    `Descrição: ${p.descricao}`,
    `Problema: ${p.problema}`,
    `Solução: ${p.solucao}`,
    `Tecnologias: ${p.stack.join(', ')}`,
    `Aprendizados: ${p.aprendizados}`,
    p.ia ? `Como usou IA: a IA ${p.ia.fez} Ele: ${p.ia.eu} Correções: ${p.ia.corrigi}` : '',
    `Publicado em: ${p.demo || p.github}`,
  ].filter(Boolean).join('\n')).join('\n\n');
}

// Monta o texto de sistema uma vez por instância (não muda entre perguntas)
const SISTEMA = `${INSTRUCOES}\n\n<informacoes>\n${PERFIL}\n\nPROJETOS:\n${carregarProjetos()}\n</informacoes>`;

// new Anthropic() lê a chave de ANTHROPIC_API_KEY automaticamente.
// Criado só no primeiro pedido: se a chave faltar, o erro vira uma resposta amigável
// em vez de derrubar a função inteira ao carregar.
let cliente = null;
function obterCliente() {
  if (!cliente) cliente = new Anthropic();
  return cliente;
}

// Aceita só mensagens no formato esperado: [{ role: 'user'|'assistant', content: 'texto' }]
function validarMensagens(mensagens) {
  if (!Array.isArray(mensagens) || mensagens.length === 0) return 'Envie ao menos uma pergunta.';
  const recentes = mensagens.slice(-MAX_MENSAGENS);
  for (const m of recentes) {
    if (!['user', 'assistant'].includes(m?.role) || typeof m.content !== 'string') return 'Formato de mensagem inválido.';
    if (m.content.length > MAX_CARACTERES) return `A pergunta pode ter no máximo ${MAX_CARACTERES} caracteres.`;
  }
  if (recentes[0].role !== 'user' || recentes.at(-1).role !== 'user') return 'A conversa deve começar e terminar com uma pergunta.';
  return null;
}

export default async function handler(req, res) {
  // CORS: responde só para os sites da lista
  const origem = req.headers.origin;
  if (ORIGENS_PERMITIDAS.includes(origem)) {
    res.setHeader('Access-Control-Allow-Origin', origem);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(204).end(); // "pré-voo" do navegador
  if (req.method !== 'POST') return res.status(405).json({ erro: 'Use POST.' });
  if (!ORIGENS_PERMITIDAS.includes(origem)) return res.status(403).json({ erro: 'Origem não permitida.' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'desconhecido';
  if (passouDoLimite(ip)) {
    return res.status(429).json({ erro: `Você chegou ao limite de ${LIMITE_PERGUNTAS} perguntas por dia. Para continuar a conversa, fale com o Matheus pelo e-mail matdevdalma@gmail.com.`, limite: true });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('Falta a variável de ambiente ANTHROPIC_API_KEY na Vercel.');
    return res.status(503).json({ erro: 'Assistente ainda não configurado. Fale com o Matheus pelo e-mail.' });
  }

  const mensagens = req.body?.mensagens;
  const problema = validarMensagens(mensagens);
  if (problema) return res.status(400).json({ erro: problema });

  try {
    const resposta = await obterCliente().beta.messages.create({
      model: MODELO,
      max_tokens: 1024,                  // respostas curtas: também limita o custo
      output_config: { effort: 'low' },  // perguntas simples não precisam de raciocínio longo
      // Se o modelo recusar por política de segurança, a API tenta de novo em outro modelo
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      cache_control: { type: 'ephemeral' }, // reaproveita o texto de sistema entre perguntas
      system: SISTEMA,
      messages: mensagens.slice(-MAX_MENSAGENS),
    });

    if (resposta.stop_reason === 'refusal') {
      return res.status(200).json({ resposta: 'Não posso responder isso. Posso falar sobre os projetos, estudos e experiência do Matheus.' });
    }

    // A resposta vem em blocos; só os de texto interessam ao visitante
    const texto = resposta.content
      .filter((bloco) => bloco.type === 'text')
      .map((bloco) => bloco.text)
      .join('\n')
      .trim();

    return res.status(200).json({ resposta: texto || 'Não consegui formular uma resposta. Tente perguntar de outro jeito.' });
  } catch (erro) {
    // Do erro mais específico para o mais geral
    if (erro instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ erro: 'O assistente está recebendo muitas perguntas agora. Tente em instantes.' });
    }
    if (erro instanceof Anthropic.AuthenticationError) {
      console.error('Chave da API inválida ou ausente (ANTHROPIC_API_KEY).');
      return res.status(500).json({ erro: 'Assistente fora do ar por configuração. Fale com o Matheus pelo e-mail.' });
    }
    if (erro instanceof Anthropic.APIConnectionError) {
      return res.status(502).json({ erro: 'Não consegui falar com o serviço de IA. Tente de novo.' });
    }
    if (erro instanceof Anthropic.APIError) {
      console.error(`Erro da API ${erro.status}:`, erro.message);
      return res.status(502).json({ erro: 'O serviço de IA respondeu com erro. Tente de novo.' });
    }
    console.error('Erro inesperado:', erro);
    return res.status(500).json({ erro: 'Erro inesperado no assistente.' });
  }
}
