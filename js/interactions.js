/* Chime on the peeking avatar ("press here if you're bored"): plays on hover and on click/tap. */
(() => {
  const peekImage = document.getElementById('peekImage');
  const chime = document.getElementById('clickSound');
  if (!peekImage || !chime) return;
  const play = () => {
    chime.currentTime = 0;
    chime.play().catch(() => {});
  };
  peekImage.addEventListener('mouseenter', play);
  peekImage.addEventListener('click', play);
})();
