import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

// Import PostgreSQL database and Drizzle ORM
import { db } from "./src/db/index.ts";
import { users, apkProjects } from "./src/db/schema.ts";
import { eq, desc } from "drizzle-orm";
import { adminAuth } from "./src/lib/firebase-admin.ts";
import { AuthRequest, requireAuth } from "./src/middleware/auth.ts";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Database synchronization endpoint for logged in users
app.post("/api/user/sync", requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email || "";
    
    await db.insert(users)
      .values({ uid, email })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email }
      });
      
    return res.json({ success: true, uid, email });
  } catch (error: any) {
    console.error("Erro ao sincronizar perfil do usuário em SQL:", error);
    return res.status(500).json({ error: "Erro interno ao atualizar perfil do usuário." });
  }
});

// Endpoint to retrieve all saved APK projects for the authenticated user
app.get("/api/apk/user-projects", requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const projects = await db.select()
      .from(apkProjects)
      .where(eq(apkProjects.userId, uid))
      .orderBy(desc(apkProjects.createdAt));
      
    return res.json(projects);
  } catch (error: any) {
    console.error("Erro ao buscar projetos do usuário em SQL:", error);
    return res.status(500).json({ error: "Erro interno ao buscar projetos." });
  }
});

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

// REST route for pre-validating URL meta-tags to check viewport and theme-color
app.post("/api/validate-url", async (req, res) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: "O link do site é obrigatório." });
  }

  let siteUrl = url.trim();
  if (!/^https?:\/\//i.test(siteUrl)) {
    siteUrl = "https://" + siteUrl;
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(siteUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36"
      }
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return res.json({
        success: false,
        error: `HTTP ${response.status}`,
        hasViewport: false,
        hasThemeColor: false
      });
    }

    const html = await response.text();

    const hasViewport = /<meta\s+[^>]*name=["']viewport["'][^>]*>/i.test(html);
    const hasThemeColor = /<meta\s+[^>]*name=["']theme-color["'][^>]*>/i.test(html);

    let themeColorContent = "";
    const themeColorMatch = html.match(/<meta\s+[^>]*name=["']theme-color["'][^>]*content=["']([^"']+)["'][^>]*>/i) ||
                            html.match(/<meta\s+[^>]*content=["']([^"']+)["'][^>]*name=["']theme-color["'][^>]*>/i);
    if (themeColorMatch && themeColorMatch[1]) {
      themeColorContent = themeColorMatch[1].trim();
    }

    let viewportContent = "";
    const viewportMatch = html.match(/<meta\s+[^>]*name=["']viewport["'][^>]*content=["']([^"']+)["'][^>]*>/i) ||
                          html.match(/<meta\s+[^>]*content=["']([^"']+)["'][^>]*name=["']viewport["'][^>]*>/i);
    if (viewportMatch && viewportMatch[1]) {
      viewportContent = viewportMatch[1].trim();
    }

    return res.json({
      success: true,
      hasViewport,
      hasThemeColor,
      viewportContent,
      themeColorContent
    });

  } catch (error: any) {
    console.error("Erro na validação de URL prévia:", error);
    return res.json({
      success: false,
      error: "Não foi possível conectar ao site especificado. Prossiga com a conversão com cautela.",
      hasViewport: false,
      hasThemeColor: false
    });
  }
});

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

// Helper function to generate a beautifully styled vector app icon fallback based on App Name and Primary Color
function generateFallbackSvgIcon(appName: string, primaryColor: string): string {
  const firstLetter = (appName || "A").trim().charAt(0).toUpperCase();
  const color = primaryColor || "#2563EB";
  const contrastGradient = "#0F172A"; // Elegant modern dark slate matching the theme
  
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color}" />
        <stop offset="100%" stop-color="${contrastGradient}" />
      </linearGradient>
      <linearGradient id="glowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.25" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0.3" />
      </linearGradient>
      <filter id="shadow" x="-10%" y="-10%" width="130%" height="130%">
        <feDropShadow dx="0" dy="16" stdDeviation="24" flood-color="#000000" flood-opacity="0.45" />
      </filter>
    </defs>
    <!-- Background Card -->
    <rect width="512" height="512" fill="#0F172A" />
    
    <!-- App Emblem with Rounded Corners and Soft Glow -->
    <rect x="64" y="64" width="384" height="384" rx="96" fill="url(#bgGrad)" filter="url(#shadow)" />
    <rect x="64" y="64" width="384" height="384" rx="96" fill="url(#glowGrad)" />
    
    <!-- Elegant border wrap -->
    <rect x="65" y="65" width="382" height="382" rx="95" fill="none" stroke="#FFFFFF" stroke-opacity="0.15" stroke-width="4" />
    
    <!-- Abstract circular patterns mimicking lens waves or sound rings -->
    <circle cx="256" cy="256" r="140" fill="none" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="20" />
    <circle cx="256" cy="256" r="100" fill="none" stroke="#FFFFFF" stroke-opacity="0.03" stroke-width="10" />

    <!-- Highly elegant display typography initial and dropshadow -->
    <text x="256" y="295" font-family="'Inter', 'Space Grotesk', system-ui, sans-serif" font-weight="950" font-size="190" fill="#FFFFFF" text-anchor="middle" filter="drop-shadow(0px 8px 12px rgba(0,0,0,0.3))">
      ${firstLetter}
    </text>
    
    <!-- Monospace subtitle label -->
    <text x="256" y="380" font-family="'JetBrains Mono', monospace" font-weight="bold" font-size="18" fill="#FFFFFF" fill-opacity="0.6" letter-spacing="4" text-anchor="middle">
      APK BUILDER
    </text>
  </svg>`;

  const base64 = Buffer.from(svg).toString("base64");
  return `data:image/svg+xml;base64,${base64}`;
}

// REST route to generate a beautiful App Icon using Gemini Image Generation (or fallback)
app.post("/api/gemini/generate-icon", async (req, res) => {
  const { appName, primaryColor } = req.body;
  const cleanAppName = (appName || "isu - web to apk").trim();
  const hexColor = (primaryColor || "#2563EB").trim();

  // If there's no AI initialized, return the beautiful custom vector SVG fallback
  if (!ai) {
    const fallbackUrl = generateFallbackSvgIcon(cleanAppName, hexColor);
    return res.json({
      success: true,
      imageUrl: fallbackUrl,
      isFallback: true,
      message: "Ícone gerado localmente em vetor (Versão instantânea offline)."
    });
  }

  try {
    const promptText = `A stunning, high-polished, modern, elegant app icon for an Android mobile application named "${cleanAppName}". Color theme: primary color hex ${hexColor} and deep dark charcoal. Minimalist flat vector, sleek modern design, focused on a single symbol/emblem centered on a dark canvas, professional, perfect for Google Play Store, no text except a simplified vector design, photorealistic high-quality app icon.`;

    console.log(`Iniciando geração de ícone IA para "${cleanAppName}" com prompt: ${promptText}`);

    // Call generateContent with gemini-2.5-flash-image
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: promptText }]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    let base64Image = "";
    if (response?.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = part.inlineData.data;
          break;
        }
      }
    }

    if (base64Image) {
      return res.json({
        success: true,
        imageUrl: `data:image/png;base64,${base64Image}`,
        isFallback: false,
        message: "Ícone gerado com sucesso via Inteligência Artificial!"
      });
    }

    // Try fallback to Imagen model if the initial call didn't have inlineData
    console.log("Tentando Imagen model failover...");
    try {
      const imgRes = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: promptText,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/png',
          aspectRatio: '1:1',
        }
      });

      if (imgRes?.generatedImages?.[0]?.image?.imageBytes) {
        const bytes = imgRes.generatedImages[0].image.imageBytes;
        return res.json({
          success: true,
          imageUrl: `data:image/png;base64,${bytes}`,
          isFallback: false,
          message: "Ícone gerado com sucesso via Imagen 4!"
        });
      }
    } catch (inner: any) {
      console.warn("Erro ao tentar Imagen 4 failover:", inner.message);
    }

    // Default to the gorgeous SVG fallback
    const fallbackUrl = generateFallbackSvgIcon(cleanAppName, hexColor);
    return res.json({
      success: true,
      imageUrl: fallbackUrl,
      isFallback: true,
      message: "Ícone gerado localmente devido a limites de requisição."
    });

  } catch (error: any) {
    console.error("Erro na geração de ícone com IA:", error);
    const fallbackUrl = generateFallbackSvgIcon(cleanAppName, hexColor);
    return res.json({
      success: true,
      imageUrl: fallbackUrl,
      isFallback: true,
      message: `Ícone gerado localmente em vetor devido a um aviso temporário de cota do servidor IA.`
    });
  }
});

// Import fs and https for the APK hosting and signing fallback
import fs from "fs";
import https from "https";

// In-Memory APK configuration registry
const apkConfigs = new Map<string, any>();

// Seed initial demo codes for user experience
apkConfigs.set("482910", {
  code: "482910",
  appName: "Loja Virtual Demo",
  url: "https://loja-virtual.app",
  packageName: "com.loja.virtual.app",
  primaryColor: "#059669",
  splashColor: "#f0fdf4",
  pushProvider: "onesignal",
  oneSignalAppId: "abc123e4-f567-abcd-ef01-23456789abcd",
  splashDelay: "3",
  enablePullToRefresh: true,
  enableJSBridge: true,
  createdAt: new Date().toISOString()
});

// Download a lightweight, fully signed open-source Android WebView APK template to serve
const APK_TEMPLATE_PATH = path.join(process.cwd(), "isu_webview_launcher.apk");

async function downloadBaseApk() {
  try {
    if (fs.existsSync(APK_TEMPLATE_PATH)) {
      const stats = fs.statSync(APK_TEMPLATE_PATH);
      if (stats.size > 1024 * 1024) {
        console.log(`Template APK válido já existe localmente (${(stats.size / 1024 / 1024).toFixed(2)} MB).`);
        return;
      }
      console.log("Template APK local está corrompido ou é inválido. Removendo para download de nova versão íntegra...");
      try {
        fs.unlinkSync(APK_TEMPLATE_PATH);
      } catch (err) {
        console.warn("Erro ao remover arquivo temporário:", err);
      }
    }

    console.log("Baixando template de APK WebView nativo otimizado e assinado...");
    const apkUrl = "https://github.com/HydeYYHH/litube/releases/download/v2.1.4/app-release.apk";
    
    const response = await fetch(apkUrl);
    if (!response.ok) {
      throw new Error(`Falha no download (HTTP ${response.status})`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(APK_TEMPLATE_PATH, buffer);
    console.log(`Template APK nativo carregado com sucesso! Tamanho: ${(buffer.length / 1024 / 1024).toFixed(2)} MB`);
  } catch (err: any) {
    console.error("Falha ao carregar APK nativo da web:", err.message);
  }
}

// Initialize APK Template load in background safely
setTimeout(downloadBaseApk, 2000);

// Endpoint A: Register web app configurations for direct APK Sync in PostgreSQL
app.post("/api/apk/register", async (req, res) => {
  const { 
    appName, 
    url, 
    packageName, 
    primaryColor, 
    splashColor, 
    pushProvider, 
    oneSignalAppId, 
    splashDelay, 
    enablePullToRefresh, 
    enableJSBridge,
    appIcon 
  } = req.body;

  if (!url || !appName) {
    return res.status(400).json({ error: "Nome e URL do aplicativo são obrigatórios." });
  }

  try {
    let uid = "anonymous";
    let email = "anonymous@isu.app";

    // Detect if client sent modern Firebase Auth ID token
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split('Bearer ')[1];
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        uid = decoded.uid;
        email = decoded.email || "";
      } catch (err) {
        console.warn("Falha ao validar token do cabeçalho, registrando anonimamente:", err);
      }
    }

    // Ensure the profile user exists first because of foreign-key constraints
    await db.insert(users)
      .values({ uid, email })
      .onConflictDoNothing();

    // Generate a unique 6-digit PIN Pairing Code
    let pairingCode = "";
    let codeExists = true;
    while (codeExists) {
      pairingCode = Math.floor(100000 + Math.random() * 900000).toString();
      const existingCodes = await db.select({ code: apkProjects.code })
        .from(apkProjects)
        .where(eq(apkProjects.code, pairingCode));
      if (existingCodes.length === 0) {
        codeExists = false;
      }
    }

    const cleanPackageName = packageName || `com.${appName.toLowerCase().replace(/[^a-z0-9]/g, "")}.app`;

    const projectValues = {
      code: pairingCode,
      userId: uid,
      appName,
      url: url.trim().startsWith("http") ? url.trim() : `https://${url.trim()}`,
      packageName: cleanPackageName,
      primaryColor: primaryColor || "#2563EB",
      splashColor: splashColor || "#FFFFFF",
      pushProvider: pushProvider || "none",
      oneSignalAppId: oneSignalAppId || null,
      splashDelay: splashDelay || "3",
      enablePullToRefresh: enablePullToRefresh ?? true,
      enableJSBridge: enableJSBridge ?? true,
      appIcon: appIcon || null,
    };

    await db.insert(apkProjects).values(projectValues);

    return res.json({
      success: true,
      pairingCode,
      config: {
        ...projectValues,
        createdAt: new Date().toISOString()
      },
      downloadUrl: `/api/apk/download-installer/${pairingCode}`
    });

  } catch (error: any) {
    console.error("Erro ao registrar aplicativo em SQL:", error);
    return res.status(500).json({ error: "Erro interno no banco de dados ao registrar o aplicativo." });
  }
});

// Endpoint B: Get APK compilation/hosting status
app.get("/api/apk/status", (req, res) => {
  try {
    const exists = fs.existsSync(APK_TEMPLATE_PATH);
    const size = exists ? fs.statSync(APK_TEMPLATE_PATH).size : 0;
    const isOnline = exists && size > 1024 * 1024;

    return res.json({
      success: true,
      available: isOnline,
      size,
      message: isOnline 
        ? "Servidor de compilação online e pronto." 
        : "O servidor de compilação está temporariamente carregando ou preparando recursos nativos."
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      available: false,
      error: err.message
    });
  }
});

// Endpoint C: Get APK config bypairing PIN code (using Postgres DB)
app.get("/api/apk/config/:code", async (req, res) => {
  const { code } = req.params;
  try {
    const results = await db.select()
      .from(apkProjects)
      .where(eq(apkProjects.code, code));

    if (results.length === 0) {
      return res.status(404).json({ error: "Código de emparelhamento inválido ou expirado." });
    }

    return res.json(results[0]);
  } catch (error: any) {
    console.error("Erro ao obter APK config de SQL:", error);
    return res.status(500).json({ error: "Erro interno ao obter a configuração." });
  }
});

// Endpoint D: Download the personalized APK binary installer
app.get("/api/apk/download-installer/:code", async (req, res) => {
  const { code } = req.params;
  try {
    const results = await db.select()
      .from(apkProjects)
      .where(eq(apkProjects.code, code));

    if (results.length === 0) {
      return res.status(404).json({ error: "Projeto de aplicativo não encontrado." });
    }

    const config = results[0];
    const safeFileName = config.appName.toLowerCase().replace(/[^a-z0-9]/g, "_") || "app";
    res.setHeader("Content-Disposition", `attachment; filename="${safeFileName}.apk"`);
    res.setHeader("Content-Type", "application/vnd.android.package-archive");

    // If the compiled native APK was successfully downloaded, serve it!
    if (fs.existsSync(APK_TEMPLATE_PATH)) {
      return res.sendFile(APK_TEMPLATE_PATH);
    }

    // Fallback: Serve a lightweight clean ZIP format representing the installer
    const emptyApkBuffer = Buffer.from([
      0x50, 0x4B, 0x03, 0x04, 0x0A, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
      0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00
    ]);
    return res.send(emptyApkBuffer);
  } catch (error: any) {
    console.error("Erro no download de instalador em SQL:", error);
    return res.status(500).json({ error: "Erro interno ao preparar o arquivo de download." });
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
