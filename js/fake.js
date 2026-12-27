// Test bench, loaded only with ?fake in the address. A pretend singer and a
// button for every reaction.
export default function bench(game, { react, show, floatMochi }) {
  const box = document.createElement('details');
  box.id = 'bench';
  box.innerHTML = `<summary>Test bench</summary>
    <label>Sing <input id="fakeNote" type="range" min="36" max="88" step="0.1" value="55"></label>
    <p><button data-mode="slide">Slider</button><button data-mode="right">On target</button><button data-mode="wrong">Wrong</button><button data-mode="off">Silent</button></p>
    <p>${['hit', 'miss1', 'miss2', 'miss3', 'divaIntro', 'divaMiss', 'divaHit'].map(r => `<button data-react="${r}">${r}</button>`).join('')}</p>`;
  document.body.append(box);
  game.fakeMode = 'off';
  box.addEventListener('click', async e => {
    const { mode, react: name } = e.target.dataset;
    if (mode) game.fakeMode = mode;
    if (name && !game.scene) {
      if (!game.busy) { await game.audio.start(); game.range ??= { low: 48, high: 64 }; show('play'); floatMochi(null, 0); }
      await game.settle();
      await react(name);
      game.crown?.remove();
    }
  });
  setInterval(() => {
    const target = game.attempt?.note.midi;
    const midi = { slide: +document.getElementById('fakeNote').value, right: target, wrong: target && target + 6, off: null }[game.fakeMode];
    game.audio.fakeSing(midi ?? null);
  }, 50);
  window.game = game;
}
