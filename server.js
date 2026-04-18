const express = require('express');
const cors = require('cors');
const path = require('path');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// ── System prompt for graph generation ──────────────────────
const SYSTEM_PROMPT = `You are a relationship intelligence engine that builds knowledge graphs from publicly available information.

Given a query about people, companies, or topics, generate a relationship graph with REAL, publicly known facts. Do not invent people or companies.

Return ONLY a valid JSON object with EXACTLY this structure (no markdown, no explanation):
{
  "title": "Brief graph title (max 25 chars)",
  "nodes": [
    {
      "id": "unique_short_id",
      "label": "Name",
      "type": "person or company",
      "size": 20,
      "role": "primary role or industry",
      "desc": "2-3 sentences of factual public information",
      "tags": ["tag1", "tag2", "tag3"]
    }
  ],
  "links": [
    {
      "source": "node_id",
      "target": "node_id",
      "label": "short relationship label",
      "type": "founder|employee|alumni|invest|personal|collab"
    }
  ],
  "seeds": ["id1", "id2"]
}

Rules:
- 10-18 nodes (mix of people and companies)
- 12-22 links
- size: 12=minor, 20=notable, 28=central figure
- seeds: 1-3 most central node IDs to the query
- All information must be verifiable public knowledge
- Link types: founder=created company, employee=current role, alumni=former role/school, invest=investment relation, personal=personal/social connection, collab=business partnership
- For Chinese queries, prioritize Chinese ecosystem knowledge`;

// ── Graph generation endpoint ────────────────────────────────
app.post('/api/generate', async (req, res) => {
  const { query, apiKey } = req.body;

  if (!query || !apiKey) {
    return res.status(400).json({ error: '缺少 query 或 API Key' });
  }

  try {
    const client = new Anthropic({ apiKey });

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 3000,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Build a relationship graph for: "${query}"\n\nReturn only the JSON object.`,
        },
      ],
    });

    const raw = message.content[0].text.trim();

    // Strip markdown code fences if present
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();

    let graph;
    try {
      graph = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error('JSON parse error:', parseErr.message);
      console.error('Raw response:', raw.slice(0, 500));
      return res.status(500).json({ error: 'LLM 返回格式解析失败，请重试' });
    }

    // Validate basic structure
    if (!graph.nodes || !graph.links) {
      return res.status(500).json({ error: 'LLM 返回数据结构不完整，请重试' });
    }

    res.json(graph);
  } catch (err) {
    console.error('Anthropic API error:', err.message);
    if (err.status === 401) return res.status(401).json({ error: 'API Key 无效，请检查后重试' });
    if (err.status === 429) return res.status(429).json({ error: 'API 请求过于频繁，请稍后重试' });
    res.status(500).json({ error: `请求失败: ${err.message}` });
  }
});

// ── Serve index.html for all other routes ───────────────────
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n✦ NexusMap 服务已启动`);
  console.log(`  → 打开浏览器访问: http://localhost:${PORT}\n`);
});
