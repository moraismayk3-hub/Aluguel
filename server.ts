import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Set up stable database path
const DB_PATH = path.join(process.cwd(), "db.json");

// Default mock data to provide an excellent initial experience
const defaultState = {
  services: [],
  motorcycles: [
    {
      id: "moto-13",
      model: "FAN 150CC ",
      brand: "HONDA",
      year: 2015,
      price: 0,
      km: 259000,
      description: "SEGURO INCLUSO EMPLACAMENTOS INCLUSOS MANUTENÇÃO POR CONTA DO LOCADOR",
      image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=400",
      status: "Disponível",
      plate: "pec 3i14",
      reservedByCpf: "",
      reservedByName: ""
    },
    {
      id: "moto-12",
      model: "TITAN 160CC ",
      brand: "HONDA",
      year: 2018,
      price: 0,
      km: 300,
      description: "SEGURO INCLUSO EMPLACAMENTOS INCLUSOS MANUTENÇÃO POR CONTA DO LOCADOR",
      image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=400",
      status: "Disponível",
      plate: "nxt 8a75",
      reservedByCpf: "",
      reservedByName: ""
    },
    {
      id: "moto-11",
      model: "FAN 150CC",
      brand: "HONDA ",
      year: 2026,
      price: 0,
      km: 0,
      description: "SEGURO INCLUSO EMPLACAMENTOS INCLUSOS MANUTENÇÃO POR CONTA DO LOCADOR",
      image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=400",
      status: "Disponível",
      plate: "oym 2h14",
      reservedByCpf: "",
      reservedByName: ""
    },
    {
      id: "moto-10",
      model: "FAN 125",
      brand: "HONDA",
      year: 2014,
      price: 0,
      km: 300,
      description: "SEGURO INCLUSO EMPLACAMENTOS INCLUSOS MANUTENÇÃO POR CONTA DO LOCADOR",
      image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=400",
      status: "Disponível",
      plate: "oyp 8h27",
      reservedByCpf: "",
      reservedByName: ""
    },
    {
      id: "moto-9",
      model: "TITAN 2015",
      brand: "HONDA",
      year: 2015,
      price: 0,
      km: 300,
      description: "SEGURO INCLUSO EMPLACAMENTOS INCLUSOS MANUTENÇÃO POR CONTA DO LOCADOR",
      image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=400",
      status: "Disponível",
      plate: "PCV 5H32",
      reservedByCpf: "",
      reservedByName: ""
    },
    {
      id: "moto-8",
      model: "FAN 150CC ",
      brand: "HONDA",
      year: 2015,
      price: 0,
      km: 300,
      description: "SEGURO INCLUSO EMPLACAMENTOS INCLUSOS MANUTENÇÃO POR CONTA DO LOCADOR",
      image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=400",
      status: "Disponível",
      plate: "PDF 1B05",
      reservedByCpf: "",
      reservedByName: ""
    },
    {
      id: "moto-7",
      model: "FAN 125 I",
      brand: "HONDA",
      year: 2016,
      price: 0,
      km: 300,
      description: "SEGURO INCLUSO EMPLACAMENTOS INCLUSOS MANUTENÇÃO POR CONTA DO LOCADOR",
      image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=400",
      status: "Disponível",
      plate: "PDX 2B61",
      reservedByCpf: "",
      reservedByName: ""
    },
    {
      id: "moto-6",
      model: "CG 125 (PARTIDA ELETRICA)",
      brand: "HONDA",
      year: 2013,
      price: 0,
      km: 300,
      description: "SEGURO INCLUSO EMPLACAMENTOS INCLUSOS MANUTENÇÃO POR CONTA DO LOCADOR",
      image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=400",
      status: "Disponível",
      plate: "PFW 9J34",
      reservedByCpf: "",
      reservedByName: ""
    },
    {
      id: "moto-5",
      model: "FAN 160CC",
      brand: "HONDA",
      year: 2020,
      price: 0,
      km: 300,
      description: "SEGURO INCLUSO EMPLACAMENTOS INCLUSOS MANUTENÇÃO POR CONTA DO LOCADOR",
      image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=400",
      status: "Disponível",
      plate: "QYH 2J98",
      reservedByCpf: "",
      reservedByName: ""
    },
    {
      id: "moto-1",
      model: "START",
      brand: "HONDA",
      year: 2021,
      price: 52900,
      km: 76200,
      description: "SEGURO INCLUSO EMPLACAMENTOS INCLUSOS MANUTENÇÃO POR CONTA DO LOCADOR",
      image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=400",
      status: "Alugada",
      plate: "QYO1F56",
      reservedByCpf: "022.198.994-38",
      reservedByName: "EDSON PEREIRA GOMES DA SILVA"
    }
  ],
  inventory: [
    {
      id: "part-1",
      name: "Óleo de Motor Motul 5100 15W50 1L",
      code: "MOT-15W50-5100",
      qty: 48,
      minQty: 10,
      price: 68.90,
      category: "Fluídos"
    },
    {
      id: "part-2",
      name: "Pastilha de Freio Dianteira Brembo Sinter",
      code: "BRE-FD-0834",
      qty: 12,
      minQty: 4,
      price: 189.00,
      category: "Freios"
    },
    {
      id: "part-3",
      name: "Filtro de Óleo Honda CB 500 / 600",
      code: "HON-FILT-CB",
      qty: 15,
      minQty: 5,
      price: 42.00,
      category: "Filtros"
    },
    {
      id: "part-4",
      name: "Kit Relação D.I.D Premium com Retentor",
      code: "DID-KIT-GS850",
      qty: 3,
      minQty: 2,
      price: 890.00,
      category: "Transmissão"
    },
    {
      id: "part-5",
      name: "Vela de Ignição Iridium NGK CR9EIX",
      code: "NGK-IRIDIUM-CR9EIX",
      qty: 24,
      minQty: 8,
      price: 79.90,
      category: "Elétrica"
    }
  ],
  transactions: [
    {
      id: "tx-1",
      type: "receita",
      category: "Serviços",
      value: 1250.00,
      description: "Pagamento Ordem de Serviço SRV-31 - Troca de pastilhas e relação hornet",
      date: "2026-05-25"
    },
    {
      id: "tx-2",
      type: "despesa",
      category: "Compra de Peças",
      value: 1800.00,
      description: "Importação lote de pastilhas e filtros distribuidor Motopartes SP",
      date: "2026-05-26"
    },
    {
      id: "tx-3",
      type: "receita",
      category: "Venda de Moto",
      value: 12000.00,
      description: "Sinal de reserva recebido ref. Royal Enfield Meteor 350",
      date: "2026-05-27"
    },
    {
      id: "tx-4",
      type: "receita",
      category: "Serviços",
      value: 770.00,
      description: "Pagamento Ordem de Serviço SRV-2 - Mariana Costa (Slider MT-03)",
      date: "2026-05-29"
    }
  ],
  users: [
    {
      cpf: "000.000.000-00",
      name: "Mayk Morais",
      phone: "(81) 99800-0142",
      password: "mayk1564@",
      role: "gestor",
      email: "maykamorais@hotmail.com"
    },
    {
      cpf: "022.198.994-38",
      name: "EDSON PEREIRA GOMES DA SILVA",
      phone: "(81) 99800-0142",
      password: "123456",
      role: "locatario",
      email: "edson.gomes@test.com",
      cnh: "12345678901",
      rg: "1.234.567 SSP/PE",
      address: "Rua da Aurora, 500 - Boa Vista, Recife - PE",
      cnhValidity: "2029-12-31",
      cnhPhoto: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'><rect width='100%' height='100%' fill='%2318181b'/><text x='150' y='100' fill='%23f97316' font-family='sans-serif' font-weight='bold' font-size='16' text-anchor='middle'>FOTO CNH - HOMOLOGADO</text></svg>",
      selfiePhoto: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'><rect width='100%' height='100%' fill='%2318181b'/><text x='150' y='100' fill='%23f97316' font-family='sans-serif' font-weight='bold' font-size='16' text-anchor='middle'>SÉLFIE COM DOCUMENTO</text></svg>",
      addressProofPhoto: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='200' viewBox='0 0 300 200'><rect width='100%' height='100%' fill='%2318181b'/><text x='150' y='100' fill='%23f97316' font-family='sans-serif' font-weight='bold' font-size='16' text-anchor='middle'>COMPROVANTE DE ENDEREÇO</text></svg>",
      installments: [
        {
          id: "inst-1",
          number: 1,
          dueDate: "2026-06-05",
          value: 150.00,
          status: "A Pagar",
          pixCopyPaste: "00020101021226830014br.gov.bcb.pix2561api.itau/pix/qr/v2/cc987bd0-24b5-4b0d-b102-14022c06028d5204000053039865406150.005802BR5925EDSON PEREIRA GOMES DA SILVA6009RECIFE62070503***6304EDCB"
        },
        {
          id: "inst-2",
          number: 2,
          dueDate: "2026-06-12",
          value: 150.00,
          status: "A Pagar"
        }
      ]
    }
  ]
};

