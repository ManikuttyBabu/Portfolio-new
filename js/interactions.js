/* Hover sound on the peeking avatar ("press here if you're bored"). */
(() => {
  const peekImage = document.getElementById('peekImage');
  const clickSound = document.getElementById('clickSound');
  if (!peekImage || !clickSound) return;
  peekImage.addEventListener('mouseenter', () => {
    clickSound.currentTime = 0.1;
    clickSound.play().catch(() => {});
  });
})();
