import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  ShieldAlert,
  Terminal as TerminalIcon, 
  Network, 
  BookOpen, 
  Cpu, 
  User, 
  Search, 
  AlertTriangle, 
  ChevronRight, 
  Send,
  Wifi,
  Activity,
  Lock,
  Menu,
  X,
  RefreshCw,
  Info,
  CheckCircle2,
  Zap,
  Code,
  FileText,
  Play,
  Trophy,
  LogOut,
  LogIn,
  LayoutDashboard
} from 'lucide-react';
import Markdown from 'react-markdown';
import { cn } from './lib/utils';
import { View, Device, SyllabusLevel, LabModule, TerminalLine, Package, LabTask, StudyMaterial } from './types';
import { MOCK_DEVICES, SYLLABUS_LEVELS, STUDY_MATERIALS, INITIAL_FILES } from './constants';
import { getCyberMentorResponse } from './services/geminiService';
import { auth, db, signInWithGoogle, logout } from './firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  collection, 
  query, 
  where,
  orderBy, 
  limit,
  Timestamp,
  serverTimestamp,
  increment,
  arrayUnion
} from 'firebase/firestore';

// --- Error Handling ---

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 bg-cyber-bg flex flex-col items-center justify-center p-6 z-[200]">
          <div className="absolute inset-0 grid-bg opacity-10" />
          <div className="w-20 h-20 rounded-2xl border-2 border-cyber-danger flex items-center justify-center mb-6 cyber-glow-danger">
            <ShieldAlert size={40} className="text-cyber-danger" />
          </div>
          <h1 className="text-xl font-mono font-bold text-white mb-2">KERNEL_PANIC</h1>
          <p className="text-xs text-gray-500 font-mono uppercase tracking-widest mb-6 text-center">A critical system error has occurred</p>
          <div className="cyber-glass p-4 rounded-xl w-full max-w-md mb-8 overflow-hidden">
            <p className="text-[10px] font-mono text-cyber-danger break-all">
              {this.state.error?.message || "Unknown Error"}
            </p>
          </div>
          <div className="flex flex-col gap-3 w-full max-w-md">
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-cyber-primary text-black font-bold rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.4)]"
            >
              REBOOT SYSTEM
            </button>
            <button 
              onClick={() => {
                localStorage.clear();
                sessionStorage.clear();
                window.location.reload();
              }}
              className="w-full py-4 bg-white/5 border border-white/10 text-white font-bold rounded-xl"
            >
              CLEAR CACHE & REBOOT
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// --- Components ---

const LoginView = ({ onGuest }: { onGuest: () => void }) => {
  return (
    <div className="fixed inset-0 bg-cyber-bg flex flex-col items-center justify-center z-[100] px-6">
      <div className="absolute inset-0 grid-bg opacity-10" />
      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-md cyber-glass p-8 rounded-3xl space-y-8 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyber-primary to-transparent" />
        
        <div className="text-center space-y-4">
          <div className="w-20 h-20 rounded-2xl border-2 border-cyber-primary mx-auto flex items-center justify-center cyber-glow bg-cyber-primary/5">
            <Shield size={40} className="text-cyber-primary" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-mono font-bold text-white tracking-widest">CYBERDECK X</h1>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-[0.3em]">Secure Access Protocol</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-4 bg-cyber-primary/5 border border-cyber-primary/20 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-cyber-primary">
              <Info size={14} />
              <span className="text-[10px] font-mono uppercase font-bold">System Briefing</span>
            </div>
            <p className="text-[10px] text-gray-400 leading-relaxed font-mono">
              Welcome to the next generation of cybersecurity training. Sign in to access your virtual lab environment, track your progress, and compete on the global leaderboard.
            </p>
          </div>

          <div className="space-y-3">
            <button 
              onClick={signInWithGoogle}
              className="w-full py-4 bg-cyber-primary text-black font-bold rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.4)] flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <LogIn size={20} />
              <span>INITIALIZE GOOGLE_AUTH</span>
            </button>

            <button 
              onClick={onGuest}
              className="w-full py-4 bg-white/5 border border-white/10 text-white font-bold rounded-xl flex items-center justify-center gap-3 hover:bg-white/10 transition-all"
            >
              <User size={20} />
              <span>ENTER AS GUEST</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-4 text-[8px] font-mono text-gray-600 uppercase tracking-widest">
            <div className="h-px flex-1 bg-gray-800" />
            <span>Encrypted Connection</span>
            <div className="h-px flex-1 bg-gray-800" />
          </div>
        </div>

        <div className="text-center">
          <p className="text-[8px] font-mono text-gray-700 uppercase">Authorized Personnel Only</p>
        </div>
      </motion.div>
    </div>
  );
};

