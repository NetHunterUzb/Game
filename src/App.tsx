/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Terminal, 
  Shield, 
  Cpu, 
  Database, 
  Lock, 
  Unlock, 
  AlertTriangle, 
  Zap, 
  Skull,
  ChevronRight,
  RefreshCw,
  Play,
  Home,
  Ghost,
  Code,
  Activity,
  Search,
  Key,
  ShoppingCart,
  Users,
  MessageSquare,
  Trophy,
  Target,
  Hash,
  Wifi,
  Globe,
  Cpu as CpuIcon,
  HardDrive,
  Activity as ActivityIcon,
  BarChart3,
  CreditCard,
  Settings,
  Info,
  ExternalLink,
  Mail,
  MapPin,
  Clock,
  Award,
  Zap as ZapIcon,
  Monitor,
  Layers,
  Eye,
  EyeOff,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Download,
  Upload,
  Cloud,
  Server,
  Smartphone,
  MousePointer2,
  Keyboard,
  Compass,
  Anchor,
  Wind,
  Zap as PowerIcon
} from 'lucide-react';

import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  limit, 
  getDocs, 
  deleteDoc,
  addDoc,
  where,
  handleFirestoreError,
  OperationType,
  User
} from './firebase';

// --- Types ---
type GameType = 'terminal' | 'dodge' | 'memory' | 'snake' | 'typing' | 'sniffer' | null;
type ViewType = 'dashboard' | 'game' | 'tools' | 'shop' | 'leaderboard' | 'chat' | 'search' | 'profile' | 'settings' | 'admin' | 'mailbox';

interface Mission {
  id: number;
  title: string;
  reward: number;
  completed: boolean;
  progress: number;
  target: number;
}

interface Achievement {
  id: string;
  title: string;
  desc: string;
  icon: any;
  unlocked: boolean;
}

interface ShopItem {
  id: string;
  name: string;
  price: number;
  desc: string;
  icon: any;
  owned: boolean;
}

// --- Components ---

const MatrixBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+-=[]{}|;:,.<>?/uz';
    const fontSize = 14;
    const columns = canvas.width / fontSize;
    const drops: number[] = [];

    for (let i = 0; i < columns; i++) {
      drops[i] = 1;
    }

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#0f0';
      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = characters.charAt(Math.floor(Math.random() * characters.length));
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33);
    return () => clearInterval(interval);
  }, []);

  return <canvas ref={canvasRef} className="matrix-bg" />;
};

// --- Game Components (Simplified for space but fully functional) ---

// --- Game Components ---

const CyberDodge = ({ onWin }: { onWin: () => void }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let player = { x: canvas.width / 2, y: canvas.height - 30, w: 20, h: 20 };
    let obstacles: { x: number; y: number; w: number; h: number; speed: number }[] = [];
    let frameCount = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Player
      ctx.fillStyle = '#0f0';
      ctx.fillRect(player.x - player.w/2, player.y, player.w, player.h);

      // Obstacles
      ctx.fillStyle = '#f00';
      obstacles.forEach((obs, i) => {
        obs.y += obs.speed;
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);

        // Collision
        if (player.x + player.w/2 > obs.x && player.x - player.w/2 < obs.x + obs.w &&
            player.y + player.h > obs.y && player.y < obs.y + obs.h) {
          setGameOver(true);
        }

        if (obs.y > canvas.height) {
          obstacles.splice(i, 1);
          setScore(s => s + 1);
        }
      });

      if (frameCount % 20 === 0) {
        obstacles.push({ x: Math.random() * canvas.width, y: -20, w: 20, h: 20, speed: 3 + Math.random() * 3 });
      }

      frameCount++;
      if (!gameOver) animationFrameId = requestAnimationFrame(draw);
    };

    const handleMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      player.x = e.clientX - rect.left;
    };

    canvas.addEventListener('mousemove', handleMove);
    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      canvas.removeEventListener('mousemove', handleMove);
    };
  }, [gameOver]);

  useEffect(() => { if (score >= 50) onWin(); }, [score, onWin]);

  return (
    <div className="bg-black/90 border border-neon-green p-6 rounded-xl font-mono">
      <div className="flex justify-between mb-2 text-neon-green text-xs"><span>FIREWALL_DODGE</span><span>SCORE: {score}</span></div>
      <canvas ref={canvasRef} width={300} height={400} className="bg-black border border-neon-green/20 cursor-none" />
      {gameOver && <button onClick={() => setGameOver(false)} className="mt-4 w-full border border-neon-red text-neon-red py-1 text-xs">RETRY</button>}
    </div>
  );
};

const MemoryLeak = ({ onWin }: { onWin: () => void }) => {
  const icons = [Cpu, Shield, Database, Lock, Zap, Skull, Code, Hash];
  const [cards, setCards] = useState<{ id: number; icon: any; flipped: boolean; matched: boolean }[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);

  useEffect(() => {
    const deck = [...icons, ...icons].sort(() => Math.random() - 0.5).map((icon, i) => ({ id: i, icon, flipped: false, matched: false }));
    setCards(deck);
  }, []);

  const handleFlip = (id: number) => {
    if (flipped.length === 2 || cards[id].flipped || cards[id].matched) return;
    const newCards = [...cards];
    newCards[id].flipped = true;
    setCards(newCards);
    setFlipped([...flipped, id]);

    if (flipped.length === 1) {
      const first = cards[flipped[0]];
      const second = newCards[id];
      if (first.icon === second.icon) {
        newCards[flipped[0]].matched = true;
        newCards[id].matched = true;
        setCards(newCards);
        setFlipped([]);
        if (newCards.every(c => c.matched)) onWin();
      } else {
        setTimeout(() => {
          newCards[flipped[0]].flipped = false;
          newCards[id].flipped = false;
          setCards(newCards);
          setFlipped([]);
        }, 1000);
      }
    }
  };

  return (
    <div className="bg-black/90 border border-neon-green p-6 rounded-xl font-mono">
      <div className="grid grid-cols-4 gap-2">
        {cards.map(c => (
          <button key={c.id} onClick={() => handleFlip(c.id)} className={`w-12 h-12 border flex items-center justify-center transition-all ${c.flipped || c.matched ? 'border-neon-green text-neon-green' : 'border-white/10 text-transparent'}`}>
            <c.icon size={20} />
          </button>
        ))}
      </div>
    </div>
  );
};

