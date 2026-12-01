import dns from 'node:dns';
import dnsPromises from 'node:dns/promises';
import net from 'node:net';
import http from 'node:http';
import https from 'node:https';
import axios from 'axios';

const MAX_BYTES_PADRAO = 2 * 1024 * 1024;
const TIMEOUT_PADRAO_MS = 8000;

const blockList = new net.BlockList();
const unicastGlobal = new net.BlockList();
unicastGlobal.addSubnet('2000::', 3, 'ipv6');

[
    ['0.0.0.0', 8],        // this network
    ['10.0.0.0', 8],       // privada
    ['100.64.0.0', 10],    // CGNAT
    ['127.0.0.0', 8],      // loopback
    ['169.254.0.0', 16],   // link-local / metadados de nuvem
    ['172.16.0.0', 12],    // privada
    ['192.0.0.0', 24],     // IETF protocol assignments
    ['192.0.2.0', 24],     // documentação (TEST-NET-1)
    ['192.88.99.0', 24],   // transição IPv6
    ['192.168.0.0', 16],   // privada
    ['198.18.0.0', 15],    // benchmarking
    ['198.51.100.0', 24],  // documentação (TEST-NET-2)
    ['203.0.113.0', 24],   // documentação (TEST-NET-3)
    ['224.0.0.0', 4],      // multicast
    ['240.0.0.0', 4],      // reservada
].forEach(([endereco, prefixo]) => {
    blockList.addSubnet(endereco, prefixo, 'ipv4');
});

[
    ['2001::', 23],        // atribuições especiais e mecanismos de transição
    ['2001:db8::', 32],    // documentação
    ['2002::', 16],        // 6to4
    ['3fff::', 20],        // documentação
].forEach(([endereco, prefixo]) => {
    blockList.addSubnet(endereco, prefixo, 'ipv6');
});

function ipProibido(endereco) {
    const tipo = net.isIP(endereco);

    if (tipo === 4) {
        return blockList.check(endereco, 'ipv4');
    }

    if (tipo === 6) {
        // Aceita somente unicast global atualmente alocado (2000::/3).
        return !unicastGlobal.check(endereco, 'ipv6') || blockList.check(endereco, 'ipv6');
    }

    return true;
}

function validarDestino(valor) {
    let url;

    try {
        url = new URL(String(valor));
    } catch {
        throw new Error('URL inválida.');
    }

    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        throw new Error('Apenas URLs HTTP/HTTPS são permitidas.');
    }

    if (url.username || url.password) {
        throw new Error('URLs com credenciais embutidas não são permitidas.');
    }

    const portaPadrao = url.protocol === 'https:' ? 443 : 80;
    const porta = url.port ? Number.parseInt(url.port, 10) : portaPadrao;

    if (porta !== 80 && porta !== 443) {
        throw new Error('Porta não permitida.');
    }

    const host = url.hostname.replace(/^\[|\]$/g, '');

    if (!host) {
        throw new Error('URL sem host válido.');
    }

    if (net.isIP(host) && ipProibido(host)) {
        throw new Error('Destino bloqueado pela política de segurança.');
    }
    return url;
}

export async function validarUrlPublica(valor) {
    const url = validarDestino(valor);
    const host = url.hostname.replace(/^\[|\]$/g, '');
    if (net.isIP(host)) return url;

    let registros;
    try {
        registros = await dnsPromises.lookup(host, { all: true, verbatim: true });
    } catch {
        throw new Error('Não foi possível resolver o host da URL.');
    }

    if (!Array.isArray(registros) || registros.length === 0) {
        throw new Error('Não foi possível resolver o host da URL.');
    }

    for (const registro of registros) {
        if (ipProibido(registro.address)) {
            throw new Error('Destino bloqueado pela política de segurança.');
        }
    }

    return url;
}

// Valida o IP no momento da conexão para mitigar DNS rebinding (TOCTOU).
function lookupSeguro(hostname, options, callback) {
    dns.lookup(hostname, { ...options, all: true }, (err, enderecos) => {
        if (err) return callback(err);

        const lista = Array.isArray(enderecos) ? enderecos : [];
        const permitidos = lista.filter((item) => !ipProibido(item.address));

        if (permitidos.length === 0 || permitidos.length !== lista.length) {
            return callback(new Error('Destino bloqueado pela política de segurança.'));
        }

        if (options && options.all) {
            return callback(null, permitidos);
        }

        return callback(null, permitidos[0].address, permitidos[0].family);
    });
}

const httpAgent = new http.Agent({ lookup: lookupSeguro, keepAlive: false });
const httpsAgent = new https.Agent({ lookup: lookupSeguro, keepAlive: false });

export async function getUrlSeguro(valor, {
    headers = {},
    timeout = TIMEOUT_PADRAO_MS,
    maxBytes = MAX_BYTES_PADRAO,
    signal, bloquearDestino,
} = {}) {
    const limite = AbortSignal.timeout(timeout);
    const cancelamento = signal ? AbortSignal.any([signal, limite]) : limite;
    let destino = valor;

    for (let saltos = 0; saltos <= 3; saltos++) {
        cancelamento.throwIfAborted();
        // Para nomes DNS, o agente valida os IPs na própria conexão.
        const url = validarDestino(destino);
        if (bloquearDestino?.(url.href)) throw new Error('Fonte restrita.');
        const resposta = await axios.get(url.href, {
            headers: { ...headers, 'Accept-Encoding': 'identity' },
            timeout, signal: cancelamento, maxContentLength: maxBytes, maxBodyLength: maxBytes,
            maxRedirects: 0, proxy: false, httpAgent, httpsAgent, responseType: 'text',
            validateStatus: status => (status >= 200 && status < 300) || [301, 302, 303, 307, 308].includes(status),
        });
        if (resposta.status < 300) return resposta;
        if (!resposta.headers.location) throw new Error('Redirecionamento sem destino.');
        destino = new URL(resposta.headers.location, url).href;
    }
    throw new Error('Limite de redirecionamentos excedido.');
}

export { MAX_BYTES_PADRAO, TIMEOUT_PADRAO_MS };
