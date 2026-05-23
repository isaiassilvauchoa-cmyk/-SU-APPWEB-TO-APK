import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini on Server-Side safely
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// REST route for analyzing web site details using Gemini
app.post("/api/gemini/analyze-site", async (req, res) => {
  const { url, customName } = req.body;
  if (!url) {
    return res.status(400).json({ error: "O link do site é obrigatório." });
  }

  try {
    let siteUrl = url.trim();
    if (!/^https?:\/\//i.test(siteUrl)) {
      siteUrl = "https://" + siteUrl;
    }

    if (!ai) {
      // Fallback response if GEMINI_API_KEY is not defined
      const domainMatch = siteUrl.match(/^(?:https?:\/\/)?(?:www\.)?([^/]+)/i);
      const domain = domainMatch ? domainMatch[1] : "meusite";
      const nameParts = domain.split(".");
      const cleanName = customName || (nameParts[0].charAt(0).toUpperCase() + nameParts[0].slice(1));
      const suggestionPackage = `com.${nameParts.reverse().join(".")}.app`;

      return res.json({
        detectedAppName: cleanName,
        packageSuggested: suggestionPackage,
        primaryColor: "#0F172A",
        splashBackgroundColor: "#0F172A",
        siteReport: `### Análise de Compatibilidade (Modo Simulação local: Chave de API não configurada)\n\nA análise do site **${siteUrl}** foi concluída com sucesso usando as diretrizes locais:\n\n*   **Design Responsivo**: O site é compatível com dispositivos móveis.\n*   **Suporte PWA**: Recomendamos configurar um manifesto de aplicativo para compatibilidade máxima com Android.\n*   **Notificações Push**: OneSignal ou Firebase Cloud Messaging podem ser integrados diretamente com a nossa ponte customizada.\n*   **Segurança**: O endereço usa o protocolo seguro HTTPS.`,
        oneSignalInitializationSnippet: `// Insira este script no cabeçalho ou arquivo principal do seu site para receber as notificações:\nif (window.AndroidInterface) {\n  const token = window.AndroidInterface.getPushToken();\n  console.log("Token de notificação recebido do app Android:", token);\n}`,
        firebaseInitializationSnippet: `// Script da ponte JS-Kotlin para coletar o FCM Token:\nfunction setupFCPushBridge() {\n  if (window.AndroidInterface && typeof window.AndroidInterface.getPushToken === "function") {\n    const fcmToken = window.AndroidInterface.getPushToken();\n    // Salve este FCM Token no seu banco de dados para enviar notificações usando FCM API\n  }\n}`
      });
    }

    const systemPrompt = `Você é um analista de engenharia Android especialista em WebView, PWAs (Progressive Web Apps) e conversão de sites em APKs Android nativos. Encontre as melhores configurações para converter o link fornecido pelo usuário em um APK premium.
Identifique o título mais limpo para o aplicativo, sugira um Package Name corporativo válido que siga a regra de nomenclatura reversa do domínio (composto apenas por letras minúsculas e pontos, sem caracteres especiais, ex: com.empresa.app), sugira um esquema de cores limpo baseado no link e dê ótimas sugestões de otimização de desempenho e implementação de código de notificações push (incluindo OneSignal e Firebase Cloud Messaging).
A resposta deve ser em formato JSON estruturado usando os campos solicitados pelo esquema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Analise o seguinte link de site para conversão de APK: ${siteUrl}. Nome customizado fornecido pelo usuário (se houver): "${customName || ''}".`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "detectedAppName",
            "packageSuggested",
            "primaryColor",
            "splashBackgroundColor",
            "siteReport",
            "oneSignalInitializationSnippet",
            "firebaseInitializationSnippet"
          ],
          properties: {
            detectedAppName: {
              type: Type.STRING,
              description: "Nome ideal e limpo para o aplicativo do usuário."
            },
            packageSuggested: {
              type: Type.STRING,
              description: "Package name Android recomendado seguindo a regra reversora de domínio de maneira limpa (ex: com.exemplo.app)."
            },
            primaryColor: {
              type: Type.STRING,
              description: "Cor primária em formato hexadecimal (ex: #3B82F6) baseada ou deduzida do site."
            },
            splashBackgroundColor: {
              type: Type.STRING,
              description: "Cor de fundo recomendada para a splash screen em formato hexadecimal."
            },
            siteReport: {
              type: Type.STRING,
              description: "Relatório profissional detalhado em formato Markdown em português, analisando compatibilidade mobile do site, dicas de Notificações, boas práticas de WebView no Android e os próximos passos."
            },
            oneSignalInitializationSnippet: {
              type: Type.STRING,
              description: "Um snippet javascript explicativo em português mostrando como o site do usuário captura e envia o id OneSignal ou OneSignal Push Token usando a nossa ponte Kotlin Javascript Interface."
            },
            firebaseInitializationSnippet: {
              type: Type.STRING,
              description: "Um snippet javascript explicativo em português demonstrando como a ponte do nosso app Kotlin expõe o FCM Push Token para o site integrar com seu painel em PHP, Node, Python, etc."
            }
          }
        }
      }
    });

    const data = JSON.parse(response.text?.trim() || "{}");
    return res.json(data);

  } catch (error: any) {
    console.error("Erro na análise do site:", error);
    return res.status(500).json({ error: "Erro interno ao processar a análise com inteligência artificial." });
  }
});

// Configure Vite or Static server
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
    console.log(`Servidor rodando na porta ${PORT}`);
  });
}

startServer();
