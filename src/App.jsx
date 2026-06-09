import { Canvas } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import React from 'react';
import { Suspense, useMemo, useState } from 'react';
import { Scene } from './components/Scene.jsx';
import { useAmbientMusic } from './hooks/useAmbientMusic.js';

const client = {
  name: 'Amelia',
  title: 'Feliz cumpleaños, Amelia',
  subtitle: 'Hoy el jardín florece para ti.',
  letter:
    'Que este nuevo año llegue con luz, calma, risas bonitas y momentos que se sientan hechos a tu medida. Esta pequeña experiencia es una flor digital para recordarte lo especial que eres.',
};

export default function App() {
  const [started, setStarted] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const music = useAmbientMusic();

  const uiState = useMemo(
    () => ({ started, letterOpen, musicOn }),
    [started, letterOpen, musicOn],
  );

  const beginExperience = async () => {
    setStarted(true);
    await music.start();
    setMusicOn(true);
  };

  const toggleMusic = async () => {
    if (!musicOn) {
      await music.start();
      setMusicOn(true);
      return;
    }

    music.stop();
    setMusicOn(false);
  };

  return (
    <main className="experience-shell">
      <div className="canvas-wrap" aria-hidden="true">
        <Canvas
          camera={{ position: [0, 2.2, 8], fov: 42 }}
          dpr={[1, 1.25]}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
        >
          <Suspense fallback={null}>
            <Scene uiState={uiState} />
          </Suspense>
        </Canvas>
      </div>

      <section className="hero-copy">
        <motion.p
          className="eyebrow"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: started ? 1 : 0.74, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Jardín interactivo
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.9 }}
        >
          {client.title}
        </motion.h1>
        <motion.p
          className="subtitle"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.9 }}
        >
          {client.subtitle}
        </motion.p>

        <div className="hero-actions">
          {!started ? (
            <button className="primary-btn" onClick={beginExperience}>
              Comenzar sorpresa
            </button>
          ) : (
            <>
              <button className="primary-btn" onClick={() => setLetterOpen(true)}>
                Abrir carta
              </button>
              <button className="ghost-btn" onClick={toggleMusic}>
                {musicOn ? 'Pausar música' : 'Activar música'}
              </button>
            </>
          )}
        </div>
      </section>

      <div className="client-chip">Para {client.name}</div>

      <AnimatePresence>
        {!started && (
          <motion.div
            className="start-veil"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 1.2 } }}
          >
            <motion.div
              className="start-card"
              initial={{ scale: 0.96, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 1.03, y: -10 }}
              transition={{ duration: 0.7 }}
            >
              <span>Una sorpresa para Amelia</span>
              <h2>Haz florecer el jardín</h2>
              <p>
                Toca comenzar para activar la cámara, las flores, las partículas
                y una música suave.
              </p>
              <button className="primary-btn wide" onClick={beginExperience}>
                Comenzar
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {letterOpen && (
          <motion.aside
            className="letter-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="letter-paper"
              initial={{ rotateX: 15, y: 60, opacity: 0 }}
              animate={{ rotateX: 0, y: 0, opacity: 1 }}
              exit={{ rotateX: -12, y: 40, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            >
              <button
                className="close-btn"
                onClick={() => setLetterOpen(false)}
                aria-label="Cerrar carta"
              >
                x
              </button>
              <p className="letter-kicker">Carta digital</p>
              <h2>Amelia,</h2>
              <p>{client.letter}</p>
              <strong>Con cariño, tu jardín de flores.</strong>
            </motion.div>
          </motion.aside>
        )}
      </AnimatePresence>
    </main>
  );
}
