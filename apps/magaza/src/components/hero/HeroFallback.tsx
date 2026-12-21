/** 3B sahne yüklenene kadar ya da WebGL yoksa gösterilen sade çizim. */
export function HeroFallback() {
  return (
    <svg viewBox="0 0 420 340" role="img" aria-label="Bir parçayı katman katman basan 3D yazıcı">
      <rect x="40" y="20" width="340" height="300" rx="22" fill="#fffdf9" stroke="#e2ddd3" strokeWidth="2" />
      <rect x="60" y="40" width="16" height="260" rx="6" fill="#d8d3ca" /><rect x="344" y="40" width="16" height="260" rx="6" fill="#d8d3ca" />
      <rect x="60" y="110" width="300" height="14" rx="6" fill="#b9b2a6" />
      <rect x="186" y="92" width="58" height="50" rx="8" fill="#2b2f34" /><rect x="206" y="142" width="18" height="16" fill="#1b1f24" /><path d="M211 158h8l-4 9z" fill="#f0a43a" /><circle cx="196" cy="104" r="4" fill="#22a06b" />
      <rect x="96" y="262" width="228" height="12" rx="4" fill="#1b1f24" /><rect x="84" y="274" width="252" height="22" rx="6" fill="#d8d3ca" />
      <g fill="#e8590c"><rect x="150" y="246" width="120" height="16" rx="3" /><rect x="160" y="230" width="100" height="16" rx="3" opacity=".9" /><rect x="170" y="214" width="80" height="16" rx="3" opacity=".8" /><rect x="185" y="198" width="50" height="16" rx="3" opacity=".7" /><rect x="200" y="182" width="20" height="16" rx="3" opacity=".55" /></g>
      <path d="M215 167v12" stroke="#f0a43a" strokeWidth="3" strokeDasharray="3 3" />
    </svg>
  );
}
