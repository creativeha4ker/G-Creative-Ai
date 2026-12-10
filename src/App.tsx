import { useEffect, useMemo, useState } from 'react';
import { api } from '@appdeploy/client';
import { auth } from '@appdeploy/client';
import {
  Sparkles,
  Music2,
  Image as ImageIcon,
  Video,
  Lightbulb,
  History,
  LogIn,
  LogOut,
  Copy,
  Trash2,
  Menu,
  X,
  WandSparkles,
  ArrowUpRight,
  Loader2,
  Check,
  Mic2,
  FileText,
} from 'lucide-react';

type ToolKey = 'write' | 'lyrics' | 'music' | 'poster' | 'video' | 'ideas';
type Creation = {
  id: string;
  tool: ToolKey;
  prompt: string;
  result: string;
  createdAt: string;
};
const tools = [
  {
    key: 'write' as const,
    title: 'AI Writer',
    desc: 'Rubuta posts, bios, captions da labarai.',
    icon: FileText,
  },
  {
    key: 'lyrics' as const,
    title: 'Song Lyrics',
    desc: 'Kirkiri wakokin Hausa, Gospel da Afro.',
    icon: Mic2,
  },
  {
    key: 'music' as const,
    title: 'Music Prompt',
    desc: 'Suno prompts, arrangement da production ideas.',
    icon: Music2,
  },
  {
    key: 'poster' as const,
    title: 'Poster Ideas',
    desc: 'Rubutun flyer, cover art da promo concepts.',
    icon: ImageIcon,
  },
  {
    key: 'video' as const,
    title: 'Video Script',
    desc: 'Short films, TikTok da YouTube scenes.',
    icon: Video,
  },
  {
    key: 'ideas' as const,
    title: 'Creative Ideas',
    desc: 'Sabbin ra’ayoyi don content da kasuwanci.',
    icon: Lightbulb,
  },
];
const labels: Record<ToolKey, string> = {
  write: 'AI Writer',
  lyrics: 'Song Lyrics',
  music: 'Music Prompt',
  poster: 'Poster Ideas',
  video: 'Video Script',
  ideas: 'Creative Ideas',
};
const starters: Record<ToolKey, string> = {
  write: 'Rubuta min professional artist biography na Hausa da English.',
  lyrics: 'Kirkiri Hausa gospel praise song mai karfi, chorus da verses.',
  music:
    'Create a detailed Suno prompt for Hausa Gospel Afro-Makossa at 120 BPM.',
  poster: 'Prepare a premium music poster concept for a Hausa gospel single.',
  video: 'Write a scene-by-scene YouTube short film script with dialogue.',
  ideas: 'Give me 10 original creative content ideas for my music brand.',
};
export default function App() {
  const [user, setUser] = useState<any>(null);
  const [authReady, setAuthReady] = useState(false);
  const [active, setActive] = useState<ToolKey>('write');
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [history, setHistory] = useState<Creation[]>([]);
  const [mobileNav, setMobileNav] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  useEffect(() => {
    auth
      .getUser()
      .then(async u => {
        setUser(u);
        setAuthReady(true);
        if (u) {
          try {
            const r = await api.get('/api/creations');
            setHistory(r.data.items || []);
          } catch {}
        }
      })
      .catch(() => setAuthReady(true));
  }, []);
  const activeTool = useMemo(
    () => tools.find(t => t.key === active)!,
    [active]
  );
  async function signIn() {
    try {
      await auth.signInWithRedirect();
    } catch (e) {
      setErrorMsg(
        e instanceof Error ? e.message : 'Ba a iya bude shiga ba. Sake gwadawa.'
      );
    }
  }
  async function signOut() {
    await auth.signOut();
    setUser(null);
    setHistory([]);
  }
  async function generate() {
    const clean = prompt.trim();
    if (!clean) return;
    setBusy(true);
    setErrorMsg('');
    setResult('');
    try {
      const r = await api.post('/api/generate', {
        tool: active,
        prompt: clean,
      });
      setResult(r.data.text);
      if (user) {
        const saved = await api.post('/api/creations', {
          tool: active,
          prompt: clean,
          result: r.data.text,
        });
        setHistory(h => [saved.data.item, ...h]);
      }
    } catch (e) {
      setErrorMsg(
        e instanceof Error
          ? e.message
          : 'An samu matsala. Duba internet ka sake gwadawa.'
      );
    } finally {
      setBusy(false);
    }
  }
  async function removeCreation(id: string) {
    try {
      await api.delete('/api/creations/' + encodeURIComponent(id));
      setHistory(h => h.filter(x => x.id !== id));
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Ba a iya gogewa ba.');
    }
  }
  async function copyResult() {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }
  function selectTool(key: ToolKey) {
    setActive(key);
    setPrompt(starters[key]);
    setResult('');
    setErrorMsg('');
    setMobileNav(false);
    setShowHistory(false);
  }
  return (
    <div className="shell">
      <aside className={mobileNav ? 'sidebar open' : 'sidebar'}>
        <div className="brand">
          <div className="brand-mark">
            <Sparkles size={22} />
          </div>
          <div>
            <b>
              G-Creative <span>AI</span>
            </b>
            <small>CREATE WITHOUT LIMITS</small>
          </div>
          <button className="mobile-close" onClick={() => setMobileNav(false)}>
            <X />
          </button>
        </div>        <div className="nav-label">AI WORKSPACE</div>
        <nav>
          {tools.map(t => (
            <button
              key={t.key}
              className={
                active === t.key && !showHistory
                  ? 'nav-item selected'
                  : 'nav-item'
              }
              onClick={() => selectTool(t.key)}
            >
              <t.icon size={18} />
              <span>{t.title}</span>
              <ArrowUpRight size={14} className="nav-arrow" />
            </button>
          ))}
        </nav>
        <div className="nav-label history-label">YOUR LIBRARY</div>
        <button
          className={showHistory ? 'nav-item selected' : 'nav-item'}
          onClick={() => {
            setShowHistory(true);
            setMobileNav(false);
          }}
        >
          <History size={18} />
          <span>My Creations</span>
        </button>
        <div className="sidebar-bottom">
          <div className="pro-card">
            <div className="pro-icon">
              <WandSparkles size={18} />
            </div>
            <b>Your creative studio</b>
            <p>Rubuta ra’ayi. AI zai taimaka maka ka juya shi zuwa aiki.</p>
          </div>
          {user ? (
            <div className="account">
              <div className="avatar">
                {(user.name || user.email || 'G').charAt(0).toUpperCase()}
              </div>
              <div className="account-text">
                <b>{user.name || 'Creator'}</b>
                <small>{user.email || 'Signed in'}</small>
              </div>
              <button title="Sign out" onClick={signOut}>
                <LogOut size={17} />
              </button>
            </div>
          ) : (
            <button className="signin-side" onClick={signIn}>
              <LogIn size={17} /> Sign in to save work
            </button>
          )}
        </div>
      </aside>
      {mobileNav && (
        <div className="scrim" onClick={() => setMobileNav(false)} />
      )}
      <main className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setMobileNav(true)}>
            <Menu />
          </button>
          <div className="breadcrumb">
            Workspace <span>/</span>{' '}
            <b>{showHistory ? 'My Creations' : activeTool.title}</b>
          </div>
          <div className="top-actions">
            <span className="live-dot" /> <small>AI STUDIO</small>
            {user ? (
              <div className="top-avatar">
                {(user.name || user.email || 'G').charAt(0).toUpperCase()}
              </div>
            ) : (
              <button className="signin-top" onClick={signIn}>
                Sign in <ArrowUpRight size={14} />
              </button>
            )}
          </div>
        </header>
        <div className="content">
          {showHistory ? (
            <>
              <div className="page-intro">
                <div className="eyebrow">YOUR PERSONAL LIBRARY</div>
                <h1>
                  My <em>Creations.</em>
                </h1>
                <p>Duk sakamakon AI da ka ajiye a account dinka.</p>
              </div>
              {!user ? (
                <div className="empty-state">
                  <History size={28} />
                  <h3>Shiga domin ganin abubuwanka</h3>
                  <p>Sign in domin ajiye da dawo da sakamakon kirkira.</p>
                  <button className="primary-btn" onClick={signIn}>
                    Sign in <ArrowUpRight size={16} />
                  </button>
                </div>
              ) : history.length === 0 ? (
                <div className="empty-state">
                  <Sparkles size={28} />
                  <h3>Babu abin da aka ajiye tukuna</h3>
                  <p>Ka fara kirkira; za a adana sakamakonka a nan.</p>
                  <button
                    className="primary-btn"
                    onClick={() => selectTool('write')}
                  >
                    Start creating
                  </button>
                </div>
              ) : (
                <div className="history-list">
                  {history.map(item => (
                    <article className="history-card" key={item.id}>
                      <div className="history-meta">
                        <b>{labels[item.tool] || 'AI Creation'}</b>
                        <small>
                          {new Date(item.createdAt).toLocaleString()}
                        </small>
                        <button
                          onClick={() => removeCreation(item.id)}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <p className="history-prompt">{item.prompt}</p>
                      <div className="history-result">{item.result}</div>
                      <button
                        className="text-btn"
                        onClick={() => {
                          setResult(item.result);
                          setPrompt(item.prompt);
                          setActive(item.tool);
                          setShowHistory(false);
                        }}
                      >
                        Open creation <ArrowUpRight size={14} />
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="page-intro">
                <div className="eyebrow">
                  <span className="eyebrow-line" /> YOUR IDEAS, AMPLIFIED
                </div>
                <h1>
                  Make something
                  <br />
                  <em>remarkable.</em>
                </h1>
                <p>
                  AI studio naka don music, words, visuals da sabbin ra’ayoyi.
                </p>
              </div>
              <section className="tool-grid">
                {tools.map((t, i) => (
                  <button
                    key={t.key}
                    className={
                      active === t.key ? 'tool-card active' : 'tool-card'
                    }
                    onClick={() => selectTool(t.key)}
                    style={{ '--delay': i * 55 + 'ms' } as React.CSSProperties}
                  >
                    <div className="tool-icon">
                      <t.icon size={20} />
                    </div>
                    <div className="tool-copy">
                      <b>{t.title}</b>
                      <small>{t.desc}</small>
                    </div>
                    <ArrowUpRight size={16} className="tool-arrow" />
                  </button>
                ))}
              </section>
              <section className="studio-panel">
                <div className="panel-head">
                  <div>
                    <div className="eyebrow">CREATE SOMETHING NEW</div>
                    <h2>
                      {activeTool.title}
                      <span>.</span>
                    </h2>
                  </div>
                  <div className="model-pill">
                    <span /> G-CREATIVE ENGINE
                  </div>
                </div>
                <label className="prompt-label" htmlFor="prompt">
                  ME BAYAN KAKE SON AI YA KIRKIRA?
                </label>
                <textarea
                  id="prompt"
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                  placeholder="Bayyana abin da kake son kirkira..."
                  rows={5}
                />
                <div className="prompt-foot">
                  <span>
                    Ka yi bayani dalla-dalla domin samun sakamako mai kyau.
                  </span>
                  <span>{prompt.length} characters</span>
                </div>
                <div className="panel-actions">
                  <button
                    className="suggest-btn"
                    onClick={() => setPrompt(starters[active])}
                  >
                    <WandSparkles size={16} /> Use example
                  </button>
                  <button
                    className="primary-btn"
                    disabled={busy || !prompt.trim()}
                    onClick={generate}
                  >
                    {busy ? (
                      <>
                        <Loader2 className="spin" size={17} /> Thinking...
                      </>
                    ) : (
                      <>
                        <Sparkles size={17} /> Generate{' '}
                        <ArrowUpRight size={16} />
                      </>
                    )}
                  </button>
                </div>
                {errorMsg && <div className="error-box">{errorMsg}</div>}
                {result && (
                  <div className="result-box">
                    <div className="result-head">
                      <div>
                        <span className="result-check">
                          <Check size={14} />
                        </span>
                        <b>Your creation</b>
                      </div>
                      <button className="copy-btn" onClick={copyResult}>
                        {copied ? <Check size={15} /> : <Copy size={15} />}{' '}
                        {copied ? 'Copied' : 'Copy text'}
                      </button>
                    </div>
                    <div className="result-content">{result}</div>
                    <div className="result-foot">
                      Made with G-Creative AI{' '}
                      {user
                        ? '· Saved to your library'
                        : '· Sign in to save future creations'}
                    </div>
                  </div>
                )}
              </section>
              <div className="bottom-note">
                <Sparkles size={14} /> G-Creative AI — built for creators,
                musicians and dreamers.
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
