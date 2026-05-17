// ═══════════════════════════════════════════════════════
//  CineFind AI — Servidor Backend (Node.js + Express)
//  Hospeda gratuitamente no Render.com
// ═══════════════════════════════════════════════════════

const express = require('express');
const cors    = require('cors');
const app     = express();

// ── Configuração ─────────────────────────────────────
app.use(cors()); // Permite pedidos do teu ficheiro HTML
app.use(express.json({ limit: '20mb' })); // Suporta imagens grandes em base64

const PORT       = process.env.PORT || 3000;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY; // Definida nas variáveis de ambiente do Render

// ── Rota principal — proxy para a API da Anthropic ───
app.post('/api/identificar', async (req, res) => {
  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'Chave de API não configurada no servidor.' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type':    'application/json',
        'x-api-key':       ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({ ...req.body, model: 'claude-sonnet-4-5' })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data?.error?.message || 'Erro da API' });
    }

    res.json(data);

  } catch (err) {
    console.error('Erro no servidor:', err);
    res.status(500).json({ error: 'Erro interno do servidor. Tenta novamente.' });
  }
});

// ── Rota de saúde (para verificar se o servidor está online) ──
app.get('/ping', (req, res) => {
  res.json({ status: 'ok', message: 'CineFind servidor a funcionar ✅' });
});

app.listen(PORT, () => {
  console.log(`✅ CineFind servidor a correr na porta ${PORT}`);
});
