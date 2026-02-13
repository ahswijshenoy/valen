
import React, { useState, useEffect, useRef, useCallback } from 'react';

// --- Types ---
interface Position {
  x: number;
  y: number;
}

interface Velocity {
  vx: number;
  vy: number;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  char: string;
  size: number;
  duration: number;
}

// --- Components ---

const CelebrationItems: React.FC = () => {
  const [items, setItems] = useState<{ id: number; left: string; duration: string; char: string; size: string }[]>([]);

  useEffect(() => {
    // Only use yellow sunflowers for the shower effect
    const chars = ['🌻'];
    const interval = setInterval(() => {
      setItems(prev => [
        ...prev.slice(-40), // Maintain a good density of falling flowers
        {
          id: Date.now() + Math.random(),
          left: `${Math.random() * 100}%`,
          duration: `${3 + Math.random() * 4}s`, // Smooth falling speed
          char: chars[Math.floor(Math.random() * chars.length)],
          size: `${28 + Math.random() * 40}px`,
        }
      ]);
    }, 150); // Frequency of the shower
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {items.map(item => (
        <div
          key={item.id}
          className="falling-item"
          style={{
            left: item.left,
            animationDuration: item.duration,
            fontSize: item.size,
          }}
        >
          {item.char}
        </div>
      ))}
    </>
  );
};

export default function App() {
  const [accepted, setAccepted] = useState(false);
  const [showPhotos, setShowPhotos] = useState(false);
  const [mousePos, setMousePos] = useState<Position>({ x: 0, y: 0 });
  const [showPopup, setShowPopup] = useState(false);
  
  const noButtonRef = useRef<HTMLButtonElement>(null);
  const pos = useRef<Position>({ x: window.innerWidth / 2 + 100, y: window.innerHeight / 2 + 50 });
  const vel = useRef<Velocity>({ vx: 0, vy: 0 });
  const requestRef = useRef<number | undefined>(undefined);

  // Parameters for No button physics
  const FRICTION = 0.94;
  const BOUNCE = 0.8;
  const FORCE_MULTIPLIER = 1.3;
  const DETECTION_RADIUS = 160;

  const updateNoButton = useCallback(() => {
    if (!noButtonRef.current || accepted) return;

    const btnWidth = noButtonRef.current.offsetWidth;
    const btnHeight = noButtonRef.current.offsetHeight;
    
    const centerX = pos.current.x + btnWidth / 2;
    const centerY = pos.current.y + btnHeight / 2;
    const dx = centerX - mousePos.x;
    const dy = centerY - mousePos.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < DETECTION_RADIUS) {
      setShowPopup(true);
      const force = (DETECTION_RADIUS - distance) / DETECTION_RADIUS;
      vel.current.vx += (dx / distance) * force * FORCE_MULTIPLIER;
      vel.current.vy += (dy / distance) * force * FORCE_MULTIPLIER;
    } else {
      setShowPopup(false);
    }

    vel.current.vx *= FRICTION;
    vel.current.vy *= FRICTION;

    pos.current.x += vel.current.vx;
    pos.current.y += vel.current.vy;

    if (pos.current.x < 10) {
      pos.current.x = 10;
      vel.current.vx *= -BOUNCE;
    } else if (pos.current.x + btnWidth > window.innerWidth - 10) {
      pos.current.x = window.innerWidth - btnWidth - 10;
      vel.current.vx *= -BOUNCE;
    }

    if (pos.current.y < 10) {
      pos.current.y = 10;
      vel.current.vy *= -BOUNCE;
    } else if (pos.current.y + btnHeight > window.innerHeight - 10) {
      pos.current.y = window.innerHeight - btnHeight - 10;
      vel.current.vy *= -BOUNCE;
    }

    if (noButtonRef.current) {
      noButtonRef.current.style.transform = `translate(${pos.current.x}px, ${pos.current.y}px)`;
    }

    requestRef.current = requestAnimationFrame(updateNoButton);
  }, [mousePos, accepted]);

  useEffect(() => {
    if (!accepted) {
      requestRef.current = requestAnimationFrame(updateNoButton);
    }
    return () => {
      if (requestRef.current !== undefined) cancelAnimationFrame(requestRef.current);
    };
  }, [updateNoButton, accepted]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleYes = () => {
    setAccepted(true);
    setTimeout(() => setShowPhotos(true), 800);
  };

  return (
    <div 
      className={`min-h-screen w-full transition-all duration-1000 flex flex-col items-center justify-center relative overflow-hidden ${
        accepted ? 'bg-[#fff9db]' : 'animated-bg'
      }`}
    >
      {/* CelebrationItems only shower after YES is clicked */}
      {accepted && <CelebrationItems />}

      <div className="z-10 text-center px-6 w-full max-w-5xl">
        {!accepted ? (
          <div className="space-y-12">
            <h1 className="text-5xl md:text-7xl font-bold text-rose-600 drop-shadow-lg cursive animate-heartbeat">
              Will You Be My Valentine? 💖
            </h1>
            <div className="flex gap-16 justify-center items-center">
              <button
                onClick={handleYes}
                className="bg-rose-500 hover:bg-rose-600 text-white text-3xl font-bold py-5 px-12 rounded-full shadow-2xl transition-all transform hover:scale-110 active:scale-95 z-20 border-4 border-white/30"
              >
                YES! ❤️
              </button>
              
              {/* Invisible spacer to maintain layout */}
              <div className="w-[120px] h-[60px]" />
            </div>
          </div>
        ) : (
          <div className="animate-pop-in flex flex-col items-center">
            {/* Styled "YAYYY" header with extra spacing to match cute aesthetic */}
            <h1 className="text-2xl md:text-5xl font-bold text-rose-500 mb-4 flex flex-wrap justify-center items-center gap-x-6 md:gap-x-10 uppercase tracking-[0.2em]">
              <span>YAYYY</span>
              <span className="text-rose-400">!</span>
              <span className="text-rose-400">!</span>
              <span className="text-4xl md:text-6xl animate-pulse">❤️</span>
              <span>I</span>
              <span>knew</span>
              <span>you'd</span>
              <span>say</span>
              <span>yes</span>
              <span className="text-rose-400">!</span>
              <span className="text-4xl md:text-6xl">🥳</span>
            </h1>
            
            <p className="text-rose-400 text-xl md:text-3xl font-bold mb-16 italic cursive">
              You've made me the happiest person ever!
            </p>
            
            {showPhotos && (
              <div className="flex flex-col md:flex-row flex-wrap justify-center gap-10 md:gap-20 px-4">
                {/* Photo 1: WhatsApp Image 1 */}
                <div 
                  className="polaroid animate-pop-in"
                  style={{ animationDelay: '0.4s', opacity: 0, '--rotation': '-3deg' } as React.CSSProperties}
                >
                  <img 
                    src="https://i.postimg.cc/qBtHp60Q/Whats-App-Image-2026-02-13-at-9-12-34-PM.jpg" 
                    alt="Our first date" 
                    className="w-full md:w-72 h-80 object-cover rounded-sm mb-4"
                  />
                  <p className="text-rose-500 text-2xl font-bold italic cursive text-center">Our first date ✨</p>
                </div>

                {/* Photo 2: WhatsApp Image 2 */}
                <div 
                  className="polaroid animate-pop-in"
                  style={{ animationDelay: '1.0s', opacity: 0, '--rotation': '3deg' } as React.CSSProperties}
                >
                  <img 
                    src="https://i.postimg.cc/hvNCGGLN/Whats-App-Image-2026-02-13-at-9-09-41-PM.jpg" 
                    alt="Always laughing" 
                    className="w-full md:w-72 h-80 object-cover rounded-sm mb-4"
                  />
                  <p className="text-rose-500 text-2xl font-bold italic cursive text-center">Always laughing 💖</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* NO Button behavior */}
      {!accepted && (
        <button
          ref={noButtonRef}
          className="fixed top-0 left-0 bg-white/90 backdrop-blur-md text-rose-400 text-xl font-bold py-3 px-10 rounded-full shadow-lg z-30 pointer-events-none border-2 border-rose-100 transition-colors duration-300"
        >
          No... 🥺
        </button>
      )}

      {/* Popup warning when getting close to NO */}
      {!accepted && showPopup && (
        <div 
          className="fixed pointer-events-none z-40 bg-white/95 border-2 border-rose-100 px-6 py-3 rounded-3xl shadow-2xl text-rose-600 font-bold animate-pop-in"
          style={{ 
            left: mousePos.x + 30, 
            top: mousePos.y - 70 
          }}
        >
          Remember all the fights we had before you say no 🥺
        </div>
      )}

      {/* Fixed Background Decorations - Kept static and subtle */}
      {!accepted && (
        <>
          <div className="fixed top-12 left-12 text-8xl md:text-9xl opacity-20 animate-pulse pointer-events-none z-0 select-none">
            ❤️
          </div>
          <div className="fixed bottom-24 right-12 text-8xl md:text-9xl opacity-20 animate-pulse delay-700 pointer-events-none z-0 select-none">
            💖
          </div>
        </>
      )}
      
      {/* Decorative Sparkles */}
      {!accepted && (
        <div className="absolute top-1/4 right-1/4 text-5xl opacity-30 animate-pulse pointer-events-none">✨</div>
      )}
      {!accepted && (
        <div className="absolute bottom-1/4 left-1/4 text-5xl opacity-30 animate-pulse delay-1000 pointer-events-none">✨</div>
      )}
    </div>
  );
}
