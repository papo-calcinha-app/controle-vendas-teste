/**
 * RECEBEDOR DE PEDIDOS (Google Apps Script)
 * Recebe os pedidos que as clientes mandam pela página pedido.html e guarda
 * no Google Drive de quem instalou. O app lê esta caixa e mostra "Pedidos recebidos".
 *
 * ANTES DE PUBLICAR: troque a SENHA abaixo por uma que só você e o app saibam.
 */
const SENHA = 'TROQUE-ESTA-SENHA';

const NOME_PASTA = 'Pedidos recebidos (link)';
const MAX_FOTOS = 30;
const MAX_BYTES = 40 * 1024 * 1024;

// Rode esta função UMA vez no editor (Executar) para o Google pedir a autorização do Drive.
function autorizar() { pasta_(); }

function pasta_() {
  const it = DriveApp.getFoldersByName(NOME_PASTA);
  return it.hasNext() ? it.next() : DriveApp.createFolder(NOME_PASTA);
}
function sub_(nome) {
  const p = pasta_();
  const it = p.getFoldersByName(nome);
  return it.hasNext() ? it.next() : p.createFolder(nome);
}
// A lista de pedidos fica guardada por alguns minutos para o app abrir rápido (ler o Drive arquivo por arquivo é lento).
function limparLista_() { try { CacheService.getScriptCache().remove('lista'); } catch (x) {} }
function resp_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// A cliente envia o pedido (a página não tem senha: só grava, nunca lê).
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) return resp_({ ok: false, erro: 'vazio' });
    if (e.postData.contents.length > MAX_BYTES) return resp_({ ok: false, erro: 'grande' });
    const d = JSON.parse(e.postData.contents);
    const nome = String(d.nome || '').trim().slice(0, 80);
    const telefone = String(d.telefone || '').replace(/\D/g, '').slice(0, 13);
    const pecas = Math.round(Number(d.pecas));
    const valorCents = Math.round(Number(d.valorCents));
    const fotos = Array.isArray(d.fotos) ? d.fotos : [];
    // Valor de cada peça (opcional): só guarda se for uma lista de números e a soma bater com o total.
    let itens = Array.isArray(d.itens) ? d.itens.map(function (x) { return Math.round(Number(x)); }) : [];
    if (itens.length !== fotos.length || itens.some(function (x) { return !(x > 0); }) ||
        itens.reduce(function (s, x) { return s + x; }, 0) !== valorCents) itens = [];
    if (!nome || telefone.length < 10 || !(pecas > 0 && pecas < 1000) || !(valorCents > 0 && valorCents < 100000000) ||
        fotos.length < 1 || fotos.length > MAX_FOTOS) {
      return resp_({ ok: false, erro: 'dados' });
    }
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      // Reenvio do mesmo pedido (a cliente tocou de novo após falha de internet): não grava duas vezes.
      const pid = /^[\w-]{8,40}$/.test(String(d.pedidoId || '')) ? 'pid:' + d.pedidoId : '';
      const cache = CacheService.getScriptCache();
      if (pid && cache.get(pid)) return resp_({ ok: true, repetido: true });
      const p = pasta_();
      const id = Utilities.formatDate(new Date(), 'GMT', 'yyyyMMdd-HHmmss') + '-' + Utilities.getUuid().slice(0, 6);
      // Todas as fotos num arquivo só (1 gravação no Drive em vez de uma por foto: bem mais rápido).
      const arq = p.createFile(id + '-fotos.txt', JSON.stringify(fotos.map(String)), MimeType.PLAIN_TEXT).getId();
      const ids = fotos.map(function (x, i) { return arq + '#' + i; });
      const meta = { id: id, criadoEm: Date.now(), nome: nome, telefone: telefone, pecas: pecas, valorCents: valorCents, itens: itens, fotosArq: arq, fotos: ids };
      p.createFile(id + '.json', JSON.stringify(meta), MimeType.PLAIN_TEXT);
      if (pid) cache.put(pid, id, 21600);
      limparLista_();
      return resp_({ ok: true, id: id });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return resp_({ ok: false, erro: 'falha' });
  }
}

// O app lê a caixa (precisa da senha).
function doGet(e) {
  const q = (e && e.parameter) || {};
  if (q.senha !== SENHA) return resp_({ ok: false, erro: 'senha' });
  try {
    const acao = q.acao || 'listar';
    const p = pasta_();
    if (acao === 'listar') {
      const guardada = CacheService.getScriptCache().get('lista');
      if (guardada) return ContentService.createTextOutput(guardada).setMimeType(ContentService.MimeType.JSON);
      const lista = [];
      const it = p.getFiles();
      while (it.hasNext()) {
        const f = it.next();
        if (f.getName().slice(-5) !== '.json') continue;
        try { lista.push(JSON.parse(f.getBlob().getDataAsString())); } catch (x) {}
      }
      lista.sort(function (a, b) { return a.criadoEm - b.criadoEm; });
      const saida = JSON.stringify({ ok: true, pedidos: lista });
      if (saida.length < 90000) CacheService.getScriptCache().put('lista', saida, 600);
      return ContentService.createTextOutput(saida).setMimeType(ContentService.MimeType.JSON);
    }
    if (acao === 'fotos') {   // todas as fotos de um pedido numa chamada só
      const f = DriveApp.getFileById(String(q.id));
      const pais = f.getParents();
      let dentro = false;
      while (pais.hasNext()) { if (pais.next().getId() === p.getId()) dentro = true; }
      if (!dentro) return resp_({ ok: false, erro: 'foto' });
      return resp_({ ok: true, fotos: JSON.parse(f.getBlob().getDataAsString()) });
    }
    if (acao === 'foto') {
      const f = DriveApp.getFileById(String(q.id));
      const pais = f.getParents();
      let dentro = false;
      while (pais.hasNext()) { if (pais.next().getId() === p.getId()) dentro = true; }
      if (!dentro) return resp_({ ok: false, erro: 'foto' });
      const b64 = Utilities.base64Encode(f.getBlob().getBytes());
      return resp_({ ok: true, data: 'data:image/jpeg;base64,' + b64 });
    }
    if (acao === 'aceitar' || acao === 'descartar') {
      const id = String(q.id || '');
      if (!/^[\w-]+$/.test(id)) return resp_({ ok: false, erro: 'id' });
      // Aceitar: guarda numa pasta. Descartar: vai para a lixeira do Drive (some sozinha em 30 dias; dá para recuperar até lá).
      const destino = acao === 'aceitar' ? sub_('Aceitos') : null;
      const it = p.getFiles();
      while (it.hasNext()) {
        const f = it.next();
        if (f.getName().indexOf(id) === 0) { if (destino) f.moveTo(destino); else f.setTrashed(true); }
      }
      limparLista_();
      return resp_({ ok: true });
    }
    return resp_({ ok: false, erro: 'acao' });
  } catch (err) {
    return resp_({ ok: false, erro: 'falha' });
  }
}
