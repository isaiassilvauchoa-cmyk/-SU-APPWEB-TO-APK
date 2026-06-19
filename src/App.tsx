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
  ArrowRight,
  Sun,
  Moon,
  Store,
  FileCheck,
  PackageCheck,
  Plus,
  Trash2,
  FileText,
  AlertCircle,
  LogOut,
  Database,
  ArrowUpRight,
  CheckSquare,
  ListTodo,
  TrendingUp,
  Users,
  MousePointerClick,
  Calendar
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import JSZip from "jszip";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import { getProjectFiles, APKConfig } from "./androidTemplate";
import defaultAppIcon from "./isu_icon.png";
import { 
  initAuth, 
  googleSignIn, 
  logoutKeep, 
  fetchKeepNotes, 
  createKeepNote, 
  deleteKeepNote, 
  KeepNote 
} from "./keepService";
import {
  fetchTaskLists,
  createTaskList,
  fetchTasks,
  createGoogleTask,
  updateGoogleTaskStatus,
  deleteGoogleTask,
  TaskList,
  GoogleTask
} from "./tasksService";
import { User } from "firebase/auth";

export default function App() {
  // Config states
  const [url, setUrl] = useState("https://meusite.com");
  const [appName, setAppName] = useState("isu - web to apk");
  const [packageName, setPackageName] = useState("com.meusite.app");
  const [primaryColor, setPrimaryColor] = useState("#2563EB"); // Default Sleek Blue
  const [splashColor, setSplashColor] = useState("#FFFFFF"); // Sleek light default
  const [pushProvider, setPushProvider] = useState<"onesignal" | "firebase" | "none">("onesignal");
  const [oneSignalAppId, setOneSignalAppId] = useState("abc123e4-f567-abcd-ef01-23456789abcd");
  const [firebaseProjectId, setFirebaseProjectId] = useState("meu-projeto-firebase");
  const [splashDelay, setSplashDelay] = useState("3");
  const [enablePullToRefresh, setEnablePullToRefresh] = useState(true);
  const [enableJSBridge, setEnableJSBridge] = useState(true);
  const [appIcon, setAppIcon] = useState<string>(defaultAppIcon);

  // UI States
  const [activeSidebarPage, setActiveSidebarPage] = useState<"projeto" | "avancado" | "historico" | "keep" | "tasks">("projeto");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Compilation build server status states
  const [buildServerStatus, setBuildServerStatus] = useState<{
    checked: boolean;
    available: boolean;
    loading: boolean;
    message: string | null;
  }>({
    checked: false,
    available: true,
    loading: false,
    message: null,
  });

  const checkBuildServerStatus = async () => {
    setBuildServerStatus(prev => ({ ...prev, loading: true }));
    try {
      const response = await fetch("/api/apk/status");
      const data = await response.json();
      setBuildServerStatus({
        checked: true,
        available: !!data.available,
        loading: false,
        message: data.message || (data.available ? "Servidor online" : "Servidor offline"),
      });
    } catch (err) {
      setBuildServerStatus({
        checked: true,
        available: false,
        loading: false,
        message: "O servidor de compilação remota está temporariamente inacessível ou offline.",
      });
    }
  };

  // Perform initial check on mount
  useEffect(() => {
    checkBuildServerStatus();
  }, []);
  
  // Google Keep integration states
  const [keepUser, setKeepUser] = useState<User | null>(null);
  const [keepToken, setKeepToken] = useState<string | null>(null);
  const [keepNotes, setKeepNotes] = useState<KeepNote[]>([]);
  const [isLoadingKeep, setIsLoadingKeep] = useState(false);
  const [keepError, setKeepError] = useState<string | null>(null);
  const [newKeepNoteTitle, setNewKeepNoteTitle] = useState("");
  const [newKeepNoteContent, setNewKeepNoteContent] = useState("");
  const [isCreatingKeepNote, setIsCreatingKeepNote] = useState(false);
  const [isKeepSimulator, setIsKeepSimulator] = useState(false);
  const [simulatedKeepNotes, setSimulatedKeepNotes] = useState<KeepNote[]>([]);

  // Google Tasks integration states
  const [taskLists, setTaskLists] = useState<TaskList[]>([]);
  const [activeTaskListId, setActiveTaskListId] = useState<string>("");
  const [tasks, setTasks] = useState<GoogleTask[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [tasksError, setTasksError] = useState<string | null>(null);
  const [isTasksSimulator, setIsTasksSimulator] = useState(false);
  const [simulatedTaskLists, setSimulatedTaskLists] = useState<TaskList[]>([]);
  const [simulatedTasks, setSimulatedTasks] = useState<Record<string, GoogleTask[]>>({});
  const [newTaskListTitle, setNewTaskListTitle] = useState("");
  const [isCreatingTaskList, setIsCreatingTaskList] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskNotes, setNewTaskNotes] = useState("");
  const [isCreatingTask, setIsCreatingTask] = useState(false);

  // Update simulator notes whenever appName changes to keep data contextual
  useEffect(() => {
    setSimulatedKeepNotes([
      {
        name: "notes/sim-1",
        title: "📝 Requisitos Mobile " + appName,
        body: { text: { text: `1. Otimizar splash screen do app.\n2. URL de Produção: ${url || "https://meusite.com"}\n3. Sincronizar via WebView Interface.` } },
        color: "DEFAULT",
      },
      {
        name: "notes/sim-2",
        title: "🚀 Publicação Google Play - " + appName,
        body: { text: { text: `- Ícone oficial 512x512px carregado.\n- SDK Mínimo configurado como Android Oreo.\n- Notificação OneSignal testada.` } },
        color: "BLUE",
      }
    ]);
  }, [appName, url]);

  // Update Tasks simulator data whenever context variables change
  useEffect(() => {
    const list1Id = "list-sim-development";
    const list2Id = "list-sim-store";
    
    setSimulatedTaskLists([
      { id: list1Id, title: "🚀 Roadmap: " + appName },
      { id: list2Id, title: "📦 Google Play: " + appName }
    ]);

    setSimulatedTasks({
      [list1Id]: [
        { id: "task-sim-1", title: "Definir ícone oficial do aplicativo", notes: "Utilizar gerador IA ou ícone vetorizado padrão", status: "completed" },
        { id: "task-sim-2", title: "Sincronizar credenciais de push notification", notes: "Provider selecionado: " + pushProvider.toUpperCase(), status: "needsAction" },
        { id: "task-sim-3", title: "Compilar primeiro build APK oficial", notes: "Verificar integridade do servidor de compilação", status: "needsAction" },
        { id: "task-sim-4", title: "Configurar URL principal: " + (url || "https://meusite.com"), notes: "Habilitar modo pull-to-refresh e JSBridge local", status: "needsAction" }
      ],
      [list2Id]: [
        { id: "task-sim-5", title: "Registrar conta de desenvolvedor do Google Play Console", notes: "Acesso à Google Play Store console individual", status: "completed" },
        { id: "task-sim-6", title: "Publicar política de privacidade do app", notes: "Endereço gerado: " + (url || "https://meusite.com") + "/privacy", status: "needsAction" },
        { id: "task-sim-7", title: "Criar ficha técnica para loja de apps", notes: "Textos de destaque em Português e Inglês", status: "needsAction" }
      ]
    });

    if (!activeTaskListId) {
      setActiveTaskListId(list1Id);
    }
  }, [appName, url, pushProvider]);

  // Auth synchronization listener
  useEffect(() => {
    const unsubscribe = initAuth(
      async (user, token) => {
        setKeepUser(user);
        setKeepToken(token);
        loadKeepNotes(token);
        loadGoogleTasks(token);
        await loadUserSqlProjects(user);
      },
      () => {
        setKeepUser(null);
        setKeepToken(null);
        setFirebaseIdToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const loadKeepNotes = async (tokenOnAuth?: string) => {
    const curToken = tokenOnAuth || keepToken;
    if (!curToken) return;
    setIsLoadingKeep(true);
    setKeepError(null);
    try {
      const notes = await fetchKeepNotes(curToken);
      setKeepNotes(notes);
      setIsKeepSimulator(false);
    } catch (err: any) {
      console.warn("Real Google Keep fetch failed:", err);
      // Graceful fallback state with actionable developer debugging instructions
      setKeepError(err.message || "OAuth scope não aprovado ou API desativada.");
      setIsKeepSimulator(true);
    } finally {
      setIsLoadingKeep(false);
    }
  };

  const handleKeepLogin = async () => {
    setIsLoadingKeep(true);
    setKeepError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setKeepUser(result.user);
        setKeepToken(result.accessToken);
        await loadKeepNotes(result.accessToken);
        await loadUserSqlProjects(result.user);
      }
    } catch (err: any) {
      console.error("Falha no login Google Keep:", err);
      const errMsg = err.message || "Erro no login Google OAuth.";
      
      if (err.code === "auth/popup-closed-by-user" || (errMsg && errMsg.includes("popup-closed-by-user"))) {
        setKeepError("A janela de login do Google foi fechada antes da conclusão ou os pop-ups foram bloqueados. Por estar em um painel embutido (iframe), se você estiver no visualizador do editor, clique no botão 'Abrir em Nova Aba' no canto superior direito para liberar novos pop-ups de autenticação com total facilidade e segurança!");
      } else {
        setKeepError(errMsg);
      }
      setIsKeepSimulator(true); // Switch to simulated notes on OAuth error so they can play with the UI!
    } finally {
      setIsLoadingKeep(false);
    }
  };

  const handleKeepLogout = async () => {
    try {
      await logoutKeep();
      setKeepUser(null);
      setKeepToken(null);
      setKeepNotes([]);
      
      // Clear tasks states too
      setTaskLists([]);
      setTasks([]);
      setActiveTaskListId("");
    } catch (err) {
      console.error("Erro logout:", err);
    }
  };

  // Google Tasks API dynamic actions
  const loadGoogleTasks = async (tokenOnAuth?: string, forcedListId?: string) => {
    const curToken = tokenOnAuth || keepToken;
    if (!curToken) return;
    setIsLoadingTasks(true);
    setTasksError(null);
    try {
      const lists = await fetchTaskLists(curToken);
      setTaskLists(lists);
      setIsTasksSimulator(false);
      
      const targetListId = forcedListId || (lists.length > 0 ? lists[0].id : "");
      if (targetListId) {
        setActiveTaskListId(targetListId);
        const fetchedTasks = await fetchTasks(curToken, targetListId);
        setTasks(fetchedTasks);
      } else {
        setTasks([]);
      }
    } catch (err: any) {
      console.warn("Real Google Tasks fetch failed, using simulator fallback:", err);
      setTasksError(err.message || "Permissão do Google Tasks indisponível ou API desativada.");
      setIsTasksSimulator(true);
    } finally {
      setIsLoadingTasks(false);
    }
  };

  const handleSelectTaskList = async (listId: string) => {
    setActiveTaskListId(listId);
    if (isTasksSimulator || !keepToken) {
      return;
    }
    
    setIsLoadingTasks(true);
    try {
      const fetchedTasks = await fetchTasks(keepToken, listId);
      setTasks(fetchedTasks);
    } catch (err: any) {
      console.error("Erro ao carregar tarefas da lista:", err);
      setTasksError(err.message || "Falha ao ler tarefas do Google Tasks.");
    } finally {
      setIsLoadingTasks(false);
    }
  };

  const handleCreateTaskListAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskListTitle.trim()) return;

    setIsCreatingTaskList(true);
    try {
      if (isTasksSimulator || !keepToken) {
        const listId = "list-sim-" + Date.now();
        const newList: TaskList = {
          id: listId,
          title: newTaskListTitle.trim()
        };
        setSimulatedTaskLists(prev => [...prev, newList]);
        setSimulatedTasks(prev => ({ ...prev, [listId]: [] }));
        setActiveTaskListId(listId);
        setNewTaskListTitle("");
      } else {
        const newList = await createTaskList(keepToken, newTaskListTitle.trim());
        setTaskLists(prev => [...prev, newList]);
        setActiveTaskListId(newList.id);
        setTasks([]);
        setNewTaskListTitle("");
      }
    } catch (err: any) {
      console.error("Erro ao criar lista de tarefas:", err);
      alert("Falha ao criar lista no Google Tasks: " + err.message);
    } finally {
      setIsCreatingTaskList(false);
    }
  };

  const handleCreateTaskAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    if (!activeTaskListId) {
      alert("Selecione ou crie uma lista de tarefas primeiro.");
      return;
    }

    setIsCreatingTask(true);
    try {
      if (isTasksSimulator || !keepToken) {
        const newTask: GoogleTask = {
          id: "task-sim-" + Date.now(),
          title: newTaskTitle.trim(),
          notes: newTaskNotes.trim() || undefined,
          status: "needsAction"
        };
        setSimulatedTasks(prev => ({
          ...prev,
          [activeTaskListId]: [newTask, ...(prev[activeTaskListId] || [])]
        }));
        setNewTaskTitle("");
        setNewTaskNotes("");
      } else {
        const newTask = await createGoogleTask(
          keepToken,
          activeTaskListId,
          newTaskTitle.trim(),
          newTaskNotes.trim() || undefined
        );
        setTasks(prev => [newTask, ...prev]);
        setNewTaskTitle("");
        setNewTaskNotes("");
      }
    } catch (err: any) {
      console.error("Erro ao criar tarefa:", err);
      alert("Falha ao criar tarefa no Google Tasks: " + err.message);
    } finally {
      setIsCreatingTask(false);
    }
  };

  const handleToggleTaskStatusAction = async (taskId: string, currentStatus: "needsAction" | "completed") => {
    const nextStatus = currentStatus === "completed" ? "needsAction" : "completed";
    const completedBool = nextStatus === "completed";

    // Optimistic local state update for super snappy experience
    if (isTasksSimulator || !keepToken) {
      setSimulatedTasks(prev => {
        const listTasks = prev[activeTaskListId] || [];
        const updated = listTasks.map(t => t.id === taskId ? { ...t, status: nextStatus } : t);
        return { ...prev, [activeTaskListId]: updated };
      });
      return;
    }

    // Real API call
    try {
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: nextStatus } : t));
      await updateGoogleTaskStatus(keepToken, activeTaskListId, taskId, completedBool);
    } catch (err: any) {
      console.error("Erro ao atualizar tarefa:", err);
      // Revert optimistic update
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: currentStatus } : t));
      alert("Falha ao atualizar status da tarefa no Google Tasks: " + err.message);
    }
  };

  const handleDeleteTaskAction = async (taskId: string) => {
    const isSim = taskId.startsWith("task-sim-") || isTasksSimulator || !keepToken;
    const confirmed = window.confirm("Deseja realmente apagar esta tarefa?");
    if (!confirmed) return;

    try {
      if (isSim) {
        setSimulatedTasks(prev => {
          const listTasks = prev[activeTaskListId] || [];
          return { ...prev, [activeTaskListId]: listTasks.filter(t => t.id !== taskId) };
        });
      } else if (keepToken) {
        setTasks(prev => prev.filter(t => t.id !== taskId));
        await deleteGoogleTask(keepToken, activeTaskListId, taskId);
      }
    } catch (err: any) {
      console.error("Erro ao apagar tarefa:", err);
      if (keepToken && activeTaskListId) {
        const reloaded = await fetchTasks(keepToken, activeTaskListId);
        setTasks(reloaded);
      }
      alert("Falha ao apagar tarefa no Google Tasks: " + err.message);
    }
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeepNoteTitle.trim() && !newKeepNoteContent.trim()) return;

    setIsCreatingKeepNote(true);
    try {
      if (isKeepSimulator || !keepToken) {
        const newSimNote: KeepNote = {
          name: `notes/sim-` + Date.now(),
          title: newKeepNoteTitle || "Nova Nota do Keep (Simulado)",
          body: { text: { text: newKeepNoteContent } },
          color: "DEFAULT"
        };
        setSimulatedKeepNotes(prev => [newSimNote, ...prev]);
        setNewKeepNoteTitle("");
        setNewKeepNoteContent("");
      } else {
        const newNote = await createKeepNote(keepToken, newKeepNoteTitle, newKeepNoteContent);
        setKeepNotes(prev => [newNote, ...prev]);
        setNewKeepNoteTitle("");
        setNewKeepNoteContent("");
      }
    } catch (err: any) {
      console.error("Erro ao criar nota no Keep:", err);
      alert("Falha ao sincronizar com Google Keep Real: " + err.message);
    } finally {
      setIsCreatingKeepNote(false);
    }
  };

  const handleDeleteNote = async (noteName: string) => {
    const isSim = noteName.startsWith("notes/sim-") || isKeepSimulator || !keepToken;
    const confirmed = window.confirm("Deseja realmente excluir esta nota?");
    if (!confirmed) return;

    try {
      if (isSim) {
        setSimulatedKeepNotes(prev => prev.filter(n => n.name !== noteName));
      } else if (keepToken) {
        await deleteKeepNote(keepToken, noteName);
        setKeepNotes(prev => prev.filter(n => n.name !== noteName));
      }
    } catch (err: any) {
      console.error("Erro ao excluir nota no Keep:", err);
      alert("Falha ao excluir no Google Keep Real: " + err.message);
    }
  };

  const handleImportNoteToConfig = (note: KeepNote) => {
    const content = note.body?.text?.text || "";
    const title = note.title || "";
    
    if (content.match(/https?:\/\/[^\s]+/)) {
      const match = content.match(/https?:\/\/[^\s]+/);
      if (match) {
        setUrl(match[0]);
        alert(`Sucesso! URL do aplicativo web atualizada partindo das notas: ${match[0]}`);
      }
    } else if (title) {
      setAppName(title);
      alert(`Sucesso! Nome do aplicativo atualizado partindo do título da nota: ${title}`);
    } else {
      alert("Nenhum link ou título ideal detectado na nota para preenchimento de campos.");
    }
  };

  const handleExportConfigToKeep = async () => {
    if (!keepUser && !isKeepSimulator) {
      alert("Por favor, conecte com o Google Keep primeiro ou ative o Modo Simulação!");
      return;
    }
    const noteTitle = `🚀 Configurações do App: ${appName}`;
    const noteText = `Nome do App: ${appName}\nURL do Site: ${url}\nPackage Name: ${packageName}\nCriado via Slick WebView compiler em ${new Date().toLocaleString()}`;
    
    setIsCreatingKeepNote(true);
    try {
      if (isKeepSimulator || !keepToken) {
        const newSimNote: KeepNote = {
          name: `notes/sim-` + Date.now(),
          title: noteTitle,
          body: { text: { text: noteText } },
          color: "BLUE"
        };
        setSimulatedKeepNotes(prev => [newSimNote, ...prev]);
        alert("Configuração exportada com sucesso como nota de testes!");
      } else {
        const newNote = await createKeepNote(keepToken, noteTitle, noteText);
        setKeepNotes(prev => [newNote, ...prev]);
        alert("Configurações do APK enviadas diretamente para a sua conta real do Google Keep!");
      }
    } catch (err: any) {
      alert("Erro ao exportar nota real: " + err.message);
    } finally {
      setIsCreatingKeepNote(false);
    }
  };
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [snippets, setSnippets] = useState<{oneSignal: string; firebase: string} | null>(null);
  const [activePreviewTab, setActivePreviewTab] = useState<"app" | "splash" | "offline" | "audio">("app");

  // Custom Web Radio & Audio Streaming states
  const [audioUrl, setAudioUrl] = useState("https://stream.itamaratyfm.com.br/stream"); // Smooth high fidelity live stream preset
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioVolume, setAudioVolume] = useState(0.8);
  const [audioRef] = useState(() => typeof Audio !== "undefined" ? new Audio() : null);
  const [audioFormat, setAudioFormat] = useState<"web_radio" | "cloud_mp3" | "local_mic">("web_radio");
  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const [micStream, setMicStream] = useState<MediaStream | null>(null);
  const [transmissionLogs, setTransmissionLogs] = useState<string[]>([]);

  useEffect(() => {
    if (!audioRef) return;
    audioRef.volume = audioVolume;
  }, [audioVolume, audioRef]);

  useEffect(() => {
    if (!audioRef) return;
    
    if (isPlayingAudio) {
      audioRef.src = audioUrl;
      audioRef.load();
      audioRef.play().catch(err => {
        console.warn("Audio playback issue:", err);
        setIsPlayingAudio(false);
      });
    } else {
      audioRef.pause();
    }
    
    return () => {
      audioRef.pause();
    };
  }, [isPlayingAudio, audioUrl, audioRef]);

  const handleToggleMicTransmission = async () => {
    if (isRecordingMic) {
      if (micStream) {
        micStream.getTracks().forEach(track => track.stop());
        setMicStream(null);
      }
      setIsRecordingMic(false);
      setTransmissionLogs(prev => ["● Transmissão encerrada.", ...prev]);
    } else {
      setTransmissionLogs(["● Solicitando permissão de captador de áudio...", "● Estabelecendo compressão de streaming..."]);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        setMicStream(stream);
        setIsRecordingMic(true);
        setTransmissionLogs(prev => [
          "● Stream de áudio ativo e enviando!",
          "● Porta de Transmissão: ICECAST / RTMP OK",
          "● Codec: AAC-LC Stereo / 44100Hz",
          ...prev
        ]);
        alert("Microfone Ativo! Você está gerando transmissão de áudio ao vivo simulado direto do seu dispositivo atual.");
      } catch (err: any) {
        setTransmissionLogs(prev => [`❌ Falha de permissão no captador: ${err.message}`, ...prev]);
        alert("Por favor garanta acesso ao microfone neste navegador para testar a transmissão.");
      }
    }
  };

  const [previewDevice, setPreviewDevice] = useState<"smartphone" | "tablet" | "tv">("smartphone");
  const [previewMode, setPreviewMode] = useState<"native" | "iframe">("native");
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

  // Firebase Auth ID token and PostgreSQL projects loader
  const [firebaseIdToken, setFirebaseIdToken] = useState<string | null>(null);

  const loadUserSqlProjects = async (userObj: any) => {
    try {
      const token = await userObj.getIdToken();
      setFirebaseIdToken(token);
      
      // Synchronize key profile user inside PostgreSQL Database
      await fetch("/api/user/sync", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });

      // Retrieve all actual saved APK projects from PostgreSQL Cloud SQL
      const res = await fetch("/api/apk/user-projects", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (res.ok) {
        const projects = await res.json();
        const mappedRecent = projects.map((p: any) => ({
          id: p.code,
          name: `${p.appName.toLowerCase().replace(/[^a-z0-9]/g, "_") || "app"}.apk`,
          time: new Date(p.createdAt).toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            hour: "2-digit",
            minute: "2-digit"
          }),
          hasPush: p.pushProvider && p.pushProvider !== "none",
          status: "Concluído",
          pairingCode: p.code
        }));
        if (mappedRecent.length > 0) {
          setRecentBuilds(mappedRecent);
        }
      }
    } catch (err) {
      console.error("Erro ao carregar projetos do Cloud SQL:", err);
    }
  };

  // APK compilation states
  const [isCompilingAPK, setIsCompilingAPK] = useState(false);
  const [buildLogs, setBuildLogs] = useState<string[]>([]);
  const [compilationProgress, setCompilationProgress] = useState(0);
  const [pairingCode, setPairingCode] = useState("");
  const [downloadApkUrl, setDownloadApkUrl] = useState("");
  const [showApkSuccessModal, setShowApkSuccessModal] = useState(false);
  const [showPlayStoreModal, setShowPlayStoreModal] = useState(false);
  const [activeStoreTab, setActiveStoreTab] = useState<"checklist" | "metadata" | "privacy">("checklist");
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [validationWarning, setValidationWarning] = useState<{
    show: boolean;
    hasViewport: boolean;
    hasThemeColor: boolean;
    message: string;
  } | null>(null);

  // Simulated Statistics States for Recharts
  const [statsTimescale, setStatsTimescale] = useState<"semanal" | "mensal">("semanal");
  const [simulatedActiveUsers, setSimulatedActiveUsers] = useState(1248);
  const [simulatedTotalAccesses, setSimulatedTotalAccesses] = useState(5782);
  const [trafficPulse, setTrafficPulse] = useState(false);
  const [autoGenerateTraffic, setAutoGenerateTraffic] = useState(true);

  const [weeklyStatsData, setWeeklyStatsData] = useState([
    { name: "Seg", "Usuários Ativos": 850, "Total de Acessos": 1200 },
    { name: "Ter", "Usuários Ativos": 940, "Total de Acessos": 1450 },
    { name: "Qua", "Usuários Ativos": 1050, "Total de Acessos": 1800 },
    { name: "Qui", "Usuários Ativos": 1120, "Total de Acessos": 1950 },
    { name: "Sex", "Usuários Ativos": 1380, "Total de Acessos": 2400 },
    { name: "Sáb", "Usuários Ativos": 1150, "Total de Acessos": 1900 },
    { name: "Dom", "Usuários Ativos": 1248, "Total de Acessos": 2200 },
  ]);

  const [monthlyStatsData, setMonthlyStatsData] = useState([
    { name: "S1", "Usuários Ativos": 3200, "Total de Acessos": 8400 },
    { name: "S2", "Usuários Ativos": 4100, "Total de Acessos": 11200 },
    { name: "S3", "Usuários Ativos": 3800, "Total de Acessos": 9900 },
    { name: "S4", "Usuários Ativos": 4900, "Total de Acessos": 13400 },
    { name: "S5", "Usuários Ativos": 5200, "Total de Acessos": 14800 },
    { name: "S6", "Usuários Ativos": 5782, "Total de Acessos": 16900 },
  ]);

  const handleSimulateAccess = () => {
    setTrafficPulse(true);
    setTimeout(() => setTrafficPulse(false), 800);

    const extraUsers = Math.floor(Math.random() * 2) + 1;
    const extraAccesses = Math.floor(Math.random() * 5) + 3;

    setSimulatedActiveUsers(prev => prev + extraUsers);
    setSimulatedTotalAccesses(prev => prev + extraAccesses);

    setWeeklyStatsData(prev => {
      const copy = [...prev];
      const lastIndex = copy.length - 1;
      copy[lastIndex] = {
        ...copy[lastIndex],
        "Usuários Ativos": copy[lastIndex]["Usuários Ativos"] + extraUsers,
        "Total de Acessos": copy[lastIndex]["Total de Acessos"] + extraAccesses,
      };
      return copy;
    });

    setMonthlyStatsData(prev => {
      const copy = [...prev];
      const lastIndex = copy.length - 1;
      copy[lastIndex] = {
        ...copy[lastIndex],
        "Usuários Ativos": copy[lastIndex]["Usuários Ativos"] + extraUsers,
        "Total de Acessos": copy[lastIndex]["Total de Acessos"] + extraAccesses,
      };
      return copy;
    });
  };

  useEffect(() => {
    if (!autoGenerateTraffic) return;
    const interval = setInterval(() => {
      handleSimulateAccess();
    }, 4500);
    return () => clearInterval(interval);
  }, [autoGenerateTraffic]);

  // Dark Mode preference
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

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

  // AI Icon Generation state
  const [isGeneratingIcon, setIsGeneratingIcon] = useState(false);
  const [iconGenMessage, setIconGenMessage] = useState<string | null>(null);

  // Generate an icon based on the app's current name and primary color
  const handleAIIconGeneration = async () => {
    setIsGeneratingIcon(true);
    setIconGenMessage("Sua IA está projetando um ícone premium incrível...");
    try {
      const resp = await fetch("/api/gemini/generate-icon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appName, primaryColor })
      });
      const data = await resp.json();
      if (data.success && data.imageUrl) {
        setAppIcon(data.imageUrl);
        setIconGenMessage(data.message || "Ícone criado com IA com total sucesso!");
        setTimeout(() => setIconGenMessage(null), 5000);
      } else {
        throw new Error(data.message || "Erro no processamento remoto do ícone.");
      }
    } catch (err: any) {
      console.error("Erro na geração do ícone:", err);
      setIconGenMessage(`Aviso: ${err.message || "Falha ao gerar ícone."}`);
      setTimeout(() => setIconGenMessage(null), 5000);
    } finally {
      setIsGeneratingIcon(false);
    }
  };

  // Handle custom icon upload
  const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setAppIcon(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle AI analysis of pasted site
  const handleAIScan = async () => {
    setIsAnalyzing(true);
    setAiReport(null);
    setValidationWarning(null); // Clear previous warning
    
    let hasLocalThemeColor = false;

    // Pre-validate URL for essential meta-tags on server
    try {
      const valResponse = await fetch("/api/validate-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const valData = await valResponse.json();
      
      if (valData.success) {
        if (!valData.hasViewport || !valData.hasThemeColor) {
          let msg = "";
          if (!valData.hasViewport && !valData.hasThemeColor) {
            msg = "O site informado não possui as meta-tags essenciais 'viewport' (responsividade) e 'theme-color' (cor do tema Android).";
          } else if (!valData.hasViewport) {
            msg = "O site informado não possui a meta-tag 'viewport', o que indica que pode não ser totalmente responsivo em telas menores.";
          } else {
            msg = "O site informado não possui a meta-tag 'theme-color', prevenindo a sincronização de cores ideal do tema Android.";
          }
          
          setValidationWarning({
            show: true,
            hasViewport: valData.hasViewport,
            hasThemeColor: valData.hasThemeColor,
            message: msg
          });
        }
        
        // Auto-configure theme color if server detected a meta theme-color content
        if (valData.themeColorContent && /^#[0-9A-F]{6}$/i.test(valData.themeColorContent)) {
          setPrimaryColor(valData.themeColorContent);
          hasLocalThemeColor = true;
        }
      }
    } catch (err) {
      console.warn("Could not pre-validate URL:", err);
    }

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
      if (data.primaryColor && !hasLocalThemeColor) setPrimaryColor(data.primaryColor);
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
        oneSignalAppId: pushProvider === "onesignal" ? oneSignalAppId : undefined,
        firebaseProjectId: pushProvider === "firebase" ? firebaseProjectId : undefined
      };

      const zip = new JSZip();
      const files = getProjectFiles(config);

      // Append code files
      Object.entries(files).forEach(([filePath, content]) => {
        zip.file(filePath, content);
      });

      // Embed the custom launcher icon in the ZIP file
      if (appIcon) {
        if (appIcon.startsWith("data:image")) {
          const base64Data = appIcon.split(";base64,")[1];
          zip.file("app/src/main/res/drawable/ic_launcher_custom.png", base64Data, { base64: true });
        } else {
          try {
            const response = await fetch(appIcon);
            const blob = await response.blob();
            zip.file("app/src/main/res/drawable/ic_launcher_custom.png", blob);
          } catch (e) {
            console.warn("Could not embed image asset in ZIP:", e);
          }
        }
      }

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

  // Compile direct installer `.apk` simulating safe secure Gradle build and signing on the backend
  const handleCompileAPK = async () => {
    setIsCompilingAPK(true);
    setBuildLogs([]);
    setCompilationProgress(0);
    
    const logs = [
      "🔄 [1/6] Iniciando compilador Android remoto...",
      "⚙️ [1/6] Configurando ambiente de compilação Java 17 e Android SDK 33...",
      "📁 [2/6] Processando strings e metadados no AndroidManifest.xml...",
      `📦 [2/6] Configurando identificador único do pacote: "${packageName}"`,
      "🖼️ [3/6] Processando launcher icon personalizado (appIcon)...",
      "🎨 [3/6] Injetando identidade visual de cores primárias e secundárias nas dependências (XML)...",
      "🔌 [4/6] Configurando e inicializando Plugins nativos do Gradle...",
      pushProvider !== "none" ? `🔔 [4/6] Inicializando dependência de Notificações Push com: ${pushProvider.toUpperCase()}` : "ℹ️ [4/6] Notificação Push inativa para esta versão",
      "🚀 [4/6] Executando comando nativo: ./gradlew assembleRelease...",
      "🔨 [4/6] :app:preBuild - Limpando caches e preparando assets...",
      "🔨 [4/6] :app:compileReleaseKotlin - Compilando classes Java e Kotlin na WebView...",
      "🔨 [4/6] :app:mergeReleaseResources - Mesclando arquivos XML e PNG...",
      "🔨 [4/6] :app:minifyReleaseWithR8 - Otimizando bytecode nativo com proguard...",
      "🔒 [5/6] Gerando e instalando certificado de segurança auto-assinado (RSA 2048-bit)...",
      "✍️ [5/6] Assinando pacote executável (.APK) com selo oficial Isu...",
      "⚡ [6/6] Executando alinhamento de bytes (zipalign) para performance otimizada...",
      "🎉 [6/6] Compilação nativa concluída com sucesso absoluto!"
    ];

    // Simular as etapas com logs realistas e barra de progresso fluida
    let currentLogIndex = 0;
    
    const runSimulatedLogs = () => {
      if (currentLogIndex < logs.length) {
        setBuildLogs(prev => [...prev, logs[currentLogIndex]]);
        setCompilationProgress(Math.min(100, Math.floor(((currentLogIndex + 1) / logs.length) * 100)));
        currentLogIndex++;
        
        // Ajustar tempos menores para sub-logs e maiores para etapas de gravação pesadas
        let delay = 350;
        if (currentLogIndex >= 8 && currentLogIndex <= 12) {
          delay = 700; // Simula a compilação do Gradle que leva mais tempo
        } else if (currentLogIndex === 14) {
          delay = 900; // Simula a geração do APK e assinatura digital
        }
        
        setTimeout(runSimulatedLogs, delay);
      } else {
        // Enviar os dados ao backend para persistência e obter o código de pareamento
        finishRegistration();
      }
    };

    const finishRegistration = async () => {
      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (firebaseIdToken) {
          headers["Authorization"] = `Bearer ${firebaseIdToken}`;
        }

        const response = await fetch("/api/apk/register", {
          method: "POST",
          headers,
          body: JSON.stringify({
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
          }),
        });
        
        const data = await response.json();
        if (data.error) {
          alert(data.error);
          setIsCompilingAPK(false);
          return;
        }

        setPairingCode(data.pairingCode);
        setDownloadApkUrl(data.downloadUrl);
        setIsCompilingAPK(false);
        checkBuildServerStatus();
        setShowApkSuccessModal(true);

        // Adicionar à lista de builds recentes
        const cleanAppName = appName.toLowerCase().replace(/[^a-z0-9]/g, "_") || "app";
        const newBuild = {
          id: data.pairingCode || Date.now(),
          name: `${cleanAppName}.apk`,
          time: "Agora mesmo",
          hasPush: pushProvider !== "none",
          status: "Concluído",
          pairingCode: data.pairingCode
        };
        setRecentBuilds(prev => [newBuild, ...prev]);

        // Reload from server to fetch real persistence builds
        if (keepUser) {
          await loadUserSqlProjects(keepUser);
        }

      } catch (err) {
        console.error(err);
        alert("Erro ao finalizar registro de compilação remota.");
        setIsCompilingAPK(false);
      }
    };

    runSimulatedLogs();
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
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-800"} flex flex-col md:flex-row selection:bg-blue-500 selection:text-white`}>
      {/* 1. SIDEBAR COM DESIGN SLEEK */}
      <aside className={`w-full md:w-80 border-r transition-colors duration-300 ${isDarkMode ? "border-slate-800 bg-slate-900" : "border-slate-200/85 bg-white"} flex flex-col justify-between shrink-0`}>
        <div>
          {/* Logo e Titulo */}
          <div className={`p-6 flex items-center justify-between border-b transition-colors duration-300 ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-blue-200/50 shrink-0 select-none bg-white border border-slate-100 flex items-center justify-center">
                <img src={appIcon} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div>
                <span className={`font-bold text-lg tracking-tight transition-colors duration-300 ${isDarkMode ? "text-white" : "text-slate-900"} block uppercase`}>isu - web to apk</span>
                <span className="text-[10px] font-mono font-semibold text-blue-600 uppercase tracking-widest">Wrapper Suite</span>
              </div>
            </div>

            {/* Tema Alternador Botão */}
            <button
              type="button"
              id="theme-toggle-btn"
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-xl transition-all duration-300 active:scale-90 border cursor-pointer flex items-center justify-center ${
                isDarkMode 
                  ? "bg-slate-800 border-slate-700 text-yellow-400 hover:bg-slate-700 hover:text-yellow-300 shadow-md shadow-slate-950/40" 
                  : "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-800 shadow-sm"
              }`}
              title={isDarkMode ? "Ativar Modo Claro" : "Ativar Modo Escuro"}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            </button>
          </div>

          {/* Navegação principal */}
          <nav className="py-6 flex flex-col gap-1">
            <div className="px-6 text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Principal</div>
            
            <button
              type="button"
              onClick={() => setActiveSidebarPage("projeto")}
              className={`px-6 py-3 flex items-center gap-3 font-semibold text-sm cursor-pointer mb-1 transition-all border-r-4 text-left ${
                activeSidebarPage === "projeto"
                  ? (isDarkMode ? "bg-blue-950/55 border-blue-500 text-blue-400 font-bold" : "bg-blue-50/70 border-blue-600 text-blue-600 font-bold")
                  : (isDarkMode ? "text-slate-400 border-transparent hover:bg-slate-800/60 hover:text-slate-100" : "text-slate-600 border-transparent hover:bg-slate-50")
              }`}
            >
              <Smartphone className={`w-5 h-5 ${activeSidebarPage === "projeto" ? "text-blue-500" : "text-slate-400"}`} />
              <span>Novo Projeto / Canvas</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSidebarPage("avancado")}
              className={`px-6 py-3 flex items-center gap-3 font-semibold text-sm cursor-pointer mb-1 transition-all border-r-4 text-left ${
                activeSidebarPage === "avancado"
                  ? (isDarkMode ? "bg-blue-950/55 border-blue-500 text-blue-400 font-bold" : "bg-blue-50/70 border-blue-600 text-blue-600 font-bold")
                  : (isDarkMode ? "text-slate-400 border-transparent hover:bg-slate-800/60 hover:text-slate-100" : "text-slate-600 border-transparent hover:bg-slate-50")
              }`}
            >
              <Bell className={`w-5 h-5 ${activeSidebarPage === "avancado" ? "text-blue-500" : "text-slate-400"}`} />
              <span>Notificações & SDK</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSidebarPage("historico")}
              className={`px-6 py-3 flex items-center gap-3 font-semibold text-sm cursor-pointer mb-1 transition-all border-r-4 text-left ${
                activeSidebarPage === "historico"
                  ? (isDarkMode ? "bg-blue-950/55 border-blue-500 text-blue-400 font-bold" : "bg-blue-50/70 border-blue-600 text-blue-600 font-bold")
                  : (isDarkMode ? "text-slate-400 border-transparent hover:bg-slate-800/60 hover:text-slate-100" : "text-slate-600 border-transparent hover:bg-slate-50")
              }`}
            >
              <History className={`w-5 h-5 ${activeSidebarPage === "historico" ? "text-blue-500" : "text-slate-400"}`} />
              <span>Meus APKs & Instalar</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSidebarPage("keep")}
              className={`px-6 py-3 flex items-center gap-3 font-semibold text-sm cursor-pointer mb-1 transition-all border-r-4 text-left ${
                activeSidebarPage === "keep"
                  ? (isDarkMode ? "bg-amber-950/30 border-amber-500 text-amber-400 font-bold" : "bg-amber-50 border-amber-600 text-amber-750 font-bold")
                  : (isDarkMode ? "text-slate-400 border-transparent hover:bg-slate-800/60 hover:text-slate-100" : "text-slate-600 border-transparent hover:bg-slate-50")
              }`}
            >
              <FileText className={`w-5 h-5 ${activeSidebarPage === "keep" ? "text-amber-500" : "text-slate-400"}`} />
              <span>Google Keep Notas</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSidebarPage("tasks")}
              className={`px-6 py-3 flex items-center gap-3 font-semibold text-sm cursor-pointer mb-1 transition-all border-r-4 text-left ${
                activeSidebarPage === "tasks"
                  ? (isDarkMode ? "bg-emerald-950/30 border-emerald-500 text-emerald-400 font-bold" : "bg-emerald-50 border-emerald-600 text-emerald-750 font-bold")
                  : (isDarkMode ? "text-slate-400 border-transparent hover:bg-slate-800/60 hover:text-slate-100" : "text-slate-600 border-transparent hover:bg-slate-50")
              }`}
            >
              <ListTodo className={`w-5 h-5 ${activeSidebarPage === "tasks" ? "text-emerald-500" : "text-slate-400"}`} />
              <span>Google Tasks Tarefas</span>
            </button>
          </nav>
        </div>

        {/* Plano Atual Card no Rodapé do Sidebar */}
        <div className={`p-6 border-t transition-colors duration-300 ${isDarkMode ? "border-slate-800 bg-slate-950/50" : "border-slate-100 bg-slate-50/50"}`}>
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
      <main className="flex-1 flex flex-col p-4 md:p-6 overflow-y-auto gap-5">

        {/* Passo 1: Painel Central de Configuração e Controle Unificado no Topo (Apenas no Projeto/Design) */}
        {activeSidebarPage === "projeto" && (
          <section className={`rounded-3xl p-4 md:p-6 shadow-sm border flex flex-col gap-4 transition-colors duration-300 ${
            isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/80"
          }`}>
            <div className={`flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-3 border-b transition-colors duration-300 ${
              isDarkMode ? "border-slate-800" : "border-slate-100"
            }`}>
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4.5 h-4.5 text-blue-600 animate-pulse fill-blue-600/10" />
                <div>
                  <h2 className={`text-xs md:text-sm font-bold uppercase tracking-wide font-mono transition-colors duration-300 ${isDarkMode ? "text-white" : "text-slate-900"}`}>Central de Configuração & Controle</h2>
                  <p className={`text-[11px] mt-0.5 transition-colors ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Insira o link do seu site e use este painel superior unificado para otimizar e gerar o APK instantaneamente.</p>
                </div>
              </div>
              <div className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full self-start transition-colors duration-300 ${
                isDarkMode ? "text-blue-400 bg-blue-950/50" : "text-blue-600 bg-blue-50"
              }`}>
                Acesso Superior Ativo
              </div>
            </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
            
            {/* Campo de link e Inputs (Colar Link) */}
            <div className="lg:col-span-8 flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label className={`text-xs font-bold flex items-center gap-1.5 transition-colors duration-300 ${
                  isDarkMode ? "text-slate-300" : "text-slate-700"
                }`}>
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
                    className={`w-full pl-12 pr-4 py-3.5 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm font-medium shadow-inner ${
                      isDarkMode 
                        ? "bg-slate-950 border-slate-800 text-white placeholder:text-slate-500" 
                        : "bg-slate-50 border-slate-200/85 text-slate-900 placeholder:text-slate-400"
                    }`}
                  />
                </div>
              </div>

              {validationWarning && (
                <div 
                  className={`p-3.5 rounded-xl border transition-colors flex flex-col gap-2 ${
                    isDarkMode ? "bg-amber-950/15 border-amber-900/40" : "bg-amber-50/70 border-amber-200"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <TriangleAlert className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-[10px] font-bold uppercase tracking-wider font-mono px-2 py-0.5 rounded ${
                          isDarkMode ? "bg-amber-500/10 text-amber-400" : "bg-amber-100 text-amber-800"
                        }`}>
                          ⚠️ Otimização Recomendada
                        </span>
                        {!validationWarning.hasViewport && (
                          <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full ${
                            isDarkMode ? "text-rose-400 bg-rose-950/30" : "text-rose-600 bg-rose-50"
                          }`}>
                            Sem Viewport / Não Responsivo
                          </span>
                        )}
                        {!validationWarning.hasThemeColor && (
                          <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full ${
                            isDarkMode ? "text-amber-450 bg-amber-950/20" : "text-amber-600 bg-amber-50"
                          }`}>
                            Sem theme-color
                          </span>
                        )}
                      </div>
                      <p className={`text-xs mt-1.5 font-medium leading-relaxed ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                        {validationWarning.message}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Detalhes do App */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className={`text-xs font-bold transition-colors ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>Nome do Aplicativo</label>
                  <input
                    type="text"
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    placeholder="Nome de exibição"
                    className={`w-full px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition text-sm font-medium ${
                      isDarkMode 
                        ? "bg-slate-950 border-slate-800 text-white" 
                        : "bg-slate-50 border-slate-200 text-slate-900"
                    }`}
                    maxLength={40}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className={`text-xs font-bold flex justify-between items-center transition-colors ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                    <span>Package Name Android</span>
                    <span className="text-[10px] text-slate-400 font-mono">Formato pacote</span>
                  </label>
                  <input
                    type="text"
                    value={packageName}
                    onChange={(e) => setPackageName(e.target.value)}
                    placeholder="com.empresa.app"
                    className={`w-full px-4 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition text-sm font-mono ${
                      isDarkMode 
                        ? "bg-slate-950 border-slate-800 text-slate-300" 
                        : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Painel de Ações e Botões Principais no Topo */}
            <div className="lg:col-span-4 flex flex-col gap-2.5 justify-end h-full">
              
              {/* BOTÃO PRINCIPAL NATIVO: COMPILAR E BAIXAR APK DIRETO */}
              <button
                type="button"
                onClick={handleCompileAPK}
                disabled={isCompilingAPK || isGenerating || !url || !appName}
                className="w-full py-3.5 px-6 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-2xl shadow-lg shadow-blue-250/45 active:scale-95 transition-all text-xs flex items-center justify-center gap-2.5 cursor-pointer border border-blue-700 uppercase tracking-wider font-sans select-none"
              >
                {isCompilingAPK ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Compilando APK ({compilationProgress}%)</span>
                  </>
                ) : (
                  <>
                    <Smartphone className="w-4 h-4 text-white animate-bounce" />
                    <span>Gerar APK (.APK Instalador)</span>
                  </>
                )}
              </button>

              {/* BOTÃO SECUNDÁRIO: BAIXAR CÓDIGO FONTE DO PROJETO */}
              <button
                type="button"
                onClick={handleGenerateAndDownload}
                disabled={isCompilingAPK || isGenerating || !url || !appName}
                className={`w-full py-2.5 px-6 border disabled:opacity-50 font-bold rounded-2xl active:scale-95 transition-all text-[11px] flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider font-sans ${
                  isDarkMode 
                    ? "bg-slate-850 hover:bg-slate-800 border-slate-700 text-slate-200" 
                    : "bg-slate-100 hover:bg-slate-200 border-slate-250 text-slate-700"
                }`}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-500" />
                    <span>Preparando ZIP...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5 text-slate-500" />
                    <span>Baixar Código Fonte (.ZIP)</span>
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
                  className={`py-2.5 px-2 disabled:opacity-50 font-bold rounded-xl active:scale-95 transition-all text-[11px] flex flex-col items-center justify-center gap-1 cursor-pointer border ${
                    isDarkMode 
                      ? "bg-slate-850 hover:bg-slate-800 border-slate-700 text-blue-400" 
                      : "bg-slate-100 hover:bg-blue-50 border-slate-200/40 text-blue-600"
                  }`}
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
                  className={`py-2.5 px-2 font-bold rounded-xl active:scale-95 transition-all text-[11px] flex flex-col items-center justify-center gap-1 cursor-pointer ${
                    isDarkMode ? "bg-slate-950 hover:bg-slate-900 border border-slate-800 text-white" : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                  title="Simular notificação push no telefone"
                >
                  <Bell className="w-3.5 h-3.5 text-blue-400" />
                  <span className="truncate">Simular Push</span>
                </button>

                {/* ESTÚDIO DE CÓDIGO */}
                <button
                  type="button"
                  onClick={() => setShowSuccessModal(true)}
                  className={`py-2.5 px-2 font-bold rounded-xl active:scale-95 transition-all text-[11px] flex flex-col items-center justify-center gap-1 cursor-pointer border ${
                    isDarkMode 
                      ? "bg-emerald-950/40 hover:bg-emerald-950/60 border-emerald-850 text-emerald-400" 
                      : "bg-emerald-50 hover:bg-emerald-100 border-emerald-200/60 text-emerald-800"
                  }`}
                  title="Exibir editor de código do projeto"
                >
                  <FileCode className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="truncate">Estúdio</span>
                </button>
              </div>

            </div>

          </div>
        </section>
        )}

        {/* Grid de Seções */}
        {activeSidebarPage !== "historico" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
           
          <div className="lg:col-span-12 xl:col-span-7 flex flex-col gap-6">
            {/* Seção 2: Cores e Personalização de Inicialização */}
            {activeSidebarPage === "projeto" && (
            <section className={`rounded-3xl p-4 md:p-5.5 shadow-sm border flex flex-col gap-4 transition-colors duration-300 ${
              isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60"
            }`}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Palette className="w-4 h-4" />
                </div>
                <h3 className={`font-bold text-base transition-colors duration-300 ${isDarkMode ? "text-white" : "text-slate-900"}`}>Identidade Visual & Splash</h3>
              </div>
              <p className={`text-xs -mt-2 leading-relaxed transition-colors duration-300 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Customize a experiência inicial do seu aplicativo alterando as cores de fundo nativas do sistema.</p>

              {/* Launcher Icon Selection & Upload */}
              <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row items-center gap-5 my-1 transition-colors duration-300 ${
                isDarkMode ? "bg-slate-950 border-slate-850" : "bg-slate-50 border-slate-200/50"
              }`}>
                <div className="relative group shrink-0">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-slate-200 bg-white shadow-md flex items-center justify-center relative">
                    <img 
                      src={appIcon} 
                      alt="Ícone do Aplicativo" 
                      className="w-full h-full object-cover animate-fade-in" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <label className="absolute -bottom-1 -right-1 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 cursor-pointer shadow-md active:scale-90 transition">
                    <Palette className="w-3.5 h-3.5 text-white" />
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleIconUpload}
                    />
                  </label>
                </div>
                <div className="flex-1 flex flex-col gap-1.5 text-center sm:text-left">
                  <h4 className={`text-xs font-bold transition-colors ${isDarkMode ? "text-white" : "text-slate-800"}`}>Launcher Icon (Ícone do Aplicativo)</h4>
                  <p className={`text-[11px] leading-relaxed transition-colors ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                    Este ícone será exibido na tela inicial do celular, no painel de aplicativos e na barra de notificações. Clique na paleta ou no botão para trocar pelo ícone de sua preferência!
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mt-0.5">
                    <label className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 font-bold border border-blue-200 rounded-lg text-[10px] cursor-pointer active:scale-95 transition-all">
                      Fazer Upload do Ícone
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        onChange={handleIconUpload}
                      />
                    </label>

                    <button
                      type="button"
                      disabled={isGeneratingIcon}
                      onClick={handleAIIconGeneration}
                      className={`px-3 py-1.5 font-bold rounded-lg text-[10px] active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer border ${
                        isGeneratingIcon
                          ? "bg-purple-600/25 border-purple-500/20 text-purple-400 select-none cursor-not-allowed"
                          : "bg-purple-600 hover:bg-purple-700 text-white border-purple-700 shadow-md shadow-purple-500/15"
                      }`}
                    >
                      <Sparkles className={`w-3 h-3 ${isGeneratingIcon ? "animate-spin" : "text-white"}`} />
                      <span>{isGeneratingIcon ? "Gerando Ícone..." : "Gerar Ícone com IA"}</span>
                    </button>

                    {appIcon !== defaultAppIcon && (
                      <button
                        type="button"
                        onClick={() => setAppIcon(defaultAppIcon)}
                        className={`px-3 py-1.5 font-bold border rounded-lg text-[10px] active:scale-95 transition-all cursor-pointer ${
                          isDarkMode 
                            ? "bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-705" 
                            : "bg-slate-150 hover:bg-slate-200 border-slate-200 text-slate-600"
                        }`}
                      >
                        Restaurar Ícone Pro
                      </button>
                    )}
                  </div>

                  {iconGenMessage && (
                    <div className="mt-2 text-[9.5px] font-mono leading-none flex items-center gap-1.5 text-purple-500 justify-center sm:justify-start">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-500 inline-block animate-ping shrink-0" />
                      <span>{iconGenMessage}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Presets Grid */}
              <div className={`p-3 rounded-2xl border flex flex-wrap gap-2 items-center justify-between transition-colors duration-300 ${
                isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-100"
              }`}>
                <span className={`text-xs font-medium px-1 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Temas Sugeridos:</span>
                <div className="flex flex-wrap gap-1.5">
                  {colorPresets.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => {
                        setPrimaryColor(preset.primary);
                        setSplashColor(preset.splash);
                      }}
                      className={`flex items-center gap-1 border rounded-lg px-2.5 py-1 text-[11px] font-semibold transition active:scale-95 ${
                        isDarkMode 
                          ? "bg-slate-900 hover:bg-slate-800 border-slate-755 text-slate-300" 
                          : "bg-white hover:bg-slate-100 border-slate-200 text-slate-700"
                      }`}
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
                <div className={`p-4 rounded-2xl border flex items-center justify-between transition-colors duration-300 ${
                  isDarkMode ? "bg-slate-950 border-slate-805" : "bg-slate-50 border-slate-100"
                }`}>
                  <div className="flex flex-col">
                    <span className={`text-xs font-bold transition-colors ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>Cor Primária</span>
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
                      className={`w-18 px-1.5 py-1 border rounded-md text-[11px] font-mono text-center focus:outline-none ${
                        isDarkMode ? "bg-slate-900 border-slate-750 text-slate-300" : "bg-white border-slate-200 text-slate-600"
                      }`}
                    />
                  </div>
                </div>

                <div className={`p-4 rounded-2xl border flex items-center justify-between transition-colors duration-300 ${
                  isDarkMode ? "bg-slate-950 border-slate-805" : "bg-slate-50 border-slate-100"
                }`}>
                  <div className="flex flex-col">
                    <span className={`text-xs font-bold transition-colors ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>Tela de Carregamento</span>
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
                      className={`w-18 px-1.5 py-1 border rounded-md text-[11px] font-mono text-center focus:outline-none ${
                        isDarkMode ? "bg-slate-900 border-slate-750 text-slate-300" : "bg-white border-slate-200 text-slate-600"
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Time display & Switch features details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="flex flex-col gap-1">
                  <label className={`text-xs font-bold transition-colors ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>Tempo de Splash</label>
                  <select
                    value={splashDelay}
                    onChange={(e) => setSplashDelay(e.target.value)}
                    className={`text-xs rounded-xl px-3 py-2.5 font-semibold focus:ring-1 focus:ring-blue-500 focus:outline-none transition-colors duration-300 ${
                      isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    <option value="1">1 Segundo</option>
                    <option value="2">2 Segundos</option>
                    <option value="3">3 Segundos</option>
                    <option value="5">5 Segundos</option>
                    <option value="0">Sem Splash</option>
                  </select>
                </div>

                <div className={`p-3 border rounded-xl flex items-center justify-between gap-2.5 transition-colors duration-300 ${
                  isDarkMode ? "bg-slate-950/75 border-slate-850" : "bg-slate-50/70 border-slate-100"
                }`}>
                  <div className="flex flex-col">
                    <span className={`text-xs font-bold transition-colors ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>Swipe Refresh</span>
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

                <div className={`p-3 border rounded-xl flex items-center justify-between gap-2.5 transition-colors duration-300 ${
                  isDarkMode ? "bg-slate-950/75 border-slate-850" : "bg-slate-50/70 border-slate-100"
                }`}>
                  <div className="flex flex-col">
                    <span className={`text-xs font-bold transition-colors ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>JS Native Bridge</span>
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
            )}

            {/* Seção 3: Notificação Push Nativas com design limpo */}
            {activeSidebarPage === "avancado" && (
            <section className={`rounded-3xl p-4 md:p-5.5 shadow-sm border flex flex-col gap-4 transition-colors duration-300 ${
              isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60"
            }`}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Bell className="w-4 h-4 text-emerald-500" />
                </div>
                <h3 className={`font-bold text-base transition-colors duration-300 ${isDarkMode ? "text-white" : "text-slate-900"}`}>Notificações Push Premium</h3>
              </div>
              <p className={`text-xs -mt-2 transition-colors ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Selecione o provedor de disparos que deseja embutir no seu aplicativo Android nativo.</p>

              {/* Abas */}
              <div className={`grid grid-cols-3 gap-2 p-1.5 rounded-2xl border transition-colors duration-300 ${
                isDarkMode ? "bg-slate-950 border-slate-850" : "bg-slate-50 border-slate-100"
              }`}>
                <button
                  type="button"
                  onClick={() => setPushProvider("onesignal")}
                  className={`py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition ${
                    pushProvider === "onesignal" 
                      ? "bg-blue-600 text-white shadow" 
                      : isDarkMode 
                        ? "hover:bg-slate-900 text-slate-400" 
                        : "hover:bg-white text-slate-500"
                  }`}
                >
                  OneSignal
                </button>
                <button
                  type="button"
                  onClick={() => setPushProvider("firebase")}
                  className={`py-2 px-3 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 transition ${
                    pushProvider === "firebase" 
                      ? "bg-indigo-600 text-white shadow" 
                      : isDarkMode 
                        ? "hover:bg-slate-900 text-slate-400" 
                        : "hover:bg-white text-slate-500"
                  }`}
                >
                  Firebase FCM
                </button>
                <button
                  type="button"
                  onClick={() => setPushProvider("none")}
                  className={`py-2 px-3 text-xs font-bold rounded-xl transition ${
                    pushProvider === "none" 
                      ? "bg-slate-800 text-white" 
                      : isDarkMode 
                        ? "hover:bg-slate-900 text-slate-400" 
                        : "hover:bg-white text-slate-500"
                  }`}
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
                    className={`flex flex-col gap-3 p-4 rounded-2xl border transition-colors duration-300 ${
                      isDarkMode ? "bg-slate-950 border-slate-855" : "bg-slate-50 rounded-2xl border border-slate-100"
                    }`}
                  >
                    <div className="flex flex-col gap-1.5">
                      <label className={`text-[11px] font-bold transition-colors ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>OneSignal App ID Coorporativo</label>
                      <input
                        type="text"
                        className={`w-full px-3 py-2.5 rounded-xl text-xs font-mono outline-none focus:ring-1 focus:ring-blue-500 transition-colors duration-300 ${
                          isDarkMode ? "bg-slate-900 border-slate-755 text-white placeholder:text-slate-600" : "bg-white border-slate-200 text-slate-800"
                        }`}
                        value={oneSignalAppId}
                        onChange={(e) => setOneSignalAppId(e.target.value)}
                        placeholder="XXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX"
                      />
                    </div>
                    <div className="flex gap-2 items-start mt-1">
                      <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                      <p className={`text-[11px] leading-relaxed transition-colors ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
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
                    className={`flex flex-col gap-3 p-4 rounded-2xl border transition-colors duration-300 ${
                      isDarkMode ? "bg-slate-950 border-slate-855" : "bg-slate-50 border border-slate-100"
                    }`}
                  >
                    <p className="text-xs font-bold flex items-center gap-1.5 text-amber-500">
                      <TriangleAlert className="w-4 h-4" />
                      Aviso de configuração
                    </p>
                    <p className={`text-[11px] leading-relaxed transition-colors ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                      Lembre-se de baixar o arquivo <code className={`border font-mono px-1 py-0.5 rounded text-[10px] ${isDarkMode ? "bg-slate-900 border-slate-750 text-indigo-400" : "bg-white text-indigo-600"}`}>google-services.json</code> do console do Firebase correspondente ao Package Name <strong className={`font-mono ${isDarkMode ? "text-slate-250" : "text-slate-800"}`}>{packageName}</strong> e colocá-lo na pasta <code className={`border px-1 py-0.5 font-mono text-[10px] rounded ${isDarkMode ? "bg-slate-900 border-slate-750 text-slate-300" : "bg-white text-slate-700"}`}>app/</code> do projeto Kotlin gerado para que compile localmente.
                    </p>
                  </motion.div>
                )}

                {pushProvider === "none" && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className={`p-4 rounded-2xl text-center text-xs border border-dashed transition-colors duration-300 ${
                      isDarkMode ? "bg-slate-950 border-slate-800 text-slate-500" : "bg-slate-50 text-slate-400 border-slate-200"
                    }`}
                  >
                    O aplicativo funcionará apenas como WebView fluida offline/online sem escutar feeds de notificações em segundo plano.
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
            )}

            {activeSidebarPage === "avancado" && (
            <section className={`rounded-3xl p-5 md:p-6 shadow-sm border flex flex-col gap-6 transition-all duration-300 mt-6 ${
              isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60"
            }`}>
              {/* Header */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20">
                    <TrendingUp className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <h3 className={`font-extrabold text-base transition-colors ${isDarkMode ? "text-white" : "text-slate-900"}`}>Métricas e Estatísticas de Uso</h3>
                    <p className="text-xs text-slate-400 mt-0.5 font-sans">Acompanhe e simule acessos em tempo real no seu aplicativo.</p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className="text-[10px] font-mono text-slate-400 font-bold uppercase">Escala:</span>
                  <div className={`flex p-0.5 rounded-lg border ${isDarkMode ? "bg-slate-950 border-slate-850" : "bg-slate-100 border-slate-200"}`}>
                    <button
                      type="button"
                      onClick={() => setStatsTimescale("semanal")}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                        statsTimescale === "semanal"
                          ? "bg-blue-600 text-white font-black shadow-sm"
                          : "text-slate-400 hover:text-slate-350"
                      }`}
                    >
                      Semanal
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatsTimescale("mensal")}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                        statsTimescale === "mensal"
                          ? "bg-blue-600 text-white font-black shadow-sm"
                          : "text-slate-400 hover:text-slate-350"
                      }`}
                    >
                      Mensal
                    </button>
                  </div>
                </div>
              </div>

              {/* KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Card 1: Usuários Ativos */}
                <div className={`p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden ${
                  isDarkMode 
                    ? "bg-slate-950/70 border-slate-850 hover:bg-slate-950" 
                    : "bg-slate-50/60 border-slate-200/50 hover:bg-slate-50"
                }`}>
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-slate-400 font-mono flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-emerald-500" />
                      USUÁRIOS ATIVOS (MÉDIA DE HOJE)
                    </span>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-500 font-bold px-1.5 py-0.5 rounded-full font-mono">
                      +12.4%
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className={`text-2xl font-black font-mono tracking-tight transition-all duration-300 ${
                      trafficPulse ? "text-emerald-500 scale-105" : isDarkMode ? "text-white" : "text-slate-900"
                    }`}>
                      {simulatedActiveUsers.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold">instalados</span>
                  </div>
                  {/* Small decorative spark line indicator */}
                  <div className="absolute right-4 bottom-4 w-12 h-6 flex items-end gap-[2px] opacity-40">
                    <span className="w-1 bg-emerald-500 h-2 rounded-full animate-pulse" />
                    <span className="w-1 bg-emerald-500 h-3 rounded-full animate-pulse delay-75" />
                    <span className="w-1 bg-emerald-500 h-1 rounded-full animate-pulse delay-150" />
                    <span className="w-1 bg-emerald-500 h-4 rounded-full animate-pulse delay-300" />
                    <span className="w-1 bg-emerald-500 h-5 rounded-full animate-pulse delay-500" />
                  </div>
                </div>

                {/* Card 2: Total de Acessos */}
                <div className={`p-4 rounded-2xl border transition-all duration-300 relative overflow-hidden ${
                  isDarkMode 
                    ? "bg-slate-950/70 border-slate-850 hover:bg-slate-950" 
                    : "bg-slate-50/60 border-slate-200/50 hover:bg-slate-50"
                }`}>
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-slate-400 font-mono flex items-center gap-1.5">
                      <MousePointerClick className="w-3.5 h-3.5 text-blue-500" />
                      TOTAL DE ACESSOS (LAUNCHES)
                    </span>
                    <span className="text-[10px] bg-blue-500/10 text-blue-500 font-bold px-1.5 py-0.5 rounded-full font-mono">
                      +8.1%
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className={`text-2xl font-black font-mono tracking-tight transition-all duration-300 ${
                      trafficPulse ? "text-blue-500 scale-105" : isDarkMode ? "text-white" : "text-slate-900"
                    }`}>
                      {simulatedTotalAccesses.toLocaleString()}
                    </span>
                    <span className="text-[10px] text-slate-400 font-bold">visualizações</span>
                  </div>
                  <div className="absolute right-4 bottom-4 w-12 h-6 flex items-end gap-[2px] opacity-40">
                    <span className="w-1 bg-blue-500 h-1 rounded-full animate-pulse delay-100" />
                    <span className="w-1 bg-blue-500 h-4 rounded-full animate-pulse delay-150" />
                    <span className="w-1 bg-blue-500 h-2 rounded-full animate-pulse delay-300" />
                    <span className="w-1 bg-blue-500 h-3 rounded-full animate-pulse delay-75" />
                    <span className="w-1 bg-blue-500 h-6 rounded-full animate-pulse delay-500" />
                  </div>
                </div>
              </div>

              {/* Recharts Line Chart Graphic Container */}
              <div className={`p-4 rounded-2xl border ${
                isDarkMode ? "bg-slate-950/40 border-slate-850" : "bg-slate-50/30 border-slate-200/80"
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${autoGenerateTraffic ? "bg-emerald-500 animate-ping" : "bg-slate-400"}`} />
                    <span className={`text-xs font-bold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                      Fluxo de Acesso ao APK ({statsTimescale === "semanal" ? "Últimos 7 dias" : "Últimas 6 Semanas"})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono">
                    <span className="inline-flex items-center gap-1 text-emerald-500 font-bold">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      Ativos
                    </span>
                    <span className="inline-flex items-center gap-1 text-blue-500 font-bold">
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                      Acessos
                    </span>
                  </div>
                </div>

                <div className="w-full h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart 
                      data={statsTimescale === "semanal" ? weeklyStatsData : monthlyStatsData}
                      margin={{ top: 10, right: 5, left: -25, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#1e293b" : "#f1f5f9"} vertical={false} />
                      <XAxis 
                        dataKey="name" 
                        stroke={isDarkMode ? "#64748b" : "#94a3b8"} 
                        tickLine={false} 
                        axisLine={false}
                        tick={{ fontSize: 10, fontWeight: 700 }}
                      />
                      <YAxis 
                        stroke={isDarkMode ? "#64748b" : "#94a3b8"} 
                        tickLine={false} 
                        axisLine={false}
                        tick={{ fontSize: 9, fontWeight: 700 }}
                      />
                      <Tooltip 
                        content={({ active, payload, label }: any) => {
                          if (active && payload && payload.length) {
                            return (
                              <div className={`p-3 rounded-xl border shadow-lg text-xs font-sans ${isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-900"}`}>
                                <p className="font-extrabold mb-1.5">{label}</p>
                                {payload.map((item: any) => (
                                  <p key={item.name} className="flex items-center gap-1.5 font-semibold py-0.5" style={{ color: item.stroke }}>
                                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.stroke }} />
                                    {item.name}: <span className="font-mono">{item.value.toLocaleString()}</span>
                                  </p>
                                ))}
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="Usuários Ativos" 
                        stroke="#10b981" 
                        strokeWidth={3} 
                        dot={{ r: 4, strokeWidth: 1, fill: isDarkMode ? "#090d16" : "#ffffff" }} 
                        activeDot={{ r: 6, strokeWidth: 0 }}
                        name="Usuários Ativos"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="Total de Acessos" 
                        stroke="#3b82f6" 
                        strokeWidth={3} 
                        dot={{ r: 4, strokeWidth: 1, fill: isDarkMode ? "#090d16" : "#ffffff" }} 
                        activeDot={{ r: 6, strokeWidth: 0 }}
                        name="Total de Acessos"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Simulation triggers & auto toggle footer */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-2xl border gap-4 border-dashed bg-blue-500/5 border-blue-500/10">
                <div className="flex flex-col gap-0.5">
                  <span className={`text-xs font-extrabold ${isDarkMode ? "text-slate-200" : "text-slate-800"}`}>
                    Simulação Interativa de Tráfego
                  </span>
                  <p className="text-[10px] text-slate-400">
                    Force um ping simulado de usuário para atestar o comportamento dinâmico do dashboard em tempo real.
                  </p>
                </div>

                <div className="flex items-center gap-4 self-stretch sm:self-auto justify-between sm:justify-start">
                  {/* Auto Generate Toggle */}
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input 
                      type="checkbox" 
                      checked={autoGenerateTraffic}
                      onChange={(e) => setAutoGenerateTraffic(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="relative w-9 h-5 bg-slate-300 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500" />
                    <span className="text-[10px] font-extrabold text-slate-400 font-mono uppercase">
                      Gerar Auto
                    </span>
                  </label>

                  {/* Manual trigger Button */}
                  <button
                    type="button"
                    onClick={handleSimulateAccess}
                    className="cursor-pointer bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-xs font-extrabold px-3.5 py-2 rounded-xl shadow-md transition-all flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Simular Acesso
                  </button>
                </div>
              </div>
            </section>
            )}
          </div>

          {/* COLUNA DIREITA: PREVIEW FLUIDO DO DISPOSITIVO E HISTÓRICO */}
          <div className="lg:col-span-12 xl:col-span-5 flex flex-col gap-5 items-center w-full animate-fade-in">
            
            {/* Visualizer Selector e Seletor de Tipo de Tela Responsiva */}
            <div className={`w-full ${previewDevice === 'smartphone' ? 'max-w-sm' : previewDevice === 'tablet' ? 'max-w-xl' : 'max-w-2xl'} flex flex-col gap-4 transition-all duration-300`}>
              
              {/* Seletor de Tipo de Dispositivo Instalado (Ajuste Automático) */}
              <div className={`flex flex-col gap-2 p-3.5 rounded-2xl border shadow-sm transition-colors duration-300 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/80"}`}>
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold font-mono uppercase tracking-wider block ${isDarkMode ? "text-slate-400" : "text-slate-400"}`}>Dispositivo Instalado Alvo</span>
                  <span className={`text-[9px] font-semibold font-mono px-2 py-0.5 rounded-full ${isDarkMode ? "text-emerald-400 bg-emerald-950/40" : "text-emerald-600 bg-emerald-50"}`}>Layout Auto-Adaptável</span>
                </div>
                
                <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("smartphone")}
                    className={`py-2 px-1 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${previewDevice === "smartphone" ? "bg-blue-600 text-white shadow-sm" : isDarkMode ? "text-slate-400 hover:text-white hover:bg-slate-850" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"}`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span className="truncate">📱 Celular</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("tablet")}
                    className={`py-2 px-1 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${previewDevice === "tablet" ? "bg-blue-600 text-white shadow-sm" : isDarkMode ? "text-slate-400 hover:text-white hover:bg-slate-850" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"}`}
                  >
                    <Layers className="w-3.5 h-3.5 text-blue-400" />
                    <span className="truncate">📁 Tablet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("tv")}
                    className={`py-2 px-1 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer ${previewDevice === "tv" ? "bg-blue-600 text-white shadow-sm" : isDarkMode ? "text-slate-400 hover:text-white hover:bg-slate-850" : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"}`}
                  >
                    <Globe className="w-3.5 h-3.5 text-blue-400" />
                    <span className="truncate">📺 Smart TV</span>
                  </button>
                </div>
              </div>

              {/* Seletor do Conteúdo de Visualização */}
              <div className={`grid grid-cols-4 gap-1 rounded-2xl p-1.5 border shadow-sm text-xs transition-colors duration-300 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/80"}`}>
                <button
                  type="button"
                  onClick={() => {
                    setMockIsConnected(true);
                    setActivePreviewTab("app");
                  }}
                  className={`py-2 px-1 rounded-xl font-bold transition flex items-center justify-center gap-1 cursor-pointer ${activePreviewTab === "app" && mockIsConnected ? (isDarkMode ? "bg-slate-950 text-white shadow-md border border-slate-800" : "bg-slate-900 text-white shadow") : isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-slate-850"}`}
                >
                  App Web
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMockIsConnected(true);
                    setActivePreviewTab("splash");
                  }}
                  className={`py-2 px-1 rounded-xl font-bold transition flex items-center justify-center gap-1 cursor-pointer ${activePreviewTab === "splash" ? (isDarkMode ? "bg-slate-950 text-white shadow-md border border-slate-800" : "bg-slate-900 text-white shadow") : isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-slate-850"}`}
                >
                  Splash
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMockIsConnected(false);
                    setActivePreviewTab("offline");
                  }}
                  className={`py-2 px-1 rounded-xl font-bold transition flex items-center justify-center gap-1 cursor-pointer ${activePreviewTab === "offline" && !mockIsConnected ? (isDarkMode ? "bg-slate-950 text-white shadow-md border border-slate-800" : "bg-slate-900 text-white shadow") : isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-slate-850"}`}
                >
                  Modo Offline
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMockIsConnected(true);
                    setActivePreviewTab("audio");
                  }}
                  className={`py-2 px-1 rounded-xl font-bold transition flex items-center justify-center gap-1 cursor-pointer ${activePreviewTab === "audio" ? (isDarkMode ? "bg-slate-950 text-white shadow-md border border-slate-800" : "bg-slate-900 text-white shadow") : isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-500 hover:text-slate-850"}`}
                >
                  Rádio / Áudio
                </button>
              </div>

              {/* Sub-toggle para modo App real ou Ponte SDK */}
              {activePreviewTab === "app" && mockIsConnected && (
                <div className={`flex items-center justify-center gap-1 p-1 rounded-xl self-center text-xs border shadow-sm transition-colors duration-300 ${isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("native")}
                    className={`px-3 py-1.5 rounded-lg font-bold transition text-[10px] uppercase tracking-wider ${previewMode === "native" ? (isDarkMode ? "bg-slate-950 text-blue-400 border border-slate-800" : "bg-white text-blue-600 shadow-sm") : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"}`}
                  >
                    🛠️ Variáveis da Ponte SDK
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewMode("iframe")}
                    className={`px-3 py-1.5 rounded-lg font-bold transition text-[10px] uppercase tracking-wider ${previewMode === "iframe" ? (isDarkMode ? "bg-slate-950 text-blue-400 border border-slate-800" : "bg-white text-blue-600 shadow-sm") : "text-slate-500 hover:text-slate-850 dark:hover:text-slate-300"}`}
                  >
                    🌐 Site Real (Live Iframe)
                  </button>
                </div>
              )}

              {/* DISPOSITIVO ADAPTATIVO MOCKUP */}
              <div className={`relative w-full ${previewDevice === 'smartphone' ? 'aspect-[9/18.5] rounded-[2.8rem] border-[10px]' : previewDevice === 'tablet' ? 'aspect-[4/3] rounded-[2rem] border-[12px]' : 'aspect-[16/9] rounded-[1.2rem] border-[8px]'} bg-slate-950 border-slate-900 shadow-2xl flex flex-col overflow-hidden ring-4 ring-slate-850/10 transition-all duration-350`}>
                
                {/* Isu Notch Camera design block (Apenas em Smartphone) */}
                {previewDevice === "smartphone" && (
                  <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-5 bg-slate-950 rounded-b-2xl z-30 flex items-center justify-center gap-1.5 px-3">
                    <span className="w-8 h-1 bg-slate-800 rounded-full" />
                    <span className="w-2.5 h-2.5 bg-slate-900 rounded-full border border-slate-800" />
                  </div>
                )}

                {/* Status bar nativa com padding dinâmico */}
                <div 
                  className={`${previewDevice === 'smartphone' ? 'pt-7 px-5 pb-1' : previewDevice === 'tablet' ? 'pt-4 px-6 pb-2' : 'pt-3 px-6 pb-2'} flex justify-between items-center text-[10px] font-mono z-20 text-white relative transition-all duration-200`}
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
                          className="text-slate-400 hover:text-slate-800 text-sm font-bold px-1.5 cursor-pointer"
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
                      <div className="px-3.5 py-1.5 bg-white border-b border-slate-200 flex items-center justify-between text-[11px] text-slate-600 gap-1.5">
                        <div className="flex items-center gap-1 overflow-hidden whitespace-nowrap bg-slate-50 py-0.5 px-2.5 rounded-lg border border-slate-200 flex-1">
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

                      {/* Site Mock design real adaptável ou Iframe real com o site */}
                      {previewMode === "iframe" ? (
                        <div className="flex-1 bg-white relative w-full h-full flex flex-col">
                          <iframe
                            src={url.startsWith("http") ? url : `https://${url}`}
                            className="w-full flex-1 border-0"
                            referrerPolicy="no-referrer"
                            title="Live Site Preview"
                            sandbox="allow-scripts allow-same-origin allow-forms"
                          />
                          <div className={`p-2 transition-colors border-t text-[10px] font-medium flex items-center justify-between ${
                            isDarkMode ? "bg-slate-900 border-slate-800 text-slate-400" : "bg-slate-50 border-slate-200/80 text-slate-500"
                          }`}>
                            <span className="truncate pr-2">⚠️ Proteções X-Frame-Options do seu site podem impedir o carregamento no simulador, mas funcionará perfeitamente no APK.</span>
                            <a 
                              href={url.startsWith("http") ? url : `https://${url}`} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="text-blue-500 hover:underline font-bold flex items-center gap-0.5 shrink-0"
                            >
                              Abrir no navegador <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col justify-between p-4 bg-white overflow-y-auto">
                          <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-9 h-9 rounded-xl overflow-hidden shadow shrink-0 bg-white border border-slate-100 flex items-center justify-center">
                                <img src={appIcon} alt="App Icon" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              </div>
                              <div>
                                <h3 className="font-display font-extrabold text-slate-900 text-sm md:text-base leading-none">{appName}</h3>
                                <span className="text-[8px] font-mono text-emerald-600 font-extrabold uppercase mt-1 block">Injetor Native SDK v2.4</span>
                              </div>
                            </div>
                            
                            {/* Layout responsivo simulado adaptável */}
                            <div className={`grid gap-2.5 ${previewDevice === 'smartphone' ? 'grid-cols-1' : 'grid-cols-3'}`}>
                              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-0.5">
                                <span className="text-[8px] font-bold text-slate-400 font-mono uppercase">Ponte JS</span>
                                <p className="text-[9.5px] text-slate-600">
                                  Interface <code className="bg-white px-0.5 border text-blue-600 font-mono text-[8px] rounded">window.AndroidInterface</code> ativada com segurança.
                                </p>
                              </div>
                              
                              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-0.5">
                                <span className="text-[8px] font-bold text-slate-400 font-mono uppercase">Autoajuste</span>
                                <p className="text-[9.5px] text-slate-600">
                                  Tela detectada como <strong className="text-slate-800">{previewDevice === 'smartphone' ? 'Celular Movel' : previewDevice === 'tablet' ? 'Tablet' : 'Smart TV / Desktop'}</strong>.
                                </p>
                              </div>

                              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-0.5">
                                <span className="text-[8px] font-bold text-slate-400 font-mono uppercase">Fidelidade</span>
                                <p className="text-[9.5px] text-slate-600">
                                  Renderização acelerada por GPU nativa a 60 FPS garantido.
                                </p>
                              </div>
                            </div>

                            <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100/50 text-slate-600 text-[10px] leading-relaxed flex items-center gap-2">
                              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping shrink-0" />
                              <span>O layout se auto-ajustou e adaptou o CSS automaticamente para {previewDevice === 'smartphone' ? 'Celular' : previewDevice === 'tablet' ? 'Tablet instalado' : 'Smart TV instalada'}!</span>
                            </div>
                          </div>

                          <div className="flex flex-col gap-0.5 pt-4 text-center text-[9px] text-slate-400 font-mono border-t border-slate-100 mt-4">
                            <span>WRAPPER AUTO-SENSING ENGINE</span>
                            <span className="text-emerald-500 font-extrabold uppercase">100% Responsivo Instalado</span>
                          </div>
                        </div>
                      )}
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
                          className="w-14 h-14 rounded-2xl overflow-hidden shadow-lg relative flex items-center justify-center bg-white border border-slate-200"
                        >
                          <img src={appIcon} alt="App Icon" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold shadow-md border-2 border-white">✓</div>
                        </div>
                        <div>
                          <h3 className="font-display font-extrabold text-base tracking-tight" style={{ color: splashColor === "#FFFFFF" || splashColor === "#ffffff" ? "#0F172A" : "#FFFFFF" }}>
                            {appName}
                          </h3>
                          <span className="text-[9px] font-mono tracking-wide px-2 py-0.5 rounded-full bg-slate-100/10 block mt-1 uppercase" style={{ color: splashColor === "#FFFFFF" || splashColor === "#ffffff" ? "#475569" : "#CBD5E1" }}>
                            Splash adaptativa
                          </span>
                        </div>
                      </div>

                      <div className="absolute bottom-16 left-0 right-0 flex flex-col items-center">
                        <span className="text-[9px] font-mono tracking-wider" style={{ color: splashColor === "#FFFFFF" || splashColor === "#ffffff" ? "#94A3B8" : "#94A3B8" }}>
                          DELAY DE ENTRADA: {splashDelay}S
                        </span>
                        <div className="w-12 h-1 bg-slate-200/50 rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full bg-blue-500 rounded-full" style={{ width: "70%" }} />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* CASO D: WEB RADIO PLAYER & MIC BROADCAST */}
                  {activePreviewTab === "audio" && (
                    <div className="w-full h-full flex flex-col justify-between bg-slate-950 text-white p-5 overflow-y-auto select-none">
                      
                      {/* Header */}
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-1.5">
                          <Radio className="w-4 h-4 text-amber-500 animate-pulse" />
                          <span className="text-[11px] font-mono uppercase font-bold tracking-wider text-slate-300">Live Web Radio</span>
                        </div>
                        <span className={`text-[8px] font-bold font-mono px-1.5 py-0.5 rounded-md ${isRecordingMic ? "bg-red-500 text-white animate-pulse" : "bg-slate-800 text-slate-400"}`}>
                          {isRecordingMic ? "TRANSMITINDO AO VIVO" : "REPRODUCTION ENGINE"}
                        </span>
                      </div>

                      {/* Music Disk / Rotating animation */}
                      <div className="flex flex-col items-center justify-center my-4 gap-2">
                        <div className="relative flex items-center justify-center">
                          {/* Inner glowing circle */}
                          <div className={`absolute w-24 h-24 rounded-full bg-amber-500/10 blur-xl transition-all duration-500 ${isPlayingAudio ? "scale-125 opacity-100" : "scale-100 opacity-20"}`} />
                          
                          {/* Record Vinyl */}
                          <div className={`w-20 h-20 rounded-full bg-slate-900 border-4 border-slate-800 flex items-center justify-center relative shadow-lg ${isPlayingAudio ? "animate-spin" : ""}`} style={{ animationDuration: "12s" }}>
                            {/* Grooves */}
                            <div className="absolute inset-2 rounded-full border border-slate-750" />
                            <div className="absolute inset-4 rounded-full border border-slate-800" />
                            {/* Label */}
                            <div className="w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center">
                              <div className="w-2 h-2 rounded-full bg-slate-950" />
                            </div>
                          </div>
                        </div>

                        {/* Animated waveform bars */}
                        <div className="h-6 flex items-center justify-center gap-1 mt-1">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1].map((bar, idx) => (
                            <div 
                              key={idx}
                              className="w-0.5 bg-amber-500 rounded-full transition-all duration-300"
                              style={{ 
                                height: isPlayingAudio ? `${Math.floor(Math.random() * 20) + 4}px` : "3px",
                                opacity: isPlayingAudio ? 1 : 0.4
                              }}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Stream Selection Tabs */}
                      <div className="flex flex-col gap-3">
                        {/* Stream Controls */}
                        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/60 flex flex-col gap-2">
                          <label className="text-[9px] font-mono uppercase tracking-wide text-slate-400">URL da Rádio / Arquivo de Áudio</label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={audioUrl}
                              onChange={(e) => {
                                setAudioUrl(e.target.value);
                                setIsPlayingAudio(false);
                              }}
                              placeholder="URL do Streaming ou arquivo MP3"
                              className="flex-1 bg-slate-950 border border-slate-800 text-[10px] px-2.5 py-1.5 rounded-lg text-white focus:outline-none focus:border-amber-500"
                            />
                            
                            <button
                              type="button"
                              onClick={() => {
                                setIsPlayingAudio(!isPlayingAudio);
                              }}
                              className={`p-1.5 rounded-lg flex items-center justify-center font-bold cursor-pointer transition-all ${
                                isPlayingAudio ? "bg-red-500 text-white" : "bg-amber-500 text-slate-950"
                              }`}
                            >
                              {isPlayingAudio ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                            </button>
                          </div>

                          {/* Quick Presets */}
                          <div className="flex gap-1 mt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setAudioUrl("https://stream.itamaratyfm.com.br/stream");
                                setIsPlayingAudio(true);
                              }}
                              className="text-[8px] font-bold px-2 py-1 rounded bg-slate-800 hover:bg-slate-750 text-slate-300 flex-1 truncate text-center cursor-pointer"
                            >
                              📻 Rádio FM (Ao Vivo)
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setAudioUrl("https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3");
                                setIsPlayingAudio(true);
                              }}
                              className="text-[8px] font-bold px-2 py-1 rounded bg-slate-800 hover:bg-slate-750 text-slate-300 flex-1 truncate text-center cursor-pointer"
                            >
                              ☁️ Testar Música Nuvem
                            </button>
                          </div>
                        </div>

                        {/* Mic Transmitter Transmission */}
                        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/60 flex flex-col gap-2">
                          <div className="flex justify-between items-center">
                            <label className="text-[9px] font-mono uppercase tracking-wide text-slate-400">Transmissor do Dispositivo</label>
                            <span className="text-[8px] font-bold text-red-500">{isRecordingMic ? "● ON" : "● STANDBY"}</span>
                          </div>

                          <button
                            type="button"
                            onClick={handleToggleMicTransmission}
                            className={`w-full py-2 px-3 rounded-lg text-[10px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                              isRecordingMic 
                                ? "bg-red-600 text-white animate-pulse" 
                                : "bg-slate-800 hover:bg-slate-700 text-slate-150"
                            }`}
                          >
                            <Mic className="w-3.5 h-3.5" />
                            {isRecordingMic ? "Desligar Transmissão" : "Transmitir meu Microfone"}
                          </button>

                          {/* Transmission Stream logs */}
                          <div className="bg-slate-950 p-2 rounded-lg border border-slate-800 h-16 overflow-y-auto font-mono text-[8px] flex flex-col gap-1 text-slate-500">
                            {transmissionLogs.length === 0 ? (
                              <span className="italic">Clique para iniciar transmissão do microfone via Icecast...</span>
                            ) : (
                              transmissionLogs.map((log, idx) => (
                                <span key={idx} className={log.startsWith("❌") ? "text-red-400" : log.startsWith("●") ? "text-amber-400" : "text-emerald-500"}>
                                  {log}
                                </span>
                              ))
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Educational info */}
                      <div className="text-center text-[8.5px] leading-relaxed text-slate-400 pt-3 border-t border-slate-800">
                        <span className="font-bold text-amber-500 uppercase block mb-0.5">Suporte Nativo a Áudio em Segundo Plano</span>
                        A WebView compilada em APK inclui listeners e keep-alive para manter o streaming de rádio ativo indefinidamente, mesmo com dispositivo bloqueado!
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
            {activeSidebarPage === "avancado" && (
            <div className={`w-full max-w-sm rounded-3xl p-4 md:p-5 border shadow-sm flex flex-col gap-3 transition-colors duration-300 ${
              isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60 shadow-sm"
            }`}>
              <h3 className={`font-bold text-sm flex items-center gap-1.5 transition-colors ${isDarkMode ? "text-white" : "text-slate-950"}`}>
                <Terminal className="w-4 h-4 text-blue-500" />
                Simulador Sandbox de Push
              </h3>

              <div className="flex flex-col gap-2">
                <input
                  type="text"
                  placeholder="Título da Notificação"
                  value={pushTitle}
                  onChange={(e) => setPushTitle(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-500 outline-none font-medium transition-colors ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border border-slate-200 text-slate-900"
                  }`}
                />
                <textarea
                  placeholder="Texto da mensagem push..."
                  rows={2}
                  value={pushBody}
                  onChange={(e) => setPushBody(e.target.value)}
                  className={`w-full px-3 py-2 text-xs rounded-lg focus:ring-1 focus:ring-blue-500 outline-none font-medium resize-none leading-normal transition-colors ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-100" : "bg-slate-50 border border-slate-200 text-slate-900"
                  }`}
                />
                <button
                  type="button"
                  onClick={triggerMockPush}
                  className={`w-full py-2 px-3 hover:bg-slate-850 text-xs font-bold text-white rounded-xl transition flex items-center justify-center gap-1.5 shadow ${
                    isDarkMode ? "bg-blue-600 hover:bg-blue-700" : "bg-slate-900 hover:bg-slate-850"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-blue-400 fill-blue-400/20" />
                  Simular Recebimento Push
                </button>
              </div>
            </div>
            )}

            {/* Inline Code Studio File Explorer for Passo 2 (Advanced) */}
            {activeSidebarPage === "avancado" && (
              <div className={`w-full max-w-sm rounded-3xl p-4 md:p-5 shadow-sm border flex flex-col gap-3 transition-all duration-300 ${
                isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60"
              }`}>
                <div className="flex items-center justify-between">
                  <h3 className={`font-bold text-xs flex items-center gap-2 transition-colors ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                    <FileCode className="w-4 h-4 text-emerald-600" />
                    Estúdio de Código Fonte
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowSuccessModal(true)}
                    className="text-[10px] text-blue-500 hover:underline font-bold"
                  >
                    Abrir em Tela Cheia
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 -mt-1 leading-relaxed">Navegue pelas classes do Gradle para atestar a segurança do compilador nativo local.</p>
                
                {/* Select file dropdown */}
                <select
                  value={activeCodeFile}
                  onChange={(e) => setActiveCodeFile(e.target.value)}
                  className={`w-full text-[11px] rounded-xl px-2.5 py-1.5 font-mono focus:ring-1 focus:ring-blue-500 focus:outline-none transition-colors ${
                    isDarkMode ? "bg-slate-950 border-slate-850 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-750"
                  }`}
                >
                  {Object.keys(currentFiles).map((fileName) => (
                    <option key={fileName} value={fileName}>{fileName.split("/").pop() || fileName}</option>
                  ))}
                </select>

                {/* Simulated lightweight preview display window */}
                <div className="relative min-h-[120px] max-h-[160px] bg-slate-950 p-3 rounded-lg border border-slate-850 font-mono text-[9px] text-slate-350 leading-normal overflow-auto select-all">
                  <pre className="whitespace-pre overflow-x-auto break-all">
                    {currentFiles[activeCodeFile] || "// Selecione um arquivo para começar"}
                  </pre>
                </div>
              </div>
            )}

            {/* Builds Recentes list da especificação do Slick interface */}
            {activeSidebarPage === "projeto" && (
            <div className={`w-full max-w-sm rounded-3xl p-4 md:p-5 shadow-sm border flex flex-col transition-colors duration-300 ${
              isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60"
            }`}>
              <h3 className={`font-bold text-sm mb-3 flex items-center gap-2 transition-colors ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                <History className="w-4.5 h-4.5 text-slate-400" />
                Builds Recentes
              </h3>
              
              <div className="flex flex-col gap-2.5">
                {recentBuilds.map((build) => (
                  <div key={build.id} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                    isDarkMode ? "border-slate-800 hover:bg-slate-850" : "border-slate-100 hover:bg-slate-50"
                  }`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isDarkMode ? "bg-slate-950 text-blue-450" : "bg-blue-50 text-blue-600"
                      }`}>
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className={`font-semibold text-xs truncate ${isDarkMode ? "text-slate-200" : "text-slate-900"}`}>{build.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{build.time} • {build.hasPush ? "Push Ativo" : "Sem Push"}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isDarkMode ? "text-emerald-450 bg-emerald-950/20" : "text-emerald-600 bg-emerald-50"
                      }`}>{build.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            )}

          </div>

        </div>
        )}

        {/* Passo 3: APK ou Sincronização */}
        {activeSidebarPage === "historico" && (
          <div className="flex flex-col gap-6 max-w-4xl animate-fade-in">
            {/* If compiling, show progress bar and terminal logs inline */}
            {isCompilingAPK ? (
              <div className={`rounded-3xl p-6 border shadow-lg flex flex-col gap-4 transition-colors duration-300 ${
                isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/80"
              }`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center animate-spin">
                    <RefreshCw className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className={`font-bold text-base ${isDarkMode ? "text-white" : "text-slate-900"}`}>Compilando APK do Projeto...</h3>
                    <p className="text-xs text-slate-400 mt-0.5">Isso simula a execução do Android SDK com JDK 17 remoto seguro.</p>
                  </div>
                </div>

                {/* Progress bar container */}
                <div className="w-full flex flex-col gap-1.5 mt-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-blue-600 font-mono">Processamento de código:</span>
                    <span className="font-extrabold font-mono text-emerald-500">{compilationProgress}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-300 rounded-full"
                      style={{ width: `${compilationProgress}%` }}
                    />
                  </div>
                </div>

                {/* Live Build Terminal */}
                <div className="bg-slate-950 rounded-2xl p-4 border border-slate-850 font-mono text-xs text-slate-350 leading-relaxed max-h-[220px] overflow-y-auto select-all shadow-inner mt-2 flex flex-col gap-1.5 animate-pulse">
                  <div className="text-slate-500 pb-1 border-b border-slate-850/60 mb-1 flex justify-between items-center text-[10px] uppercase">
                    <span>Terminal de Output Gradle (Release)</span>
                    <span className="text-blue-500 animate-pulse">Ativo</span>
                  </div>
                  {buildLogs.map((log, index) => (
                    <div key={index} className="animate-fade-in text-[11px] leading-relaxed break-words">
                      {log}
                    </div>
                  ))}
                  {buildLogs.length === 0 && (
                    <div className="text-slate-600 text-center py-4">Iniciando tarefas do daemon do Gradle...</div>
                  )}
                </div>
              </div>
            ) : pairingCode ? (
              /* If compiled successfully, display the Pairing PIN, QR code and direct APK download! */
              <div className={`rounded-3xl border shadow-lg overflow-hidden transition-colors duration-300 ${
                isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/70"
              }`}>
                <div className="h-2 w-full bg-emerald-500" />
                
                <div className="p-6 md:p-8 flex flex-col gap-5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                      <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                    </div>
                    <div>
                      <h3 className={`font-display font-extrabold text-xl ${isDarkMode ? "text-white" : "text-slate-950"}`}>Download do APK em Tempo Real</h3>
                      <p className="text-[11px] text-slate-500 font-medium mt-0.5">Instale e teste as atualizações instantâneas no seu celular real conectando o aplicativo por PIN ou QR Code.</p>
                    </div>
                  </div>

                  <div className={`grid grid-cols-1 md:grid-cols-12 gap-5 items-center p-5 rounded-2xl border ${
                    isDarkMode ? "bg-slate-950 border-slate-850" : "bg-slate-50/75 border-slate-200"
                  }`}>
                    <div className="md:col-span-5 flex flex-col items-center justify-center gap-2">
                      <div className="p-2.5 bg-white border border-slate-200 rounded-xl shadow-inner relative flex items-center justify-center overflow-hidden">
                        <img 
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(window.location.origin + (downloadApkUrl || "/default.apk"))}`} 
                          alt="QR Code de Download" 
                          className="w-32 h-32"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest text-center">Escaneie com a câmera do celular</span>
                    </div>

                    <div className="md:col-span-7 flex flex-col gap-3">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-mono font-bold text-blue-600 uppercase">Sincronização Direta sem Fio (Sem Cabo!)</span>
                        <div className="flex items-center gap-2.5 mt-0.5">
                          <div className="px-3.5 py-1.5 bg-blue-600 text-white font-mono font-extrabold text-lg rounded-xl border border-blue-700 shadow shadow-blue-500/20 select-all tracking-wider shrink-0">
                            {pairingCode}
                          </div>
                          <p className={`text-[10.5px] leading-snug ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                            <strong>Este código de 6 dígitos funciona de verdade!</strong> Insira-o no App instalado em seu telefone para sincronizar na hora sua URL (<code className="text-blue-600 font-mono text-[9px] px-1 bg-blue-50 rounded truncate max-w-[120px] inline-block align-bottom">{url}</code>) e identidade visual configuradas!
                          </p>
                        </div>
                      </div>

                      <div className={`border-t my-0.5 ${isDarkMode ? "border-slate-800" : "border-slate-200"}`} />

                      <div className={`flex flex-col gap-1 text-[11.5px] leading-normal ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                        <p className="font-bold">Como Instalar e Rodar no Celular:</p>
                        <ul className="list-decimal pl-4 flex flex-col gap-1 font-medium text-slate-500">
                          <li>Escaneie o QR Code acima ou clique no botão verde de baixar.</li>
                          <li>Baixe o instalador do aplicativo <code className="bg-white border text-blue-600 font-mono text-[9px] px-1 py-0.5 rounded">{appName.toLowerCase().replace(/[^a-z0-9]/g, "_") || "site"}.apk</code>.</li>
                          <li>Caso apareça aviso do Google Play Protect sobre fonte desconhecida, clique em <strong>"Instalar mesmo assim"</strong> para concluir testes locais.</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 mt-2">
                    <div className="flex flex-col sm:flex-row items-stretch gap-3">
                      {buildServerStatus.loading ? (
                        <div className="w-full sm:flex-1 py-3.5 px-6 bg-slate-500/10 text-slate-400 font-bold rounded-2xl text-center text-xs flex items-center justify-center gap-2 select-none border border-slate-200/50">
                          <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" />
                          <span>Verificando Integridade do Servidor...</span>
                        </div>
                      ) : !buildServerStatus.available ? (
                        <div className="w-full sm:flex-1 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex flex-col gap-3 text-left">
                          <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                            <div className="flex flex-col gap-0.5">
                              <span className="font-extrabold text-[11px] text-rose-500 uppercase tracking-wider font-mono">Servidor de Compilação Indisponível</span>
                              <p className={`text-[10.5px] leading-relaxed ${isDarkMode ? "text-slate-300" : "text-slate-650"}`}>
                                {buildServerStatus.message || "O compilador remoto está temporariamente inacessível ou reiniciando. O download .apk foi desativado para evitar links quebrados até a volta do sistema."}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <button
                              type="button"
                              onClick={checkBuildServerStatus}
                              className="py-1.5 px-3.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-[9.5px] uppercase tracking-wider flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer border border-rose-705"
                            >
                              <RefreshCw className="w-3 h-3 text-white" />
                              Verificar Novamente
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="w-full sm:flex-1 flex flex-col gap-1.5">
                          <a
                            href={downloadApkUrl}
                            download
                            className="w-full py-3.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-center active:scale-95 transition-all text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-250/30 uppercase tracking-wide cursor-pointer font-sans border border-emerald-700"
                          >
                            <Download className="w-4 h-4 text-white" />
                            <span>Baixar Arquivo APK Oficial (.apk)</span>
                          </a>
                          <span className="text-[9.5px] font-mono font-bold text-emerald-500 text-center flex items-center justify-center gap-1 mt-0.5.">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block shrink-0 animate-pulse" />
                            Servidor de Compilação: Online
                          </span>
                        </div>
                      )}
                      
                      <button
                        type="button"
                        onClick={() => {
                          setActiveStoreTab("checklist");
                          setShowPlayStoreModal(true);
                        }}
                        className="w-full sm:flex-1 py-3.5 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-center active:scale-95 transition-all text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 uppercase tracking-wide cursor-pointer font-sans border border-blue-700"
                      >
                        <Store className="w-4 h-4 text-white" />
                        <span>Postar na Play Store</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* If not compiled yet, offer a prominent button to Compile the APK directly! */
              <div className={`rounded-3xl border shadow-md p-6 md:p-8 flex flex-col items-center justify-center text-center gap-5 transition-colors duration-300 ${
                isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60"
              }`}>
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-105 shadow-sm">
                  <Smartphone className="w-7 h-7 animate-bounce" />
                </div>
                <div className="max-w-md flex flex-col gap-1.5">
                  <h3 className={`font-display font-extrabold text-lg ${isDarkMode ? "text-white" : "text-slate-900"}`}>Geração de APK Pendente</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Você ainda não gerou um APK para o projeto <strong className="text-blue-500 font-semibold">{appName}</strong>. Inicie o compilador do Gradle executando a compilação agora para liberar o link de pareamento.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCompileAPK}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl active:scale-95 transition shadow-md shadow-blue-500/20 uppercase tracking-wider cursor-pointer"
                >
                  Compilar APK Instalável
                </button>
              </div>
            )}

            {/* Seção Nova: Painel da Google Play Store */}
            <div className={`rounded-3xl p-5 md:p-6 shadow-sm border flex flex-col md:flex-row items-center gap-5 justify-between transition-colors duration-300 ${
              isDarkMode 
                ? "bg-slate-900 border-slate-800 bg-gradient-to-br from-slate-900 to-blue-950/20" 
                : "bg-white border-blue-105 bg-gradient-to-br from-white to-blue-50/25"
            }`}>
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border shadow-sm ${
                  isDarkMode ? "bg-slate-950 border-slate-850 text-blue-400" : "bg-blue-50 border-blue-100 text-blue-600"
                }`}>
                  <Store className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <h3 className={`font-bold text-sm ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                      Lançamento no Google Play Console
                    </h3>
                    <span className="text-[9px] font-mono font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/10 px-2 py-0.5 rounded-full">
                      Guia Oficial
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-normal max-w-xl">
                    Pronto para alcançar milhões de usuários? Nosso assistente interativo ajuda você a gerar a Política de Privacidade exigida pela Google, além de otimizar metadados e SEO da loja para <span className="text-blue-500 font-semibold">{appName}</span>!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveStoreTab("checklist");
                  setShowPlayStoreModal(true);
                }}
                className="w-full md:w-auto px-5 py-3 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-2 uppercase tracking-wider cursor-pointer whitespace-nowrap shrink-0 border border-blue-700"
              >
                <Store className="w-4 h-4" />
                <span>Iniciar Assistente Play Store</span>
              </button>
            </div>

            {/* Builds Recentes list da especificação do Slick interface */}
            <div className={`rounded-3xl p-5 md:p-6 shadow-sm border flex flex-col transition-colors duration-300 ${
              isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60"
            }`}>
              <h3 className={`font-bold text-sm mb-4 flex items-center gap-2 transition-colors ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                <History className="w-4.5 h-4.5 text-slate-400" />
                Seu Histórico de Compilações Recentes
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentBuilds.map((build) => (
                  <div key={build.id} className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                    isDarkMode ? "border-slate-800 hover:bg-slate-850" : "border-slate-100 hover:bg-slate-50"
                  }`}>
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8.5 h-8.5 rounded-lg flex items-center justify-center shrink-0 ${
                        isDarkMode ? "bg-slate-950 text-blue-450 border border-slate-800" : "bg-blue-50 text-blue-600 border border-blue-100"
                      }`}>
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className={`font-bold text-xs truncate ${isDarkMode ? "text-slate-300" : "text-slate-950"}`}>{build.name}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{build.time} • {build.hasPush ? "Push On" : "Sem Push"}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        isDarkMode ? "text-emerald-450 bg-emerald-950/20 border border-emerald-900/30" : "text-emerald-600 bg-emerald-50 border border-emerald-100"
                      }`}>{build.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Google Keep Integration Section */}
        {activeSidebarPage === "keep" && (
          <div className="flex flex-col gap-6 max-w-4xl animate-fade-in">
            {/* Header Card */}
            <div className={`p-6 md:p-8 rounded-3xl border shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-colors duration-300 ${
              isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/80"
            }`}>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center border border-amber-500/20">
                  <FileText className="w-6 h-6 text-amber-500" />
                </div>
                <div>
                  <h3 className={`font-extrabold text-xl ${isDarkMode ? "text-white" : "text-slate-900"}`}>Integração Google Keep</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Sincronize notas, checklists e configurações de APK direto na nuvem Google.</p>
                </div>
              </div>

              {/* Real vs Sim Mode Switch */}
              <div className="flex items-center gap-2 self-stretch md:self-auto">
                <span className="text-xs text-slate-400 font-mono">Modo:</span>
                <div className={`flex p-1 rounded-xl border ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-100 border-slate-200"}`}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!keepUser) {
                        alert("Por favor, conecte com o Google antes.");
                        return;
                      }
                      setIsKeepSimulator(false);
                      loadKeepNotes();
                    }}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                      !isKeepSimulator && keepUser
                        ? "bg-amber-500 text-slate-950 font-bold"
                        : "text-slate-400 hover:text-slate-350"
                    }`}
                  >
                    Nuvem Real
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsKeepSimulator(true)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                      isKeepSimulator
                        ? "bg-amber-500 text-slate-950 font-bold"
                        : "text-slate-400 hover:text-slate-350"
                    }`}
                  >
                    Simulador
                  </button>
                </div>
              </div>
            </div>

            {/* Auth status and Connection Panel */}
            <div className={`p-6 rounded-3xl border shadow-sm transition-colors duration-300 ${
              isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/80"
            }`}>
              {!keepUser ? (
                <div className="text-center py-6 flex flex-col items-center justify-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-slate-950/40 flex items-center justify-center text-slate-400 animate-pulse border border-slate-805">
                    <Lock className="w-8 h-8 text-amber-500" />
                  </div>
                  <div className="max-w-md">
                    <h4 className={`font-bold text-base ${isDarkMode ? "text-white" : "text-slate-900"}`}>Conectar com o Google Keep</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Faça login utilizando sua conta Google para ler, criar e gerenciar notas sincronizadas de lançamento e configurações de WebView.
                    </p>
                  </div>
                  
                  {/* Google Style Button */}
                  <button 
                    type="button"
                    onClick={handleKeepLogin}
                    disabled={isLoadingKeep}
                    className="cursor-pointer border border-[#dadce0] rounded-[20px] bg-white h-10 px-6 font-semibold select-none text-[#3c4043] flex items-center gap-3 shadow-sm hover:bg-[#f8f9fa] active:scale-95 transition-all text-sm font-sans"
                  >
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 block">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>{isLoadingKeep ? "Conectando..." : "Sign in with Google"}</span>
                  </button>

                  <div className="flex items-center gap-1 mt-2">
                    <button 
                      type="button"
                      onClick={() => setIsKeepSimulator(true)}
                      className="text-xs text-amber-500 hover:underline font-bold cursor-pointer"
                    >
                      Ou experimente o Modo Desenvolvedor (Simulador) sem login →
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div className="flex items-center gap-3">
                    {keepUser.photoURL ? (
                      <img src={keepUser.photoURL} alt={keepUser.displayName || "Perfil"} className="w-10 h-10 rounded-full border border-amber-500/40" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-sm">
                        {keepUser.displayName?.charAt(0) || "U"}
                      </div>
                    )}
                    <div>
                      <h4 className={`font-bold text-sm ${isDarkMode ? "text-white" : "text-slate-900"}`}>{keepUser.displayName}</h4>
                      <p className="text-xs text-slate-400">{keepUser.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => loadKeepNotes()}
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 cursor-pointer ${
                        isDarkMode ? "border-slate-800 hover:bg-slate-850 text-slate-300" : "border-slate-200 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingKeep ? "animate-spin" : ""}`} />
                      Recarregar
                    </button>
                    <button
                      type="button"
                      onClick={handleKeepLogout}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sair da Conta
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Error notice */}
            {keepError && (
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex flex-col sm:flex-row items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed text-amber-400">
                  <p className="font-bold mb-1">Acesso Restrito ao Google Keep API detectado na Conta Google:</p>
                  <p className="mb-2">
                    {keepError}
                  </p>
                  <p className="mb-2">
                    Por padrão, a Nuvem do Google Keep requer uma conta Google Workspace corporativa ou que a API esteja habilitada com consentimento explícito no painel de desenvolvedor. 
                  </p>
                  <p className="font-semibold">
                    Ativamos automaticamente o <b>Modo Simulador Integrado</b> para que você use e gerencie suas notas localmente!
                  </p>
                </div>
              </div>
            )}

            {/* Form to Create Note and Quick Actions side-by-side */}
            {(keepUser || isKeepSimulator) && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Create Note box */}
                <div className={`p-6 rounded-3xl border shadow-sm lg:col-span-7 flex flex-col gap-4 transition-colors duration-300 ${
                  isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/80"
                }`}>
                  <h4 className={`font-bold text-sm ${isDarkMode ? "text-white" : "text-slate-900"} flex items-center gap-2 pb-2 border-b ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                    <Plus className="w-4.5 h-4.5 text-amber-500" />
                    Criar Nota de Lançamento
                  </h4>

                  <form onSubmit={handleCreateNote} className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-400 uppercase font-mono">Título da Nota</label>
                      <input
                        type="text"
                        value={newKeepNoteTitle}
                        onChange={(e) => setNewKeepNoteTitle(e.target.value)}
                        placeholder="Ex: Checklist Técnica do APK"
                        className={`w-full px-3.5 py-2 text-xs rounded-xl border focus:outline-none focus:ring-1 transition-all ${
                          isDarkMode 
                            ? "bg-slate-950 border-slate-850 text-white focus:border-amber-500 focus:ring-amber-500" 
                            : "bg-white border-slate-250 text-slate-900 focus:border-amber-600 focus:ring-amber-600"
                        }`}
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[11px] font-bold text-slate-400 uppercase font-mono">Conteúdo / Texto</label>
                      <textarea
                        value={newKeepNoteContent}
                        onChange={(e) => setNewKeepNoteContent(e.target.value)}
                        placeholder="Ex: Configurar icone oficial, link de producao, cores..."
                        rows={3}
                        className={`w-full px-3.5 py-2 text-xs rounded-xl border focus:outline-none focus:ring-1 transition-all resize-none ${
                          isDarkMode 
                            ? "bg-slate-950 border-slate-850 text-white focus:border-amber-500 focus:ring-amber-500" 
                            : "bg-white border-slate-250 text-slate-900 focus:border-amber-600 focus:ring-amber-600"
                        }`}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isCreatingKeepNote}
                      className="mt-2 w-full py-2.5 font-bold text-xs bg-amber-500 text-slate-950 rounded-xl hover:bg-amber-400 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-md shadow-amber-500/10 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      {isCreatingKeepNote ? "Salvando Nota..." : "Sincronizar Nota no Keep"}
                    </button>
                  </form>
                </div>

                {/* Quick actions box */}
                <div className={`p-6 rounded-3xl border shadow-sm lg:col-span-5 flex flex-col gap-4 transition-colors duration-300 ${
                  isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/80"
                }`}>
                  <h4 className={`font-bold text-sm ${isDarkMode ? "text-white" : "text-slate-900"} flex items-center gap-2 pb-2 border-b ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                    <Cpu className="w-4.5 h-4.5 text-amber-500" />
                    Atalhos Rápidos
                  </h4>

                  <p className="text-xs text-slate-400 leading-relaxed">
                    Exporte as configurações ativas deste projeto para sua agenda do Google Keep com apenas um clique.
                  </p>

                  <div className="flex flex-col gap-2 mt-2">
                    <button
                      type="button"
                      onClick={handleExportConfigToKeep}
                      className="py-3 px-4 rounded-xl border font-bold text-xs flex items-center justify-between transition-all hover:bg-amber-500/10 active:scale-95 text-left cursor-pointer border-amber-500/20 text-amber-500 font-sans"
                    >
                      <div className="flex items-center gap-2">
                        <ArrowUpRight className="w-4 h-4 shrink-0" />
                        <span>Exportar Config do APK</span>
                      </div>
                      <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-amber-500/20 font-extrabold">Salvar</span>
                    </button>

                    <div className={`p-3 rounded-xl text-[11px] leading-relaxed ${isDarkMode ? "bg-slate-950 text-slate-400 border border-slate-800" : "bg-slate-50 text-slate-600 border border-slate-100"}`}>
                      <span className="font-bold text-amber-500 block mb-1">Dica de Produtividade:</span>
                      Notas contendo links como <code className={`px-1 py-0.5 rounded font-mono ${isDarkMode ? "bg-slate-900 text-slate-300" : "bg-white text-slate-700"}`}>https://seusite.com</code> podem ser rapidamente importadas clicando em <b>"Ajustar Projeto"</b> na nota desejada!
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* Render Notes list */}
            {(keepUser || isKeepSimulator) && (
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center">
                  <h4 className={`font-bold text-sm ${isDarkMode ? "text-white" : "text-slate-900"} flex items-center gap-2`}>
                    <Database className="w-4.5 h-4.5 text-amber-500" />
                    Suas Notas no Google Keep {isKeepSimulator ? "(Ambiente de Testes/Simulado)" : ""}
                  </h4>
                  <span className="text-[10px] uppercase font-mono bg-slate-950 font-bold px-2 py-0.5 text-slate-400 rounded-full border border-slate-800">
                    {(isKeepSimulator ? simulatedKeepNotes.length : keepNotes.length) + " Nota(s)"}
                  </span>
                </div>

                {/* Grid of Note Cards like Google Keep board */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(isKeepSimulator ? simulatedKeepNotes : keepNotes).map((note) => {
                    const content = note.body?.text?.text || "";
                    const title = note.title || "Sem Título";

                    return (
                      <div 
                        key={note.name}
                        className={`p-5 rounded-2xl border transition-all flex flex-col justify-between gap-4 overflow-hidden relative group duration-300 ${
                          isDarkMode 
                            ? "bg-amber-950/10 border-amber-500/20 hover:border-amber-500/40" 
                            : "bg-amber-50/40 border-amber-200/50 hover:border-amber-500/50"
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-start gap-4 mb-2">
                            <h5 className={`font-bold text-sm ${isDarkMode ? "text-amber-450" : "text-amber-900"}`}>
                              {title}
                            </h5>
                            <span className="text-[9px] font-mono whitespace-nowrap bg-amber-500/10 text-amber-500 font-bold border border-amber-500/20 px-2 py-0.5 rounded-full uppercase">
                              {note.color || "Disponível"}
                            </span>
                          </div>

                          <p className={`text-xs leading-relaxed whitespace-pre-wrap break-words ${isDarkMode ? "text-slate-350" : "text-slate-650"}`}>
                            {content || <span className="italic text-slate-500">Nota sem conteúdo.</span>}
                          </p>
                        </div>

                        {/* Note actions toolbar at the bottom */}
                        <div className="flex justify-between items-center pt-3 border-t border-amber-500/10 mt-1">
                          <button
                            type="button"
                            onClick={() => handleImportNoteToConfig(note)}
                            className="text-[10px] font-extrabold text-amber-500 hover:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer transition-all uppercase"
                            title="Aplica o texto da nota como as URL ou nome da aplicação atual"
                          >
                            <RefreshCw className="w-3 h-3 animate-spin duration-1000" style={{ animationDuration: "3s" }} />
                            Ajustar Projeto
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteNote(note.name)}
                            className="p-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 hover:text-red-650 text-red-500 transition-all opacity-80 hover:opacity-100 cursor-pointer"
                            title="Apagar Nota"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {(isKeepSimulator ? simulatedKeepNotes : keepNotes).length === 0 && (
                    <div className={`p-8 text-center rounded-2xl border col-span-2 flex flex-col items-center justify-center gap-2 ${
                      isDarkMode ? "bg-slate-950/40 border-slate-800" : "bg-slate-50 border-slate-150"
                    }`}>
                      <FileText className="w-8 h-8 text-slate-600 shrink-0" />
                      <div>
                        <p className={`font-bold text-xs ${isDarkMode ? "text-slate-400" : "text-slate-800"}`}>Nenhuma nota encontrada</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Crie sua primeira nota de checklist acima para decolar no teste!</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Google Tasks Integration Section */}
        {activeSidebarPage === "tasks" && (
          <div className="flex flex-col gap-6 max-w-4xl animate-fade-in text-sans">
            {/* Header Card */}
            <div className={`p-6 md:p-8 rounded-3xl border shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-colors duration-300 ${
              isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/80"
            }`}>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center border border-emerald-500/20">
                  <ListTodo className="w-6 h-6 text-emerald-500" />
                </div>
                <div>
                  <h3 className={`font-extrabold text-xl ${isDarkMode ? "text-white" : "text-slate-900"}`}>Integração Google Tasks</h3>
                  <p className="text-xs text-slate-400 mt-0.5 font-sans">Gerencie tarefas, listas e organize o roadmap do seu aplicativo mobile na conta Google.</p>
                </div>
              </div>

              {/* Real vs Sim Mode Switch */}
              <div className="flex items-center gap-2 self-stretch md:self-auto">
                <span className="text-xs text-slate-400 font-mono">Modo:</span>
                <div className={`flex p-1 rounded-xl border ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-100 border-slate-200"}`}>
                  <button
                    type="button"
                    onClick={() => {
                      if (!keepUser) {
                        alert("Por favor, conecte com o Google antes.");
                        return;
                      }
                      setIsTasksSimulator(false);
                      loadGoogleTasks();
                    }}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                      !isTasksSimulator && keepUser
                        ? "bg-emerald-555 text-slate-950 font-bold"
                        : "text-slate-400 hover:text-slate-350"
                    }`}
                  >
                    Nuvem Real
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTasksSimulator(true)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                      isTasksSimulator
                        ? "bg-emerald-555 text-slate-950 font-bold"
                        : "text-slate-400 hover:text-slate-350"
                    }`}
                  >
                    Simulador
                  </button>
                </div>
              </div>
            </div>

            {/* Connection and Auth panel */}
            <div className={`p-6 rounded-3xl border shadow-sm transition-colors duration-300 ${
              isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/80"
            }`}>
              {!keepUser ? (
                <div className="text-center py-6 flex flex-col items-center justify-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-slate-950/40 flex items-center justify-center text-slate-400 animate-pulse border border-slate-800">
                    <Lock className="w-8 h-8 text-emerald-500" />
                  </div>
                  <div className="max-w-md">
                    <h4 className={`font-bold text-base ${isDarkMode ? "text-white" : "text-slate-900"}`}>Conectar com o Google Tasks</h4>
                    <p className="text-xs text-slate-400 mt-1">
                      Conecte sua conta do Google para visualizar, marcar como completas e organizar suas listas de tarefas de deploy diretamente do painel de controle.
                    </p>
                  </div>
                  
                  <button 
                    type="button"
                    onClick={handleKeepLogin}
                    disabled={isLoadingTasks}
                    className="cursor-pointer border border-[#dadce0] rounded-[20px] bg-white h-10 px-6 font-semibold select-none text-[#3c4043] flex items-center gap-3 shadow-sm hover:bg-[#f8f9fa] active:scale-95 transition-all text-sm font-sans"
                  >
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-5 h-5 block">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>{isLoadingTasks ? "Conectando..." : "Sign in with Google"}</span>
                  </button>

                  <div className="flex items-center gap-1 mt-2">
                    <button 
                      type="button"
                      onClick={() => setIsTasksSimulator(true)}
                      className="text-xs text-emerald-500 hover:underline font-bold cursor-pointer"
                    >
                      Ou prefere usar o Simulador Offline interativo? Clique aqui →
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div className="flex items-center gap-3">
                    {keepUser.photoURL ? (
                      <img src={keepUser.photoURL} alt={keepUser.displayName || "Perfil"} className="w-10 h-10 rounded-full border border-emerald-500/40" referrerPolicy="no-referrer" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-bold text-sm">
                        {keepUser.displayName?.charAt(0) || "U"}
                      </div>
                    )}
                    <div>
                      <h4 className={`font-bold text-sm ${isDarkMode ? "text-white" : "text-slate-900"}`}>{keepUser.displayName}</h4>
                      <p className="text-xs text-slate-400">{keepUser.email}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => loadGoogleTasks()}
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 cursor-pointer ${
                        isDarkMode ? "border-slate-800 hover:bg-slate-850 text-slate-300" : "border-slate-200 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingTasks ? "animate-spin" : ""}`} />
                      Recarregar
                    </button>
                    <button
                      type="button"
                      onClick={handleKeepLogout}
                      className="text-xs font-bold px-3 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sair da Conta
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Bento Grid layout when logged in or using simulator */}
            {(keepUser || isTasksSimulator) && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Side: Task Lists Management */}
                <div className={`p-5 rounded-3xl border flex flex-col gap-4 ${
                  isDarkMode ? "bg-slate-900/50 border-slate-800" : "bg-white border-slate-250/65"
                }`}>
                  <div className="border-b pb-2 flex justify-between items-center">
                    <span className={`text-xs font-mono uppercase tracking-wider font-extrabold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                      Listas de Tarefas
                    </span>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-500 font-bold px-2 py-0.5 rounded-full font-mono">
                      {(isTasksSimulator ? simulatedTaskLists.length : taskLists.length)} QTD
                    </span>
                  </div>

                  {/* List Selector buttons */}
                  <div className="flex flex-col gap-1.5 max-h-[220px] overflow-y-auto pr-1">
                    {(isTasksSimulator ? simulatedTaskLists : taskLists).map(list => {
                      const isSelected = activeTaskListId === list.id;
                      return (
                        <button
                          key={list.id}
                          type="button"
                          onClick={() => handleSelectTaskList(list.id)}
                          className={`w-full py-2.5 px-3.5 rounded-xl text-left text-xs font-bold cursor-pointer transition-all flex items-center gap-2 ${
                            isSelected
                              ? "bg-emerald-500 text-slate-950 font-black shadow-md border-transparent hover:bg-emerald-400"
                              : isDarkMode
                                ? "bg-slate-950/40 text-slate-400 border border-slate-850 hover:bg-slate-850/50 hover:text-slate-100"
                                : "bg-slate-50 text-slate-750 border border-slate-150 hover:bg-slate-100/70 hover:text-slate-900"
                          }`}
                        >
                          <ListTodo className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{list.title}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Create List Form */}
                  <form onSubmit={handleCreateTaskListAction} className="mt-2 pt-4 border-t border-dashed border-slate-800">
                    <label className={`text-[10px] font-mono tracking-wide font-extrabold block mb-1.5 uppercase ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                      Criar Nova Lista
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Nome da lista..."
                        value={newTaskListTitle}
                        onChange={e => setNewTaskListTitle(e.target.value)}
                        className={`flex-1 h-9 px-3 text-xs rounded-xl border font-semibold outline-none transition-all ${
                          isDarkMode 
                            ? "bg-slate-950/80 border-slate-800 text-white focus:border-emerald-500" 
                            : "bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-600 focus:bg-white"
                        }`}
                      />
                      <button
                        type="submit"
                        disabled={isCreatingTaskList || !newTaskListTitle.trim()}
                        className="w-9 h-9 items-center justify-center flex bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 rounded-xl transition-all cursor-pointer shadow-sm active:scale-95"
                      >
                        <Plus className="w-4 h-4 text-slate-955 font-black" />
                      </button>
                    </div>
                  </form>
                </div>

                {/* Right Side: Active Task List View */}
                <div className={`p-5 rounded-3xl border md:col-span-2 flex flex-col gap-4 ${
                  isDarkMode ? "bg-slate-900/50 border-slate-800" : "bg-white border-slate-250/65"
                }`}>
                  {/* Active List Title & Task Creation Form */}
                  <div className="flex flex-col gap-3">
                    <div className="flex justify-between items-start gap-4 pb-2 border-b">
                      <div>
                        <h4 className={`text-base font-extrabold ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                          {(isTasksSimulator ? simulatedTaskLists : taskLists).find(l => l.id === activeTaskListId)?.title || "Lista Selecionada"}
                        </h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Visualizando tarefas ativas neste roadmap.</p>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-slate-400 uppercase bg-slate-950/40 px-2.5 py-0.5 rounded-full border border-slate-850">
                        {isTasksSimulator ? "Simulador" : "Google Cloud"}
                      </span>
                    </div>

                    {/* New Task Creation Inline form */}
                    <form onSubmit={handleCreateTaskAction} className="flex flex-col gap-2 p-3.5 rounded-2xl border bg-slate-950/15 border-slate-800/45">
                      <div className="text-[10px] font-mono tracking-wide font-extrabold uppercase text-emerald-400">
                        + Nova Tarefa no Roadmap
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          placeholder="Título da tarefa..."
                          value={newTaskTitle}
                          onChange={e => setNewTaskTitle(e.target.value)}
                          required
                          className={`flex-1 h-9 px-3 text-xs rounded-xl border font-semibold outline-none transition-all ${
                            isDarkMode 
                              ? "bg-slate-950/80 border-slate-800 text-white focus:border-emerald-500" 
                              : "bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-600 focus:bg-white"
                          }`}
                        />
                        <input
                          type="text"
                          placeholder="Notas da tarefa..."
                          value={newTaskNotes}
                          onChange={e => setNewTaskNotes(e.target.value)}
                          className={`flex-1 h-9 px-3 text-xs rounded-xl border mt-1 sm:mt-0 font-semibold outline-none transition-all ${
                            isDarkMode 
                              ? "bg-slate-950/80 border-slate-800 text-white focus:border-emerald-500" 
                              : "bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-600 focus:bg-white"
                          }`}
                        />
                        <button
                          type="submit"
                          disabled={isCreatingTask || !newTaskTitle.trim()}
                          className="h-9 px-4 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center gap-1 hover:shadow-md cursor-pointer transition-all active:scale-95 shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5 text-slate-955" />
                          <span>Adicionar</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Tasks List */}
                  {isLoadingTasks ? (
                    <div className="py-12 text-center text-slate-400 flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="w-6 h-6 text-emerald-500 animate-spin" />
                      <p className="text-xs font-bold">Carregando tarefas em tempo real...</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 max-h-[350px] overflow-y-auto pr-1">
                      {(isTasksSimulator ? (simulatedTasks[activeTaskListId] || []) : tasks).map(task => {
                        const isCompleted = task.status === "completed";
                        return (
                          <div
                            key={task.id}
                            className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                              isCompleted
                                ? isDarkMode
                                  ? "bg-emerald-950/5 border-emerald-500/10 opacity-60"
                                  : "bg-emerald-50/10 border-emerald-300/30 opacity-70"
                                : isDarkMode
                                  ? "bg-slate-950/10 border-slate-850 hover:border-slate-800"
                                  : "bg-slate-50 border-slate-200/80 hover:border-slate-300"
                            }`}
                          >
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              {/* Custom Interactivly clickable status checkbox */}
                              <button
                                type="button"
                                onClick={() => handleToggleTaskStatusAction(task.id, task.status)}
                                className="mt-0.5 shrink-0 transition-transform active:scale-95 text-emerald-500 hover:text-emerald-400"
                              >
                                {isCompleted ? (
                                  <CheckSquare className="w-5 h-5 text-emerald-500 fill-emerald-500/10 cursor-pointer" />
                                ) : (
                                  <div className={`w-5 h-5 rounded-md border-2 transition-all cursor-pointer ${
                                    isDarkMode ? "border-slate-700 hover:border-emerald-500" : "border-slate-300 hover:border-emerald-600"
                                  }`} />
                                )}
                              </button>

                              <div className="min-w-0 flex-1">
                                <h5 className={`text-xs font-bold leading-normal break-words ${
                                  isCompleted 
                                    ? "line-through text-slate-500 font-semibold" 
                                    : isDarkMode ? "text-white" : "text-slate-900"
                                }`}>
                                  {task.title}
                                </h5>
                                {task.notes && (
                                  <p className="text-[10px] text-slate-400 mt-1 leading-relaxed break-words">
                                    {task.notes}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Delete Button */}
                            <button
                              type="button"
                              onClick={() => handleDeleteTaskAction(task.id)}
                              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 hover:text-red-500 transition-all opacity-70 hover:opacity-100 cursor-pointer"
                              title="Deletar tarefa"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}

                      {(isTasksSimulator ? (simulatedTasks[activeTaskListId] || []) : tasks).length === 0 && (
                        <div className={`p-8 text-center rounded-2xl border flex flex-col items-center justify-center gap-2 ${
                          isDarkMode ? "bg-slate-950/40 border-slate-800" : "bg-slate-50 border-slate-150"
                        }`}>
                          <CheckSquare className="w-8 h-8 text-slate-650 shrink-0" />
                          <div>
                            <p className="font-bold text-xs text-slate-400">Sem tarefas ativas</p>
                            <p className="text-[10px] text-slate-550 mt-0.5">Tudo em ordem ou crie uma nova tarefa acima para começar.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. RELATÓRIO EXTRA DA INTELIGÊNCIA ARTIFICIAL */}
        {activeSidebarPage === "avancado" && aiReport && (
          <section className={`rounded-3xl p-4 md:p-5.5 border shadow-sm mt-4 flex flex-col gap-4 transition-colors duration-300 ${
            isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60"
          }`}>
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                <Sparkles className="w-5 h-5 text-blue-600 fill-blue-600/10" />
              </div>
              <div>
                <h3 className={`font-bold text-base md:text-lg ${isDarkMode ? "text-white" : "text-slate-900"}`}>Relatório de Compatibilidade</h3>
                <p className={`text-xs mt-0.5 ${isDarkMode ? "text-slate-400" : "text-slate-400"}`}>Visão do engenheiro e recomendações da nossa IA.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 leading-relaxed text-sm">
              <div className={`p-4 md:p-5 rounded-2xl border transition-colors duration-300 ${
                isDarkMode ? "bg-slate-950/70 border-slate-805 text-slate-300" : "bg-slate-50 border-slate-100 text-slate-700"
              }`}>
                <div className="prose prose-slate max-w-none text-xs flex flex-col gap-2">
                  <MarkdownRenderer content={aiReport} />
                </div>
              </div>

              {/* Scripts Bridges tabbed selection */}
              <div className="flex flex-col gap-4">
                <div className={`p-4 md:p-5 rounded-2xl border flex-1 flex flex-col gap-3 transition-colors duration-300 ${
                  isDarkMode ? "bg-slate-950 border-slate-805" : "bg-slate-50 border-slate-100"
                }`}>
                  <div className={`flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b pb-3 transition-colors ${
                    isDarkMode ? "border-slate-800" : "border-slate-200/60"
                  }`}>
                    <h4 className={`font-bold text-xs flex items-center gap-2 transition-colors ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                      <FileCode className="w-4 h-4 text-blue-600" />
                      Ponte Javascript Recomendada
                    </h4>
                    <div className={`flex gap-1.5 p-1 rounded-xl transition-colors ${isDarkMode ? "bg-slate-900" : "bg-slate-200/60"}`}>
                      <button
                        type="button"
                        onClick={() => setActiveSnippetsTab("onesignal")}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${activeSnippetsTab === "onesignal" ? (isDarkMode ? "bg-slate-800 text-white shadow" : "bg-white text-slate-900 shadow") : "text-slate-550"}`}
                      >
                        Script OneSignal
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSnippetsTab("firebase")}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${activeSnippetsTab === "firebase" ? (isDarkMode ? "bg-slate-800 text-white shadow" : "bg-white text-slate-900 shadow") : "text-slate-550"}`}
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

        {/* Cabeçalho do Dashboard (Movido para o Final) */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mt-6 pt-6 border-t border-slate-200/40 dark:border-slate-800">
          <div>
            <h1 className={`text-2xl md:text-3xl font-bold tracking-tight transition-colors duration-300 ${isDarkMode ? "text-white" : "text-slate-900"} font-display`}>Converter Web App</h1>
            <p className={`mt-1 text-xs md:text-sm transition-colors duration-300 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Transforme qualquer URL em um aplicativo Android nativo em segundos.</p>
          </div>
          
          <div className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl border shadow-sm transition-colors duration-300 ${
            isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/60"
          }`}>
            <div className="text-right">
              <div className={`text-[10px] md:text-xs font-semibold ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>Status do Servidor</div>
              <div className="text-xs text-emerald-500 font-bold flex items-center justify-end gap-1.5 mt-0.5">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                Operacional
              </div>
            </div>
          </div>
        </header>

        {/* Top Navigation Switcher Bar / Tabs (Movido para o Final) */}
        <div className={`p-1 rounded-2xl border flex flex-col sm:flex-row items-stretch sm:items-center gap-1 w-full max-w-2xl shadow-sm transition-all duration-300 ${
          isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200/65"
        }`}>
          <button
            type="button"
            onClick={() => setActiveSidebarPage("projeto")}
            className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSidebarPage === "projeto"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                : (isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-650 hover:text-slate-900 hover:bg-slate-50")
            }`}
          >
            <Smartphone className="w-4 h-4 shrink-0" />
            <span>Passo 1: Conversor & Design (Principal)</span>
          </button>
          
          <button
            type="button"
            onClick={() => setActiveSidebarPage("avancado")}
            className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSidebarPage === "avancado"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/20"
                : (isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-650 hover:text-slate-900 hover:bg-slate-50")
            }`}
          >
            <Bell className="w-4 h-4 shrink-0" />
            <span>Passo 2: Recursos Avançados & Push</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSidebarPage("historico")}
            className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSidebarPage === "historico"
                ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                : (isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-650 hover:text-slate-900 hover:bg-slate-50")
            }`}
          >
            <History className="w-4 h-4 shrink-0" />
            <span>Passo 3: APK ou Sincronização</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSidebarPage("keep")}
            className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSidebarPage === "keep"
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : (isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-650 hover:text-slate-900 hover:bg-slate-50")
            }`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>Google Keep Notas</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSidebarPage("tasks")}
            className={`flex-1 py-2.5 px-4 text-xs font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeSidebarPage === "tasks"
                ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                : (isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-650 hover:text-slate-900 hover:bg-slate-50")
            }`}
          >
            <ListTodo className="w-4 h-4 shrink-0" />
            <span>Google Tasks</span>
          </button>
        </div>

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

        {/* 5. MODAL DE COMPILAÇÃO CONSOLE LOG EM TEMPO REAL */}
        {isCompilingAPK && (
          <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col p-6 text-slate-100"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />
                  <span className="font-bold text-sm tracking-wide text-white uppercase font-sans">Compilador Isu Android Cloud</span>
                </div>
                <div className="text-xs font-mono font-bold text-blue-400">
                  {compilationProgress}%
                </div>
              </div>

              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mb-6">
                <div className="h-full bg-blue-500 rounded-full transition-all duration-300" style={{ width: `${compilationProgress}%`, backgroundColor: "#3b82f6" }} />
              </div>

              <div className="bg-slate-950 border border-slate-850 px-4 py-3 rounded-2xl min-h-[250px] max-h-[300px] overflow-y-auto font-mono text-xs text-blue-400/90 leading-relaxed flex flex-col gap-1.5 scrollbar">
                {buildLogs.map((log, index) => (
                  <div key={index} className="animate-fade-in whitespace-pre-wrap select-text">
                    <span className="text-slate-500 select-none mr-2">[{index + 1}]</span>
                    {log}
                  </div>
                ))}
                <div className="h-2" />
              </div>

              <div className="mt-4 text-center text-[11px] text-slate-500 font-medium">
                Aguarde alguns segundos. Estamos empacotando os assets, criptografando as classes nativas e gerando seu arquivo APK instalador assinado.
              </div>
            </motion.div>
          </div>
        )}

        {/* 6. MODAL DE SUCESSO DO APK INSTALADOR EXECUTÁVEL */}
        {showApkSuccessModal && (
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-[2rem] w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-800"
            >
              <div className="h-2 w-full bg-emerald-500" />

              <div className="p-6 md:p-8 flex flex-col gap-5 overflow-y-auto">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-display font-extrabold text-xl text-slate-950">Aplicativo APK Compilado! 🎉</h3>
                    <p className="text-[11px] text-slate-500 font-medium mt-0.5">O seu instalador Android executável (.apk) está totalmente assinado e pronto para instalar.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center p-5 bg-slate-50 rounded-2xl border border-slate-200">
                  <div className="md:col-span-5 flex flex-col items-center justify-center gap-2">
                    <div className="p-2.5 bg-white border border-slate-200 rounded-xl shadow-inner relative flex items-center justify-center overflow-hidden">
                      <img 
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(window.location.origin + downloadApkUrl)}`} 
                        alt="QR Code de Download" 
                        className="w-32 h-32"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">Escaneie para Download</span>
                  </div>

                  <div className="md:col-span-7 flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] font-mono font-bold text-blue-600 uppercase">Sincronização Ativa & Real (Não é Simulação!)</span>
                      <div className="flex items-center gap-2.5 mt-0.5">
                        <div className="px-3.5 py-1.5 bg-blue-600 text-white font-mono font-extrabold text-sm.5 rounded-xl border border-blue-700 shadow shadow-blue-500/20 select-all tracking-wider shrink-0">
                          {pairingCode}
                        </div>
                        <p className="text-[10.5px] text-slate-600 leading-snug">
                          <strong>Este código de 6 dígitos funciona de verdade!</strong> Insira-o no App instalado em seu telefone para sincronizar na hora sua URL (<code className="text-blue-600 font-mono text-[9px] px-1 bg-blue-50 rounded">{url}</code>) e identidade visual configuradas!
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-slate-200/80 my-0.5" />

                    <div className="flex flex-col gap-1 text-[11.5px] text-slate-600 leading-normal">
                      <p className="font-bold text-slate-850">Como Instalar e Rodar no Celular:</p>
                      <ul className="list-decimal pl-4 flex flex-col gap-1 font-medium text-slate-500">
                        <li>Clique no botão verde abaixo ou leia o QR Code correspondente.</li>
                        <li>Baixe e instale o instalador <code className="bg-white border text-blue-600 font-mono text-[9px] px-1 py-0.5 rounded">{appName.toLowerCase().replace(/[^a-z0-9]/g, "_")}.apk</code>.</li>
                        <li>No prompt de instalação do Android, selecione "Instalar mesmo assim" para homologar o teste.</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3.5 w-full">
                  <div className="flex flex-col sm:flex-row items-stretch gap-3 w-full">
                    {buildServerStatus.loading ? (
                      <div className="w-full sm:flex-1 py-3.5 px-6 bg-slate-500/10 text-slate-400 font-bold rounded-2xl text-center text-xs flex items-center justify-center gap-2 select-none border border-slate-200/50">
                        <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" />
                        <span>Verificando Integridade do Servidor...</span>
                      </div>
                    ) : !buildServerStatus.available ? (
                      <div className="w-full sm:flex-1 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl flex flex-col gap-3 text-left">
                        <div className="flex items-start gap-3">
                          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                          <div className="flex flex-col gap-0.5">
                            <span className="font-extrabold text-[11px] text-rose-500 uppercase tracking-wider font-mono">Servidor de Compilação Indisponível</span>
                            <p className="text-[10.5px] leading-relaxed text-slate-600">
                              {buildServerStatus.message || "O compilador remoto está temporariamente offline. O download está indisponível para evitar links quebrados."}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={checkBuildServerStatus}
                            className="py-1.5 px-3.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-[9.5px] uppercase tracking-wider flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer border border-rose-705"
                          >
                            <RefreshCw className="w-3 h-3 text-white" />
                            Verificar Novamente
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full sm:flex-1 flex flex-col gap-1">
                        <a
                          href={downloadApkUrl}
                          download
                          className="w-full py-3.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-center active:scale-95 transition-all text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-250/30 uppercase tracking-wide cursor-pointer font-sans border border-emerald-700"
                        >
                          <Download className="w-4 h-4 text-white" />
                          <span>Baixar APK Instalador Nativo (.apk)</span>
                        </a>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setShowApkSuccessModal(false)}
                      className="w-full sm:w-auto py-3.5 px-6 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 font-bold rounded-2xl text-xs active:scale-95 transition-all select-none cursor-pointer uppercase font-sans"
                    >
                      Fechar
                    </button>
                  </div>
                  {buildServerStatus.available && !buildServerStatus.loading && (
                    <span className="text-[9.5px] font-mono font-bold text-emerald-500 text-left flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block shrink-0 animate-pulse" />
                      Status do Servidor: Integridade do Instalador Verificada & Online
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* 7. MODAL DO ASSISTENTE DE PUBLICAÇÃO NA PLAY STORE */}
        {showPlayStoreModal && (
          <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`border rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col shadow-2xl relative overflow-hidden transition-colors duration-300 ${isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-205 text-slate-800"}`}
            >
              {/* Barra superior com cores vibrantes */}
              <div className="h-1.5 w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500" />

              {/* Header do Modal */}
              <div className={`p-5 md:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b transition-colors duration-300 ${isDarkMode ? "border-slate-800" : "border-slate-100"}`}>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-blue-50 text-blue-600 rounded-2xl shrink-0 dark:bg-blue-950/40 dark:text-blue-400">
                    <Store className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className={`font-display font-extrabold text-lg md:text-xl ${isDarkMode ? "text-white" : "text-slate-950"}`}>
                      Assistente de Publicação Google Play Store
                    </h3>
                    <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                      Tudo o que você precisa para publicar <strong className="text-blue-500">{appName}</strong> na maior loja de apps do mundo!
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPlayStoreModal(false)}
                  className={`py-1.5 px-3.5 rounded-xl text-xs font-bold transition cursor-pointer select-none ${isDarkMode ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-750" : "bg-slate-50 hover:bg-slate-100 text-slate-650 border border-slate-200"}`}
                >
                  Fechar
                </button>
              </div>

              {/* Abas internas do Assistente */}
              <div className={`flex border-b text-xs transition-colors duration-300 ${isDarkMode ? "bg-slate-950/45 border-slate-850" : "bg-slate-50/70 border-slate-150"}`}>
                <button
                  type="button"
                  onClick={() => setActiveStoreTab("checklist")}
                  className={`flex-1 py-3 px-4 font-bold border-b-2 transition ${activeStoreTab === "checklist" ? "border-blue-600 text-blue-600 dark:text-blue-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
                >
                  1. Checklist de Lançamento
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStoreTab("metadata")}
                  className={`flex-1 py-3 px-4 font-bold border-b-2 transition ${activeStoreTab === "metadata" ? "border-blue-600 text-blue-600 dark:text-blue-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
                >
                  2. Metadados Otimizados (SEO)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStoreTab("privacy")}
                  className={`flex-1 py-3 px-4 font-bold border-b-2 transition ${activeStoreTab === "privacy" ? "border-blue-600 text-blue-600 dark:text-blue-400" : "border-transparent text-slate-400 hover:text-slate-200"}`}
                >
                  3. Política de Privacidade
                </button>
              </div>

              {/* Conteúdo das Abas */}
              <div className="flex-1 overflow-y-auto p-5 md:p-6 flex flex-col gap-5 min-h-[350px]">
                {activeStoreTab === "checklist" && (
                  <div className="flex flex-col gap-4 animate-fade-in text-xs md:text-sm">
                    <p className={`leading-relaxed font-medium ${isDarkMode ? "text-slate-300" : "text-slate-650"}`}>
                      Siga o checklist de tarefas oficiais para publicar seu app na Play Store com segurança. A Google exige estas etapas para conceder aprovação:
                    </p>

                    <div className="flex flex-col gap-2.5">
                      {/* Item 1 */}
                      <div className={`flex gap-3 items-start p-3.5 rounded-2xl border transition-colors ${isDarkMode ? "bg-slate-950/30 border-slate-850" : "bg-slate-50/50 border-slate-100"}`}>
                        <input type="checkbox" defaultChecked className="mt-1 accent-blue-600 h-4.5 w-4.5 rounded cursor-pointer shrink-0" />
                        <div className="flex flex-col gap-0.5">
                          <h4 className={`font-bold ${isDarkMode ? "text-slate-200" : "text-slate-850"}`}>Gerar o Arquivo do Aplicativo (AAB ou APK)</h4>
                          <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                            <strong>Requisito Concluído!</strong> Você já possui o instalador oficial gerado em nosso cloud compiler. Nota: O arquivo <code className="bg-blue-50 dark:bg-blue-950/30 text-blue-500 px-1 rounded">.apk</code> serve para testes locais imediatos e envio a canais de teste interno. Ao lançar na Play Store oficial na trilha de produção, a Google exige o formato <code className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-500 px-1 rounded">.aab (Android App Bundle)</code>, gerado automaticamente no ZIP do código-fonte baixado no Passo 1!
                          </p>
                        </div>
                      </div>

                      {/* Item 2 */}
                      <div className={`flex gap-3 items-start p-3.5 rounded-2xl border transition-colors ${isDarkMode ? "bg-slate-950/30 border-slate-850" : "bg-slate-50/50 border-slate-100"}`}>
                        <input type="checkbox" className="mt-1 accent-blue-600 h-4.5 w-4.5 rounded cursor-pointer shrink-0" />
                        <div className="flex flex-col gap-0.5">
                          <h4 className={`font-bold ${isDarkMode ? "text-slate-200" : "text-slate-850"}`}>Conta de Desenvolvedor da Google Play</h4>
                          <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                            Cadastre-se no <a href="https://play.google.com/console/signup" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline inline-flex items-center gap-1">Google Play Console<ExternalLink className="w-3 h-3" /></a>. Há uma taxa única de US$ 25 exigida pela Google. Se você estiver operando em conta pessoal, a Google exigirá uma trilha de testes fechados com pelo menos 20 pessoas por 14 dias antes de lançar em modo público.
                          </p>
                        </div>
                      </div>

                      {/* Item 3 */}
                      <div className={`flex gap-3 items-start p-3.5 rounded-2xl border transition-colors ${isDarkMode ? "bg-slate-950/30 border-slate-850" : "bg-slate-50/50 border-slate-100"}`}>
                        <input type="checkbox" className="mt-1 accent-blue-600 h-4.5 w-4.5 rounded cursor-pointer shrink-0" />
                        <div className="flex flex-col gap-0.5">
                          <h4 className={`font-bold ${isDarkMode ? "text-slate-200" : "text-slate-850"}`}>Metadados e Otimizações de Conteúdo</h4>
                          <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                            Insira o nome do app, ícone oficial Android (512x512px), imagem de destaque para a loja (1024x500px) e pelo menos 2 capturas de tela (prints) nos formatos horizontais ou verticais para telefone. Utilize os textos de SEO otimizados na segunda aba deste assistente!
                          </p>
                        </div>
                      </div>

                      {/* Item 4 */}
                      <div className={`flex gap-3 items-start p-3.5 rounded-2xl border transition-colors ${isDarkMode ? "bg-slate-950/30 border-slate-850" : "bg-slate-50/50 border-slate-100"}`}>
                        <input type="checkbox" className="mt-1 accent-blue-600 h-4.5 w-4.5 rounded cursor-pointer shrink-0" />
                        <div className="flex flex-col gap-0.5">
                          <h4 className={`font-bold ${isDarkMode ? "text-slate-200" : "text-slate-850"}`}>Declaração e Classificação Content / WebView</h4>
                          <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                            No Console, preencha o questionário sobre classificação livre e garanta que você declarará ser o proprietário do domínio da Web e que o Web App é focado para dar acesso a esse domínio. Você precisará responder que seu app não contém material prejudicial e obedece as políticas locais da Google.
                          </p>
                        </div>
                      </div>

                      {/* Item 5 */}
                      <div className={`flex gap-3 items-start p-3.5 rounded-2xl border transition-colors ${isDarkMode ? "bg-slate-950/30 border-slate-850" : "bg-slate-50/50 border-slate-100"}`}>
                        <input type="checkbox" className="mt-1 accent-blue-600 h-4.5 w-4.5 rounded cursor-pointer shrink-0" />
                        <div className="flex flex-col gap-0.5">
                          <h4 className={`font-bold ${isDarkMode ? "text-slate-200" : "text-slate-850"}`}>Cadastro de Política de Privacidade Oficial</h4>
                          <p className={`text-[11px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                            Etapa obrigatória e eliminatória para aceitar no Google Play Console. Use a nossa aba de <strong>Política de Privacidade</strong> para gerar e exportar um texto jurídico perfeitamente formatado para aprovação de WebViews!
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeStoreTab === "metadata" && (
                  <div className="flex flex-col gap-4 animate-fade-in text-xs md:text-sm">
                    <p className={`leading-relaxed font-medium ${isDarkMode ? "text-slate-300" : "text-slate-650"}`}>
                      Nossa Inteligência Artificial moldou textos otimizados para maximizar os downloads e as descobertas orgânicas de busca no Google Play. Use-os na listagem oficial da loja:
                    </p>

                    <div className="flex flex-col gap-4">
                      {/* Campo 1 */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-[11px] uppercase tracking-wider text-blue-500">Nome Oficial do App (Máx. 30 caracteres)</span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(appName);
                              setCopiedText("title");
                              setTimeout(() => setCopiedText(null), 2000);
                            }}
                            className="text-[10px] text-blue-500 hover:underline font-bold flex items-center gap-1 shrink-0"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            {copiedText === "title" ? "Copiado!" : "Copiar"}
                          </button>
                        </div>
                        <input
                          type="text"
                          readOnly
                          value={appName}
                          className={`w-full px-3 py-2 rounded-xl border font-mono text-[11.5px] outline-none ${isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                        />
                      </div>

                      {/* Campo 2 */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-[11px] uppercase tracking-wider text-blue-500">Descrição Curta (Máx. 80 caracteres)</span>
                          <button
                            type="button"
                            onClick={() => {
                              const shortDesc = `Acesse a versão nativa definitiva de ${appName} direto no seu celular Android.`;
                              navigator.clipboard.writeText(shortDesc);
                              setCopiedText("short");
                              setTimeout(() => setCopiedText(null), 2000);
                            }}
                            className="text-[10px] text-blue-500 hover:underline font-bold flex items-center gap-1 shrink-0"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            {copiedText === "short" ? "Copiado!" : "Copiar"}
                          </button>
                        </div>
                        <input
                          type="text"
                          readOnly
                          value={`Acesse a versão nativa definitiva de ${appName} direto no seu celular Android.`}
                          className={`w-full px-3 py-2 rounded-xl border font-mono text-[11.5px] outline-none ${isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                        />
                      </div>

                      {/* Campo 3 */}
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-[11px] uppercase tracking-wider text-blue-500">Descrição Longa (SEO Completo)</span>
                          <button
                            type="button"
                            onClick={() => {
                              const longDesc = `Apresentamos o aplicativo oficial Android da plataforma ${appName}, especialmente desenhado para entregar a melhor qualidade de navegação móvel e carregamento inteligente!\n\nAgora você pode ter acesso a todos os recursos da web com o máximo de aceleração gráfica e facilidade ao alcance de um toque.\n\nRecursos Notáveis:\n- Carregamento instantâneo do motor de aceleração.\n- Modo noturno de leitura inteligente de alta proteção visual.\n- Layout nativo fluido que se ajusta ao tamanho físico da tela.\n- Sincronização em tempo real de informações.\n- Suporte para carregamento rápido offline inteligente.\n\nBaixe o aplicativo para começar e usufruir da experiência completa de ${appName} direto em seu aparelho!`;
                              navigator.clipboard.writeText(longDesc);
                              setCopiedText("long");
                              setTimeout(() => setCopiedText(null), 2000);
                            }}
                            className="text-[10px] text-blue-500 hover:underline font-bold flex items-center gap-1 shrink-0"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            {copiedText === "long" ? "Copiado!" : "Copiar"}
                          </button>
                        </div>
                        <textarea
                          readOnly
                          rows={6}
                          scroll-y="true"
                          value={`Apresentamos o aplicativo oficial Android da plataforma ${appName}, especialmente desenhado para entregar a melhor qualidade de navegação móvel e carregamento inteligente!\n\nAgora você pode ter acesso a todos os recursos da web com o máximo de aceleração gráfica e facilidade ao alcance de um toque.\n\nRecursos Notáveis:\n- Carregamento instantâneo do motor de aceleração.\n- Modo noturno de leitura inteligente de alta proteção visual.\n- Layout nativo fluido que se ajusta ao tamanho físico da tela.\n- Sincronização em tempo real de informações.\n- Suporte para carregamento rápido offline inteligente.\n\nBaixe o aplicativo para começar e usufruir da experiência completa de ${appName} direto em seu aparelho!`}
                          className={`w-full px-3 py-2.5 rounded-xl border font-mono text-[11px] leading-relaxed outline-none resize-none ${isDarkMode ? "bg-slate-950 border-slate-800 text-slate-350" : "bg-slate-50 border-slate-200 text-slate-650"}`}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {activeStoreTab === "privacy" && (
                  <div className="flex flex-col gap-4 animate-fade-in text-xs md:text-sm w-full">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className={`leading-relaxed font-semibold ${isDarkMode ? "text-slate-300" : "text-slate-650"}`}>
                        Política de Privacidade Gerada Dinamicamente para o App {appName}:
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const privacyContent = `POLÍTICA DE PRIVACIDADE DO APLICATIVO: ${appName.toUpperCase()}\n\nEste documento regula e esclarece as diretrizes de tratamento de dados sob as quais o aplicativo móvel "${appName}" opera no ecossistema Android.\n\n1. SEGURANÇA E ACESSO DE DADOS\nO Aplicativo "${appName}" opera como um invólucro do Web App localizado em ${url}.\n- Não coletamos dados de identificação pessoal de forma independente na estrutura de invólucro nativa do Android.\n- Todo acesso a informações é submetido aos termos de privacidade padrão já praticados em nosso site da Web oficial: ${url}.\n\n2. ACESSOS DE SENSOR DE NAVEGAÇÃO E TECNOLOGIA\nPara viabilizar uma experiência fluida de visualização:\n- Podemos requerer acesso à conectividade de rede para estabelecer solicitações via protocolo HTTPS seguro ao site original.\n- O aplicativo não acessa de maneira unilateral microfones, câmeras, cartões de memória externos ou agenda do usuário sem prévia, explícita e irrevogável autorização direta da plataforma do sistema operacional.\n\n3. NOTIFICAÇÕES E SERVIÇOS DE PUSH\nCaso o aplicativo possua o envio ativo de notificações instantâneas, estas são regidas pelos termos de envio do OneSignal ou Firebase Cloud Messaging. Nenhum dado do aparelho sensível é transmitido a terceiros além do token único identificador para faturamento de envio da notificação de texto.\n\n4. CONTATO E TRANSPARÊNCIA\nPara esclarecer quaisquer questões ou requerer exclusão imediata de canais de notificação, por favor, entre em contato através das redes corporativas ou diretamente pelo nosso domínio principal: ${url}.`;
                          navigator.clipboard.writeText(privacyContent);
                          setCopiedText("privacy");
                          setTimeout(() => setCopiedText(null), 2000);
                        }}
                        className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-[10px] active:scale-95 transition flex items-center justify-center gap-1.5 uppercase cursor-pointer self-start shrink-0"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {copiedText === "privacy" ? "Copiada juridicamente!" : "Copiar Política Completa"}
                      </button>
                    </div>

                    <div className={`p-4 rounded-2xl border font-mono text-[10h.5px] leading-relaxed max-h-[220px] overflow-y-auto select-all shadow-inner ${isDarkMode ? "bg-slate-950 border-slate-800 text-slate-350" : "bg-slate-50 border-slate-205 text-slate-600"}`}>
                      <h4 className="font-extrabold text-xs mb-3 text-blue-500 uppercase">POLÍTICA DE PRIVACIDADE OFICIAL PARA MOBILE</h4>
                      <p className="mb-2.5 font-medium">Este documento regula e esclarece as diretrizes de tratamento de dados sob as quais o aplicativo móvel <strong>"{appName}"</strong> opera no ecossistema Android.</p>
                      
                      <p className="font-extrabold mb-1.5 text-slate-900 dark:text-white">1. SEGURANÇA E ACESSO DE DADOS</p>
                      <p className="mb-2.5">O Aplicativo <strong>"{appName}"</strong> opera como um invólucro do Web App localizado em <code className="text-blue-500 px-1 bg-white border dark:bg-slate-900 dark:border-slate-800 rounded">{url}</code>. Não coletamos dados de identificação pessoal de forma independente na estrutura de invólucro nativa do Android. Todo acesso a informações é submetido aos termos de privacidade padrão já praticados em nosso site da Web oficial: {url}.</p>
                      
                      <p className="font-extrabold mb-1.5 text-slate-900 dark:text-white">2. ACESSOS DE SENSOR DE NAVEGAÇÃO E TECNOLOGIA</p>
                      <p className="mb-2.5">Para viabilizar uma experiência fluida de visualização, exigimos permissão de acesso à rede para estabelecer solicitações via protocolo HTTPS seguro ao site original. O aplicativo não acessa de maneira unilateral microfones, câmeras ou agenda do usuário sem prévia autorização.</p>

                      <p className="font-extrabold mb-1.5 text-slate-900 dark:text-white">3. NOTIFICAÇÕES E SERVIÇOS DE PUSH</p>
                      <p className="mb-2.5">Caso o aplicativo possua o envio ativo de notificações instantâneas, estas são regidas pelos termos de envio do OneSignal ou Firebase Cloud Messaging. Nenhum dado do aparelho sensível é transmitido a terceiros além do token único identificador.</p>

                      <p className="font-extrabold mb-1.5 text-slate-900 dark:text-white">4. CONTATO E TRADUÇÃO</p>
                      <p className="mb-2">Para esclarecer questões ou requerer tratamento de canais de notificação, contate-nos em {url}.</p>
                    </div>

                    <p className={`text-[11px] leading-snug font-medium border-l-4 border-amber-500 pl-3 py-1 bg-amber-500/5 ${isDarkMode ? "text-amber-400" : "text-amber-700"}`}>
                      <strong>Dica de Publicação:</strong> Crie um arquivo no seu servidor chamado <code className="bg-white border rounded px-1 py-0.5 font-mono text-[10px]/none">politica_privacidade.html</code> e copie este conteúdo lá. Coloque o link público desse arquivo no campo "Política de Privacidade" do Google Play Console para garantir aprovação instantânea!
                    </p>
                  </div>
                )}
              </div>

              {/* Footer do Modal */}
              <div className={`p-4 md:p-5 flex flex-col sm:flex-row justify-between items-center gap-3 border-t transition-colors duration-300 ${isDarkMode ? "border-slate-800 bg-slate-950/20" : "border-slate-100 bg-slate-50/50"}`}>
                <div className="flex items-center gap-1.5 text-[10.5px] text-slate-400 font-medium">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Gerando materiais em conformidade com as diretrizes do Android 2026.</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPlayStoreModal(false)}
                  className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs active:scale-95 shadow transition cursor-pointer self-stretch sm:self-auto text-center"
                >
                  Concluir e Ir para o Console
                </button>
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