const Navbar = ({ activeView, setView }: { activeView: View, setView: (v: View) => void }) => {
  const navItems = [
    { id: 'home', icon: Cpu, label: 'Core' },
    { id: 'network', icon: Network, label: 'Scan' },
    { id: 'terminal', icon: TerminalIcon, label: 'Term' },
    { id: 'labs', icon: BookOpen, label: 'Labs' },
    { id: 'profile', icon: Trophy, label: 'Rank' },
    { id: 'mentor', icon: Shield, label: 'AI' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-20 cyber-glass border-t border-cyber-primary/20 flex items-center justify-around px-4 z-50">
      {navItems.map((item) => (
        <button
          key={item.id}
          onClick={() => setView(item.id as View)}
          className={cn(
            "flex flex-col items-center justify-center gap-1 transition-all duration-300",
            activeView === item.id ? "text-cyber-primary scale-110" : "text-gray-500 hover:text-gray-300"
          )}
        >
          <item.icon size={24} className={activeView === item.id ? "drop-shadow-[0_0_8px_rgba(168,85,247,0.8)]" : ""} />
          <span className="text-[10px] font-mono uppercase tracking-widest">{item.label}</span>
          {activeView === item.id && (
            <motion.div 
              layoutId="nav-indicator"
              className="absolute -top-1 w-8 h-0.5 bg-cyber-primary shadow-[0_0_10px_#a855f7]"
            />
          )}
        </button>
      ))}
    </nav>
  );
};

const Header = ({ title, subtitle }: { title: string, subtitle?: string }) => (
  <header className="pt-8 pb-4 px-6 flex justify-between items-start">
    <div>
      <h1 className="text-2xl font-mono font-bold text-white tracking-tighter flex items-center gap-2">
        <span className="text-cyber-primary">/</span>{title}
      </h1>
      <div className="flex flex-col gap-0.5 mt-1">
        {subtitle && <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">{subtitle}</p>}
        <p className="text-[8px] text-cyber-primary/60 font-mono uppercase tracking-[0.2em]">Admin: Chottu</p>
      </div>
    </div>
    <div className="flex gap-3">
      <div className="w-10 h-10 rounded-full border border-cyber-border flex items-center justify-center bg-cyber-card">
        <Activity size={18} className="text-cyber-secondary animate-pulse" />
      </div>
    </div>
  </header>
);

// --- Views ---

const HomeView = ({ setView, user, userProfile }: { setView: (v: View) => void, user: FirebaseUser | null, userProfile: any }) => {
  return (
    <div className="flex-1 overflow-y-auto pb-24 px-6 space-y-6">
      <Header title="CYBERDECK_X" subtitle={user ? `Welcome, ${user.displayName}` : "System Status: Operational (Guest Mode)"} />
      
      <div className="cyber-glass p-4 rounded-xl border-cyber-primary/20 bg-cyber-primary/5 flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-cyber-primary/20 flex items-center justify-center text-cyber-primary cyber-glow">
          <Shield size={20} />
        </div>
        <div>
          <div className="text-xs font-bold text-white">Administrator: Chottu</div>
          <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">System Authority Level 0</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="cyber-glass p-4 rounded-xl space-y-2">
          <div className="flex justify-between items-center">
            <Wifi size={16} className="text-cyber-secondary" />
            <span className="text-[10px] font-mono text-cyber-secondary">ONLINE</span>
          </div>
          <div className="text-2xl font-mono font-bold">4</div>
          <div className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Active Nodes</div>
        </div>
        <div className="cyber-glass p-4 rounded-xl space-y-2">
          <div className="flex justify-between items-center">
            <Trophy size={16} className="text-cyber-primary" />
            <span className="text-[10px] font-mono text-cyber-primary">RANK</span>
          </div>
          <div className="text-2xl font-mono font-bold">{userProfile?.score || 0}</div>
          <div className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Total XP</div>
        </div>
      </div>

      {!user && (
        <div className="p-4 bg-cyber-primary/5 border border-cyber-primary/20 rounded-xl flex items-center justify-between">
          <div className="space-y-1">
            <div className="text-xs font-bold text-white">Guest Mode Active</div>
            <p className="text-[10px] text-gray-500 font-mono">Sign in to save your lab progress.</p>
          </div>
          <button 
            onClick={signInWithGoogle}
            className="px-4 py-2 bg-cyber-primary text-black text-[10px] font-bold rounded-lg"
          >
            SIGN IN
          </button>
        </div>
      )}

      {/* Quick Access */}
      <section className="space-y-4">
        <h2 className="text-[10px] font-mono text-gray-500 uppercase tracking-widest px-1">Quick Access</h2>
        <div className="space-y-3">
          <button 
            onClick={() => setView('mentor')}
            className="w-full cyber-glass p-4 rounded-xl flex items-center justify-between group hover:border-cyber-secondary/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-cyber-secondary/10 flex items-center justify-center text-cyber-secondary">
                <Shield size={20} />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-white">AI Cyber Mentor</div>
                <div className="text-[10px] text-gray-500 font-mono">Ask security questions</div>
              </div>
            </div>
            <ChevronRight size={18} className="text-gray-600 group-hover:text-cyber-secondary" />
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => setView('study')}
              className="cyber-glass p-4 rounded-xl flex flex-col gap-3 group hover:border-cyber-accent/50 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-cyber-accent/10 flex items-center justify-center text-cyber-accent">
                <FileText size={20} />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-white">Study</div>
                <div className="text-[10px] text-gray-500 font-mono">Materials</div>
              </div>
            </button>
            <button 
              onClick={() => setView('code')}
              className="cyber-glass p-4 rounded-xl flex flex-col gap-3 group hover:border-cyber-warning/50 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-cyber-warning/10 flex items-center justify-center text-cyber-warning">
                <Code size={20} />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-white">Code</div>
                <div className="text-[10px] text-gray-500 font-mono">Playground</div>
              </div>
            </button>
          </div>
          
          {userProfile?.role === 'admin' && (
            <button 
              onClick={() => setView('profile')}
              className="w-full cyber-glass p-4 rounded-xl flex items-center justify-between group hover:border-cyber-danger/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-cyber-danger/10 flex items-center justify-center text-cyber-danger">
                  <LayoutDashboard size={20} />
                </div>
                <div className="text-left">
                  <div className="text-sm font-bold text-white">Admin Dashboard</div>
                  <div className="text-[10px] text-gray-500 font-mono">Monitor Users</div>
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-600 group-hover:text-cyber-danger" />
            </button>
          )}
        </div>
      </section>

      {/* Learning Progress */}
      <section className="space-y-3">
        <h2 className="text-xs font-mono text-gray-500 uppercase tracking-widest px-1">Training Path</h2>
        <div className="cyber-glass p-5 rounded-xl space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-sm font-bold text-white">Junior Pentester</div>
              <div className="text-[10px] text-gray-500 font-mono">Level 4 / 10</div>
            </div>
            <div className="text-cyber-primary font-mono text-sm">45%</div>
          </div>
          <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '45%' }}
              className="h-full bg-cyber-primary shadow-[0_0_10px_#a855f7]"
            />
          </div>
          <button 
            onClick={() => setView('labs')}
            className="w-full py-2 bg-cyber-primary/10 border border-cyber-primary/30 rounded-lg text-[10px] font-mono text-cyber-primary uppercase tracking-widest hover:bg-cyber-primary/20 transition-colors"
          >
            Continue Mission
          </button>
        </div>
      </section>
    </div>
  );
};

