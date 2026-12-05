from pathlib import Path
import json, hashlib

workspace = Path('/Users/ariswerdlow/Downloads/My Website')
backup = workspace / '.artifacts/design/sports-before'
backup.mkdir(parents=True, exist_ok=True)

def save(root, relative, content):
    path = root / relative
    target = backup / root.name / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists(): target.write_bytes(path.read_bytes())
    path.write_text(content)

for sport in ['Tennis', 'Baseball']:
    root = Path('/Users/ariswerdlow/Downloads/AR' + sport + 'Game')
    baseline = {str(p.relative_to(root)):hashlib.sha256(p.read_bytes()).hexdigest() for p in (root/'src').rglob('*') if p.is_file()}
    (backup / (sport.lower()+'-source-hashes.json')).write_text(json.dumps(baseline,indent=2))
    path='src/components/HowToPlayOverlay.tsx'
    old=(root/path).read_text()
    beats=old[old.index('interface Beat'):old.index('const BEAT_MS')]
    name='BASEBALL_TUTORIAL_BEATS' if sport=='Baseball' else 'BEATS'
    beats=beats.replace('Hide the footwork, just focus on your swing.', 'Focus on the swing; you don’t need to chase the ball.').replace('Set your stance and track the ball out of the pitcher’s hand.', 'Stand sideways, bring your hands together, and watch the ball leave the pitcher’s hand.')
    text="""import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import './HowToPlayOverlay.css';

"""+beats+"""
interface Props { open: boolean; onClose: () => void; }

// Player-paced instructions: native modal focus, Escape support, no countdown.
export const HowToPlayOverlay: React.FC<Props> = ({ open, onClose }) => {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (open && element && !element.open) element.showModal();
    if (!open && element?.open) element.close();
    return () => { if (element?.open) element.close(); };
  }, [open]);
  if (!open) return null;
  return createPortal(
    <dialog ref={dialog} className="play-guide" aria-labelledby="play-guide-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <p className="play-guide-kicker">YOUR QUICK START</p>
      <h2 id="play-guide-title">SPORT, in three moves.</h2>
      <p className="play-guide-setup">Prop your phone upright. Step back until your head, hands and hips fit on screen. Leave room for your arms.</p>
      <ol className="play-guide-steps">
        {BEATS_NAME.map((beat, index) => <li key={beat.title}>
          <span className="play-guide-number" aria-hidden="true">0{index + 1}</span>
          <div><h3>{beat.title}</h3><p>{beat.body}</p></div>
        </li>)}
      </ol>
      <p className="play-guide-note">Camera tracking runs on this device. Open Help any time to pause and review these moves.</p>
      <button type="button" className="play-guide-ready" onClick={onClose} autoFocus>I’m ready →</button>
    </dialog>, document.body
  );
};
""".replace('BEATS_NAME',name).replace('SPORT',sport)
    save(root,path,text)
    (root/'src/components/HowToPlayOverlay.css').write_text('''
.play-guide { box-sizing: border-box; width: min(460px, calc(100vw - 28px)); max-height: calc(100dvh - 28px); margin: auto; padding: clamp(20px, 5vw, 32px); overflow-y: auto; border: 1px solid #788879; border-radius: 24px; background: #f6f4e9; color: #193b31; font-family: system-ui, sans-serif; box-shadow: 0 24px 90px #0008; }
.play-guide::backdrop { background: #071712cf; backdrop-filter: blur(6px); }
.play-guide-kicker { font-size: 11px; font-weight: 800; letter-spacing: .18em; margin: 0 0 12px; }
.play-guide h2 { font: 750 clamp(25px, 6vw, 34px)/1.08 system-ui, sans-serif; letter-spacing: -.04em; margin: 0 0 14px; }
.play-guide-setup, .play-guide-steps p { font-size: 14px; line-height: 1.5; margin: 0; }
.play-guide-steps { list-style: none; margin: 20px 0; padding: 0; }
.play-guide-steps li { display: flex; gap: 14px; padding: 14px 0; border-top: 1px solid #ccd4c8; }
.play-guide-number { display: grid; place-items: center; flex: 0 0 34px; height: 34px; border-radius: 50%; background: #dce8b8; font-size: 12px; font-weight: 800; }
.play-guide-steps h3 { font: 800 12px/1.3 system-ui, sans-serif; letter-spacing: .03em; margin: 2px 0 6px; }
.play-guide-note { font-size: 12px; line-height: 1.5; color: #486252; margin: 0 0 18px; }
.play-guide-ready { width: 100%; min-height: 52px; border: 0; border-radius: 14px; background: #1d4938; color: white; font: 750 16px system-ui, sans-serif; cursor: pointer; }
.play-guide button:focus-visible { outline: 3px solid #b56a20; outline-offset: 4px; }
@media (max-height: 650px) { .play-guide { padding: 18px; } .play-guide-steps { margin: 12px 0; } .play-guide-steps li { padding: 10px 0; } }
''')
    path='src/components/ARCameraView.tsx'
    camera=(root/path).read_text()
    camera=camera.replace('  active: boolean;', '  active: boolean;\n  onExit: () => void;')
    camera=camera.replace('  onModelReady,\n', '  onModelReady,\n  onExit,\n')
    camera=camera.replace('  const videoRef =', '''  const startTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => {
    startTimers.current.forEach(clearTimeout);
    startTimers.current = [];
  }, [active]);
  const videoRef =''')
    camera=camera.replace('setTimeout(() => setIsCalibrated(true), 600);', 'startTimers.current.push(setTimeout(() => setIsCalibrated(true), 600));')
    camera=camera.replace(f'setTimeout(() => use{sport}Store.getState().setLive(true), 1100);', f'startTimers.current.push(setTimeout(() => use{sport}Store.getState().setLive(true), 1100));')
    camera=camera.replace("'STRIKE A T-POSE'", "'HOLD YOUR ARMS OUT'").replace("'CALIBRATED'", "'YOU’RE READY'").replace('SKIP — USE DEFAULT PROFILE', 'USE STANDARD SETUP')
    camera=camera.replace('key={label}\n', 'key={label}\n                        aria-pressed={handedness === val}\n')
    camera=camera.replace('              TRY AGAIN\n            </button>', '              TRY AGAIN\n            </button>\n            <button style={{ ...styles.retryBtn, marginTop: 10, background: "#243c45", color: "white" }} onClick={onExit}>BACK TO MENU</button>')
    save(root,path,camera)
    path='src/components/GameView.tsx'
    gameview=(root/path).read_text().replace('<ARCameraView', '<ARCameraView onExit={onClose}')
    save(root,path,gameview)
    path=f'src/components/{sport}Game.tsx'
    game=(root/path).read_text()
    if sport=='Baseball':
        tennis=Path('/Users/ariswerdlow/Downloads/ARTennisGame/src/components/TennisGame.tsx').read_text()
        pause=tennis[tennis.index('  const helpResumeLiveRef'):tennis.index('  // Guided onboarding:')].replace('useTennisStore','useBaseballStore')
        game=game.replace('  // Guided onboarding:',pause+'  // Guided onboarding:',1)
        game=game.replace('onClick={() => setShowHowTo(true)} style={styles.helpBtn} title="How to play"', 'onClick={openHowTo} style={styles.helpBtn} title="How to play" aria-label="How to play"')
        start=game.index('      <HowToPlayOverlay\n')
        end=game.index('      />',start)+8
        game=game[:start]+'      <HowToPlayOverlay open={showHowTo} onClose={closeHowTo} />'+game[end:]
    game=game.replace('style={styles.partyGate} onClick={handlePartyReady}', 'style={styles.partyGate}')
    import re
    game=re.sub(r'<div style=\{styles.partyGateCta\}>([^<]+)</div>', r'<button type="button" onClick={handlePartyReady} style={{ ...styles.partyGateCta, minHeight: 48, padding: "12px 20px", cursor: "pointer" }}>\1</button>',game)
    save(root,path,game)

