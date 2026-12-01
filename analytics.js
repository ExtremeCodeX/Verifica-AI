// Measurement Protocol evita carregar uma tag externa no documento que recebe a chave Groq.
const paginas = new Map([['inicio', '/'], ['sobre', '/sobre']]);
const origemPublica = 'https://verifica-ai-five.vercel.app';
const clientIdValido = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export function configurarAnalytics(app, env = process.env, enviar = fetch) {
    const id = env.GA4_MEASUREMENT_ID || '';
    const segredo = env.GA4_API_SECRET;
    const ativo = /^G-[A-Z0-9]{10}$/.test(id) && Boolean(segredo?.trim());

    app.get('/api/analytics/config', (req, res) => {
        res.set('Cache-Control', 'no-store').json({ ativo });
    });

    app.post('/api/analytics/pageview', async (req, res) => {
        res.set('Cache-Control', 'no-store');
        if (!ativo) return res.sendStatus(204);
        let origem;
        try { origem = new URL(req.get('origin')); } catch { return res.sendStatus(403); }
        if (origem.host !== req.get('host') || !req.is('application/json')) return res.sendStatus(403);
        const dados = req.body;
        if (!dados || dados.consentimento !== true || !paginas.has(dados.pagina) ||
            typeof dados.cliente !== 'string' || !clientIdValido.test(dados.cliente) ||
            Object.keys(dados).length !== 3) return res.sendStatus(400);

        const destino = new URL('https://www.google-analytics.com/mp/collect');
        destino.searchParams.set('measurement_id', id);
        destino.searchParams.set('api_secret', segredo);
        try {
            const resposta = await enviar(destino, {
                method: 'POST', redirect: 'error', signal: AbortSignal.timeout(3000),
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    client_id: dados.cliente,
                    consent: { ad_user_data: 'DENIED', ad_personalization: 'DENIED' },
                    events: [{ name: 'page_view', params: { page_location: origemPublica + paginas.get(dados.pagina) } }],
                }),
            });
            return res.sendStatus(resposta.ok ? 204 : 503);
        } catch {
            return res.sendStatus(503);
        }
    });
}
