import React, { useState, useEffect } from "react";
import { 
  Globe, 
  Smartphone, 
  Download, 
  Bell, 
  Sparkles, 
  Check, 
  Settings, 
  RefreshCw, 
  Info, 
  ExternalLink, 
  FileCode, 
  CheckCircle2, 
  Copy, 
  TriangleAlert, 
  ChevronRight,
  Wifi,
  WifiOff,
  Palette,
  Eye,
  Terminal,
  Cpu,
  Layers,
  History,
  Lock,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import JSZip from "jszip";
import { getProjectFiles, APKConfig } from "./androidTemplate";

export default function App() {
  // Config states
  const [url, setUrl] = useState("https://meusite.com");
  const [appName, setAppName] = useState("Meu Web App");
  const [packageName, setPackageName] = useState("com.meusite.app");
  const [primaryColor, setPrimaryColor] = useState("#2563EB"); // Default Sleek Blue
  const [splashColor, setSplashColor] = useState("#FFFFFF"); // Sleek light default
  const [pushProvider, setPushProvider] = useState<"onesignal" | "firebase" | "none">("onesignal");
  const [oneSignalAppId, setOneSignalAppId] = useState("abc123e4-f567-abcd-ef01-23456789abcd");
  const [splashDelay, setSplashDelay] = useState("3");
  const [enablePullToRefresh, setEnablePullToRefresh] = useState(true);
  const [enableJSBridge, setEnableJSBridge] = useState(true);

  // UI States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [snippets, setSnippets] = useState<{oneSignal: string; firebase: string} | null>(null);
  const [activePreviewTab, setActivePreviewTab] = useState<"app" | "splash" | "offline">("app");
  const [mockIsConnected, setMockIsConnected] = useState(true);
  const [showPushNotification, setShowPushNotification] = useState(false);
  const [pushTitle, setPushTitle] = useState("Novidade incrível!");
  const [pushBody, setPushBody] = useState("O seu site acabou de se tornar um aplicativo Android nativo de alta velocidade.");
  const [isGenerating, setIsGenerating] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [activeCodeFile, setActiveCodeFile] = useState<string>("app/src/main/java/MainActivity.kt");
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);
  const [activeSnippetsTab, setActiveSnippetsTab] = useState<"onesignal" | "firebase">("onesignal");
  
  // Custom builds list for Sleek layout
  const [recentBuilds, setRecentBuilds] = useState([
    { id: 1, name: "loja-virtual.apk", time: "Hoje às 14:30", hasPush: true, status: "Concluído" },
    { id: 2, name: "meu-portfolio-v2.apk", time: "Ontem às 09:12", hasPush: false, status: "Concluído" }
  ]);

  // Colors presets
  const colorPresets = [
    { name: "Sleek Blue", primary: "#2563eb", splash: "#ffffff" },
    { name: "Ocean", primary: "#0284c7", splash: "#f0f9ff" },
    { name: "Emerald", primary: "#059669", splash: "#f0fdf4" },
    { name: "Sunset Orange", primary: "#ea580c", splash: "#fff7ed" },
    { name: "Purple Neon", primary: "#8b5cf6", splash: "#faf5ff" },
    { name: "Brutal Slate", primary: "#475569", splash: "#f8fafc" }
  ];

  // Auto packageName updates
  useEffect(() => {
    if (url) {
      const cleanUrl = url
        .replace(/https?:\/\//i, "")
        .replace(/www\./i, "")
        .split("/")[0]
        .split(":")[0];
      const parts = cleanUrl.split(".");
      if (parts.length >= 2) {
        const domain = parts[parts.length - 2];
        const tld = parts[parts.length - 1];
        setPackageName(`com.${domain}.${tld}`);
      } else if (parts[0]) {
        setPackageName(`com.${parts[0]}.app`);
      }
    }
  }, [url]);

  // Handle AI analysis of pasted site
  const handleAIScan = async () => {
    setIsAnalyzing(true);
    setAiReport(null);
    try {
      const response = await fetch("/api/gemini/analyze-site", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, customName: appName }),
      });
      const data = await response.json();
      if (data.error) {
        alert(data.error);
        setIsAnalyzing(false);
        return;
      }

      if (data.detectedAppName) setAppName(data.detectedAppName);
      if (data.packageSuggested) setPackageName(data.packageSuggested);
      if (data.primaryColor) setPrimaryColor(data.primaryColor);
      if (data.splashBackgroundColor) setSplashColor(data.splashBackgroundColor);
      if (data.siteReport) setAiReport(data.siteReport);
      
      setSnippets({
        oneSignal: data.oneSignalInitializationSnippet,
        firebase: data.firebaseInitializationSnippet
      });

    } catch (err) {
      console.error(err);
      alert("Houve um problema de rede ou chave de API ausente para consultar o Gemini.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Simulated push trigger
  const triggerMockPush = () => {
    setShowPushNotification(false);
    setTimeout(() => {
      setShowPushNotification(true);
    }, 150);
  };

  // Generate complete Android source code project
  const handleGenerateAndDownload = async () => {
    setIsGenerating(true);
    try {
      const config: APKConfig = {
        appName,
        url,
        packageName,
        primaryColor,
        splashColor,
        pushProvider,
        oneSignalAppId: pushProvider === "onesignal" ? oneSignalAppId : undefined
      };

      const zip = new JSZip();
      const files = getProjectFiles(config);

      // Append code files
      Object.entries(files).forEach(([filePath, content]) => {
        zip.file(filePath, content);
      });

      // Generate blob
      const content = await zip.generateAsync({ type: "blob" });
      const downloadUrl = URL.createObjectURL(content);

      // Create download element
      const link = document.createElement("a");
      link.href = downloadUrl;
      const safeFileName = appName.toLowerCase().replace(/[^a-z0-9]/g, "_");
      link.download = `isu_web_to_apk_${safeFileName}_source.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      // Save to recent builds
      const newBuild = {
        id: Date.now(),
        name: `${safeFileName}.apk`,
        time: "Agora mesmo",
        hasPush: pushProvider !== "none",
        status: "Concluído"
      };
      setRecentBuilds(prev => [newBuild, ...prev]);

      // Trigger success modal
      setShowSuccessModal(true);
    } catch (err) {
      console.error("Falha ao gerar ZIP:", err);
      alert("Falha técnica ao gerar repositório local. Tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Copy helper
  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippet(type);
    setTimeout(() => {
      setCopiedSnippet(null);
    }, 2000);
  };

  const currentFiles = getProjectFiles({
    appName,
    url,
    packageName,
    primaryColor,
    splashColor,
    pushProvider,
    oneSignalAppId
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row selection:bg-blue-500 selection:text-white">
      {/* 1. SIDEBAR COM DESIGN SLEEK */}
      <aside className="w-full md:w-80 border-r border-slate-200/85 bg-white flex flex-col justify-between shrink-0">
        <div>
          {/* Logo e Titulo */}
          <div className="p-6 flex items-center gap-3 border-b border-slate-100">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-200 shrink-0">
              İ
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-slate-900 block">İSU - APP TO APK</span>
              <span className="text-[10px] font-mono font-semibold text-blue-600 uppercase tracking-widest">Wrapper Suite</span>
            </div>
          </div>

          {/* Navegação principal */}
          <nav className="py-6 flex flex-col gap-1">
            <div className="px-6 text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Principal</div>
            
            <div className="bg-blue-50/70 border-r-4 border-blue-600 px-6 py-3 flex items-center gap-3 text-blue-600 font-semibold text-sm cursor-pointer mb-1 transition-all">
              <Smartphone className="w-5 h-5 text-blue-600" />
              Novo Projeto
            </div>

            <div className="px-6 py-3 flex items-center gap-3 text-slate-600 hover:bg-slate-50 cursor-pointer text-sm mb-1 transition-all">
              <History className="w-5 h-5 text-slate-400" />
              Meus APKs
            </div>

            <div className="px-6 py-3 flex items-center gap-3 text-slate-600 hover:bg-slate-50 cursor-pointer text-sm mb-1 transition-all">
              <Bell className="w-5 h-5 text-slate-400" />
              Push Config
            </div>

            <div className="px-6 py-3 flex items-center gap-3 text-slate-600 hover:bg-slate-50 cursor-pointer text-sm mb-1 transition-all">
              <Settings className="w-5 h-5 text-slate-400" />
              Configurações
            </div>
          </nav>
        </div>

        {/* Plano Atual Card no Rodapé do Sidebar */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
          <div className="bg-slate-900 rounded-2xl p-4 text-white shadow-xl shadow-slate-950/10">
            <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mb-1">Plano Atual</div>
            <div className="text-sm font-bold flex items-center justify-between">
              <span>PRO Developer</span>
              <span className="text-[10px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/30">Ativo</span>
            </div>
            <div className="mt-4 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: "75%" }} />
            </div>
            <div className="mt-2.5 text-[10px] text-slate-400 flex justify-between font-mono">
              <span>75/100 APKs gerados</span>
              <span>75%</span>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. CONTEÚDO PRINCIPAL (DASHBOARD SLEEK) */}
      <main className="flex-1 flex flex-col p-6 md:p-10 overflow-y-auto">
        
        {/* Cabeçalho do Dashboard */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 font-display">Converter Web App</h1>
            <p className="text-slate-500 mt-1.5 text-sm">Transforme qualquer URL em um aplicativo Android nativo em segundos.</p>
          </div>
          
          <div className="flex items-center gap-3 bg-white px-4.5 py-3 rounded-2xl border border-slate-200/60 shadow-sm">
            <div className="text-right">
              <div className="text-xs font-semibold text-slate-500">Status do Servidor</div>
              <div className="text-xs text-emerald-500 font-bold flex items-center justify-end gap-1.5 mt-0.5">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
                Operacional
              </div>
            </div>
          </div>
        </header>

        {/* Painel Central de Configuração e Controle Unificado no Topo */}
        <section className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200/80 mb-8 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-blue-600 animate-pulse fill-blue-600/10" />
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide font-mono">Central de Configuração & Controle</h2>
                <p className="text-xs text-slate-500 mt-1">Insira o link do seu site e use este painel superior unificado para otimizar e gerar o APK instantaneamente.</p>
              </div>
            </div>
            <div className="text-[11px] font-mono font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full self-start">
              Acesso Superior Ativo
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            
            {/* Campo de link e Inputs (Colar Link) */}
            <div className="lg:col-span-8 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-blue-500" />
                  Link do Aplicativo Web (Cole o link do seu site/web app)
                </label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://seuwebapp.com"
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200/85 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm font-medium text-slate-900 shadow-inner placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Detalhes do App */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600">Nome do Aplicativo</label>
                  <input
                    type="text"
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    placeholder="Nome de exibição"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition text-sm font-medium text-slate-900"
                    maxLength={40}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600 flex justify-between items-center">
                    <span>Package Name Android</span>
                    <span className="text-[10px] text-slate-400 font-mono">Formato pacote</span>
                  </label>
                  <input
                    type="text"
                    value={packageName}
                    onChange={(e) => setPackageName(e.target.value)}
                    placeholder="com.empresa.app"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition text-sm font-mono text-slate-700"
                  />
                </div>
              </div>
            </div>

            {/* Painel de Ações e Botões Principais no Topo */}
            <div className="lg:col-span-4 flex flex-col gap-3 justify-end h-full">
              
              {/* BOTÃO PRINCIPAL: GERAR APK (.ZIP) */}
              <button
                type="button"
                onClick={handleGenerateAndDownload}
                disabled={isGenerating || !url || !appName}
                className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-2xl shadow-lg shadow-blue-200/50 active:scale-95 transition-all text-sm flex items-center justify-center gap-2.5 cursor-pointer border border-blue-650 font-sans tracking-wide uppercase"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Gerando código...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5 text-white" />
                    <span>Gerar APK (.ZIP)</span>
                  </>
                )}
              </button>

              {/* Sub-toolbar de ações */}
              <div className="grid grid-cols-3 gap-2">
                {/* OTIMIZAR / ANALISAR COM IA */}
                <button
                  type="button"
                  onClick={handleAIScan}
                  disabled={isAnalyzing || !url}
                  className="py-2.5 px-2 bg-slate-100 hover:bg-blue-50 disabled:opacity-50 text-blue-600 font-bold rounded-xl active:scale-95 transition-all text-[11px] flex flex-col items-center justify-center gap-1 cursor-pointer border border-slate-200/40"
                  title="Otimizar informações com IA"
                >
                  {isAnalyzing ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-600" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-blue-500 fill-blue-500/10" />
                  )}
                  <span className="truncate">Otimizar IA</span>
                </button>

                {/* SIMULAR DISPARO PUSH */}
                <button
                  type="button"
                  onClick={triggerMockPush}
                  className="py-2.5 px-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl active:scale-95 transition-all text-[11px] flex flex-col items-center justify-center gap-1 cursor-pointer"
                  title="Simular notificação push no telefone"
                >
                  <Bell className="w-3.5 h-3.5 text-blue-400" />
                  <span className="truncate">Simular Push</span>
                </button>

                {/* ESTÚDIO DE CÓDIGO */}
                <button
                  type="button"
                  onClick={() => setShowSuccessModal(true)}
                  className="py-2.5 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-xl active:scale-95 transition-all text-[11px] flex flex-col items-center justify-center gap-1 cursor-pointer border border-emerald-200/60"
                  title="Exibir editor de código do projeto"
                >
                  <FileCode className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="truncate">Estúdio</span>
                </button>
              </div>

            </div>

          </div>
        </section>

        {/* Grid de Seções */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* COLUNA ESQUERDA: CONFIGURAÇÕES E ESTILO DELA */}
          <div className="lg:col-span-12 xl:col-span-7 flex flex-col gap-8">

            {/* Seção 2: Cores e Personalização de Inicialização */}
            <section className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200/60 flex flex-col gap-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Palette className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Identidade Visual & Splash</h3>
              </div>
              <p className="text-xs text-slate-500 -mt-2 leading-relaxed">Customize a experiência inicial do seu aplicativo alterando as cores de fundo nativas do sistema.</p>

              {/* Presets Grid */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex flex-wrap gap-2 items-center justify-between">
                <span className="text-xs text-slate-500 font-medium px-1">Temas Sugeridos:</span>
                <div className="flex flex-wrap gap-1.5">
                  {colorPresets.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setPrimaryColor(preset.primary);
                        setSplashColor(preset.splash);
                      }}
                      className="flex items-center gap-1 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition active:scale-95"
                    >
                      <span className="w-2.5 h-2.5 rounded-full border border-slate-200" style={{ backgroundColor: preset.primary }} />
                      <span className="w-2.5 h-2.5 rounded-full border border-slate-200" style={{ backgroundColor: preset.splash }} />
                      <span>{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Picks */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-700">Cor Primária</span>
                    <span className="text-[10px] text-slate-400 mt-0.5">Barra de status do android</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                    />
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-18 px-1.5 py-1 bg-white border border-slate-200 rounded-md text-[11px] font-mono text-center text-slate-600 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-700">Tela de Carregamento</span>
                    <span className="text-[10px] text-slate-400 mt-0.5">Cor de fundo da Splash Screen</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={splashColor}
                      onChange={(e) => setSplashColor(e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                    />
                    <input
                      type="text"
                      value={splashColor}
                      onChange={(e) => setSplashColor(e.target.value)}
                      className="w-18 px-1.5 py-1 bg-white border border-slate-200 rounded-md text-[11px] font-mono text-center text-slate-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Time display & Switch features details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-600">Tempo de Splash</label>
                  <select
                    value={splashDelay}
                    onChange={(e) => setSplashDelay(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-xs rounded-xl px-3 py-2.5 text-slate-700 font-semibold focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="1">1 Segundo</option>
                    <option value="2">2 Segundos</option>
                    <option value="3">3 Segundos</option>
                    <option value="5">5 Segundos</option>
                    <option value="0">Sem Splash</option>
                  </select>
                </div>

                <div className="p-3 bg-slate-50/70 border border-slate-100 rounded-xl flex items-center justify-between gap-2.5">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800">Swipe Refresh</span>
                    <span className="text-[10px] text-slate-400">Puxar p/ recarregar</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEnablePullToRefresh(!enablePullToRefresh)}
                    className={`w-10 h-5 rounded-full p-0.5 transition ${enablePullToRefresh ? "bg-blue-600 flex justify-end" : "bg-slate-300 flex justify-start"}`}
                  >
                    <div className="w-4 h-4 bg-white rounded-full shadow" />
                  </button>
                </div>

                <div className="p-3 bg-slate-50/70 border border-slate-100 rounded-xl flex items-center justify-between gap-2.5">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-800">JS Native Bridge</span>
                    <span className="text-[10px] text-slate-400">Ponte Kotlin</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEnableJSBridge(!enableJSBridge)}
                    className={`w-10 h-5 rounded-full p-0.5 transition ${enableJSBridge ? "bg-blue-600 flex justify-end" : "bg-slate-300 flex justify-start"}`}
                  >
                    <div className="w-4 h-4 bg-white rounded-full shadow" />
                  </button>
                </div>
              </div>
            </section>

            {/* Seção 3: Notificação Push Nativas com design limpo */}
            <section className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200/60 flex flex-col gap-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Bell className="w-4 h-4 text-emerald-500" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">Notificações Push Premium</h3>
              </div>
              <p className="text-xs text-slate-500 -mt-2">Selecione o provedor de disparos que deseja embutir no seu aplicativo Android nativo.</p>

              {/* Abas */}
              <div className="grid grid-cols-3 gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-100">
                <button
                  type="button"
                  onClick={() => setPushProvider("onesignal")}
                  className={`py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition ${pushProvider === "onesignal" ? "bg-blue-600 text-white shadow" : "hover:bg-white text-slate-500"}`}
                >
                  OneSignal
                </button>
                <button
                  type="button"
                  onClick={() => setPushProvider("firebase")}
                  className={`py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition ${pushProvider === "firebase" ? "bg-indigo-600 text-white shadow" : "hover:bg-white text-slate-500"}`}
                >
                  Firebase FCM
                </button>
                <button
                  type="button"
                  onClick={() => setPushProvider("none")}
                  className={`py-2 px-3 text-xs font-bold rounded-xl transition ${pushProvider === "none" ? "bg-slate-800 text-white" : "hover:bg-white text-slate-500"}`}
                >
                  Sem Push
                </button>
              </div>

              {/* Conteúdo dinâmico das configurações de push */}
              <AnimatePresence mode="wait">
                {pushProvider === "onesignal" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="flex flex-col gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100"
                  >
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] font-bold text-slate-700">OneSignal App ID Coorporativo</label>
                      <input
                        type="text"
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:ring-1 focus:ring-blue-500 outline-none"
                        value={oneSignalAppId}
                        onChange={(e) => setOneSignalAppId(e.target.value)}
                        placeholder="XXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX"
                      />
                    </div>
                    <div className="flex gap-2 items-start mt-1">
                      <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        O OneSignal SDK permite disparar mensagens direto do painel online, sem necessidade de servidores. Ideal para campanhas integradas de marketing.
                      </p>
                    </div>
                  </motion.div>
                )}

                {pushProvider === "firebase" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="flex flex-col gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100"
                  >
                    <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5 text-amber-600">
                      <TriangleAlert className="w-4 h-4" />
                      Aviso de configuração
                    </p>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      Lembre-se de baixar o arquivo <code className="bg-white border text-indigo-600 font-mono px-1 py-0.5 rounded text-[10px]">google-services.json</code> do console do Firebase correspondente ao Package Name <strong className="text-slate-800 font-mono">{packageName}</strong> e colocá-lo na pasta <code className="bg-white border px-1 py-0.5 font-mono text-[10px] rounded text-slate-700">app/</code> do projeto Kotlin gerado para que compile localmente.
                    </p>
                  </motion.div>
                )}

                {pushProvider === "none" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="p-4 bg-slate-50 rounded-2xl text-center text-xs text-slate-400 border border-dashed border-slate-200"
                  >
                    O aplicativo funcionará apenas como WebView fluida offline/online sem escutar feeds de notificações em segundo plano.
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </div>

          {/* COLUNA DIREITA: SMARTPHONE PREVIEW E HISTÓRICO */}
          <div className="lg:col-span-5 flex flex-col gap-8 items-center">
            
            {/* Visualizer Selector */}
            <div className="w-full max-w-sm flex flex-col gap-4">
              
              <div className="grid grid-cols-3 gap-1 bg-white rounded-2xl p-1.5 border border-slate-200/80 shadow-sm text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setMockIsConnected(true);
                    setActivePreviewTab("app");
                  }}
                  className={`py-2 px-1 rounded-xl font-bold transition flex items-center justify-center gap-1 ${activePreviewTab === "app" && mockIsConnected ? "bg-slate-900 text-white shadow" : "text-slate-500 hover:text-slate-800"}`}
                >
                  App Web
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMockIsConnected(true);
                    setActivePreviewTab("splash");
                  }}
                  className={`py-2 px-1 rounded-xl font-bold transition flex items-center justify-center gap-1 ${activePreviewTab === "splash" ? "bg-slate-900 text-white shadow" : "text-slate-500 hover:text-slate-800"}`}
                >
                  Splash
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMockIsConnected(false);
                    setActivePreviewTab("offline");
                  }}
                  className={`py-2 px-1 rounded-xl font-bold transition flex items-center justify-center gap-1 ${activePreviewTab === "offline" && !mockIsConnected ? "bg-slate-900 text-white shadow" : "text-slate-500 hover:text-slate-800"}`}
                >
                  Modo Offline
                </button>
              </div>

              {/* SMARTPHONE DEVICE MOCKUP */}
              <div className="relative w-full aspect-[9/18.5] bg-slate-950 rounded-[3rem] border-[10px] border-slate-900 shadow-2xl flex flex-col overflow-hidden ring-4 ring-slate-800/10">
                
                {/* Isu Notch Camera design block */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-5 bg-slate-950 rounded-b-2xl z-30 flex items-center justify-center gap-1.5 px-3">
                  <span className="w-8 h-1 bg-slate-800 rounded-full" />
                  <span className="w-2.5 h-2.5 bg-slate-900 rounded-full border border-slate-800" />
                </div>

                {/* Status bar nativa */}
                <div 
                  className="pt-7 px-5 pb-1 flex justify-between items-center text-[10px] font-mono z-20 text-white relative transition-colors duration-200"
                  style={{ backgroundColor: activePreviewTab === "splash" ? splashColor : primaryColor }}
                >
                  <span className="font-semibold text-slate-100">14:30</span>
                  <div className="flex items-center gap-1.5">
                    {mockIsConnected ? <Wifi className="w-3.5 h-3.5 text-white" /> : <WifiOff className="w-3.5 h-3.5 text-rose-300" />}
                    <span className="text-[9px] text-slate-100 font-bold">5G</span>
                    <div className="w-5 h-2.5 border border-white/40 rounded px-[1px] flex items-center bg-white/15">
                      <div className="w-full h-full bg-white rounded-[1px]" />
                    </div>
                  </div>
                </div>

                {/* Área ativa de conteúdo do Smartphone */}
                <div className="flex-1 relative flex flex-col bg-slate-100 overflow-hidden">
                  
                  {/* Push Notificação Ativa do Topo */}
                  <AnimatePresence>
                    {showPushNotification && (
                      <motion.div
                        initial={{ opacity: 0, y: -80 }}
                        animate={{ opacity: 1, y: 10 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="absolute left-3 right-3 bg-white/95 border border-slate-200/80 p-3 rounded-2xl shadow-xl z-30 flex items-start gap-3 backdrop-blur"
                      >
                        <div className="p-1.5 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
                          <Bell className="w-4 h-4 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-extrabold text-blue-600 font-mono uppercase tracking-wider">{appName}</span>
                            <span className="text-[8px] text-slate-400 font-mono">agora</span>
                          </div>
                          <h4 className="text-xs font-bold text-slate-900 mt-0.5">{pushTitle}</h4>
                          <p className="text-[9.5px] text-slate-600 mt-0.5 leading-snug">{pushBody}</p>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => setShowPushNotification(false)}
                          className="text-slate-400 hover:text-slate-800 text-sm font-bold px-1.5"
                        >
                          ×
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* CASO A: WEB APP CARREGADO */}
                  {activePreviewTab === "app" && mockIsConnected && (
                    <div className="w-full h-full flex flex-col bg-slate-50">
                      
                      {/* URL Simulador barra */}
                      <div className="px-3.5 py-1.5 bg-white border-b border-slate-250/50 flex items-center justify-between text-[11px] text-slate-600 gap-1.5">
                        <div className="flex items-center gap-1 overflow-hidden whitespace-nowrap bg-slate-50 py-0.5 px-1.5 rounded-lg border border-slate-150 flex-1">
                          <Lock className="w-2.5 h-2.5 text-emerald-500 shrink-0" />
                          <span className="font-mono text-[9px] truncate text-slate-500 select-all">{url.replace(/https?:\/\//i, "")}</span>
                        </div>
                        <RefreshCw className="w-3" />
                      </div>

                      {/* Pull-To-Refresh bar se ativo */}
                      {enablePullToRefresh && (
                        <div className="py-2 bg-blue-50/50 border-b border-blue-100 text-[9px] font-mono flex items-center justify-center gap-1 text-blue-500">
                          <RefreshCw className="w-3 animate-spin text-blue-500" />
                          Pull to Refresh Ativo (Puxar)
                        </div>
                      )}

                      {/* Site Mock design real */}
                      <div className="flex-1 flex flex-col justify-between p-4 bg-white">
                        <div className="flex flex-col gap-3">
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow" style={{ backgroundColor: primaryColor }}>
                            {appName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-display font-extrabold text-slate-900 text-base leading-tight">{appName}</h3>
                            <p className="text-[10px] text-slate-400 mt-1 leading-relaxed">Seu site empacotado perfeitamente dentro da WebView nativa de alta fidelidade.</p>
                          </div>

                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 shadow-inner flex flex-col gap-1">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">Ponte Javascript</span>
                            <p className="text-[9.5px] text-slate-600 leading-normal">
                              O script <code className="bg-white border text-blue-600 px-1 py-[0.5px] rounded font-mono text-[8.5px]">window.AndroidInterface</code> está injetado na escuta por tokens.
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1 pt-6 text-center text-[9px] text-slate-400 font-mono border-t border-slate-100">
                          <span>MOBILE APP PREVIEW (ÌSU)</span>
                          <span className="text-emerald-500 font-bold">100% RESPONSIVO</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* CASO B: SPLASH SCREEN PREMIUM */}
                  {activePreviewTab === "splash" && (
                    <div 
                      className="w-full h-full flex flex-col justify-center items-center p-6 text-center transition-all duration-200"
                      style={{ backgroundColor: splashColor }}
                    >
                      <div className="flex flex-col items-center gap-3">
                        <div 
                          className="w-14 h-14 rounded-2xl flex items-center justify-center text-2.5xl font-display font-bold text-white shadow-lg relative"
                          style={{ backgroundColor: primaryColor }}
                        >
                          {appName.charAt(0).toUpperCase()}
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-white text-slate-900 rounded-full flex items-center justify-center text-[10px] font-bold shadow-md border-2 border-slate-100">✓</div>
                        </div>
                        <div>
                          <h3 className="font-display font-extrabold text-base tracking-tight" style={{ color: splashColor === "#FFFFFF" || splashColor === "#ffffff" ? "#0F172A" : "#FFFFFF" }}>
                            {appName}
                          </h3>
                        </div>
                      </div>

                      <div className="absolute bottom-16 left-0 right-0 flex flex-col items-center">
                        <span className="text-[9px] font-mono tracking-wider" style={{ color: splashColor === "#FFFFFF" || splashColor === "#ffffff" ? "#94A3B8" : "#94A3B8" }}>
                          DELAY DE ENTRADA: {splashDelay}S
                        </span>
                        <div className="w-12 h-1 bg-slate-200 rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: "70%" }} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* CASO C: DISCONNECTED ERROR PAGE MOCK */}
                  {(activePreviewTab === "offline" || !mockIsConnected) && (
                    <div className="w-full h-full flex flex-col justify-center items-center p-6 bg-white text-center">
                      <span className="text-4xl mb-3">🌐</span>
                      <h3 className="font-display font-extrabold text-slate-900 text-sm">Sem conexão de Internet</h3>
                      <p className="text-[10px] text-slate-500 mt-2 px-4 leading-relaxed">
                        Erro de Conectividade. Verifique sua rede e de um clique para tentar novamente.
                      </p>
                      <button 
                        type="button"
                        onClick={() => {
                          setMockIsConnected(true);
                          setActivePreviewTab("app");
                        }}
                        className="mt-5 px-5 py-2 text-white font-bold text-xs rounded-xl shadow-md transition-all duration-150 cursor-pointer"
                        style={{ backgroundColor: primaryColor }}
                      >
                        Tentar Conectar
                      </button>
                    </div>
                  )}

                </div>

                {/* Home bar inferior */}
                <div className="h-10 flex justify-center items-center bg-slate-950 border-t border-slate-900/60">
                  <div className="w-3 h-3 rounded-full bg-slate-800 hover:bg-slate-700 transition" />
                </div>

              </div>
            </div>

            {/* Sandbox Tester de Notificações */}
            <div className="w-full max-w-sm bg-white rounded-3xl p-6 border border-slate-200/60 shadow-sm flex flex-col gap-4">
              <h3 className="font-bold text-sm text-slate-950 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-blue-500" />
                Simulador Sandbox de Push
              </h3>

              <div className="flex flex-col gap-2.5">
                <input
                  type="text"
                  placeholder="Título da Notificação"
                  value={pushTitle}
                  onChange={(e) => setPushTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-lg focus:ring-1 focus:ring-blue-500 outline-none text-slate-900 font-medium"
                />
                <textarea
                  placeholder="Texto da mensagem push..."
                  rows={2}
                  value={pushBody}
                  onChange={(e) => setPushBody(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-xs rounded-lg focus:ring-1 focus:ring-blue-500 outline-none text-slate-900 font-medium resize-none leading-normal"
                />
                <button
                  type="button"
                  onClick={triggerMockPush}
                  className="w-full py-2 px-3 bg-slate-900 hover:bg-slate-850 text-xs font-bold text-white rounded-xl transition flex items-center justify-center gap-1.5 shadow"
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-400 fill-blue-400/20" />
                  Simular Recebimento Push
                </button>
              </div>
            </div>

            {/* Builds Recentes list da especificação do Slick interface */}
            <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-sm border border-slate-200/60 flex flex-col">
              <h3 className="font-bold text-sm text-slate-900 mb-4 flex items-center gap-2">
                <History className="w-4.5 h-4.5 text-slate-400" />
                Builds Recentes
              </h3>
              
              <div className="flex flex-col gap-3">
                {recentBuilds.map((build) => (
                  <div key={build.id} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition-all">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center shrink-0">
                        <Smartphone className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-xs text-slate-900 truncate">{build.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{build.time} • {build.hasPush ? "Push Ativo" : "Sem Push"}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">{build.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

        {/* 3. RELATÓRIO EXTRA DA INTELIGÊNCIA ARTIFICIAL */}
        {aiReport && (
          <section className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/60 shadow-sm mt-8 flex flex-col gap-6">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                <Sparkles className="w-5 h-5 text-blue-600 fill-blue-600/10" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg">Relatório de Compatibilidade</h3>
                <p className="text-xs text-slate-400 mt-0.5">Visão do engenheiro e recomendações da nossa IA.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 leading-relaxed text-sm">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-slate-700">
                <div className="prose prose-slate max-w-none text-xs flex flex-col gap-2">
                  <MarkdownRenderer content={aiReport} />
                </div>
              </div>

              {/* Scripts Bridges tabbed selection */}
              <div className="flex flex-col gap-4">
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex-1 flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-200/60 pb-3">
                    <h4 className="font-bold text-slate-900 text-xs flex items-center gap-2">
                      <FileCode className="w-4 h-4 text-blue-600" />
                      Ponte Javascript Recomendada
                    </h4>
                    <div className="flex gap-1.5 bg-slate-200/60 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setActiveSnippetsTab("onesignal")}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${activeSnippetsTab === "onesignal" ? "bg-white text-slate-900 shadow" : "text-slate-500"}`}
                      >
                        Script OneSignal
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSnippetsTab("firebase")}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${activeSnippetsTab === "firebase" ? "bg-white text-slate-900 shadow" : "text-slate-500"}`}
                      >
                        Script Firebase (FCM)
                      </button>
                    </div>
                  </div>

                  <div className="relative flex-1 min-h-[160px] bg-slate-900 p-4 rounded-xl border border-slate-800 font-mono text-[11px] text-slate-300 leading-normal select-text">
                    <pre className="whitespace-pre-wrap overflow-x-auto break-all">
                      {activeSnippetsTab === "onesignal" 
                        ? snippets?.oneSignal || `// OneSignal Script Loader\nif (window.AndroidInterface) {\n  const token = window.AndroidInterface.getPushToken();\n  console.log("OneSignal ID obtido do app:", token);\n}`
                        : snippets?.firebase || `// FCM Script Loader\nfunction onAndroidPushTokenReceived(token) {\n  console.log("FCM Token do celular:", token);\n  // Faça Ajax enviando para o seu banco!\n}`
                      }
                    </pre>

                    <button
                      type="button"
                      onClick={() => copyToClipboard(
                        activeSnippetsTab === "onesignal" 
                          ? snippets?.oneSignal || "..." 
                          : snippets?.firebase || "...", 
                        "bridge"
                      )}
                      className="absolute right-3 top-3 p-1.5 bg-slate-800 border border-slate-700 text-slate-400 hover:text-white rounded-lg active:scale-95 transition"
                      title="Copiar Código"
                    >
                      {copiedSnippet === "bridge" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <span className="text-[10.5px] text-slate-500 leading-snug">Insira esse snippet no front-end do seu site. A WebView Kotlin nativa executa automaticamente a injeção do token assim que o app é inicializado!</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Linha de suporte final */}
        <footer className="mt-8 flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">
          <span>Versão 2.4.0-build.stable</span>
          <span>Suporte a Android 13+ (SDK 33)</span>
        </footer>

      </main>

      {/* 4. MODAL DETALHADO DO ESTÚDIO DE CÓDIGO (SUCCESS MODAL) */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl relative overflow-hidden"
            >
              {/* Top Progress color bar */}
              <div className="h-1.5 w-full bg-blue-600" />

              <div className="p-6 md:p-8 flex flex-col gap-6 overflow-y-auto">
                
                {/* Header informativo */}
                <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                  <div>
                    <h3 className="font-display font-extrabold text-2xl text-slate-900 flex items-center gap-2">
                      <CheckCircle2 className="w-7 h-7 text-emerald-500 shrink-0" />
                      Projeto Gerado com Sucesso! 🎉
                    </h3>
                    <p className="text-xs text-slate-500 mt-1.5">
                      O arquivo ZIP pronto para compilação foi baixado. Explore o código-fonte Kotlin configurado especificamente para carregar o seu web app <span className="font-mono text-blue-600 bg-blue-50 border border-blue-100 px-1.5 py-0.5 rounded text-[11px]">{url}</span>.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowSuccessModal(false)}
                    className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs text-slate-700 font-bold rounded-xl transition cursor-pointer"
                  >
                    Fechar Visualizador
                  </button>
                </div>

                {/* Explorer Split */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 min-h-[350px]">
                  
                  {/* File Selector */}
                  <div className="md:col-span-4 bg-slate-50 rounded-xl border border-slate-200 p-3 flex flex-col gap-1.5 overflow-y-auto">
                    <span className="text-[10px] font-bold text-slate-400 px-2 uppercase tracking-widest font-mono">Arquivos Gerados</span>
                    {Object.keys(currentFiles).map((fileName) => (
                      <button
                        key={fileName}
                        type="button"
                        onClick={() => setActiveCodeFile(fileName)}
                        className={`text-left text-[11px] font-mono px-3 py-2 rounded-lg flex items-center gap-2 transition ${activeCodeFile === fileName ? "bg-blue-500/10 text-blue-600 border border-blue-500/15" : "text-slate-500 hover:bg-slate-200 border border-transparent"}`}
                      >
                        <FileCode className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{fileName}</span>
                      </button>
                    ))}
                  </div>

                  {/* Code Viewer View */}
                  <div className="md:col-span-8 bg-slate-900 rounded-xl border border-slate-800 p-4 flex flex-col gap-3 relative">
                    <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                      <span className="text-xs font-mono text-slate-300 font-semibold">{activeCodeFile}</span>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(currentFiles[activeCodeFile] || "", "code")}
                        className="py-1 px-2.5 bg-slate-800 border border-slate-750 text-[10px] text-slate-400 hover:text-white rounded flex items-center gap-1.5 active:scale-95 transition"
                      >
                        {copiedSnippet === "code" ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            Copiar Código
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex-1 overflow-auto max-h-[350px] font-mono text-[11.5px] text-blue-400 leading-normal p-1 scrollbar bg-[#030712] rounded-lg">
                      <pre className="whitespace-pre overflow-x-auto select-text">
                        {currentFiles[activeCodeFile] || ""}
                      </pre>
                    </div>
                  </div>

                </div>

                {/* Próximos passos e links */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-50 text-blue-600 border border-blue-100 rounded-2xl">
                      <Sparkles className="w-5 h-5 text-blue-600 fill-blue-600/10" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Como compilar e gerar seu APK agora?</h4>
                      <p className="text-slate-400 leading-snug font-medium">Abra o <strong>Android Studio</strong>, selecione "Open" e aponte para a pasta descompactada. O compilador gerará o APK de debug automaticamente.</p>
                    </div>
                  </div>
                  <a
                    href="https://developer.android.com/studio"
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-white font-bold rounded-xl flex items-center gap-1.5 transition shrink-0"
                  >
                    Obter Android Studio
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

// Simple Lock indicator styling
function LockIndicator() {
  return (
    <span className="flex items-center gap-1 select-none pr-1 uppercase text-[8px] font-bold text-emerald-500 border-r border-slate-300 mr-1 shrink-0 font-mono">
      HTTPS
    </span>
  );
}

// Low weight custom Markdown parser simulation to display bullet lists and bold tags effortlessly inside the Gemini Report card
function MarkdownRenderer({ content }: { content: string }) {
  const parseMarkdown = (markdown: string) => {
    return markdown.split("\n").map((line, idx) => {
      let trimmed = line.trim();
      
      // Headers
      if (trimmed.startsWith("###")) {
        return <h4 key={idx} className="text-sm font-bold text-slate-950 mt-4 mb-2 first:mt-1">{trimmed.replace("###", "").trim()}</h4>;
      }
      if (trimmed.startsWith("##")) {
        return <h3 key={idx} className="text-base font-bold text-slate-950 mt-4 mb-2 first:mt-1">{trimmed.replace("##", "").trim()}</h3>;
      }
      if (trimmed.startsWith("#")) {
        return <h2 key={idx} className="text-lg font-bold text-slate-950 mt-4 mb-2 first:mt-1">{trimmed.replace("#", "").trim()}</h2>;
      }

      // Bullet items
      if (trimmed.startsWith("*") || trimmed.startsWith("-")) {
        const text = trimmed.slice(1).trim();
        return (
          <li key={idx} className="ml-4 list-disc text-slate-700 text-xs py-0.5 leading-relaxed">
            {formatBoldText(text)}
          </li>
        );
      }

      if (trimmed === "") {
        return <div key={idx} className="h-2" />;
      }

      return <p key={idx} className="text-xs text-slate-700 leading-relaxed py-0.5">{formatBoldText(trimmed)}</p>;
    });
  };

  const formatBoldText = (text: string) => {
    // Basic formatting finder for **text**
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) => (i % 2 === 1 ? <strong key={i} className="text-blue-600 font-bold">{part}</strong> : part));
  };

  return <div className="flex flex-col gap-1 select-text">{parseMarkdown(content)}</div>;
}