// Initialize or Read DB
function getDBState() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const content = fs.readFileSync(DB_PATH, "utf-8");
      return JSON.parse(content);
    } else {
      fs.writeFileSync(DB_PATH, JSON.stringify(defaultState, null, 2), "utf-8");
      return defaultState;
    }
  } catch (err) {
    console.error("Erro ao ler banco de dados local. Usando padrão.", err);
    return defaultState;
  }
}

function saveDBState(state: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("Erro ao persistir banco de dados local.", err);
    return false;
  }
}

// 1. API: Database CRUD
app.get("/api/db", (req, res) => {
  res.json(getDBState());
});

app.post("/api/db", (req, res) => {
  const newState = req.body;
  if (!newState) {
    return res.status(400).json({ error: "O corpo da requisição não pode estar vazio." });
  }
  const success = saveDBState(newState);
  if (success) {
    res.json({ status: "success", data: newState });
  } else {
    res.status(500).json({ error: "Falha ao gravar no banco de dados." });
  }
});

// 2. API: Gemini Diagnosis Assistant Endpoint
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key) {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
    }
  }
  return aiClient;
}

app.post("/api/gemini/generate", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: "A mensagem é obrigatória." });
    }

    const ai = getAiClient();
    if (!ai) {
      // Returning generic responses mock beautifully constructed so that users don't get blocked if key is absent
      return res.json({
        text: `🔧 **[Demonstração Assistente Mecânico]** \n\nA chave de API do Gemini não foi detectada nas configurações. Aqui estão algumas sugestões padrão baseadas no seu diagnóstico sobre **"${message}"**:\n\n1. **Verificação de Vela & Ignição:** Problemas comuns de ignição ou rotação irregular costumam vir de uma vela gasta, cabo de vela com fuga de corrente ou bobina avariada.\n2. **Alimentação de Combustível:** Se a moto engasga em alta rotação, inspecione a pressão da bomba de combustível ou limpe o corpo de borboleta (TBI) / carburador.\n3. **Entrada de Ar:** Verifique se o filtro de ar não está obstruído, o que enriquece excessivamente a mistura ar/combustível.\n\n*Nota: Para um diagnóstico inteligente completo usando IA real, configure a chave \`GEMINI_API_KEY\` nas configurações da plataforma em Settings > Secrets.*`
      });
    }

    // Build instruction prompt
    const systemPrompt = `Você é o "Mecanico Inteligente MMotos", um robô mecânico virtual especialista de alta performance em manutenção de motocicletas de todos os portes (scooters, esportivas, nakeds, big trails, off-road). 
O usuário falará sobre defeitos, peças, melhorias, barulhos ou sintomas na moto. 
Responda de forma extremamente experiente, amigável e técnica, estruturando suas sugestões em tópicos práticos:
- Possíveis Causas do sintoma relatado
- Passo-a-passo para inspeção segura
- Recomendações de Peças que podem precisar de troca e estimativa de severidade (baixo, médio, alto risco).
Use termos padrão do mercado brasileiro de motos (ex: pastilha de freio, fluido, TBI, injeção, corrente, lona, relação, guidão, balança, suspensão, embreagem, estator, retificador). 
Use formatação Markdown elegante para destacar as informações importantes. Mantenha as respostas curtas e focadas na prática.`;

    // Map history to contents payload
    const formattedHistory = (history || []).map((h: { sender: 'user' | 'assistant', text: string }) => {
      return {
        role: h.sender === 'user' ? 'user' : 'model',
        parts: [{ text: h.text }]
      };
    });

    formattedHistory.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedHistory,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Erro ao chamar o Gemini API:", err);
    res.status(500).json({ error: "Ocorreu um erro no servidor ao gerar a resposta de IA: " + err.message });
  }
});

// Vite Integration Client-Static Middleware Setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[MMotos Server] Rodando com sucesso na porta ${PORT}`);
  });
}

startServer();