const NetworkView = () => {
  const [scanning, setScanning] = useState(false);
  const [devices, setDevices] = useState<Device[]>(MOCK_DEVICES);

  const handleScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
    }, 3000);
  };

  return (
    <div className="flex-1 overflow-y-auto pb-24 px-6 space-y-6">
      <Header title="NET_MAPPER" subtitle="Fing-Inspired Discovery" />
      
      <div className="relative h-48 cyber-glass rounded-2xl overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 grid-bg opacity-20" />
        <div className="scanline" />
        
        {/* Radar Animation */}
        <div className="relative">
          <motion.div 
            animate={{ scale: [1, 2], opacity: [0.5, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-full border border-cyber-secondary/50"
          />
          <motion.div 
            animate={{ scale: [1, 1.5], opacity: [0.3, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
            className="absolute inset-0 rounded-full border border-cyber-secondary/30"
          />
          <div className="w-16 h-16 rounded-full bg-cyber-secondary/10 border border-cyber-secondary/40 flex items-center justify-center z-10">
            <Network size={24} className={cn("text-cyber-secondary", scanning && "animate-spin")} />
          </div>
        </div>

        <button 
          onClick={handleScan}
          disabled={scanning}
          className="absolute bottom-4 right-4 cyber-button px-4 py-2 bg-cyber-secondary text-black rounded-lg text-xs font-bold uppercase tracking-tighter flex items-center gap-2"
        >
          {scanning ? <RefreshCw size={14} className="animate-spin" /> : <Zap size={14} />}
          {scanning ? 'Scanning...' : 'Start Scan'}
        </button>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center px-1">
          <h2 className="text-xs font-mono text-gray-500 uppercase tracking-widest">Discovered Devices</h2>
          <span className="text-[10px] font-mono text-cyber-secondary">{devices.length} Found</span>
        </div>
        
        <div className="space-y-3">
          {devices.map((device) => (
            <div key={device.id} className="cyber-glass p-4 rounded-xl space-y-3">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center",
                    device.status === 'online' ? "bg-cyber-accent/10 text-cyber-accent" : "bg-gray-800 text-gray-500"
                  )}>
                    {device.type === 'router' && <RefreshCw size={20} />}
                    {device.type === 'mobile' && <User size={20} />}
                    {device.type === 'pc' && <Cpu size={20} />}
                    {device.type === 'iot' && <Zap size={20} />}
                    {device.type === 'server' && <TerminalIcon size={20} />}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{device.hostname}</div>
                    <div className="text-[10px] text-gray-500 font-mono">{device.ip}</div>
                  </div>
                </div>
                <div className={cn(
                  "text-[8px] font-mono px-2 py-0.5 rounded border",
                  device.status === 'online' ? "border-cyber-accent/30 text-cyber-accent" : "border-gray-700 text-gray-500"
                )}>
                  {device.status.toUpperCase()}
                </div>
              </div>

              {device.risks.length > 0 && (
                <div className="pt-2 border-t border-cyber-border space-y-2">
                  {device.risks.map((risk) => (
                    <div key={risk.id} className="flex gap-3 items-start bg-cyber-warning/5 p-2 rounded border border-cyber-warning/20">
                      <AlertTriangle size={14} className="text-cyber-warning shrink-0 mt-0.5" />
                      <div>
                        <div className="text-[10px] font-bold text-cyber-warning uppercase">{risk.title}</div>
                        <div className="text-[10px] text-gray-400 leading-tight mt-0.5">{risk.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const TerminalView = () => {
  const [input, setInput] = useState('');
  const [currentDir, setCurrentDir] = useState('/home/chottu');
  const [fileSystem, setFileSystem] = useState<Record<string, any>>(INITIAL_FILES);
  const [history, setHistory] = useState<TerminalLine[]>([
    { id: '1', type: 'system', content: 'CyberDeck X Terminal v1.1.0 (Kernel: 5.15.0-deck)', timestamp: Date.now() },
    { id: '2', type: 'output', content: 'Administrator: Chottu', timestamp: Date.now() },
    { id: '3', type: 'output', content: 'Type "help" for a list of commands.', timestamp: Date.now() },
  ]);
  const [packages, setPackages] = useState<Package[]>([
    { name: 'nmap', version: '7.92', installed: false },
    { name: 'metasploit', version: '6.1.35', installed: false },
    { name: 'sqlmap', version: '1.6.4', installed: false },
    { name: 'hydra', version: '9.3', installed: false },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const addLine = (content: string, type: TerminalLine['type'] = 'output') => {
    setHistory(prev => [...prev, { id: Date.now().toString() + Math.random(), type, content, timestamp: Date.now() }]);
  };

  const getDir = (path: string) => {
    const parts = path.split('/').filter(Boolean);
    let current = fileSystem;
    for (const part of parts) {
      if (current[part] && typeof current[part] === 'object') {
        current = current[part];
      } else {
        return null;
      }
    }
    return current;
  };

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const fullCmd = input.trim();
    addLine(fullCmd, 'input');
    
    const parts = fullCmd.split(' ');
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    setTimeout(() => {
      switch (cmd) {
        case 'help':
          if (args[0] === 'labs') {
            addLine('LAB PROGRESSION GUIDE', 'system');
            addLine('Level 1: Networking Basics - Learn IP/Ports', 'output');
            addLine('Level 2: Linux Command Line - Master the shell', 'output');
            addLine('Level 3: Python for Pentesters - Automation scripts', 'output');
            addLine('Level 4: Web App Vulnerabilities - SQLi & XSS', 'output');
            addLine('Level 5: Exploitation with Metasploit - Advanced tools', 'output');
            addLine('\nTo start a lab, go to the "Labs" tab and select a module.', 'output');
          } else {
            addLine('Available commands:', 'system');
            addLine('  help [labs]   - Show help menu or lab guide', 'output');
            addLine('  clear         - Clear terminal history', 'output');
            addLine('  whoami        - Display current user', 'output');
            addLine('  ls [path]     - List files in directory', 'output');
            addLine('  cd <path>     - Change directory', 'output');
            addLine('  cat <file>    - Read file content', 'output');
            addLine('  mkdir <dir>   - Create directory', 'output');
            addLine('  touch <file>  - Create empty file', 'output');
            addLine('  rm <file/dir> - Remove file or directory', 'output');
            addLine('  nano <file>   - Simple text editor', 'output');
            addLine('  sudo <cmd>    - Execute as superuser', 'output');
            addLine('  apt           - Advanced Package Tool', 'output');
            addLine('  nmap          - Network exploration tool', 'output');
            addLine('  msfconsole    - Metasploit Framework console', 'output');
            addLine('  sqlmap        - Automatic SQL injection tool', 'output');
            addLine('  ping          - Send ICMP ECHO_REQUEST', 'output');
            addLine('  status        - Show system status', 'output');
          }
          break;
        case 'clear':
          setHistory([]);
          break;
        case 'whoami':
          addLine('chottu (Administrator)');
          break;
        case 'uname':
          if (args[0] === '-a') {
            addLine('Linux cyberdeck-x 5.15.0-deck #1 SMP PREEMPT Sat Apr 4 00:50:40 UTC 2026 aarch64 GNU/Linux');
          } else {
            addLine('Linux');
          }
          break;
        case 'ls':
          const targetPath = args[0] || currentDir;
          const dir = getDir(targetPath);
          if (dir) {
            const items = Object.keys(dir).map(name => {
              return typeof dir[name] === 'object' ? `${name}/` : name;
            });
            addLine(items.join('  '), 'code');
          } else {
            addLine(`ls: cannot access '${targetPath}': No such file or directory`, 'error');
          }
          break;
        case 'cd':
          const newPath = args[0];
          if (!newPath) {
            setCurrentDir('/home/chottu');
          } else if (newPath === '..') {
            const parts = currentDir.split('/').filter(Boolean);
            parts.pop();
            setCurrentDir('/' + parts.join('/'));
          } else {
            const absolutePath = newPath.startsWith('/') ? newPath : `${currentDir}/${newPath}`.replace(/\/+/g, '/');
            if (getDir(absolutePath)) {
              setCurrentDir(absolutePath);
            } else {
              addLine(`cd: ${newPath}: No such file or directory`, 'error');
            }
          }
          break;
        case 'cat':
          const fileToRead = args[0];
          if (!fileToRead) {
            addLine('Usage: cat <filename>', 'system');
          } else {
            const dirParts = currentDir.split('/').filter(Boolean);
            let current = fileSystem;
            for (const part of dirParts) current = current[part];
            
            if (current[fileToRead] && typeof current[fileToRead] === 'string') {
              addLine(current[fileToRead]);
            } else if (current[fileToRead] && typeof current[fileToRead] === 'object') {
              addLine(`cat: ${fileToRead}: Is a directory`, 'error');
            } else {
              addLine(`cat: ${fileToRead}: No such file or directory`, 'error');
            }
          }
          break;
        case 'mkdir':
          const newDir = args[0];
          if (!newDir) {
            addLine('Usage: mkdir <directory>', 'system');
          } else {
            addLine(`Directory '${newDir}' created.`, 'success');
          }
          break;
        case 'touch':
          const newFile = args[0];
          if (!newFile) {
            addLine('Usage: touch <filename>', 'system');
          } else {
            addLine(`File '${newFile}' created.`, 'success');
          }
          break;
        case 'rm':
          const toRemove = args[0];
          if (!toRemove) {
            addLine('Usage: rm <filename>', 'system');
          } else {
            addLine(`Removed '${toRemove}'.`, 'success');
          }
          break;
        case 'nano':
          const fileToEdit = args[0];
          if (!fileToEdit) {
            addLine('Usage: nano <filename>', 'system');
          } else {
            addLine(`[ GNU nano 6.2 ]\n\nEditing ${fileToEdit}...\n(Simulation: File saved successfully)`, 'code');
          }
          break;
        case 'sudo':
          if (!args[0]) {
            addLine('Usage: sudo <command>', 'system');
          } else {
            addLine('[sudo] password for chottu: ', 'output');
            addLine('Permission granted.', 'success');
            // Recursively handle the command after sudo
            setInput(args.join(' '));
            // Note: This is a bit hacky in a simulation, but works for the UI
          }
          break;
        case 'apt':
          if (args[0] === 'install') {
            const pkgName = args[1];
            const pkg = packages.find(p => p.name === pkgName);
            if (pkg) {
              if (pkg.installed) {
                addLine(`Reading package lists... Done\n${pkgName} is already the newest version (${pkg.version}).`, 'output');
              } else {
                addLine(`Reading package lists... Done\nBuilding dependency tree... Done\nReading state information... Done\nThe following NEW packages will be installed:\n  ${pkgName}\n0 upgraded, 1 newly installed, 0 to remove and 0 not upgraded.\nNeed to get 0 B/1.2 MB of archives.\nAfter this operation, 4.5 MB of additional disk space will be used.\nGet:1 http://deb.cyberdeck.x/stable ${pkgName} ${pkg.version} [1.2 MB]\nFetched 1.2 MB in 1s (1.2 MB/s)\nSelecting previously unselected package ${pkgName}.\n(Reading database ... 12450 files and directories currently installed.)\nPreparing to unpack .../${pkgName}_${pkg.version}_all.deb ...\nUnpacking ${pkgName} (${pkg.version}) ...\nSetting up ${pkgName} (${pkg.version}) ...`, 'output');
                setPackages(prev => prev.map(p => p.name === pkgName ? { ...p, installed: true } : p));
                addLine(`Successfully installed ${pkgName}.`, 'success');
              }
            } else {
              addLine(`E: Unable to locate package ${pkgName}`, 'error');
            }
          } else if (args[0] === 'list') {
            addLine('Listing packages...', 'system');
            packages.forEach(p => {
              addLine(`${p.name}/${p.version} [${p.installed ? 'installed' : 'available'}]`, p.installed ? 'success' : 'output');
            });
          } else {
            addLine('Usage: apt [install|list|update|remove]', 'system');
          }
          break;
        case 'nmap':
          const nmapPkg = packages.find(p => p.name === 'nmap');
          if (nmapPkg?.installed) {
            addLine('Starting Nmap 7.92 ( https://nmap.org ) at 2026-04-04 00:50 UTC', 'system');
            addLine('Nmap scan report for 192.168.1.1\nHost is up (0.0020s latency).\nNot shown: 997 closed ports\nPORT    STATE SERVICE\n22/tcp  open  ssh\n80/tcp  open  http\n443/tcp open  https\n\nNmap done: 1 IP address (1 host up) scanned in 0.15 seconds', 'code');
          } else {
            addLine('bash: nmap: command not found (try "apt install nmap")', 'error');
          }
          break;
        case 'msfconsole':
          const msfPkg = packages.find(p => p.name === 'metasploit');
          if (msfPkg?.installed) {
            addLine('Metasploit Framework Console v6.1.35-dev', 'system');
            addLine('       =[ metasploit v6.1.35-dev                          ]\n+ -- --=[ 2198 exploits - 1162 auxiliary - 398 post       ]\n+ -- --=[ 596 payloads - 45 encoders - 11 nops            ]\n+ -- --=[ 9 evasion                                       ]', 'code');
            addLine('msf6 > ', 'output');
          } else {
            addLine('bash: msfconsole: command not found (try "apt install metasploit")', 'error');
          }
          break;
        case 'sqlmap':
          const sqlPkg = packages.find(p => p.name === 'sqlmap');
          if (sqlPkg?.installed) {
            addLine('sqlmap/1.6.4 - automatic SQL injection and database takeover tool', 'system');
            addLine('[*] starting at 00:50:40\n\n[!] legal disclaimer: Usage of sqlmap for attacking targets without prior mutual consent is illegal. It is the end user\'s responsibility to obey all applicable local, state and federal laws. Developers assume no liability and are not responsible for any misuse or damage caused by this program', 'code');
            addLine('[INFO] testing connection to the target URL\n[INFO] testing if the target URL content is stable\n[INFO] testing if HTTP parameter \'id\' is dynamic', 'output');
          } else {
            addLine('bash: sqlmap: command not found (try "apt install sqlmap")', 'error');
          }
          break;
        case 'ping':
          const target = args[0] || '127.0.0.1';
          addLine(`PING ${target} (${target}) 56(84) bytes of data.`, 'output');
          addLine(`64 bytes from ${target}: icmp_seq=1 ttl=64 time=0.045 ms`, 'output');
          addLine(`64 bytes from ${target}: icmp_seq=2 ttl=64 time=0.042 ms`, 'output');
          addLine(`--- ${target} ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss, time 1002ms\nrtt min/avg/max/mdev = 0.042/0.043/0.045/0.003 ms`, 'output');
          break;
        case 'status':
          addLine('System: Online', 'success');
          addLine('Kernel: 5.15.0-deck', 'output');
          addLine('Uptime: 12:45:02', 'output');
          addLine('Load Average: 0.05, 0.12, 0.08', 'output');
          break;
        default:
          addLine(`bash: ${cmd}: command not found`, 'error');
      }
    }, 100);

    setInput('');
  };

  return (
    <div className="flex-1 flex flex-col pb-24 px-6 overflow-hidden">
      <Header title="TERM_WORKSPACE" subtitle="Advanced Linux Environment" />
      
      <div className="flex-1 cyber-glass rounded-xl overflow-hidden flex flex-col mb-4 bg-black/60">
        <div className="bg-cyber-border/50 px-4 py-2 flex items-center justify-between border-b border-cyber-border">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-cyber-danger/50" />
            <div className="w-2.5 h-2.5 rounded-full bg-cyber-warning/50" />
            <div className="w-2.5 h-2.5 rounded-full bg-cyber-accent/50" />
          </div>
          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">chottu@cyberdeck-x: {currentDir}</span>
        </div>
        
        <div 
          ref={scrollRef}
          className="flex-1 p-4 overflow-y-auto font-mono text-xs space-y-1.5 scroll-smooth"
        >
          {history.map((line) => (
            <div key={line.id} className={cn(
              "whitespace-pre-wrap break-all",
              line.type === 'input' ? "text-white font-bold" : 
              line.type === 'error' ? "text-cyber-danger" : 
              line.type === 'success' ? "text-cyber-accent" : 
              line.type === 'system' ? "text-cyber-primary italic" :
              line.type === 'code' ? "text-cyber-secondary bg-cyber-secondary/5 p-1 rounded" : "text-gray-400"
            )}>
              {line.type === 'input' && <span className="text-cyber-primary mr-2">┌──(chottu㉿cyberdeck-x)-[{currentDir}]\n└─$</span>}
              {line.content}
            </div>
          ))}
          <div className="h-4" />
        </div>

        <form onSubmit={handleCommand} className="p-3 bg-black/40 border-t border-cyber-border flex items-center gap-2">
          <span className="text-cyber-primary font-mono text-xs font-bold">$</span>
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-white font-mono text-xs"
            placeholder="Enter command..."
            autoFocus
          />
        </form>
      </div>
    </div>
  );
};

const LabsView = ({ user }: { user: FirebaseUser | null }) => {
  const [activeLevel, setActiveLevel] = useState<SyllabusLevel | null>(null);
  const [activeModule, setActiveModule] = useState<LabModule | null>(null);
  const [selectedTask, setSelectedTask] = useState<LabTask | null>(null);
  const [tasks, setTasks] = useState<LabTask[]>([]);
  const [labProgress, setLabProgress] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (user) {
      const q = query(collection(db, 'lab_progress'), where('userId', '==', user.uid));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const progress: Record<string, string[]> = {};
        snapshot.docs.forEach(doc => {
          const data = doc.data();
          progress[data.labId] = data.completedTasks || [];
        });
        setLabProgress(progress);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'lab_progress');
      });
      return () => unsubscribe();
    }
  }, [user]);

  useEffect(() => {
    if (activeModule) {
      const completedTaskIds = labProgress[activeModule.id] || [];
      setTasks(activeModule.tasks.map(t => ({
        ...t,
        completed: completedTaskIds.includes(t.id)
      })));
    }
  }, [activeModule, labProgress]);

  const toggleTask = async (taskId: string) => {
    if (!user) {
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
      return;
    }

    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    const newCompleted = !task.completed;
    const currentCompletedTasks = labProgress[activeModule?.id || ''] || [];
    
    let updatedTasks;
    if (newCompleted) {
      updatedTasks = [...currentCompletedTasks, taskId];
    } else {
      updatedTasks = currentCompletedTasks.filter(id => id !== taskId);
    }

    if (activeModule) {
      const progressRef = doc(db, 'lab_progress', `${user.uid}_${activeModule.id}`);
      try {
        await setDoc(progressRef, {
          userId: user.uid,
          labId: activeModule.id,
          completedTasks: updatedTasks,
          lastUpdated: new Date().toISOString()
        }, { merge: true });

        // Update score if completing all tasks
        if (updatedTasks.length === activeModule.tasks.length && currentCompletedTasks.length < activeModule.tasks.length) {
          const userRef = doc(db, 'users', user.uid);
          await setDoc(userRef, {
            score: increment(100),
            completedLabs: arrayUnion(activeModule.id)
          }, { merge: true });
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.WRITE, 'lab_progress');
      }
    }
  };

  const progress = tasks.length > 0 ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) : 0;

  const isLevelLocked = (levelIndex: number) => {
    if (levelIndex === 0) return false;
    const prevLevel = SYLLABUS_LEVELS[levelIndex - 1];
    return prevLevel.modules.some(m => {
      const completedCount = labProgress[m.id]?.length || 0;
      return completedCount < m.tasks.length;
    });
  };

  const getModuleProgress = (module: LabModule) => {
    const completedCount = labProgress[module.id]?.length || 0;
    return Math.round((completedCount / module.tasks.length) * 100);
  };

  if (selectedTask && activeModule) {
    return (
      <div className="flex-1 overflow-y-auto pb-24 px-6 space-y-6">
        <div className="pt-8 flex items-center gap-4">
          <button onClick={() => setSelectedTask(null)} className="p-2 cyber-glass rounded-lg text-gray-400">
            <ChevronRight size={20} className="rotate-180" />
          </button>
          <h1 className="text-xl font-mono font-bold text-white tracking-tighter">
            Mission: {selectedTask.title}
          </h1>
        </div>

        <div className="cyber-glass p-6 rounded-2xl space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-cyber-primary">
              <Zap size={16} />
              <h2 className="text-xs font-mono uppercase tracking-widest font-bold">Objective</h2>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              {selectedTask.description}
            </p>
          </div>

          {selectedTask.hint && (
            <div className="p-4 bg-cyber-secondary/5 border border-cyber-secondary/20 rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-cyber-secondary">
                <Info size={14} />
                <span className="text-[10px] font-mono uppercase font-bold">Intel / Hint</span>
              </div>
              <p className="text-[10px] text-gray-400 font-mono italic">
                {selectedTask.hint}
              </p>
            </div>
          )}

          <div className="space-y-3">
            <button 
              onClick={() => toggleTask(selectedTask.id)}
              className={cn(
                "w-full py-4 font-bold rounded-xl transition-all flex items-center justify-center gap-2",
                selectedTask.completed 
                  ? "bg-cyber-primary/20 text-cyber-primary border border-cyber-primary/40" 
                  : "bg-cyber-primary text-black"
              )}
            >
              {selectedTask.completed ? <CheckCircle2 size={18} /> : null}
              {selectedTask.completed ? 'MISSION COMPLETED' : 'MARK AS COMPLETED'}
            </button>
            
            <p className="text-[10px] text-center text-gray-500 font-mono">
              Complete the task in the terminal then mark it here.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (activeModule) {
    return (
      <div className="flex-1 overflow-y-auto pb-24 px-6 space-y-6">
        <div className="pt-8 flex items-center gap-4">
          <button onClick={() => setActiveModule(null)} className="p-2 cyber-glass rounded-lg text-gray-400">
            <ChevronRight size={20} className="rotate-180" />
          </button>
          <h1 className="text-xl font-mono font-bold text-white tracking-tighter">
            {activeModule.title}
          </h1>
        </div>

        <div className="cyber-glass p-6 rounded-2xl space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h2 className="text-xs font-mono text-cyber-primary uppercase tracking-widest">Mission Briefing</h2>
              <span className="text-[10px] font-mono text-cyber-primary">{progress}% COMPLETE</span>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              {activeModule.description}
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xs font-mono text-cyber-primary uppercase tracking-widest">Operational Tasks</h2>
            <div className="space-y-3">
              {tasks.map((task, index) => {
                const isLocked = index > 0 && !tasks[index - 1].completed;
                return (
                  <button 
                    key={task.id} 
                    onClick={() => !isLocked && setSelectedTask(task)}
                    disabled={isLocked}
                    className={cn(
                      "w-full flex items-start gap-4 p-4 rounded-xl border transition-all text-left group",
                      task.completed ? "bg-cyber-primary/10 border-cyber-primary/30" : 
                      isLocked ? "bg-black/20 border-white/5 opacity-50 cursor-not-allowed" :
                      "bg-white/5 border-white/10 hover:border-white/20"
                    )}
                  >
                    <div className={cn(
                      "w-6 h-6 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors",
                      task.completed ? "bg-cyber-primary border-cyber-primary text-black" : 
                      isLocked ? "border-gray-800 text-gray-800" : "border-gray-600 text-gray-600"
                    )}>
                      {task.completed ? <CheckCircle2 size={14} /> : isLocked ? <Lock size={12} /> : <div className="w-1.5 h-1.5 rounded-full bg-gray-600" />}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className={cn("text-xs font-bold transition-colors", task.completed ? "text-white" : isLocked ? "text-gray-600" : "text-gray-400")}>
                        {task.title} {isLocked && "(LOCKED)"}
                      </div>
                      <p className="text-[10px] text-gray-500 leading-tight line-clamp-1">{isLocked ? "Complete previous task to unlock." : task.description}</p>
                    </div>
                    <ChevronRight size={14} className="text-gray-600 mt-1" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 bg-cyber-warning/5 border border-cyber-warning/20 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-cyber-warning">
              <AlertTriangle size={14} />
              <span className="text-[10px] font-mono uppercase font-bold">Lab Environment</span>
            </div>
            <p className="text-[10px] text-gray-400 leading-relaxed font-mono">
              Use the built-in terminal to execute commands required for these tasks. Ensure you have the necessary tools installed via 'apt'.
            </p>
          </div>

          <button 
            disabled={progress < 100}
            className={cn(
              "w-full py-4 font-bold rounded-xl transition-all",
              progress === 100 
                ? "bg-cyber-primary text-black shadow-[0_0_20px_rgba(168,85,247,0.4)]" 
                : "bg-gray-800 text-gray-500 cursor-not-allowed"
            )}
          >
            {progress === 100 ? 'COMPLETE MISSION' : `COMPLETE ALL TASKS (${tasks.filter(t => t.completed).length}/${tasks.length})`}
          </button>
        </div>
      </div>
    );
  }

  if (activeLevel) {
    return (
      <div className="flex-1 overflow-y-auto pb-24 px-6 space-y-6">
        <div className="pt-8 flex items-center gap-4">
          <button onClick={() => setActiveLevel(null)} className="p-2 cyber-glass rounded-lg text-gray-400">
            <ChevronRight size={20} className="rotate-180" />
          </button>
          <h1 className="text-xl font-mono font-bold text-white tracking-tighter">
            {activeLevel.title}
          </h1>
        </div>

        <div className="cyber-glass p-6 rounded-2xl space-y-4">
          <div className="space-y-1">
            <h2 className="text-xs font-mono text-cyber-primary uppercase tracking-widest">Level Goal</h2>
            <p className="text-sm text-gray-300">{activeLevel.goal}</p>
          </div>
          <div className="space-y-1">
            <h2 className="text-xs font-mono text-cyber-accent uppercase tracking-widest">Skill Unlock</h2>
            <p className="text-sm text-cyber-accent font-mono">{activeLevel.skillUnlock}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xs font-mono text-gray-500 uppercase tracking-widest px-1">Modules</h2>
          <div className="space-y-3">
            {activeLevel.modules.map((module) => {
              const moduleProgress = getModuleProgress(module);
              return (
                <button 
                  key={module.id}
                  onClick={() => setActiveModule(module)}
                  className="w-full cyber-glass p-5 rounded-xl flex items-center justify-between group hover:border-cyber-primary/40 transition-all text-left"
                >
                  <div className="flex-1 space-y-2">
                    <div className="flex justify-between items-start">
                      <div className="text-sm font-bold text-white">{module.title}</div>
                      <span className="text-[10px] font-mono text-cyber-primary">{moduleProgress}%</span>
                    </div>
                    <p className="text-[10px] text-gray-500 leading-tight">{module.description}</p>
                    <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-cyber-primary transition-all duration-500" 
                        style={{ width: `${moduleProgress}%` }}
                      />
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-gray-600 group-hover:text-cyber-primary ml-4" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto pb-24 px-6 space-y-6">
      <Header title="CYBER_SYLLABUS" subtitle="Complete Security Roadmap" />
      
      <div className="space-y-6">
        {SYLLABUS_LEVELS.map((level, index) => {
          const isLocked = isLevelLocked(index);
          const levelProgress = Math.round(
            level.modules.reduce((acc, m) => acc + getModuleProgress(m), 0) / level.modules.length
          );

          return (
            <div key={level.id} className="relative">
              {index < SYLLABUS_LEVELS.length - 1 && (
                <div className="absolute left-10 top-20 bottom-0 w-0.5 bg-gray-800 -z-10" />
              )}
              
              <button 
                onClick={() => !isLocked && setActiveLevel(level)}
                disabled={isLocked}
                className={cn(
                  "w-full cyber-glass p-6 rounded-2xl flex items-center gap-6 transition-all text-left",
                  isLocked ? "opacity-50 grayscale" : "hover:border-cyber-primary/40"
                )}
              >
                <div className={cn(
                  "w-20 h-20 rounded-3xl border-2 flex flex-col items-center justify-center shrink-0",
                  isLocked ? "border-gray-800 bg-gray-900 text-gray-700" : "cyber-glow"
                )} style={{ borderColor: isLocked ? undefined : level.color, backgroundColor: isLocked ? undefined : `${level.color}10` }}>
                  <span className="text-2xl font-mono font-bold" style={{ color: isLocked ? undefined : level.color }}>{index}</span>
                  <span className="text-[8px] font-mono uppercase tracking-widest" style={{ color: isLocked ? undefined : level.color }}>Level</span>
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex justify-between items-start">
                    <h3 className="text-sm font-bold text-white leading-tight">{level.title}</h3>
                    {isLocked && <Lock size={14} className="text-gray-600" />}
                  </div>
                  <p className="text-[10px] text-gray-500 line-clamp-2">{level.goal}</p>
                  
                  {!isLocked && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-[8px] font-mono">
                        <span className="text-gray-600 uppercase">Progress</span>
                        <span style={{ color: level.color }}>{levelProgress}%</span>
                      </div>
                      <div className="h-1 w-full bg-gray-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full transition-all duration-500" 
                          style={{ width: `${levelProgress}%`, backgroundColor: level.color }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const StudyView = () => {
  const [selectedMaterial, setSelectedMaterial] = useState<StudyMaterial | null>(null);

  if (selectedMaterial) {
    return (
      <div className="flex-1 overflow-y-auto pb-24 px-6 space-y-6">
        <div className="pt-8 flex items-center gap-4">
          <button onClick={() => setSelectedMaterial(null)} className="p-2 cyber-glass rounded-lg text-gray-400">
            <ChevronRight size={20} className="rotate-180" />
          </button>
          <h1 className="text-xl font-mono font-bold text-white tracking-tighter">
            {selectedMaterial.title}
          </h1>
        </div>
        <div className="cyber-glass p-6 rounded-2xl">
          <div className="prose prose-invert prose-sm max-w-none">
            <h3 className="text-cyber-primary uppercase tracking-widest text-xs font-mono mb-4">Study Content</h3>
            <div className="text-gray-300 leading-relaxed">
              <Markdown>{selectedMaterial.content}</Markdown>
            </div>
            <div className="mt-8 p-4 bg-cyber-primary/5 border border-cyber-primary/20 rounded-xl">
              <h4 className="text-cyber-primary text-xs font-mono uppercase mb-2 flex items-center gap-2">
                <Info size={14} /> Key Takeaway
              </h4>
              <p className="text-[10px] text-gray-400">
                Understanding the fundamentals of {selectedMaterial.category.toLowerCase()} is essential for any professional penetration tester.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto pb-24 px-6 space-y-6">
      <Header title="STUDY_RESOURCES" subtitle="Cybersecurity Knowledge Base" />
      <div className="grid grid-cols-1 gap-4">
        {STUDY_MATERIALS.map((item) => (
          <button 
            key={item.id}
            onClick={() => setSelectedMaterial(item)}
            className="cyber-glass p-5 rounded-xl flex items-center justify-between group hover:border-cyber-secondary/40 transition-all"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-cyber-secondary/10 flex items-center justify-center text-cyber-secondary">
                <FileText size={20} />
              </div>
              <div className="text-left">
                <div className="text-sm font-bold text-white">{item.title}</div>
                <div className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">{item.category}</div>
              </div>
            </div>
            <ChevronRight size={18} className="text-gray-600 group-hover:text-cyber-secondary" />
          </button>
        ))}
      </div>
    </div>
  );
};

const CodeView = () => {
  const [code, setCode] = useState(`import socket

def scan_port(ip, port):
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        s.settimeout(0.5)
        if s.connect_ex((ip, port)) == 0:
            print(f"Port {port} is OPEN")
        s.close()
    except:
        pass

target = "192.168.1.1"
for p in [21, 22, 23, 80, 443]:
    scan_port(target, p)`);

  return (
    <div className="flex-1 flex flex-col pb-24 px-6 overflow-hidden">
      <Header title="CODE_PLAYGROUND" subtitle="Python Pentesting Scripts" />
      <div className="flex-1 cyber-glass rounded-xl overflow-hidden flex flex-col mb-4">
        <div className="bg-cyber-border/50 px-4 py-2 flex items-center justify-between border-b border-cyber-border">
          <div className="flex items-center gap-2">
            <Code size={14} className="text-cyber-primary" />
            <span className="text-[10px] font-mono text-gray-300">scanner.py</span>
          </div>
          <button className="flex items-center gap-1.5 px-3 py-1 bg-cyber-accent/20 text-cyber-accent rounded-full text-[10px] font-mono hover:bg-cyber-accent/30 transition-colors">
            <Play size={12} /> RUN
          </button>
        </div>
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="flex-1 p-4 bg-transparent text-cyber-secondary font-mono text-xs outline-none resize-none"
          spellCheck={false}
        />
      </div>
    </div>
  );
};

const MentorView = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant', content: string }[]>([
    { role: 'assistant', content: "Hello, Agent. I am your CyberDeck X AI Mentor. How can I assist your learning today? You can ask about network protocols, common vulnerabilities, or lab scenarios." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    const response = await getCyberMentorResponse(userMsg);
    setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    setLoading(false);
  };

  return (
    <div className="flex-1 flex flex-col pb-24 px-6 overflow-hidden">
      <Header title="AI_MENTOR" subtitle="Neural Security Advisor" />
      
      <div className="flex-1 cyber-glass rounded-xl overflow-hidden flex flex-col mb-4 bg-cyber-card/40">
        <div 
          ref={scrollRef}
          className="flex-1 p-4 overflow-y-auto space-y-4"
        >
          {messages.map((msg, i) => (
            <div key={i} className={cn(
              "flex flex-col max-w-[85%]",
              msg.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
            )}>
              <div className={cn(
                "p-3 rounded-2xl text-sm",
                msg.role === 'user' 
                  ? "bg-cyber-primary text-black font-medium rounded-tr-none" 
                  : "bg-cyber-border/50 text-gray-200 rounded-tl-none border border-cyber-border"
              )}>
                {msg.role === 'assistant' ? (
                  <div className="prose prose-invert prose-xs max-w-none">
                    <Markdown>{msg.content}</Markdown>
                  </div>
                ) : (
                  msg.content
                )}
              </div>
              <span className="text-[8px] font-mono text-gray-600 mt-1 uppercase tracking-widest">
                {msg.role === 'user' ? 'Agent' : 'Mentor'}
              </span>
            </div>
          ))}
          {loading && (
            <div className="flex flex-col items-start max-w-[85%]">
              <div className="bg-cyber-border/50 p-4 rounded-2xl rounded-tl-none border border-cyber-border">
                <div className="flex gap-1">
                  <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 rounded-full bg-cyber-secondary" />
                  <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-cyber-secondary" />
                  <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-cyber-secondary" />
                </div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSend} className="p-3 bg-black/40 border-t border-cyber-border flex items-center gap-2">
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-cyber-border/30 border border-cyber-border rounded-full px-4 py-2 text-white text-sm outline-none focus:border-cyber-primary/50 transition-colors"
            placeholder="Ask mentor..."
          />
          <button 
            type="submit"
            disabled={!input.trim() || loading}
            className="w-10 h-10 rounded-full bg-cyber-primary text-black flex items-center justify-center disabled:opacity-50"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

const ProfileView = ({ user, userProfile }: { user: FirebaseUser | null, userProfile: any }) => {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);

  useEffect(() => {
    // Leaderboard
    const q = query(collection(db, 'users'), orderBy('score', 'desc'), limit(10));
    const unsubscribeLeaderboard = onSnapshot(q, (snapshot) => {
      setLeaderboard(snapshot.docs.map(doc => doc.data()));
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'users');
    });

    // Admin Dashboard (if admin)
    let unsubscribeAllUsers = () => {};
    if (userProfile?.role === 'admin') {
      const qAll = query(collection(db, 'users'), orderBy('lastActive', 'desc'));
      unsubscribeAllUsers = onSnapshot(qAll, (snapshot) => {
        setAllUsers(snapshot.docs.map(doc => doc.data()));
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'users');
      });
    }

    return () => {
      unsubscribeLeaderboard();
      unsubscribeAllUsers();
    };
  }, [userProfile]);

  if (!user) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-6">
        <div className="w-20 h-20 rounded-2xl bg-cyber-primary/10 border border-cyber-primary/20 flex items-center justify-center text-cyber-primary">
          <Trophy size={40} />
        </div>
        <div className="text-center space-y-2">
          <h1 className="text-xl font-mono font-bold text-white">Guest Operative</h1>
          <p className="text-xs text-gray-500 font-mono uppercase tracking-widest">Sign in to track your rank</p>
        </div>
        <button 
          onClick={signInWithGoogle}
          className="px-8 py-3 bg-cyber-primary text-black font-bold rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.4)] flex items-center gap-2"
        >
          <LogIn size={18} />
          <span>SIGN IN</span>
        </button>

        <section className="w-full max-w-md space-y-4 pt-8">
          <div className="flex items-center gap-2 px-1">
            <Trophy size={16} className="text-cyber-accent" />
            <h2 className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Global Leaderboard</h2>
          </div>
          <div className="cyber-glass rounded-xl divide-y divide-cyber-border overflow-hidden">
            {leaderboard.map((entry, i) => (
              <div key={entry.uid} className="p-4 flex items-center gap-4 hover:bg-white/5 transition-colors">
                <div className="w-6 text-xs font-mono text-gray-500">#{i + 1}</div>
                <img 
                  src={entry.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.uid}`} 
                  alt="" 
                  className="w-8 h-8 rounded-full border border-cyber-border"
                  referrerPolicy="no-referrer"
                />
                <div className="flex-1">
                  <div className="text-sm font-bold text-white">{entry.displayName}</div>
                  <div className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Operative</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-mono font-bold text-cyber-accent">{entry.score}</div>
                  <div className="text-[10px] text-gray-500 font-mono">XP</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto pb-24 px-6 space-y-8">
      <Header title="USER_DASHBOARD" subtitle={userProfile?.role === 'admin' ? "ADMINISTRATOR ACCESS" : "OPERATIVE PROFILE"} />

      {/* User Info */}
      <div className="cyber-glass p-6 rounded-xl flex items-center gap-6">
        <img 
          src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
          alt="Avatar" 
          className="w-16 h-16 rounded-full border-2 border-cyber-primary/50"
          referrerPolicy="no-referrer"
        />
        <div className="flex-1">
          <h2 className="text-lg font-bold text-white">{user.displayName}</h2>
          <p className="text-xs text-gray-500 font-mono">{user.email}</p>
          <div className="mt-2 flex gap-2">
            <span className="px-2 py-0.5 rounded bg-cyber-primary/10 text-cyber-primary text-[10px] font-mono uppercase tracking-widest">
              {userProfile?.role || 'user'}
            </span>
            <span className="px-2 py-0.5 rounded bg-cyber-accent/10 text-cyber-accent text-[10px] font-mono uppercase tracking-widest">
              XP: {userProfile?.score || 0}
            </span>
          </div>
        </div>
        <button onClick={logout} className="text-gray-500 hover:text-cyber-danger transition-colors">
          <LogOut size={20} />
        </button>
      </div>

      {/* Leaderboard */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 px-1">
          <Trophy size={16} className="text-cyber-warning" />
          <h2 className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Global Leaderboard</h2>
        </div>
        <div className="cyber-glass rounded-xl overflow-hidden">
          {leaderboard.map((entry, i) => (
            <div 
              key={entry.uid} 
              className={cn(
                "p-4 flex items-center gap-4 border-b border-cyber-border last:border-0",
                entry.uid === user.uid ? "bg-cyber-primary/5" : ""
              )}
            >
              <span className={cn(
                "w-6 text-center font-mono font-bold",
                i === 0 ? "text-cyber-warning" : i === 1 ? "text-gray-300" : i === 2 ? "text-cyber-secondary" : "text-gray-600"
              )}>
                {i + 1}
              </span>
              <img 
                src={entry.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.uid}`} 
                alt="" 
                className="w-8 h-8 rounded-full border border-cyber-border"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1">
                <div className="text-sm font-bold text-white">{entry.displayName}</div>
                <div className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Operative</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-mono font-bold text-cyber-accent">{entry.score}</div>
                <div className="text-[10px] text-gray-500 font-mono">XP</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Admin Dashboard */}
      {userProfile?.role === 'admin' && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <LayoutDashboard size={16} className="text-cyber-danger" />
            <h2 className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Admin Monitor</h2>
          </div>
          <div className="cyber-glass rounded-xl overflow-hidden">
            <div className="p-3 bg-cyber-danger/5 border-b border-cyber-border text-[10px] font-mono text-cyber-danger uppercase tracking-widest">
              Active Operatives: {allUsers.length}
            </div>
            <div className="divide-y divide-cyber-border">
              {allUsers.map((u) => (
                <div key={u.uid} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={u.photoURL} alt="" className="w-8 h-8 rounded-full" referrerPolicy="no-referrer" />
                    <div>
                      <div className="text-xs font-bold text-white">{u.displayName}</div>
                      <div className="text-[10px] text-gray-500 font-mono">{u.email}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-gray-500 font-mono">Last Active</div>
                    <div className="text-[10px] text-white font-mono">{u.lastActive ? new Date(u.lastActive).toLocaleDateString() : 'N/A'}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [view, setView] = useState<View>('home');
  const [booting, setBooting] = useState(true);
  const [isGuest, setIsGuest] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 2000);
    
    const unsubscribeAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (u) {
        setIsGuest(false);
        // Sync user profile
        const userRef = doc(db, 'users', u.uid);
        const unsubscribeProfile = onSnapshot(userRef, (docSnap) => {
          if (docSnap.exists()) {
            setUserProfile(docSnap.data());
          } else {
            // Create initial profile
            const initialProfile = {
              uid: u.uid,
              displayName: u.displayName || 'Anonymous',
              email: u.email || '',
              photoURL: u.photoURL || '',
              role: u.email === 'sridarshan260108@gmail.com' ? 'admin' : 'user',
              score: 0,
              completedLabs: [],
              lastActive: new Date().toISOString()
            };
            setDoc(userRef, initialProfile).catch(e => handleFirestoreError(e, OperationType.WRITE, 'users'));
          }
        }, (error) => {
          handleFirestoreError(error, OperationType.GET, 'users');
        });
        
        // Update last active
        setDoc(userRef, { lastActive: new Date().toISOString() }, { merge: true }).catch(e => handleFirestoreError(e, OperationType.WRITE, 'users'));

        return () => unsubscribeProfile();
      } else {
        setUserProfile(null);
      }
    });

    return () => {
      clearTimeout(timer);
      unsubscribeAuth();
    };
  }, []);

  if (booting) {
    return (
      <div className="fixed inset-0 bg-cyber-bg flex flex-col items-center justify-center z-[100]">
        <div className="absolute inset-0 grid-bg opacity-10" />
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative"
        >
          <div className="w-24 h-24 rounded-3xl border-2 border-cyber-primary flex items-center justify-center cyber-glow">
            <Shield size={48} className="text-cyber-primary" />
          </div>
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-4 border border-dashed border-cyber-secondary/30 rounded-full"
          />
        </motion.div>
        <div className="mt-8 text-center space-y-2">
          <h1 className="text-xl font-mono font-bold text-white tracking-[0.2em]">CYBERDECK X</h1>
          <div className="flex items-center gap-2 justify-center">
            <div className="h-1 w-32 bg-gray-800 rounded-full overflow-hidden">
              <motion.div 
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="h-full w-1/2 bg-cyber-primary"
              />
            </div>
          </div>
          <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest animate-pulse">Initializing Secure Kernel...</p>
          <button 
            onClick={() => setBooting(false)}
            className="mt-4 text-[8px] font-mono text-cyber-primary/40 hover:text-cyber-primary uppercase tracking-[0.3em] transition-colors"
          >
            [ Skip Initialization ]
          </button>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="relative h-screen w-full bg-cyber-bg flex flex-col overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 grid-bg opacity-10 pointer-events-none" />
        <div className="scanline" />
        
        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden relative z-10">
          {!user && !isGuest ? (
            <LoginView onGuest={() => setIsGuest(true)} />
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={view}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col overflow-hidden"
              >
                {view === 'home' && <HomeView setView={setView} user={user} userProfile={userProfile} />}
                {view === 'network' && <NetworkView />}
                {view === 'terminal' && <TerminalView />}
                {view === 'labs' && <LabsView user={user} />}
                {view === 'study' && <StudyView />}
                {view === 'code' && <CodeView />}
                {view === 'mentor' && <MentorView />}
                {view === 'profile' && <ProfileView user={user} userProfile={userProfile} />}
              </motion.div>
            </AnimatePresence>
          )}
        </main>

        {/* Navigation */}
        {(user || isGuest) && <Navbar activeView={view} setView={setView} />}
        
        {/* UI Accents */}
        <div className="fixed top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyber-primary/20 to-transparent z-50" />
      </div>
    </ErrorBoundary>
  );
}
