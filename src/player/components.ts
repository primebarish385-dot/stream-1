import { StreamLink } from '../types';

export function renderServerBtn(s: StreamLink, isActive: boolean): string {
  let name = s.server;
  if (s.source === 'tooniboy' && (s as any).displayName) name = (s as any).displayName;
  if (s.source === 'reanime') name = s.server.replace('HD-', 'HD ');
  
  const safeUrl = s.url.replace(/'/g, "\\'");
  return `
    <button class="srv-btn has-ripple ${isActive ? 'active' : ''}" onclick="switchServer('${safeUrl}', this, '${name}')">
      <span>${name}</span>
      <span class="green-dot"></span>
    </button>`;
}

export function renderTabs(type: string, defaultTab: string, tooniboy: any[], reanime: any[], tmdbEmbeds: any[], aniEmbeds: any[]) {
  if (type === 'ani') {
    const hasReanime = reanime.length > 0;
    return `
      <button class="tab-btn has-ripple ${defaultTab === 'main-hd' ? 'active' : (hasReanime ? '' : 'dead')}" onclick="switchServerTab('main-hd', this)"><span class="tab-text">MAIN HD</span></button>
      <button class="tab-btn has-ripple ${defaultTab === 'vs-embed' ? 'active' : ''}" onclick="switchServerTab('vs-embed', this)"><span class="tab-text">VS EMBED</span></button>
      <button class="tab-btn has-ripple ${defaultTab === 'h-embed' ? 'active' : ''}" onclick="switchServerTab('h-embed', this)"><span class="tab-text">H EMBED</span></button>
      <button class="tab-btn has-ripple ${defaultTab === 'kai-embed' ? 'active' : ''}" onclick="switchServerTab('kai-embed', this)"><span class="tab-text">KAI EMBED</span></button>
    `;
  } else {
    const hasMain = tooniboy.length > 0;
    return `
      <button class="tab-btn has-ripple ${defaultTab === 'main' ? 'active' : (hasMain ? '' : 'dead')}" onclick="switchServerTab('main', this)"><span class="tab-text">MAIN</span></button>
      <button class="tab-btn has-ripple ${defaultTab === 'embeds' ? 'active' : ''}" onclick="switchServerTab('embeds', this)"><span class="tab-text">EMBEDS</span></button>
    `;
  }
}

export function renderServerContents(type: string, defaultTab: string, tooniboy: any[], reanime: any[], tmdbEmbeds: any[], aniEmbeds: any[]) {
  if (type === 'ani') {
    const subReanime = reanime.filter(s => s.type === 'sub');
    const dubReanime = reanime.filter(s => s.type === 'dub');
    
    const vsSub = aniEmbeds.filter(e => e.server.includes('Vidstream') && e.type === 'sub');
    const vsDub = aniEmbeds.filter(e => e.server.includes('Vidstream') && e.type === 'dub');
    const hPlay = aniEmbeds.filter(e => e.server === 'H-PLAY');
    
    const kaiSub = aniEmbeds.filter(e => e.server === 'KAI HD' && e.type === 'sub');
    const kaiDub = aniEmbeds.filter(e => e.server === 'KAI HD' && e.type === 'dub');

    return `
      <div class="server-content ${defaultTab === 'main-hd' ? 'active' : ''}" id="tab-main-hd">
        ${reanime.length > 0 ? `
          <div class="group"><span class="group-label">SUB</span><div class="btn-grid">${subReanime.map((s, i) => renderServerBtn(s, i === 0 && defaultTab === 'main-hd')).join('')}</div></div>
          <div class="group"><span class="group-label">DUB</span><div class="btn-grid">${dubReanime.map((s, i) => renderServerBtn(s, false)).join('')}</div></div>
        ` : "<div class='empty-msg'>[MAIN HD] doesn't have this stream</div>"}
      </div>

      <div class="server-content ${defaultTab === 'vs-embed' ? 'active' : ''}" id="tab-vs-embed">
        ${vsSub.length > 0 || vsDub.length > 0 ? `
          <div class="group"><span class="group-label">SUB</span><div class="btn-grid">${vsSub.map((s, i) => renderServerBtn(s, i === 0 && defaultTab === 'vs-embed')).join('')}</div></div>
          <div class="group"><span class="group-label">DUB</span><div class="btn-grid">${vsDub.map((s, i) => renderServerBtn(s, false)).join('')}</div></div>
        ` : '<div class="empty-msg">No streams found</div>'}
      </div>

      <div class="server-content ${defaultTab === 'h-embed' ? 'active' : ''}" id="tab-h-embed">
        ${hPlay.length > 0 ? hPlay.map((s, i) => renderServerBtn(s, i === 0 && defaultTab === 'h-embed')).join('') : '<div class="empty-msg">No streams found</div>'}
      </div>

      <div class="server-content ${defaultTab === 'kai-embed' ? 'active' : ''}" id="tab-kai-embed">
        ${kaiSub.length > 0 || kaiDub.length > 0 ? `
          <div class="group"><span class="group-label">SUB</span><div class="btn-grid">${kaiSub.map((s, i) => renderServerBtn(s, i === 0 && defaultTab === 'kai-embed')).join('')}</div></div>
          <div class="group"><span class="group-label">DUB</span><div class="btn-grid">${kaiDub.map((s, i) => renderServerBtn(s, false)).join('')}</div></div>
        ` : '<div class="empty-msg">No streams found</div>'}
      </div>
    `;
  } else {
    return `
      <div class="server-content ${defaultTab === 'main' ? 'active' : ''}" id="tab-main">
        ${tooniboy.length > 0 
          ? `<div class="btn-grid">${tooniboy.map((s, i) => renderServerBtn(s, i === 0 && defaultTab === 'main')).join('')}</div>` 
          : "<div class='empty-msg'>[MAIN] doesn't have this stream</div>"}
      </div>

      <div class="server-content ${defaultTab === 'embeds' ? 'active' : ''}" id="tab-embeds">
        <div class="btn-grid">
          ${tmdbEmbeds.map((s, i) => renderServerBtn(s, i === 0 && defaultTab === 'embeds')).join('')}
        </div>
      </div>
    `;
  }
}