const DataStream = ({ onWin }: { onWin: () => void }) => {
  const [snake, setSnake] = useState([{ x: 10, y: 10 }]);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [dir, setDir] = useState({ x: 0, y: -1 });
  const [score, setScore] = useState(0);

  useEffect(() => {
    const move = setInterval(() => {
      setSnake(prev => {
        const head = { x: prev[0].x + dir.x, y: prev[0].y + dir.y };
        if (head.x < 0 || head.x >= 20 || head.y < 0 || head.y >= 20) return [{ x: 10, y: 10 }];
        const newSnake = [head, ...prev];
        if (head.x === food.x && head.y === food.y) {
          setScore(s => s + 1);
          setFood({ x: Math.floor(Math.random() * 20), y: Math.floor(Math.random() * 20) });
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    }, 150);
    return () => clearInterval(move);
  }, [dir, food]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') setDir({ x: 0, y: -1 });
      if (e.key === 'ArrowDown') setDir({ x: 0, y: 1 });
      if (e.key === 'ArrowLeft') setDir({ x: -1, y: 0 });
      if (e.key === 'ArrowRight') setDir({ x: 1, y: 0 });
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => { if (score >= 10) onWin(); }, [score, onWin]);

  return (
    <div className="bg-black/90 border border-neon-green p-6 rounded-xl font-mono">
      <div className="grid grid-cols-20 grid-rows-20 gap-px bg-white/5 border border-white/10 w-[200px] h-[200px]">
        {Array.from({ length: 400 }).map((_, i) => {
          const x = i % 20;
          const y = Math.floor(i / 20);
          const isSnake = snake.some(s => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;
          return <div key={i} className={`w-full h-full ${isSnake ? 'bg-neon-green' : isFood ? 'bg-neon-red animate-pulse' : ''}`} />;
        })}
      </div>
      <div className="mt-2 text-center text-[10px] text-neon-green">BITS_COLLECTED: {score}</div>
    </div>
  );
};

const CodeBreaker = ({ onWin }: { onWin: () => void }) => {
  const [code, setCode] = useState('');
  const [input, setInput] = useState('');
  const [score, setScore] = useState(0);
  const codes = ['sudo rm -rf', 'chmod 777', 'grep -r', 'ssh root@host', 'nmap -sV', 'git push origin', 'docker-compose up'];

  useEffect(() => { setCode(codes[Math.floor(Math.random() * codes.length)]); }, [score]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value === code) {
      setScore(s => s + 1);
      setInput('');
      if (score + 1 >= 5) onWin();
    } else {
      setInput(e.target.value);
    }
  };

  return (
    <div className="bg-black/90 border border-neon-green p-6 rounded-xl font-mono text-center">
      <div className="text-xs text-white/40 mb-2 uppercase">Type to neutralize:</div>
      <div className="text-lg font-bold text-neon-green mb-4 tracking-widest">{code}</div>
      <input 
        type="text" value={input} onChange={handleChange} autoFocus
        className="bg-black border border-neon-green/30 p-2 text-center text-neon-green outline-none w-full"
      />
      <div className="mt-4 text-[10px] text-neon-green/60">NEUTRALIZED: {score}/5</div>
    </div>
  );
};

const TerminalHack = ({ onWin }: { onWin: () => void }) => {
  const [words, setWords] = useState<string[]>([]);
  const [target, setTarget] = useState('');
  const [attempts, setAttempts] = useState(4);
  const [history, setHistory] = useState<{ word: string; likeness: number }[]>([]);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const wordList = ['NETWORK', 'HACKING', 'CYBER', 'SECURITY', 'FIREWALL', 'DATABASE', 'ENCRYPT', 'DECRYPT', 'PASSWORD', 'TERMINAL'];

  const initGame = useCallback(() => {
    const selected = [...wordList].sort(() => 0.5 - Math.random()).slice(0, 8);
    setWords(selected);
    setTarget(selected[Math.floor(Math.random() * selected.length)]);
    setAttempts(4);
    setHistory([]);
    setStatus('playing');
  }, []);

  useEffect(() => { initGame(); }, [initGame]);

  const handleGuess = (word: string) => {
    if (status !== 'playing') return;
    if (word === target) {
      setStatus('won');
      setTimeout(onWin, 1000);
    } else {
      const likeness = word.split('').filter((char, i) => char === target[i]).length;
      setAttempts(a => a - 1);
      setHistory([{ word, likeness }, ...history]);
      if (attempts <= 1) setStatus('lost');
    }
  };

  return (
    <div className="bg-black/90 border border-neon-green p-6 rounded-xl font-mono w-full max-w-md">
      <div className="flex justify-between mb-4 text-neon-green border-b border-neon-green/20 pb-2">
        <span>TERMINAL_HACK</span>
        <span>ATTEMPTS: {attempts}</span>
      </div>
      {status === 'playing' ? (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            {words.map(w => <button key={w} onClick={() => handleGuess(w)} className="block w-full text-left hover:bg-neon-green hover:text-black px-2">{w}</button>)}
          </div>
          <div className="text-[10px] h-40 overflow-y-auto bg-black/50 p-2">
            {history.map((h, i) => <div key={i}>{h.word} - LIKENESS: {h.likeness}</div>)}
          </div>
        </div>
      ) : (
        <div className="text-center py-4">
          <h2 className={status === 'won' ? 'text-neon-green' : 'text-neon-red'}>{status === 'won' ? 'ACCESS_GRANTED' : 'LOCKOUT'}</h2>
          <button onClick={initGame} className="mt-4 border border-neon-green px-4 py-1 text-xs">REBOOT</button>
        </div>
      )}
    </div>
  );
};

// --- New Game: Packet Sniffer ---
const PacketSniffer = ({ onWin }: { onWin: () => void }) => {
  const [targetHex, setTargetHex] = useState('');
  const [options, setOptions] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);

  const generateHex = () => Math.floor(Math.random() * 16777215).toString(16).toUpperCase().padStart(6, '0');

  const nextRound = useCallback(() => {
    const target = generateHex();
    setTargetHex(target);
    const opts = [target, generateHex(), generateHex(), generateHex()].sort(() => Math.random() - 0.5);
    setOptions(opts);
  }, []);

  useEffect(() => {
    nextRound();
    const timer = setInterval(() => setTimeLeft(t => t > 0 ? t - 1 : 0), 1000);
    return () => clearInterval(timer);
  }, [nextRound]);

  const handleSelect = (hex: string) => {
    if (hex === targetHex) {
      setScore(s => s + 1);
      if (score + 1 >= 10) onWin();
      nextRound();
    } else {
      setTimeLeft(t => Math.max(0, t - 5));
    }
  };

  return (
    <div className="bg-black/90 border border-neon-green p-6 rounded-xl font-mono w-full max-w-md">
      <div className="flex justify-between mb-4 text-neon-green">
        <span>PACKET_SNIFFER</span>
        <span>TIME: {timeLeft}s</span>
      </div>
      <div className="text-center mb-8">
        <div className="text-[10px] text-white/40 mb-1">TARGET_PACKET_ID</div>
        <div className="text-3xl font-bold tracking-widest text-neon-green">{targetHex}</div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        {options.map(opt => (
          <button key={opt} onClick={() => handleSelect(opt)} className="border border-neon-green/30 py-3 hover:bg-neon-green hover:text-black transition-all">
            {opt}
          </button>
        ))}
      </div>
      <div className="mt-6 text-center text-xs text-neon-green/60">CAPTURED: {score}/10</div>
    </div>
  );
};

// --- Dark Web Search Component ---
const DarkWebSearch = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ title: string; url: string; desc: string; date: string }[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const mockData = [
    { title: '0-Day Exploit Marketplace', url: 'v3x7p2q...onion', desc: 'Premium exploits for enterprise systems. Verified sellers only.', date: '2026-04-01' },
    { title: 'Global Database Leaks v4', url: 'leakdb...onion', desc: 'Archive of 500+ leaked databases from 2025-2026.', date: '2026-03-28' },
    { title: 'Shadow Forum', url: 'shadow...onion', desc: 'The largest underground community for security researchers.', date: '2026-04-04' },
    { title: 'Onion Proxy Network', url: 'proxy...onion', desc: 'High-speed anonymous routing for deep web navigation.', date: '2026-02-15' },
    { title: 'Encrypted Mail Service', url: 'privmail...onion', desc: 'No-logs, end-to-end encrypted email for the dark net.', date: '2026-04-02' },
    { title: 'Hacker University', url: 'learn...onion', desc: 'Tutorials on advanced penetration testing and social engineering.', date: '2026-01-10' },
    { title: 'Crypto Mixer Pro', url: 'mix...onion', desc: 'Anonymize your transactions with our high-volume mixer.', date: '2026-03-20' },
    { title: 'Root Access Shop', url: 'root...onion', desc: 'Purchase SSH/RDP access to various global servers.', date: '2026-04-03' },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSearching(true);
    setResults([]);

    setTimeout(() => {
      const filtered = mockData.filter(item => 
        item.title.toLowerCase().includes(query.toLowerCase()) || 
        item.desc.toLowerCase().includes(query.toLowerCase())
      );
      
      if (filtered.length === 0) {
        setResults([{
          title: 'NO_RESULTS_FOUND',
          url: 'error_404.onion',
          desc: 'The requested node is either offline or protected by advanced encryption.',
          date: 'N/A'
        }]);
      } else {
        setResults(filtered);
      }
      setIsSearching(false);
    }, 1500);
  };

  return (
    <div className="bg-black/60 border border-neon-green/20 rounded-3xl p-8 min-h-[500px]">
      <div className="max-w-2xl mx-auto text-center mb-12">
        <h2 className="text-3xl font-bold mb-4 flex items-center justify-center gap-3">
          <Search className="text-neon-green" size={32} /> TOR_SEARCH_ENGINE
        </h2>
        <p className="text-sm text-white/40 font-mono mb-8">Searching 4.2M indexed .onion nodes across the hidden network.</p>
        
        <form onSubmit={handleSearch} className="relative group">
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the hidden web (e.g. exploits, leaks, forums)..." 
            className="w-full bg-black border-2 border-neon-green/30 rounded-2xl px-6 py-4 text-neon-green font-mono focus:border-neon-green outline-none transition-all pr-16"
          />
          <button 
            type="submit"
            disabled={isSearching}
            className="absolute right-3 top-3 bottom-3 bg-neon-green text-black px-6 rounded-xl font-bold hover:bg-white transition-all disabled:opacity-50"
          >
            {isSearching ? <RefreshCw className="animate-spin" size={20} /> : 'SCAN'}
          </button>
        </form>
      </div>

      <div className="space-y-6 max-w-3xl mx-auto">
        {isSearching ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-12 h-12 border-4 border-neon-green/20 border-t-neon-green rounded-full animate-spin" />
            <p className="font-mono text-xs text-neon-green animate-pulse tracking-widest">ROUTING_THROUGH_PROXIES...</p>
          </div>
        ) : (
          results.map((res, i) => (
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              key={i} 
              className="p-6 bg-white/5 border border-white/5 rounded-2xl hover:border-neon-green/30 transition-all group"
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-neon-green group-hover:underline cursor-pointer">{res.title}</h3>
                <span className="text-[10px] font-mono text-white/20 uppercase">{res.date}</span>
              </div>
              <div className="text-xs font-mono text-neon-green/60 mb-3 flex items-center gap-2">
                <Lock size={10} /> http://{res.url}
              </div>
              <p className="text-sm text-white/60 leading-relaxed">{res.desc}</p>
            </motion.div>
          ))
        )}
        
        {!isSearching && results.length === 0 && (
          <div className="text-center py-20 opacity-20">
            <Search size={64} className="mx-auto mb-4" />
            <p className="font-mono uppercase tracking-widest">Enter query to begin deep scan</p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Advanced Tools Components ---

const HashCracker = () => {
  const [input, setInput] = useState('');
  const [cracking, setCracking] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const startCrack = () => {
    if (!input) return;
    setCracking(true);
    setResult(null);
    setProgress(0);
    
    let p = 0;
    const interval = setInterval(() => {
      p += 5;
      setProgress(p);
      if (p >= 100) {
        clearInterval(interval);
        setCracking(false);
        setResult(`PLAINTEXT: ${input.split('').reverse().join('')}_decrypted`);
      }
    }, 100);
  };

  return (
    <div className="bg-black/60 border border-neon-green/20 p-6 rounded-xl">
      <h3 className="text-neon-green flex items-center gap-2 mb-4"><Hash size={18} /> HASH_CRACKER_V4</h3>
      <div className="space-y-4">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Enter MD5/SHA256 hash..." 
          className="w-full bg-black border border-neon-green/30 p-2 font-mono text-xs text-neon-green outline-none"
        />
        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-neon-green transition-all" style={{ width: `${progress}%` }} />
        </div>
        <button onClick={startCrack} disabled={cracking} className="w-full bg-neon-green text-black py-2 text-xs font-bold hover:bg-white transition-all disabled:opacity-50">
          {cracking ? 'BRUTE_FORCING...' : 'START_CRACK'}
        </button>
        {result && <div className="text-[10px] text-neon-green font-mono bg-neon-green/10 p-2 border border-neon-green/20">{result}</div>}
      </div>
    </div>
  );
};

const IPGeoTool = () => {
  const [ip, setIp] = useState('192.168.1.1');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const lookup = () => {
    setLoading(true);
    setTimeout(() => {
      setData({
        country: 'Uzbekistan',
        city: 'Tashkent',
        isp: 'NetHunter_ISP',
        lat: '41.2995',
        lon: '69.2401',
        proxy: 'DETECTED'
      });
      setLoading(false);
    }, 1000);
  };

  return (
    <div className="bg-black/60 border border-neon-green/20 p-6 rounded-xl">
      <h3 className="text-neon-green flex items-center gap-2 mb-4"><Globe size={18} /> IP_GEOLOCATOR</h3>
      <div className="flex gap-2 mb-4">
        <input 
          type="text" 
          value={ip}
          onChange={(e) => setIp(e.target.value)}
          className="flex-1 bg-black border border-neon-green/30 p-2 font-mono text-xs text-neon-green"
        />
        <button onClick={lookup} className="bg-neon-green/20 border border-neon-green text-neon-green px-4 text-xs hover:bg-neon-green hover:text-black">SCAN</button>
      </div>
      {loading ? <div className="text-center py-4 animate-pulse text-neon-green text-xs">LOCATING_NODE...</div> : data && (
        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
          <div className="text-white/40">COUNTRY:</div><div className="text-neon-green">{data.country}</div>
          <div className="text-white/40">CITY:</div><div className="text-neon-green">{data.city}</div>
          <div className="text-white/40">COORDS:</div><div className="text-neon-green">{data.lat}, {data.lon}</div>
          <div className="text-white/40">PROXY:</div><div className="text-neon-red">{data.proxy}</div>
        </div>
      )}
    </div>
  );
};

// --- Marketplace Component ---
const ExploitShop = ({ credits, onBuy }: { credits: number; onBuy: (item: ShopItem) => void }) => {
  const items: ShopItem[] = [
    { id: 'vpn', name: 'Quantum VPN', price: 500, desc: 'Reduces threat level by 50%.', icon: Shield, owned: false },
    { id: 'botnet', name: 'Mirai Botnet v2', price: 1200, desc: 'Increases XP gain by 2x.', icon: Zap, owned: false },
    { id: 'decrypter', name: 'AES-512 Decrypter', price: 800, desc: 'Unlock advanced missions.', icon: Unlock, owned: false },
    { id: 'spoof', name: 'MAC Spoofer', price: 300, desc: 'Hide from system logs.', icon: Ghost, owned: false },
    { id: 'satellite', name: 'Satellite Uplink', price: 2500, desc: 'Global coverage for all tools.', icon: Globe, owned: false },
    { id: 'hardware', name: 'Liquid Nitrogen CPU', price: 1500, desc: 'Faster tool execution.', icon: Cpu, owned: false },
  ];

  return (
    <div className="bg-black/60 border border-neon-green/20 rounded-3xl p-8">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold flex items-center gap-3"><ShoppingCart className="text-neon-green" /> EXPLOIT_MARKETPLACE</h2>
        <div className="bg-neon-green/10 border border-neon-green/30 px-4 py-2 rounded-xl text-neon-green font-mono font-bold">
          BALANCE: {credits}c
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(item => (
          <div key={item.id} className="bg-white/5 border border-white/5 p-6 rounded-2xl hover:border-neon-green/30 transition-all group">
            <div className="p-3 bg-neon-green/10 w-fit rounded-xl mb-4 group-hover:bg-neon-green/20 transition-colors">
              <item.icon className="text-neon-green" size={24} />
            </div>
            <h3 className="text-lg font-bold mb-1">{item.name}</h3>
            <p className="text-xs text-white/40 font-mono mb-4 h-8">{item.desc}</p>
            <div className="flex justify-between items-center">
              <span className="text-neon-green font-bold font-mono">{item.price}c</span>
              <button 
                onClick={() => onBuy(item)}
                disabled={credits < item.price}
                className="bg-neon-green text-black px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-white transition-all disabled:opacity-30"
              >
                PURCHASE
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- News Feed Component ---
const NewsFeed = () => {
  const news = [
    { title: 'Global Bank Hack', desc: 'Over $500M stolen in coordinated cyber attack.', time: '2h ago' },
    { title: 'New Zero-Day Found', desc: 'Critical vulnerability in major OS discovered.', time: '5h ago' },
    { title: 'DarkNet Market Shutdown', desc: 'Authorities seize major illegal marketplace.', time: '12h ago' },
    { title: 'Anonymous Statement', desc: 'Group releases manifesto on digital freedom.', time: '1d ago' },
  ];

  return (
    <div className="bg-black/60 border border-neon-green/20 p-6 rounded-xl">
      <h3 className="text-neon-green flex items-center gap-2 mb-4 uppercase tracking-widest text-xs font-mono"><Globe size={16} /> Dark_Net_News</h3>
      <div className="space-y-4">
        {news.map((n, i) => (
          <div key={i} className="border-l-2 border-neon-green/20 pl-4 py-1 hover:border-neon-green transition-all cursor-default">
            <div className="flex justify-between text-[10px] mb-1">
              <span className="text-neon-green font-bold">{n.title}</span>
              <span className="text-white/20">{n.time}</span>
            </div>
            <p className="text-[9px] text-white/40 leading-tight">{n.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const Base64Tool = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const encode = () => setOutput(btoa(input));
  const decode = () => { try { setOutput(atob(input)); } catch { setOutput('ERROR: INVALID_BASE64'); } };

  return (
    <div className="bg-black/60 border border-neon-green/20 p-6 rounded-xl">
      <h3 className="text-neon-green flex items-center gap-2 mb-4"><Code size={18} /> BASE64_CONVERTER</h3>
      <textarea 
        value={input} onChange={(e) => setInput(e.target.value)}
        className="w-full bg-black border border-neon-green/30 p-2 font-mono text-[10px] text-neon-green h-20 mb-2 outline-none"
        placeholder="Input text..."
      />
      <div className="flex gap-2 mb-2">
        <button onClick={encode} className="flex-1 bg-neon-green/20 border border-neon-green text-neon-green py-1 text-[10px] hover:bg-neon-green hover:text-black">ENCODE</button>
        <button onClick={decode} className="flex-1 bg-neon-green/20 border border-neon-green text-neon-green py-1 text-[10px] hover:bg-neon-green hover:text-black">DECODE</button>
      </div>
      <div className="bg-black border border-neon-green/10 p-2 font-mono text-[10px] text-white/60 break-all min-h-[40px]">
        {output || 'OUTPUT_STREAM...'}
      </div>
    </div>
  );
};

const BinaryTool = () => {
  const [val, setVal] = useState('');
  const toBinary = (s: string) => s.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');

  return (
    <div className="bg-black/60 border border-neon-green/20 p-6 rounded-xl">
      <h3 className="text-neon-green flex items-center gap-2 mb-4"><Hash size={18} /> BINARY_TRANSLATOR</h3>
      <input 
        type="text" value={val} onChange={(e) => setVal(e.target.value)}
        className="w-full bg-black border border-neon-green/30 p-2 font-mono text-[10px] text-neon-green mb-2 outline-none"
        placeholder="Text to binary..."
      />
      <div className="bg-black border border-neon-green/10 p-2 font-mono text-[9px] text-neon-green/60 break-all h-20 overflow-y-auto">
        {val ? toBinary(val) : '01000010 01001001 01001110 01000001 01010010 01011001'}
      </div>
    </div>
  );
};

// --- Tools Components ---

const PortScanner = () => {
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState<{ port: number; status: string; service: string }[]>([]);
  const ports = [21, 22, 23, 25, 53, 80, 110, 443, 3306, 8080];

  const startScan = () => {
    setScanning(true);
    setResults([]);
    let i = 0;
    const interval = setInterval(() => {
      if (i >= ports.length) {
        setScanning(false);
        clearInterval(interval);
        return;
      }
      const p = ports[i];
      setResults(prev => [...prev, { 
        port: p, 
        status: Math.random() > 0.7 ? 'OPEN' : 'CLOSED',
        service: p === 80 ? 'HTTP' : p === 443 ? 'HTTPS' : p === 22 ? 'SSH' : 'UNKNOWN'
      }]);
      i++;
    }, 400);
  };

  return (
    <div className="bg-black/60 border border-neon-green/20 p-6 rounded-xl">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-neon-green flex items-center gap-2"><Wifi size={18} /> PORT_SCANNER_V2</h3>
        <button onClick={startScan} disabled={scanning} className="bg-neon-green text-black px-4 py-1 text-xs font-bold disabled:opacity-50">
          {scanning ? 'SCANNING...' : 'START_SCAN'}
        </button>
      </div>
      <div className="space-y-2 font-mono text-xs">
        {results.map((r, i) => (
          <div key={i} className="flex justify-between border-b border-white/5 pb-1">
            <span>PORT {r.port}</span>
            <span className={r.status === 'OPEN' ? 'text-neon-green' : 'text-neon-red'}>{r.status}</span>
            <span className="text-white/40">{r.service}</span>
          </div>
        ))}
        {results.length === 0 && !scanning && <div className="text-center py-8 text-white/20 italic">Ready for network analysis...</div>}
      </div>
    </div>
  );
};

const PasswordGen = () => {
  const [pass, setPass] = useState('');
  const generate = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
    let result = '';
    for (let i = 0; i < 16; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
    setPass(result);
  };

  return (
    <div className="bg-black/60 border border-neon-green/20 p-6 rounded-xl">
      <h3 className="text-neon-green flex items-center gap-2 mb-4"><Key size={18} /> CRYPTO_GEN_X</h3>
      <div className="flex gap-2">
        <div className="flex-1 bg-black border border-neon-green/30 p-2 font-mono text-sm text-neon-green truncate">
          {pass || '****************'}
        </div>
        <button onClick={generate} className="bg-neon-green/20 border border-neon-green text-neon-green px-4 hover:bg-neon-green hover:text-black transition-all">
          GEN
        </button>
      </div>
      <p className="text-[10px] mt-2 text-white/40">AES-256 COMPLIANT ENTROPY GENERATION</p>
    </div>
  );
};

// --- Admin Panel Component ---
const AdminPanel = ({ allUsers, adminMessages, onSendMessage, onMarkRead }: { 
  allUsers: any[]; 
  adminMessages: any[];
  onSendMessage: (to: string, toEmail: string, subject: string, body: string) => void;
  onMarkRead: (msgId: string) => void;
}) => {
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [activeTab, setActiveTab] = useState<'inbox' | 'compose'>('inbox');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !subject || !body) return;
    onSendMessage(selectedUser.uid, selectedUser.email, subject, body);
    setSubject('');
    setBody('');
    setSelectedUser(null);
    setActiveTab('inbox');
  };

  return (
    <div className="bg-black/60 border border-neon-green/20 rounded-3xl p-8">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold flex items-center gap-3"><Shield className="text-neon-green" /> ADMIN_COMM_CENTER</h2>
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveTab('inbox')}
            className={`px-4 py-1 text-[10px] font-mono border ${activeTab === 'inbox' ? 'bg-neon-green text-black border-neon-green' : 'text-neon-green border-neon-green/30'}`}
          >
            INBOX ({adminMessages.filter(m => !m.read).length})
          </button>
          <button 
            onClick={() => setActiveTab('compose')}
            className={`px-4 py-1 text-[10px] font-mono border ${activeTab === 'compose' ? 'bg-neon-green text-black border-neon-green' : 'text-neon-green border-neon-green/30'}`}
          >
            COMPOSE
          </button>
        </div>
      </div>

      {activeTab === 'inbox' ? (
        <div className="space-y-4">
          {adminMessages.length === 0 ? (
            <div className="text-center py-10 text-white/20 font-mono italic">NO_INCOMING_TRANSMISSIONS</div>
          ) : (
            adminMessages.map(msg => (
              <div key={msg.id} className={`p-4 border rounded-xl transition-all ${msg.read ? 'bg-white/5 border-white/5 opacity-60' : 'bg-neon-green/5 border-neon-green/30'}`}>
                <div className="flex justify-between items-start mb-2">
                  <div className="text-xs font-bold text-neon-green">{msg.subject}</div>
                  <div className="text-[10px] text-white/20 font-mono">{new Date(msg.timestamp).toLocaleString()}</div>
                </div>
                <div className="text-[10px] text-white/40 mb-2 font-mono">FROM: {msg.fromEmail}</div>
                <p className="text-xs text-white/80 mb-4">{msg.body}</p>
                {!msg.read && (
                  <button onClick={() => onMarkRead(msg.id)} className="text-[10px] text-neon-green hover:underline">MARK_AS_READ</button>
                )}
              </div>
            ))
          )}
        </div>
      ) : (
        <form onSubmit={handleSend} className="space-y-4 max-w-xl">
          <div>
            <label className="block text-[10px] text-white/40 font-mono mb-1">SELECT_RECIPIENT</label>
            <select 
              className="w-full bg-black border border-neon-green/30 p-2 text-neon-green text-xs outline-none"
              onChange={(e) => setSelectedUser(allUsers.find(u => u.uid === e.target.value))}
              value={selectedUser?.uid || ''}
            >
              <option value="">-- SELECT USER --</option>
              {allUsers.map(u => (
                <option key={u.uid} value={u.uid}>{u.email} ({u.displayName})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] text-white/40 font-mono mb-1">SUBJECT</label>
            <input 
              type="text" 
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-black border border-neon-green/30 p-2 text-neon-green text-xs outline-none"
              placeholder="System Alert / Update / Warning..."
            />
          </div>
          <div>
            <label className="block text-[10px] text-white/40 font-mono mb-1">MESSAGE_BODY</label>
            <textarea 
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full bg-black border border-neon-green/30 p-2 text-neon-green text-xs outline-none h-32"
              placeholder="Enter your message here..."
            />
          </div>
          <button type="submit" className="w-full bg-neon-green text-black py-2 font-bold text-xs hover:bg-white transition-all">SEND_TRANSMISSION</button>
        </form>
      )}
    </div>
  );
};

// --- Mailbox Component ---
const Mailbox = ({ messages, onMarkRead }: { messages: any[]; onMarkRead: (id: string) => void }) => {
  return (
    <div className="bg-black/60 border border-neon-green/20 rounded-3xl p-8">
      <h2 className="text-2xl font-bold flex items-center gap-3 mb-8"><Mail className="text-neon-green" /> SECURE_MAILBOX</h2>
      <div className="space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-10 text-white/20 font-mono italic">NO_MESSAGES_FOUND</div>
        ) : (
          messages.map(msg => (
            <div key={msg.id} className={`p-4 border rounded-xl transition-all ${msg.read ? 'bg-white/5 border-white/5 opacity-60' : 'bg-neon-green/5 border-neon-green/30'}`}>
              <div className="flex justify-between items-start mb-2">
                <div className="text-xs font-bold text-neon-green">{msg.subject}</div>
                <div className="text-[10px] text-white/20 font-mono">{new Date(msg.timestamp).toLocaleString()}</div>
              </div>
              <p className="text-xs text-white/80 mb-4">{msg.body}</p>
              {!msg.read && (
                <button onClick={() => onMarkRead(msg.id)} className="text-[10px] text-neon-green hover:underline">MARK_AS_READ</button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// --- Contact Admin Component ---
const ContactAdmin = ({ onSend }: { onSend: (subject: string, body: string) => void }) => {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !body) return;
    onSend(subject, body);
    setSubject('');
    setBody('');
  };

  return (
    <div className="bg-black/60 border border-neon-green/20 p-6 rounded-xl">
      <h3 className="text-neon-green flex items-center gap-2 mb-4"><MessageSquare size={18} /> CONTACT_ADMIN</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input 
          type="text" 
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject..." 
          className="w-full bg-black border border-neon-green/30 p-2 font-mono text-xs text-neon-green outline-none"
        />
        <textarea 
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Message..." 
          className="w-full bg-black border border-neon-green/30 p-2 font-mono text-xs text-neon-green outline-none h-24"
        />
        <button type="submit" className="w-full bg-neon-green text-black py-2 text-xs font-bold hover:bg-white transition-all">SEND_MESSAGE</button>
      </form>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [view, setView] = useState<ViewType>('dashboard');
  const [activeGame, setActiveGame] = useState<GameType>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [adminMessages, setAdminMessages] = useState<any[]>([]);
  
  const [stats, setStats] = useState({ hacks: 0, dodges: 0, leaks: 0, streams: 0, breaks: 0, sniffers: 0 });
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [credits, setCredits] = useState(100);
  const [overclock, setOverclock] = useState(false);
  const [dailyClaimed, setDailyClaimed] = useState(false);
  const [terminalText, setTerminalText] = useState<string[]>([]);
  const [inventory, setInventory] = useState<string[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([
    { id: 'first_hack', title: 'Script Kiddie', desc: 'Complete your first hack.', icon: Terminal, unlocked: false },
    { id: 'rich', title: 'Wealthy', desc: 'Accumulate 1000 credits.', icon: CreditCard, unlocked: false },
    { id: 'master', title: 'Elite Hacker', desc: 'Reach Level 10.', icon: Trophy, unlocked: false },
  ]);
  const [missions, setMissions] = useState<Mission[]>([
    { id: 1, title: 'Complete 3 Terminal Hacks', reward: 150, completed: false, progress: 0, target: 3 },
    { id: 2, title: 'Reach 50 Score in Dodge', reward: 200, completed: false, progress: 0, target: 50 },
    { id: 3, title: 'Fix 5 Memory Leaks', reward: 100, completed: false, progress: 0, target: 5 },
    { id: 4, title: 'Capture 20 Packets', reward: 300, completed: false, progress: 0, target: 20 },
  ]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  const addTerminalLine = (text: string) => {
    setTerminalText(prev => [...prev, `[${new Date().toLocaleTimeString()}] > ${text}`].slice(-15));
  };

  // --- Firebase Auth & Data Sync ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        addTerminalLine(`AUTH_SUCCESS: USER_${u.uid.slice(0, 6)} CONNECTED.`);
        // Check if initial admin
        if (u.email === 'mominyu055@gmail.com') {
          setIsAdmin(true);
        }
        
        // Load or Create User Profile
        const userRef = doc(db, 'users', u.uid);
        try {
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const data = userSnap.data();
            setStats(data.stats || { hacks: 0, dodges: 0, leaks: 0, streams: 0, breaks: 0, sniffers: 0 });
            setXp(data.xp || 0);
            setLevel(data.level || 1);
            setCredits(data.credits || 100);
            setInventory(data.inventory || []);
            setIsAdmin(data.role === 'admin' || u.email === 'mominyu055@gmail.com');
          } else {
            // Create initial profile
            const initialData = {
              uid: u.uid,
              email: u.email,
              displayName: u.displayName,
              photoURL: u.photoURL,
              role: u.email === 'mominyu055@gmail.com' ? 'admin' : 'user',
              xp: 0,
              level: 1,
              credits: 100,
              stats: { hacks: 0, dodges: 0, leaks: 0, streams: 0, breaks: 0, sniffers: 0 },
              inventory: [],
              lastLogin: new Date().toISOString()
            };
            await setDoc(userRef, initialData);
            addTerminalLine('INITIAL_PROFILE_CREATED.');
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${u.uid}`);
        }
      } else {
        setIsAdmin(false);
        setStats({ hacks: 0, dodges: 0, leaks: 0, streams: 0, breaks: 0, sniffers: 0 });
        setXp(0);
        setLevel(1);
        setCredits(100);
        setInventory([]);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Sync data to Firestore on changes
  const syncToFirestore = useCallback(async () => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    try {
      await updateDoc(userRef, {
        xp,
        level,
        credits,
        stats,
        inventory,
        lastLogin: new Date().toISOString()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  }, [user, xp, level, credits, stats, inventory]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (user) syncToFirestore();
    }, 2000); // Debounce sync
    return () => clearTimeout(timer);
  }, [xp, level, credits, stats, inventory, syncToFirestore]);

  // Admin: Load all users
  useEffect(() => {
    if (!isAdmin) return;
    const q = query(collection(db, 'users'), orderBy('xp', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => doc.data());
      setAllUsers(usersData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });
    return () => unsubscribe();
  }, [isAdmin]);

  // Messages: Load user messages
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'messages'), where('to', '==', user.uid), orderBy('timestamp', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'messages');
    });
    return () => unsubscribe();
  }, [user]);

  // Messages: Load admin messages
  useEffect(() => {
    if (!isAdmin) return;
    const q = query(collection(db, 'messages'), where('to', '==', 'admin'), orderBy('timestamp', 'desc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAdminMessages(msgs);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'messages');
    });
    return () => unsubscribe();
  }, [isAdmin]);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login Error:', error);
      addTerminalLine('ERROR: AUTH_FAILED.');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setView('dashboard');
      addTerminalLine('AUTH_TERMINATED: USER_DISCONNECTED.');
    } catch (error) {
      console.error('Logout Error:', error);
    }
  };

  const updateUserByAdmin = async (uid: string, data: any) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'users', uid), data);
      addTerminalLine(`ADMIN: USER_${uid.slice(0, 6)} UPDATED.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    }
  };

  const deleteUserByAdmin = async (uid: string) => {
    if (!isAdmin) return;
    if (!confirm('Are you sure you want to terminate this user?')) return;
    try {
      await deleteDoc(doc(db, 'users', uid));
      addTerminalLine(`ADMIN: USER_${uid.slice(0, 6)} TERMINATED.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
    }
  };

  const sendMessage = async (to: string, toEmail: string, subject: string, body: string) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'messages'), {
        from: user.uid,
        fromEmail: user.email,
        to,
        toEmail,
        subject,
        body,
        timestamp: new Date().toISOString(),
        read: false
      });
      addTerminalLine(`MESSAGE_SENT: ${subject.slice(0, 15)}...`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'messages');
    }
  };

  const markMessageRead = async (msgId: string) => {
    try {
      await updateDoc(doc(db, 'messages', msgId), { read: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `messages/${msgId}`);
    }
  };

  const handleBuy = (item: ShopItem) => {
    if (credits >= item.price) {
      setCredits(prev => prev - item.price);
      setInventory(prev => [...prev, item.id]);
      addTerminalLine(`PURCHASE_SUCCESS: ${item.name} ADDED TO INVENTORY.`);
    } else {
      addTerminalLine(`ERROR: INSUFFICIENT_CREDITS for ${item.name}.`);
    }
  };

  const claimDaily = () => {
    if (!dailyClaimed) {
      setCredits(prev => prev + 100);
      setDailyClaimed(true);
      addTerminalLine('DAILY_REWARD_CLAIMED: +100 CREDITS.');
    }
  };

  const toggleOverclock = () => {
    setOverclock(!overclock);
    addTerminalLine(overclock ? 'SYSTEM_STABILIZED: OVERCLOCK_OFF' : 'WARNING: SYSTEM_OVERCLOCK_ACTIVE. CPU_LOAD_CRITICAL.');
  };

  const checkAchievements = useCallback(() => {
    setAchievements(prev => prev.map(ach => {
      if (ach.unlocked) return ach;
      if (ach.id === 'first_hack' && (stats.hacks > 0)) {
        addTerminalLine(`ACHIEVEMENT_UNLOCKED: ${ach.title}`);
        return { ...ach, unlocked: true };
      }
      if (ach.id === 'rich' && credits >= 1000) {
        addTerminalLine(`ACHIEVEMENT_UNLOCKED: ${ach.title}`);
        return { ...ach, unlocked: true };
      }
      return ach;
    }));
  }, [stats, credits]);

  useEffect(() => { checkAchievements(); }, [checkAchievements]);

  useEffect(() => {
    addTerminalLine('NETHUNTER_UZ OS v6.0.0 LOADED.');
    addTerminalLine('SECURE_TUNNEL_ESTABLISHED: 127.0.0.1 -> DARK_NET');
  }, []);

  useEffect(() => { terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [terminalText]);

  const handleWin = (type: GameType) => {
    addTerminalLine(`SUCCESS: ${type?.toUpperCase()} COMPLETED. +50 XP, +25 CREDITS.`);
    setXp(prev => prev + 50);
    setCredits(prev => prev + 25);
    setStats(prev => ({ ...prev, [type === 'snake' ? 'streams' : type === 'typing' ? 'breaks' : type + 's']: prev[type === 'snake' ? 'streams' : type === 'typing' ? 'breaks' : type + 's' as keyof typeof stats] + 1 }));
    
    if (xp + 50 >= level * 500) {
      setLevel(l => l + 1);
      addTerminalLine(`LEVEL_UP: SECURITY CLEARANCE INCREASED TO LVL ${level + 1}`);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden text-white font-sans">
      <MatrixBackground />
      <div className="scanline" />

      {/* Navigation Bar */}
      <header className="relative z-30 border-b border-neon-green/30 bg-black/90 backdrop-blur-xl p-4 sticky top-0">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => { setView('dashboard'); setActiveGame(null); }}>
            <div className="relative">
              <Skull className="text-neon-green animate-pulse" size={32} />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-neon-green rounded-full animate-ping" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tighter glitch text-neon-green leading-none">NetHunterUz</h1>
              <div className="flex items-center gap-2 mt-1">
                <div className="h-1 w-12 bg-neon-green/20 rounded-full overflow-hidden">
                  <div className="h-full bg-neon-green" style={{ width: `${(xp % 500) / 5}%` }} />
                </div>
                <span className="text-[8px] font-mono text-neon-green/60 uppercase">LVL {level}</span>
              </div>
            </div>
          </div>

          <nav className="hidden lg:flex gap-6 font-mono text-[10px] tracking-widest">
            <NavBtn active={view === 'dashboard'} icon={Home} label="ROOT" onClick={() => { setView('dashboard'); setActiveGame(null); }} />
            <NavBtn active={view === 'search'} icon={Search} label="SEARCH" onClick={() => setView('search')} />
            <NavBtn active={view === 'tools'} icon={Code} label="TOOLS" onClick={() => setView('tools')} />
            <NavBtn active={view === 'shop'} icon={ShoppingCart} label="SHOP" onClick={() => setView('shop')} />
            <NavBtn active={view === 'leaderboard'} icon={Trophy} label="RANK" onClick={() => setView('leaderboard')} />
            <NavBtn active={view === 'chat'} icon={MessageSquare} label="CHAT" onClick={() => setView('chat')} />
            <NavBtn active={view === 'mailbox'} icon={Mail} label="MAIL" onClick={() => setView('mailbox')} />
            <NavBtn active={view === 'profile'} icon={Users} label="USER" onClick={() => setView('profile')} />
            <NavBtn active={view === 'settings'} icon={Settings} label="CONF" onClick={() => setView('settings')} />
          </nav>

          <div className="flex items-center gap-6 font-mono">
            {isAdmin && (
              <button 
                onClick={() => setView('admin')}
                className={`flex items-center gap-2 text-[10px] font-mono transition-all ${view === 'admin' ? 'text-neon-red' : 'text-white/40 hover:text-neon-red'}`}
              >
                <Shield size={14} /> ADMIN_PANEL
              </button>
            )}
            <div className="text-right hidden sm:block">
              <div className="text-[10px] text-white/40 uppercase">Credits</div>
              <div className="text-neon-green font-bold flex items-center justify-end gap-1"><Zap size={12} /> {credits}</div>
            </div>
            {user ? (
              <div className="flex items-center gap-3 border-l border-white/10 pl-6">
                <img src={user.photoURL || ''} alt="avatar" className="w-8 h-8 rounded-full border border-neon-green/30" referrerPolicy="no-referrer" />
                <button onClick={handleLogout} className="text-[10px] font-mono text-white/40 hover:text-neon-red transition-all">DISCONNECT</button>
              </div>
            ) : (
              <button onClick={handleLogin} className="bg-neon-green text-black px-4 py-1 rounded-lg text-[10px] font-bold hover:bg-white transition-all">CONNECT</button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-20 max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Sidebar */}
        <div className="lg:col-span-3 space-y-6">
          {/* User Profile Summary */}
          <div className="bg-black/60 border border-neon-green/20 p-5 rounded-2xl backdrop-blur-md cursor-pointer hover:border-neon-green/50 transition-all" onClick={() => setView('profile')}>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-neon-green/10 border border-neon-green/30 flex items-center justify-center overflow-hidden">
                {user ? (
                  <img src={user.photoURL || ''} alt="avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <Ghost size={24} className="text-neon-green" />
                )}
              </div>
              <div>
                <h3 className="text-sm font-bold text-neon-green truncate max-w-[120px]">
                  {user ? user.displayName : 'Hunter_#4921'}
                </h3>
                <p className="text-[10px] text-white/40 font-mono">{isAdmin ? 'ADMIN_OPERATIVE' : 'ELITE_OPERATIVE'}</p>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-mono">
                <span className="text-white/40">XP PROGRESS</span>
                <span className="text-neon-green">{xp % 500}/500</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-neon-green shadow-[0_0_10px_#0f0]" style={{ width: `${(xp % 500) / 5}%` }} />
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className={`bg-black/60 border p-5 rounded-2xl backdrop-blur-md transition-all ${overclock ? 'border-neon-red shadow-[0_0_15px_rgba(255,0,0,0.3)]' : 'border-neon-green/20'}`}>
            <div className="flex justify-between items-center mb-4">
              <h2 className={`font-mono text-xs flex items-center gap-2 uppercase tracking-widest ${overclock ? 'text-neon-red' : 'text-neon-green'}`}>
                <ActivityIcon size={16} /> System_Health
              </h2>
              <button onClick={toggleOverclock} className={`text-[8px] px-2 py-0.5 rounded border font-bold ${overclock ? 'bg-neon-red text-black border-neon-red' : 'border-neon-green/30 text-neon-green'}`}>
                {overclock ? 'OC_ON' : 'OC_OFF'}
              </button>
            </div>
            <div className="space-y-3 font-mono text-[10px]">
              <StatusLine label="CPU_LOAD" val={overclock ? `${Math.floor(Math.random() * 20 + 80)}%` : `${Math.floor(Math.random() * 15 + 10)}%`} color={overclock ? 'text-neon-red' : 'text-neon-green'} />
              <StatusLine label="MEM_USAGE" val={overclock ? '3.4GB' : '1.8GB'} color={overclock ? 'text-neon-red' : 'text-neon-green'} />
              <StatusLine label="VPN_STATUS" val={inventory.includes('vpn') ? 'QUANTUM_SECURE' : 'ENCRYPTED'} color="text-neon-green" />
              <StatusLine label="THREAT_LVL" val={inventory.includes('spoof') ? 'MINIMAL' : 'LOW'} color="text-yellow-500" />
              <StatusLine label="SATELLITE" val={inventory.includes('satellite') ? 'CONNECTED' : 'OFFLINE'} color={inventory.includes('satellite') ? 'text-neon-green' : 'text-white/20'} />
            </div>
          </div>

          {/* Daily Reward */}
          {!dailyClaimed && (
            <div className="bg-neon-green/10 border border-neon-green/40 p-4 rounded-2xl text-center">
              <p className="text-[10px] font-mono text-neon-green mb-2 tracking-tighter">DAILY_REWARD_AVAILABLE</p>
              <button onClick={claimDaily} className="w-full bg-neon-green text-black py-1.5 rounded-lg text-[10px] font-bold hover:bg-white transition-all">CLAIM_100C</button>
            </div>
          )}

          {/* News Feed */}
          <NewsFeed />

          {/* Contact Admin */}
          {user && !isAdmin && (
            <ContactAdmin onSend={(s, b) => sendMessage('admin', 'admin@nethunter.uz', s, b)} />
          )}

          {/* Console */}
          <div className="bg-black border border-neon-green/40 rounded-2xl overflow-hidden shadow-2xl">
            <div className="bg-neon-green/10 p-2 border-b border-neon-green/20 flex justify-between items-center">
              <span className="text-[8px] font-mono text-neon-green uppercase font-bold tracking-tighter">Hunter_Console_v6</span>
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-neon-red/50" />
                <div className="w-1.5 h-1.5 rounded-full bg-neon-green/50" />
              </div>
            </div>
            <div className="p-4 font-mono text-[9px] h-40 overflow-y-auto space-y-1 scrollbar-hide">
              {terminalText.map((line, i) => <div key={i} className="text-neon-green/70 leading-tight">{line}</div>)}
              <div ref={terminalEndRef} />
              <div className="flex items-center gap-1"><span className="text-neon-green animate-pulse">_</span></div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="lg:col-span-9">
          {!user && !loading ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-20">
              <Lock size={64} className="text-neon-red mb-6 animate-pulse" />
              <h2 className="text-3xl font-bold mb-4">ACCESS_DENIED</h2>
              <p className="text-white/40 font-mono mb-8 max-w-md mx-auto">Secure authentication required to access NetHunterUz core modules. Connect your Google account to establish a secure tunnel.</p>
              <button 
                onClick={handleLogin}
                className="bg-neon-green text-black px-8 py-3 rounded-2xl font-bold text-lg hover:bg-white transition-all flex items-center gap-3 mx-auto"
              >
                <Globe size={24} /> ESTABLISH_CONNECTION
              </button>
            </div>
          ) : loading ? (
            <div className="flex flex-col items-center justify-center h-full py-20">
              <RefreshCw size={48} className="text-neon-green animate-spin mb-4" />
              <p className="font-mono text-xs text-neon-green animate-pulse">DECRYPTING_USER_DATA...</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
            {view === 'dashboard' && !activeGame && (
              <motion.div 
                key="dashboard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
                className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
              >
                <GameCard title="Terminal Hack" desc="Bypass encrypted nodes." icon={Terminal} diff="MED" onClick={() => setActiveGame('terminal')} />
                <GameCard title="Firewall Dodge" desc="Avoid data packets." icon={Shield} diff="HARD" onClick={() => setActiveGame('dodge')} />
                <GameCard title="Memory Leak" desc="Fix corrupted blocks." icon={Database} diff="EASY" onClick={() => setActiveGame('memory')} />
                <GameCard title="Data Stream" desc="Collect network bits." icon={Zap} diff="MED" onClick={() => setActiveGame('snake')} />
                <GameCard title="Code Breaker" desc="Destroy malicious code." icon={Code} diff="HARD" onClick={() => setActiveGame('typing')} />
                <GameCard title="Packet Sniffer" desc="Match hex signatures." icon={Hash} diff="MED" onClick={() => setActiveGame('sniffer')} />
                
                <div className="md:col-span-2 xl:col-span-3 bg-gradient-to-r from-neon-green/10 to-transparent border border-neon-green/20 p-8 rounded-3xl flex items-center justify-between overflow-hidden relative group">
                  <div className="relative z-10">
                    <h3 className="text-2xl font-bold mb-2">Deep Web Core Access</h3>
                    <p className="text-sm text-white/40 font-mono mb-6 max-w-md">The ultimate challenge awaits. Reach Level 10 to unlock the central mainframe and claim your legend status.</p>
                    <button className="bg-neon-green text-black px-8 py-2 font-bold text-xs hover:bg-white transition-all">LOCKED_SEQUENCE</button>
                  </div>
                  <Unlock size={120} className="text-neon-green/5 absolute -right-4 -bottom-4 group-hover:scale-110 transition-transform" />
                </div>
              </motion.div>
            )}

            {view === 'mailbox' && (
              <motion.div key="mailbox" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                <Mailbox messages={messages} onMarkRead={markMessageRead} />
              </motion.div>
            )}

            {activeGame && (
              <motion.div key="game" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }} className="flex flex-col items-center">
                <div className="w-full flex justify-between items-center mb-8">
                  <button onClick={() => setActiveGame(null)} className="text-neon-green hover:text-white font-mono text-xs flex items-center gap-2">
                    <ChevronRight className="rotate-180" size={14} /> EXIT_TO_ROOT
                  </button>
                  <div className="flex items-center gap-2 text-neon-red font-mono text-[10px] animate-pulse">
                    <AlertTriangle size={14} /> ACTIVE_INTRUSION_DETECTED
                  </div>
                </div>
                {activeGame === 'terminal' && <TerminalHack onWin={() => handleWin('terminal')} />}
                {activeGame === 'sniffer' && <PacketSniffer onWin={() => handleWin('sniffer')} />}
                {activeGame === 'dodge' && <CyberDodge onWin={() => handleWin('dodge')} />}
                {activeGame === 'memory' && <MemoryLeak onWin={() => handleWin('memory')} />}
                {activeGame === 'snake' && <DataStream onWin={() => handleWin('snake')} />}
                {activeGame === 'typing' && <CodeBreaker onWin={() => handleWin('typing')} />}
              </motion.div>
            )}

            {view === 'tools' && (
              <motion.div key="tools" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <PortScanner />
                <PasswordGen />
                <HashCracker />
                <IPGeoTool />
                <Base64Tool />
                <BinaryTool />
                <div className="md:col-span-2 bg-black/40 border border-neon-green/20 p-8 rounded-3xl text-center">
                  <h3 className="text-xl font-bold mb-4">Advanced Hacker Toolkit</h3>
                  <p className="text-sm text-white/40 font-mono mb-6">More tools like SQL Injector, DDoS Simulator, and Proxy Rotator are coming soon.</p>
                  <div className="flex justify-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center"><Database size={20} /></div>
                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center"><Wifi size={20} /></div>
                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center"><Lock size={20} /></div>
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'settings' && (
              <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-black/60 border border-neon-green/20 rounded-3xl p-8">
                <h2 className="text-2xl font-bold mb-8 flex items-center gap-3"><Settings className="text-neon-green" /> System_Configuration</h2>
                <div className="space-y-8 max-w-xl">
                  <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div>
                      <div className="font-bold">Matrix Background</div>
                      <div className="text-[10px] text-white/40">Enable dynamic canvas animation.</div>
                    </div>
                    <div className="w-10 h-5 bg-neon-green rounded-full relative"><div className="absolute right-1 top-1 w-3 h-3 bg-black rounded-full" /></div>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div>
                      <div className="font-bold">Audio Feedback</div>
                      <div className="text-[10px] text-white/40">Mechanical keyboard and system sounds.</div>
                    </div>
                    <div className="w-10 h-5 bg-white/10 rounded-full relative"><div className="absolute left-1 top-1 w-3 h-3 bg-white/40 rounded-full" /></div>
                  </div>
                  <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl border border-white/5">
                    <div>
                      <div className="font-bold">Glitch Intensity</div>
                      <div className="text-[10px] text-white/40">Adjust visual distortion levels.</div>
                    </div>
                    <input type="range" className="accent-neon-green" />
                  </div>
                  <button className="w-full bg-neon-red/20 border border-neon-red text-neon-red py-3 rounded-2xl font-bold text-xs hover:bg-neon-red hover:text-black transition-all">FACTORY_RESET_SYSTEM</button>
                </div>
              </motion.div>
            )}

            {view === 'shop' && <ExploitShop credits={credits} onBuy={handleBuy} />}

            {view === 'profile' && (
              <motion.div key="profile" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                <div className="bg-black/60 border border-neon-green/20 p-8 rounded-3xl flex flex-col md:flex-row gap-8 items-center">
                  <div className="w-32 h-32 rounded-full bg-neon-green/10 border-2 border-neon-green flex items-center justify-center shadow-[0_0_30px_rgba(0,255,0,0.2)] overflow-hidden">
                    {user ? (
                      <img src={user.photoURL || ''} alt="avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <Ghost size={64} className="text-neon-green" />
                    )}
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h2 className="text-3xl font-bold mb-2">{user ? user.displayName : 'Hunter_#4921'}</h2>
                    <p className="text-neon-green font-mono text-sm mb-4 tracking-widest">RANK: {isAdmin ? 'ADMIN_SHADOW_OPERATIVE' : 'ELITE_SHADOW_OPERATIVE'}</p>
                    <div className="flex flex-wrap justify-center md:justify-start gap-4">
                      <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                        <div className="text-[10px] text-white/40 uppercase">Total XP</div>
                        <div className="text-lg font-bold text-neon-green">{xp}</div>
                      </div>
                      <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                        <div className="text-[10px] text-white/40 uppercase">Hacks</div>
                        <div className="text-lg font-bold text-neon-green">{stats.hacks}</div>
                      </div>
                      <div className="bg-white/5 px-4 py-2 rounded-xl border border-white/10">
                        <div className="text-[10px] text-white/40 uppercase">Credits</div>
                        <div className="text-lg font-bold text-neon-green">{credits}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="bg-black/60 border border-neon-green/20 p-8 rounded-3xl">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><Award className="text-neon-green" /> Achievements</h3>
                    <div className="space-y-4">
                      {achievements.map(ach => (
                        <div key={ach.id} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${ach.unlocked ? 'bg-neon-green/10 border-neon-green/30' : 'bg-white/5 border-white/5 opacity-40'}`}>
                          <div className={`p-2 rounded-lg ${ach.unlocked ? 'bg-neon-green/20 text-neon-green' : 'bg-white/10 text-white/40'}`}>
                            <ach.icon size={20} />
                          </div>
                          <div>
                            <div className="text-sm font-bold">{ach.title}</div>
                            <div className="text-[10px] text-white/60">{ach.desc}</div>
                          </div>
                          {ach.unlocked && <div className="ml-auto text-neon-green"><ZapIcon size={16} /></div>}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-black/60 border border-neon-green/20 p-8 rounded-3xl">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2"><Target className="text-neon-green" /> Mission_Log</h3>
                    <div className="space-y-6">
                      {missions.map(m => (
                        <div key={m.id} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className={m.completed ? 'text-neon-green line-through' : 'text-white'}>{m.title}</span>
                            <span className="text-neon-green font-mono text-xs">+{m.reward}c</span>
                          </div>
                          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                            <div className="h-full bg-neon-green transition-all" style={{ width: m.completed ? '100%' : `${(m.progress / m.target) * 100}%` }} />
                          </div>
                          <div className="text-[10px] text-white/40 font-mono text-right">{m.completed ? 'COMPLETED' : `${m.progress}/${m.target}`}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'leaderboard' && (
              <motion.div key="leaderboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-black/60 border border-neon-green/20 rounded-3xl p-8">
                <h2 className="text-2xl font-bold mb-8 flex items-center gap-3"><Trophy className="text-yellow-500" /> Global_Hacker_Rankings</h2>
                <div className="space-y-4">
                  {[
                    { name: 'ZeroCool', xp: 15400, level: 32 },
                    { name: 'AcidBurn', xp: 14200, level: 29 },
                    { name: 'LordNikon', xp: 12800, level: 27 },
                    { name: 'PhantomPhreak', xp: 11500, level: 24 },
                    { name: 'CerealKiller', xp: 9800, level: 21 },
                  ].map((h, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white/5 border border-white/5 rounded-xl hover:border-neon-green/30 transition-all">
                      <div className="flex items-center gap-4">
                        <span className="text-neon-green font-mono font-bold">#{i+1}</span>
                        <div className="w-8 h-8 rounded-full bg-neon-green/10 flex items-center justify-center"><Ghost size={16} /></div>
                        <span className="font-bold">{h.name}</span>
                      </div>
                      <div className="flex items-center gap-8 font-mono text-xs">
                        <span className="text-white/40">LVL {h.level}</span>
                        <span className="text-neon-green">{h.xp} XP</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {view === 'chat' && (
              <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-black/60 border border-neon-green/20 rounded-3xl flex flex-col h-[500px]">
                <div className="p-4 border-b border-neon-green/20 flex justify-between items-center bg-neon-green/5">
                  <span className="text-xs font-mono font-bold flex items-center gap-2"><Users size={14} /> DARK_NET_IRC_CHANNEL</span>
                  <span className="text-[10px] text-neon-green">248 USERS ONLINE</span>
                </div>
                <div className="flex-1 p-6 overflow-y-auto space-y-4 font-mono text-xs">
                  <ChatMsg user="Admin" msg="Welcome to the network. Stay anonymous." color="text-neon-red" />
                  <ChatMsg user="Ghost_99" msg="Anyone got the exploit for Node_7?" />
                  <ChatMsg user="Viper" msg="Check the shop, it's there for 500 credits." />
                  <ChatMsg user="Hunter_#4921" msg="Just reached Level 5! Core access soon." color="text-neon-green" />
                  <ChatMsg user="Shadow" msg="Nice work. The core is tough though." />
                </div>
                <div className="p-4 border-t border-neon-green/20 flex gap-2">
                  <input type="text" placeholder="Type encrypted message..." className="flex-1 bg-black border border-neon-green/30 rounded-lg px-4 py-2 text-xs outline-none focus:border-neon-green" />
                  <button className="bg-neon-green text-black px-6 py-2 rounded-lg font-bold text-xs">SEND</button>
                </div>
              </motion.div>
            )}

            {view === 'search' && <DarkWebSearch />}

            {view === 'admin' && isAdmin && (
              <motion.div key="admin" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}>
                <AdminPanel 
                  allUsers={allUsers} 
                  adminMessages={adminMessages}
                  onSendMessage={sendMessage}
                  onMarkRead={markMessageRead}
                />
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </main>

      <footer className="relative z-30 mt-12 border-t border-neon-green/10 p-10 text-center font-mono text-[9px] text-white/20 bg-black/80">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 text-left">
          <div>
            <h4 className="text-white/40 mb-4 uppercase tracking-widest">Network_Status</h4>
            <p>Mainframe: ONLINE</p>
            <p>Nodes: 4,291 ACTIVE</p>
            <p>Encryption: AES-256-GCM</p>
          </div>
          <div>
            <h4 className="text-white/40 mb-4 uppercase tracking-widest">Legal_Notice</h4>
            <p>All activities are simulated.</p>
            <p>No real data is accessed.</p>
            <p>Stay within the sandbox.</p>
          </div>
          <div>
            <h4 className="text-white/40 mb-4 uppercase tracking-widest">Developer_Logs</h4>
            <p>Version: 6.0.0-STABLE</p>
            <p>Build: 0x4A92B</p>
            <p>Region: ASIA-EAST-1</p>
          </div>
        </div>
        <p>© 2026 NETHUNTER_UZ // THE ULTIMATE HACKER EXPERIENCE</p>
      </footer>
    </div>
  );
}

function NavBtn({ active, icon: Icon, label, onClick }: { active: boolean; icon: any; label: string; onClick: () => void }) {
  return (
    <button 
      onClick={onClick} 
      className={`flex items-center gap-2 transition-all hover:text-neon-green ${active ? 'text-neon-green border-b border-neon-green pb-1' : 'text-white/60'}`}
    >
      <Icon size={14} /> {label}
    </button>
  );
}

function StatusLine({ label, val, color }: { label: string; val: string; color: string }) {
  return (
    <div className="flex justify-between border-b border-white/5 pb-1">
      <span className="text-white/40">{label}:</span>
      <span className={color}>{val}</span>
    </div>
  );
}

function ChatMsg({ user, msg, color = 'text-white/80' }: { user: string; msg: string; color?: string }) {
  return (
    <div className="flex gap-2">
      <span className={`font-bold ${color === 'text-white/80' ? 'text-neon-green/60' : color}`}>[{user}]:</span>
      <span className={color}>{msg}</span>
    </div>
  );
}

function GameCard({ title, desc, icon: Icon, diff, onClick }: { title: string; desc: string; icon: any; diff: string; onClick: () => void }) {
  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -5 }} whileTap={{ scale: 0.98 }} onClick={onClick}
      className="bg-black/40 border border-neon-green/20 p-6 rounded-2xl text-left group hover:border-neon-green/60 transition-all"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="p-2 bg-neon-green/10 rounded-lg group-hover:bg-neon-green/20 transition-colors"><Icon className="text-neon-green" size={24} /></div>
        <span className={`text-[8px] font-mono px-2 py-0.5 rounded border ${diff === 'EASY' ? 'border-neon-green text-neon-green' : diff === 'MED' ? 'border-yellow-500 text-yellow-500' : 'border-neon-red text-neon-red'}`}>{diff}</span>
      </div>
      <h3 className="text-lg font-bold mb-2 group-hover:text-neon-green transition-colors">{title}</h3>
      <p className="text-[10px] text-white/40 font-mono leading-tight mb-4">{desc}</p>
      <div className="flex items-center gap-2 text-[10px] font-mono text-neon-green opacity-0 group-hover:opacity-100 transition-opacity"><Play size={10} fill="currentColor" /> START_SEQ</div>
    </motion.button>
  );
}