# Keep Jiku’s progression and boxing engine intact; explain the movement before Fight.
root=Path('/Users/ariswerdlow/Downloads/wip/posture-app/assets/web-build')
path='src/App.tsx'
app=(root/path).read_text()
anchor="{introSelection === 'boxing' && ("
pos=app.index(anchor)
insert=app.index('<div className="bg-slate-900/60',pos)
app=app[:insert]+'''<section aria-label="How to box" className="rounded-2xl bg-slate-950/90 border border-white/20 p-5 text-gray-50">
                                                <h2 className="text-xl font-bold mb-3">Hands up. Follow the targets.</h2>
                                                <ol className="space-y-3 text-sm leading-relaxed list-decimal pl-5">
                                                    <li>Face your phone. Keep your head, hips and both hands in view.</li>
                                                    <li>Bring your fists beside your cheeks. This is your guard.</li>
                                                    <li>Punch the lit target, then bring your hand back to guard. Follow the next cue.</li>
                                                </ol>
                                                <p className="text-xs text-gray-300 mt-4">No equipment needed. Use comfortable punches and leave space around you.</p>
                                            </section>
                                            '''+app[insert:]
app=app.replace('                                                Fight\n', '                                                Start boxing round\n')
save(root,path,app)
print('Updated sports guides, calibration cleanup, recovery exits and boxing instructions.')
