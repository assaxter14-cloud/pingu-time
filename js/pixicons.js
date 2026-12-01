// Íconos y accesorios en pixel art (mismo estilo que Pinwi). Cada letra del mapa es un color de la paleta; '.' es vacío.
(function (G) {
  const K = '#2b1a0e';
  const I = {
    trophy: { pal: { K, Y: '#ffc844', O: '#d9902a', W: '#fff3c4', B: '#8a5a32' }, map: [
      '..KKKKKKK..', 'KKKYWYYYKKK', 'KYKYWYYYKYK', 'KYKYYYYOKYK', '.KKYYYYOKK.', '...KYYOK...', '....KOK....', '....KYK....', '...KYYOK...', '..KBBBBBK..', '..KKKKKKK..'] },
    bag: { pal: { K, P: '#4fa3e0', p: '#2f78b7', W: '#ffffff', Y: '#ffd24a' }, map: [
      '...KKKK...', '..K....K..', '..K....K..', 'KKKKKKKKKK', 'KPWPPPPPpK', 'KPPPPPPPpK', 'KPPPYYPPpK', 'KPPPYYPPpK', 'KPPPPPPPpK', 'KppppppppK', 'KKKKKKKKKK'] },
    palette: { pal: { K, W: '#f4e4c1', w: '#d9c49a', R: '#e8453c', B: '#3d8fd6', Y: '#ffd24a', G: '#5fb24c' }, map: [
      '...KKKKK...', '.KKWWWWWKK.', 'KWWRWWWBWWK', 'KWWWWWWWWYK', 'KWGWWWWWWWK', 'KWWWWKKWWwK', 'KWWWK..KWwK', '.KWWWKKWWK.', '..KKwwwwK..', '....KKKK...'] },
    star: { pal: { K, Y: '#ffc844', O: '#e0a030', W: '#fff3c4' }, map: [
      '....K....', '...KYK...', 'KKKKWYKKK', 'KYYYYYYOK', '.KYYYYOK.', '..KYYYK..', '.KYYKYOK.', '.KYK.KOK.', '.KK...KK.'] },
    snow: { pal: { K: '#2f6f99', W: '#ffffff', L: '#9fd8f0' }, map: [
      '....K....', '.K.KWK.K.', '..KWLWK..', '.KWKLKWK.', 'KWLLLLLWK', '.KWKLKWK.', '..KWLWK..', '.K.KWK.K.', '....K....'] },
    cal: { pal: { K, R: '#e8453c', W: '#fff6ea', G: '#9aa0a6' }, map: [
      '.K.K..K.K.', 'KKKKKKKKKK', 'KRRRRRRRRK', 'KKKKKKKKKK', 'KWWWWWWWWK', 'KWGWGWGWWK', 'KWWWWWWWWK', 'KWGWRRWGWK', 'KWWWRRWWWK', 'KKKKKKKKKK'] },
    clock: { pal: { K, R: '#e8453c', W: '#fff6ea', D: '#2b1a0e' }, map: [
      'RR......RR', 'RKKKKKKKKR', '.KWWWWWWK.', 'KWWWDWWWWK', 'KWWWDWWWWK', 'KWWWDDDWWK', 'KWWWWWWWWK', '.KWWWWWWK.', '..KKKKKK..', '.K......K.'] },
    check: { pal: { K, G: '#5fb24c', g: '#3f8f3c', W: '#ffffff' }, map: [
      'KKKKKKKKKK', 'KGGGGGGGGK', 'KGGGGGGGWK', 'KGGGGGGWWK', 'KGWGGGWWgK', 'KGWWGWWggK', 'KGgWWWgggK', 'KGggWggggK', 'KggggggggK', 'KKKKKKKKKK'] },
    globe: { pal: { K: '#173b63', B: '#3d93d6', b: '#2f7fc4', G: '#5fb24c', W: '#ffffff' }, map: [
      '..KKKKKK..', '.KBWGGBBK.', 'KBBGGGBBbK', 'KBGGGBBGbK', 'KBBGBBBGGK', 'KBBBBBGGGK', 'KGBBBBBGbK', 'KGGBBBBbbK', '.KbbbbbbK.', '..KKKKKK..'] },
    sound: { pal: { K, W: '#ffffff', L: '#cfe6f5' }, map: [
      '....K.....', '...KK...L.', 'KKKWK..L.L', 'KWWWK.L.L.', 'KWWWK.L.L.', 'KWWWK.L.L.', 'KKKWK..L.L', '...KK...L.', '....K.....'] },
    mute: { pal: { K, W: '#ffffff', R: '#ff6b6b' }, map: [
      '....K.....', '...KK.....', 'KKKWK.R..R', 'KWWWK..RR.', 'KWWWK..RR.', 'KWWWK.R..R', 'KKKWK.....', '...KK.....', '....K.....'] },
    user: { pal: { K, S: '#f2d6bd', B: '#7f63b8', b: '#6a4fa0' }, map: [
      '...KKKK...', '..KSSSSK..', '..KSSSSK..', '..KSSSSK..', '...KKKK...', '.KKBBBBKK.', 'KBBBBBBbbK', 'KBBBBBBbbK', 'KBBBBBBbbK', 'KKKKKKKKKK'] },
    bell: { pal: { K, Y: '#ffc844', O: '#d9902a', W: '#fff3c4' }, map: [
      '....KK....', '...KYYK...', '..KYWYOK..', '..KYYYOK..', '.KYYYYYOK.', '.KYYYYYOK.', 'KYYYYYYYOK', 'KKKKKKKKKK', '...KOOK...', '....KK....'] },
    chat: { pal: { K, W: '#ffffff', D: '#7a8a99' }, map: [
      '.KKKKKKKKK.', 'KWWWWWWWWWK', 'KWDDWDDWDDK', 'KWWWWWWWWWK', '.KKKWKKKKK.', '...KWK.....', '...KK......'] },
    door: { pal: { K, D: '#8a5a32', d: '#6d4826', Y: '#ffd24a' }, map: [
      '.KKKKKKK.', '.KDDDDDK.', '.KDdDdDK.', '.KDDDDDK.', '.KDDDDYK.', '.KDDDDDK.', '.KDdDdDK.', '.KDDDDDK.', 'KKKKKKKKK'] },
    party: { pal: { K, R: '#e8453c', Y: '#ffd24a', P: '#ff7eb0', B: '#3d8fd6', G: '#5fb24c' }, map: [
      '..Y...P...', '....B...Y.', '.P.....B..', '....KKK...', '...KRRK.G.', '..KRRYK...', '.KRRYRK...', 'KRRYRRK...', 'KYRRKK....', 'KKKK......'] },
    gift: { pal: { K, P: '#4fa3e0', p: '#2f78b7', R: '#e8453c' }, map: [
      '..KK.KK...', '.KRRKRRK..', 'KKKKRKKKKK', 'KPPPRPPPPK', 'KKKKRKKKKK', '.KPPRPPPK.', '.KPPRPPPK.', '.KPPRPPPK.', '.KppRpppK.', '.KKKKKKKK.'] },
    gem: { pal: { K: '#1f4a5c', C: '#7fd6e6', c: '#4fb8d8', W: '#ffffff' }, map: [
      '..KKKKKK..', '.KCWCCCcK.', 'KCCWCCCccK', 'KKKKKKKKKK', '.KCCCCccK.', '..KCCccK..', '...KCcK...', '....KK....'] },
    fire: { pal: { K, O: '#e8582a', Y: '#ffc844', W: '#fff3c4' }, map: [
      '....K....', '...KOK...', '..KOOK.K.', '.KOOYOKOK', '.KOYYOOOK', 'KOOYYYOOK', 'KOYYWYYOK', 'KOYWWWYOK', '.KOYYYOK.', '..KKKKK..'] },
    sun: { pal: { K: '#b8661c', Y: '#ffc844', O: '#f0a030', W: '#fff3c4' }, map: [
      '....Y....', '.Y.KKK.Y.', '..KYYYK..', '.KYWYYYK.', 'YKYYYYYKY', '.KYYYYOK.', '..KYOOK..', '.Y.KKK.Y.', '....Y....'] },
    flower: { pal: { K: '#7a3352', P: '#ff9ec4', p: '#e86f9e', Y: '#ffd24a' }, map: [
      '..KKK..', '.KPPPK.', 'KPPYPpK', 'KPYYYpK', 'KPPYPpK', '.KppPK.', '..KKK..'] },
    leaf: { pal: { K: '#5a2410', O: '#e0782a', R: '#b8441c', Y: '#f2b33c' }, map: [
      '....K....', '...KOK...', '.K.KOK.K.', 'KOKOYOKOK', '.KOOOOOK.', 'KOOOROOOK', '.KKOROKK.', '...KRK...', '....K....'] },
    seed: { pal: { K, G: '#6cc35a', g: '#3f8f3c', B: '#8a5a32' }, map: [
      '.KK...KK.', 'KGGK.KGgK', 'KGgGKGggK', '.KKGKgKK.', '...KgK...', '...KgK...', '.KKKKKKK.', 'KBBBBBBBK', '.KKKKKKK.'] },
    heart: { pal: { K: '#1d3d6b', B: '#4fa3e0', b: '#2f78b7', W: '#ffffff' }, map: [
      '.KK...KK.', 'KBBK.KBbK', 'KBWBKBBbK', 'KBBBBBBbK', '.KBBBBbK.', '..KBBbK..', '...KbK...', '....K....'] },
    spark: { pal: { K: '#b8661c', Y: '#ffd24a', W: '#fff6d0' }, map: [
      '....K....', '...KYK...', '...KYK...', '.KKYWYKK.', 'KYYWWWYYK', '.KKYWYKK.', '...KYK...', '...KYK...', '....K....'] },
    cloud: { pal: { K: '#3a5a7a', W: '#ffffff', L: '#d6ecf8' }, map: [
      '...KKKK...', '.KKWWWWKK.', 'KWWWWWWWWK', 'KWWWWWWLLK', '.KKKKKKKK.'] },
    medal: { pal: { K, R: '#e8453c', B: '#3d8fd6', Y: '#ffc844', O: '#d9902a', W: '#fff3c4' }, map: [
      'KK...KK', 'KRK.KBK', '.KRKBK.', '..KRK..', '.KKKKK.', 'KYWYYOK', 'KYYYYOK', 'KYYYOOK', '.KOOOK.', '..KKK..'] },
    pin: { pal: { K, R: '#e8453c', W: '#ffb3a8', G: '#9aa0a6' }, map: [
      '..KKKK..', '.KRWRRK.', '.KRRRRK.', '..KRRK..', '.KKKKKK.', '...KK...', '...KG...', '...KG...', '....K...'] },
    trash: { pal: { K, G: '#9aa6b2', g: '#6e7a86' }, map: [
      '...KKK...', 'KKKKKKKKK', '.KGGGGgK.', '.KGKGKgK.', '.KGKGKgK.', '.KGKGKgK.', '.KGGGGgK.', '..KKKKK..'] },
    note: { pal: { K, W: '#fff6ea', L: '#9aa0a6', Y: '#ffd24a' }, map: [
      '.KKKKKKK.', 'KWWWWWWYK', 'KWLLLLWWK', 'KWWWWWWWK', 'KWLLLLLWK', 'KWWWWWWWK', 'KWLLLWWWK', 'KWWWWWWWK', '.KKKKKKK.'] },
    warn: { pal: { K, Y: '#ffc844', D: '#2b1a0e' }, map: [
      '....K....', '...KYK...', '...KYK...', '..KYDYK..', '..KYDYK..', '.KYYDYYK.', '.KYYYYYK.', 'KYYYDYYYK', 'KKKKKKKKK'] },
    lock: { pal: { K, G: '#9aa6b2', Y: '#ffc844', O: '#d9902a' }, map: [
      '..KKKK..', '.KG..GK.', '.KG..GK.', 'KKKKKKKK', 'KYYYYYOK', 'KYYKKYOK', 'KYYKKYOK', 'KYYYYYOK', 'KKKKKKKK'] },
    plus: { pal: { K, G: '#5fb24c', W: '#ffffff' }, map: [
      '..KKKK..', '.KGGGGK.', 'KGGWWGGK', 'KGWWWWGK', 'KGWWWWGK', 'KGGWWGGK', '.KGGGGK.', '..KKKK..'] },
    peng: { pal: { K: '#1d3d52', T: '#7cc9d9', W: '#ffffff', O: '#f08a3c', E: '#1a1a1a' }, map: [
      '..KKKKK..', '.KTTTTTK.', 'KTWWWWWTK', 'KTWEWEWTK', 'KTWWOWWTK', 'KTWWWWWTK', '.KTWWWTK.', '.KTWWWTK.', '..KO.OK..', '..KK.KK..'] },
    tomato: { pal: { K, R: '#e8453c', r: '#b8322a', G: '#5fb24c', W: '#ffb3a8' }, map: [
      '...KGK..', '.KKGGGK.', 'KRWRRRRK', 'KRRRRRrK', 'KRRRRRrK', 'KRRRRrrK', '.KrrrrK.', '..KKKK..'] }
  };
  // Accesorios de Pinwi (se dibujan sobre su cabeza, ojos o cuello)
  const ACC = {
    bow: { pal: { K, P: '#ff7eb0', p: '#d94f86', W: '#ffd0e2' }, map: [
      '.KK.......KK.', 'KPPK.....KPPK', 'KPWPK.K.KPpPK', 'KPPPPKpKPPPPK', 'KPPpK.K.KPppK', 'KPpK.....KppK', '.KK.......KK.'] },
    cap: { pal: { K, B: '#3d8fd6', b: '#2f6fb0', W: '#9fd0f5', R: '#e8453c', D: '#24507f' }, map: [
      '....KKKKKK....', '..KKBBBBBBKK..', '.KBBWBBBBBBbK.', '.KBBBBBRRBBbK.', 'KBBBBBBRRBBbbK', 'KKKKKKKKKKKKKK', '.KDDDDDDDDDDK.', '..KKKKKKKKKK..'] },
    top: { pal: { K: '#0f0f16', G: '#2a2a36', H: '#4a4a5c', R: '#e8453c' }, map: [
      '..KKKKKKKK..', '..KHGGGGGK..', '..KHGGGGGK..', '..KHGGGGGK..', '..KRRRRRRK..', '..KHGGGGGK..', 'KKKKGGGGGKKK', 'KHGGGGGGGGGK', 'KKKKKKKKKKKK'] },
    phones: { pal: { K, S: '#5a5a6e', s: '#8a8aa0', R: '#e8453c', W: '#ffb3a8' }, map: [
      '....KKKKKK....', '..KKssssssKK..', '.KSK......KSK.', '.KSK......KSK.', 'KKSKK....KKSKK', 'KRRRK....KRRRK', 'KRWRK....KRRRK', 'KRRRK....KRRRK', '.KKK......KKK.'] },
    grad: { pal: { K: '#0f1720', B: '#23304a', b: '#34466a', Y: '#ffd24a' }, map: [
      '......KK......', '....KKbbKK....', '..KKbBBBBbKK..', 'KKBBBBBBBBBBKK', '..KKBBBBBBKKY.', '...KBBBBBBK.Y.', '...KBBBBBBK.YY', '...KKKKKKKK...'] },
    crown: { pal: { K: '#7a4a10', Y: '#ffc844', O: '#d9902a', R: '#e8453c', B: '#3d8fd6', W: '#fff3c4' }, map: [
      'K.....K.....K', 'KYK..KYK..KYK', 'KYYK.KYK.KYYK', 'KYWYKYYYKYYYK', 'KYYYYYRYYYYYK', 'KYBYYYYYYYBYK', 'KOOOOOOOOOOOK', 'KKKKKKKKKKKKK'] },
    nerd: { pal: { K, L: '#cfe9f5', W: '#ffffff' }, map: [
      'KKKKK..KKKKK', 'KWLLK..KWLLK', 'KLLLKKKKLLLK', 'KLLLK..KLLLK', 'KKKKK..KKKKK'] },
    shades: { pal: { K: '#0f0f16', D: '#2a2a40', W: '#8fa6c8' }, map: [
      'KKKKKKKKKKKK', 'KDWDDKKDWDDK', 'KDDDDKKDDDDK', '.KKKK..KKKK.'] },
    flower: I.flower,
    medal: I.medal,
    straw: { pal: { K: '#6d4826', S: '#ecc77e', s: '#c9953f', R: '#e8453c', W: '#f8e2b0' }, map: [
      '.....KKKKKK.....', '....KSWSSSsK....', '....KSSSSSsK....', '...KRRRRRRRRK...', 'KKKSSSSSSSSSsKKK', 'KSSSSSSSSSSSSssK', '.KKssssssssssKK.', '...KKKKKKKKKK...'] },
    beanie: { pal: { K: '#4a1e0c', O: '#e0782a', o: '#c25e1c', W: '#fff3e0', R: '#8f3417' }, map: [
      '.....KK.....', '....KWWK....', '...KKKKKK...', '..KOOOOOoK..', '.KOoOoOoOoK.', 'KOOOOOOOOooK', 'KRRRRRRRRRRK', 'KKKKKKKKKKKK'] }
  };
  // Accesorios con volumen (vectoriales, con luz, sombra y textura). Misma proporción que los pixel para que calcen igual.
  const ACC3D = {
    bow: `<svg viewBox="0 0 130 70"><defs><linearGradient id="a3Bow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb8d6"/><stop offset=".55" stop-color="#ff7eb0"/><stop offset="1" stop-color="#d4447c"/></linearGradient></defs>
      <g stroke="#6e1f42" stroke-width="4" stroke-linejoin="round" fill="url(#a3Bow)"><path d="M65 35 C45 6 10 4 7 22 C4 40 22 64 65 35Z"/><path d="M65 35 C85 6 120 4 123 22 C126 40 108 64 65 35Z"/></g>
      <path d="M30 40 C42 40 52 38 61 36 M100 40 C88 40 78 38 69 36" stroke="#a93466" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>
      <path d="M20 20 C28 15 40 19 49 28 M81 28 C90 19 102 15 110 20" stroke="#fff" stroke-opacity=".6" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="53" y="23" width="24" height="25" rx="9" fill="url(#a3Bow)" stroke="#6e1f42" stroke-width="4"/><rect x="58" y="27" width="7" height="8" rx="3" fill="#fff" opacity=".55"/></svg>`,
    cap: `<svg viewBox="0 0 140 80"><defs><linearGradient id="a3Cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ccdf5"/><stop offset=".6" stop-color="#3d8fd6"/><stop offset="1" stop-color="#2865a0"/></linearGradient><linearGradient id="a3Brim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f78b7"/><stop offset="1" stop-color="#1b4a78"/></linearGradient></defs>
      <path d="M18 56 C18 22 44 8 70 8 C96 8 120 22 120 56Z" fill="url(#a3Cap)" stroke="#173a5c" stroke-width="4" stroke-linejoin="round"/>
      <path d="M70 9 C66 24 66 40 68 56 M70 9 C88 20 96 38 98 56 M70 9 C52 20 44 38 42 56" stroke="#245d93" stroke-width="2.5" fill="none" opacity=".7"/>
      <path d="M10 56 H134 C136 65 126 73 112 73 H24 C12 73 6 65 10 56Z" fill="url(#a3Brim)" stroke="#173a5c" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="70" cy="9" r="6" fill="#e8453c" stroke="#173a5c" stroke-width="3"/>
      <path d="M33 31 C39 20 51 14 61 13" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M84 30 l4 8 9 1.3 -6.5 6 1.6 9 -8.1 -4.4 -8.1 4.4 1.6 -9 -6.5 -6 9 -1.3z" fill="#ffd24a" stroke="#173a5c" stroke-width="2"/></svg>`,
    top: `<svg viewBox="0 0 120 90"><defs><linearGradient id="a3Top" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#15151d"/><stop offset=".33" stop-color="#4d4d62"/><stop offset=".6" stop-color="#26263a"/><stop offset="1" stop-color="#0e0e14"/></linearGradient></defs>
      <ellipse cx="60" cy="73" rx="56" ry="12" fill="url(#a3Top)" stroke="#06060a" stroke-width="4"/>
      <path d="M30 10 H90 L86 70 C78 76 42 76 34 70Z" fill="url(#a3Top)" stroke="#06060a" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="60" cy="10" rx="30" ry="6" fill="#3c3c4e" stroke="#06060a" stroke-width="4"/>
      <path d="M33 52 H87 L86 64 C78 68 42 68 34 64Z" fill="#d9473a" stroke="#06060a" stroke-width="3"/><path d="M35 55 H85" stroke="#ff8f80" stroke-width="2"/>
      <path d="M43 17 V46" stroke="#fff" stroke-opacity=".28" stroke-width="6" stroke-linecap="round"/></svg>`,
    phones: `<svg viewBox="0 0 140 90"><defs><linearGradient id="a3Cup" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8378"/><stop offset="1" stop-color="#c12f27"/></linearGradient><linearGradient id="a3Band" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b4b4c8"/><stop offset="1" stop-color="#5a5a6e"/></linearGradient></defs>
      <path d="M22 60 C22 18 44 6 70 6 C96 6 118 18 118 60" fill="none" stroke="#2b1a0e" stroke-width="14" stroke-linecap="round"/>
      <path d="M22 60 C22 18 44 6 70 6 C96 6 118 18 118 60" fill="none" stroke="url(#a3Band)" stroke-width="8" stroke-linecap="round"/>
      <rect x="6" y="44" width="30" height="42" rx="13" fill="url(#a3Cup)" stroke="#2b1a0e" stroke-width="4"/><rect x="104" y="44" width="30" height="42" rx="13" fill="url(#a3Cup)" stroke="#2b1a0e" stroke-width="4"/>
      <rect x="12" y="50" width="7" height="17" rx="3" fill="#fff" opacity=".5"/><rect x="110" y="50" width="7" height="17" rx="3" fill="#fff" opacity=".5"/></svg>`,
    grad: `<svg viewBox="0 0 140 80"><defs><linearGradient id="a3Grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#40557f"/><stop offset="1" stop-color="#151e33"/></linearGradient></defs>
      <path d="M36 40 H104 V64 C104 73 36 73 36 64Z" fill="url(#a3Grad)" stroke="#090e18" stroke-width="4"/>
      <path d="M70 8 L136 30 L70 52 L4 30Z" fill="url(#a3Grad)" stroke="#090e18" stroke-width="4" stroke-linejoin="round"/>
      <path d="M70 14 L118 30" stroke="#fff" stroke-opacity=".28" stroke-width="4" stroke-linecap="round"/>
      <path d="M70 30 L112 38 V60" stroke="#ffd24a" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="70" cy="30" r="5" fill="#ffd24a" stroke="#090e18" stroke-width="2"/>
      <path d="M107 58 h10 l-1.5 15 h-7z" fill="#ffc844" stroke="#8a5a10" stroke-width="2"/></svg>`,
    crown: `<svg viewBox="0 0 130 80"><defs><linearGradient id="a3Crown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".45" stop-color="#ffc844"/><stop offset="1" stop-color="#cf8418"/></linearGradient></defs>
      <path d="M8 66 L8 16 L36 40 L65 8 L94 40 L122 16 L122 66Z" fill="url(#a3Crown)" stroke="#7a4a10" stroke-width="4" stroke-linejoin="round"/>
      <rect x="8" y="58" width="114" height="14" rx="3" fill="#e2a12c" stroke="#7a4a10" stroke-width="4"/>
      <circle cx="65" cy="44" r="8" fill="#e8453c" stroke="#7a1a10" stroke-width="3"/><circle cx="62" cy="41" r="2.5" fill="#fff" opacity=".75"/>
      <circle cx="30" cy="50" r="5" fill="#3d8fd6" stroke="#1d4f80" stroke-width="2"/><circle cx="100" cy="50" r="5" fill="#3d8fd6" stroke="#1d4f80" stroke-width="2"/>
      <g fill="#fff3b0" stroke="#7a4a10" stroke-width="3"><circle cx="8" cy="14" r="5"/><circle cx="65" cy="7" r="5"/><circle cx="122" cy="14" r="5"/></g>
      <path d="M18 31 V56" stroke="#fff" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/></svg>`,
    nerd: `<svg viewBox="0 0 120 60"><defs><radialGradient id="a3Lens" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#ffffff" stop-opacity=".5"/><stop offset=".55" stop-color="#d9f1fb" stop-opacity=".22"/><stop offset="1" stop-color="#9fd6ee" stop-opacity=".38"/></radialGradient><mask id="a3MkNerdst" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="60"><rect width="120" height="60" fill="#fff"/><path d="M43.17 40.37C51.37 33.85 68.63 33.85 76.83 40.37C74.24 51.63 64.32 55.78 60.00 55.78C55.68 55.78 45.76 51.63 43.17 40.37Z" fill="#000"/></mask><mask id="a3MkNerdwv" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="60"><rect width="120" height="60" fill="#fff"/><path d="M43.17 39.91C51.37 33.30 68.63 33.30 76.83 39.91C74.24 48.02 64.32 52.22 60.00 52.22C55.68 52.22 45.76 48.02 43.17 39.91Z" fill="#000"/></mask><mask id="a3MkNerdhp" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="60"><rect width="120" height="60" fill="#fff"/><path d="M43.17 40.07C51.37 33.74 68.63 33.74 76.83 40.07C74.24 51.00 64.32 55.02 60.00 55.02C55.68 55.02 45.76 51.00 43.17 40.07Z" fill="#000"/></mask></defs><path d="M9 22H3M111 22h6" stroke="#5a341a" stroke-width="3.5" stroke-linecap="round"/><path d="M55 13Q60 9 65 13" stroke="#5a341a" stroke-width="3.8" fill="none" stroke-linecap="round"/><g class="g-st" mask="url(#a3MkNerdst)"><circle cx="33" cy="30" r="24.6" fill="url(#a3Lens)" stroke="#5a341a" stroke-width="4"/><circle cx="87" cy="30" r="24.6" fill="url(#a3Lens)" stroke="#5a341a" stroke-width="4"/><path d="M18 20a17 17 0 0 1 11 -8M72 20a17 17 0 0 1 11 -8" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".9"/></g><g class="g-wv" mask="url(#a3MkNerdwv)"><circle cx="33" cy="30" r="24.6" fill="url(#a3Lens)" stroke="#5a341a" stroke-width="4"/><circle cx="87" cy="30" r="24.6" fill="url(#a3Lens)" stroke="#5a341a" stroke-width="4"/><path d="M18 20a17 17 0 0 1 11 -8M72 20a17 17 0 0 1 11 -8" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".9"/></g><g class="g-hp" mask="url(#a3MkNerdhp)"><circle cx="33" cy="30" r="24.6" fill="url(#a3Lens)" stroke="#5a341a" stroke-width="4"/><circle cx="87" cy="30" r="24.6" fill="url(#a3Lens)" stroke="#5a341a" stroke-width="4"/><path d="M18 20a17 17 0 0 1 11 -8M72 20a17 17 0 0 1 11 -8" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".9"/></g></svg>`,
    shades: `<svg viewBox="0 0 120 60"><defs><linearGradient id="a3Shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55648f"/><stop offset=".45" stop-color="#1d2439"/><stop offset="1" stop-color="#080b14"/></linearGradient><mask id="a3MkShadesst" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="60"><rect width="120" height="60" fill="#fff"/><path d="M43.17 40.37C51.37 33.85 68.63 33.85 76.83 40.37C74.24 51.63 64.32 55.78 60.00 55.78C55.68 55.78 45.76 51.63 43.17 40.37Z" fill="#000"/></mask><mask id="a3MkShadeswv" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="60"><rect width="120" height="60" fill="#fff"/><path d="M43.17 39.91C51.37 33.30 68.63 33.30 76.83 39.91C74.24 48.02 64.32 52.22 60.00 52.22C55.68 52.22 45.76 48.02 43.17 39.91Z" fill="#000"/></mask><mask id="a3MkShadeshp" maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="60"><rect width="120" height="60" fill="#fff"/><path d="M43.17 40.07C51.37 33.74 68.63 33.74 76.83 40.07C74.24 51.00 64.32 55.02 60.00 55.02C55.68 55.02 45.76 51.00 43.17 40.07Z" fill="#000"/></mask></defs><path d="M9 22H3M111 22h6" stroke="#0a0d16" stroke-width="3.5" stroke-linecap="round"/><path d="M55 13Q60 9 65 13" stroke="#0a0d16" stroke-width="3.8" fill="none" stroke-linecap="round"/><g class="g-st" mask="url(#a3MkShadesst)"><circle cx="33" cy="30" r="24.6" fill="url(#a3Shade)" stroke="#0a0d16" stroke-width="3.2"/><circle cx="87" cy="30" r="24.6" fill="url(#a3Shade)" stroke="#0a0d16" stroke-width="3.2"/><path d="M17 21l13 -9M71 21l13 -9" stroke="#cfe0ff" stroke-width="4" stroke-linecap="round" opacity=".85"/><path d="M20 29l7 -5M74 29l7 -5" stroke="#cfe0ff" stroke-width="2.5" stroke-linecap="round" opacity=".5"/></g><g class="g-wv" mask="url(#a3MkShadeswv)"><circle cx="33" cy="30" r="24.6" fill="url(#a3Shade)" stroke="#0a0d16" stroke-width="3.2"/><circle cx="87" cy="30" r="24.6" fill="url(#a3Shade)" stroke="#0a0d16" stroke-width="3.2"/><path d="M17 21l13 -9M71 21l13 -9" stroke="#cfe0ff" stroke-width="4" stroke-linecap="round" opacity=".85"/><path d="M20 29l7 -5M74 29l7 -5" stroke="#cfe0ff" stroke-width="2.5" stroke-linecap="round" opacity=".5"/></g><g class="g-hp" mask="url(#a3MkShadeshp)"><circle cx="33" cy="30" r="24.6" fill="url(#a3Shade)" stroke="#0a0d16" stroke-width="3.2"/><circle cx="87" cy="30" r="24.6" fill="url(#a3Shade)" stroke="#0a0d16" stroke-width="3.2"/><path d="M17 21l13 -9M71 21l13 -9" stroke="#cfe0ff" stroke-width="4" stroke-linecap="round" opacity=".85"/><path d="M20 29l7 -5M74 29l7 -5" stroke="#cfe0ff" stroke-width="2.5" stroke-linecap="round" opacity=".5"/></g></svg>`,
    flower: `<svg viewBox="0 0 70 70"><defs><radialGradient id="a3Pet" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#ffdaea"/><stop offset="1" stop-color="#ec6a9e"/></radialGradient><radialGradient id="a3Cen" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff3a6"/><stop offset="1" stop-color="#ef9e1e"/></radialGradient></defs>
      <g stroke="#8a2a52" stroke-width="3" fill="url(#a3Pet)"><ellipse cx="35" cy="16" rx="12" ry="15"/><ellipse cx="54" cy="29" rx="12" ry="15" transform="rotate(72 54 29)"/><ellipse cx="47" cy="52" rx="12" ry="15" transform="rotate(144 47 52)"/><ellipse cx="23" cy="52" rx="12" ry="15" transform="rotate(216 23 52)"/><ellipse cx="16" cy="29" rx="12" ry="15" transform="rotate(288 16 29)"/></g>
      <circle cx="35" cy="35" r="11" fill="url(#a3Cen)" stroke="#8a4a10" stroke-width="3"/><circle cx="31" cy="31" r="3" fill="#fff" opacity=".75"/></svg>`,
    medal: `<svg viewBox="0 0 70 100"><defs><radialGradient id="a3Med" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff5b8"/><stop offset=".5" stop-color="#ffc844"/><stop offset="1" stop-color="#c27812"/></radialGradient></defs>
      <path d="M10 2 L30 44 H40 L20 2Z" fill="#e8453c" stroke="#6a1810" stroke-width="3" stroke-linejoin="round"/><path d="M60 2 L40 44 H30 L50 2Z" fill="#3d8fd6" stroke="#173a5c" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="35" cy="66" r="27" fill="url(#a3Med)" stroke="#7a4a10" stroke-width="4"/><circle cx="35" cy="66" r="19" fill="none" stroke="#d48a1a" stroke-width="3"/>
      <path d="M35 52 l4.5 9 10 1.4 -7.3 7 1.8 10 -9 -4.8 -9 4.8 1.8 -10 -7.3 -7 10 -1.4z" fill="#fff3b0" stroke="#a8650e" stroke-width="2"/></svg>`,
    straw: `<svg viewBox="0 0 160 80"><defs><linearGradient id="a3Straw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9ad"/><stop offset=".6" stop-color="#e8bf6a"/><stop offset="1" stop-color="#bd873a"/></linearGradient><pattern id="a3Weave" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 4 H8 M4 0 V8" stroke="#9a6626" stroke-width="1.1" opacity=".38"/></pattern></defs>
      <ellipse cx="80" cy="60" rx="76" ry="17" fill="url(#a3Straw)" stroke="#6d4826" stroke-width="4"/><ellipse cx="80" cy="60" rx="76" ry="17" fill="url(#a3Weave)"/>
      <path d="M40 58 C40 22 56 8 80 8 C104 8 120 22 120 58Z" fill="url(#a3Straw)" stroke="#6d4826" stroke-width="4" stroke-linejoin="round"/><path d="M40 58 C40 22 56 8 80 8 C104 8 120 22 120 58Z" fill="url(#a3Weave)"/>
      <path d="M41 44 H119 L120 56 C104 60 56 60 40 56Z" fill="#e8453c" stroke="#6d1a10" stroke-width="3"/>
      <path d="M56 22 C62 14 70 12 78 12" stroke="#fff" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
    beanie: `<svg viewBox="0 0 120 80"><defs><linearGradient id="a3Bean" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffab63"/><stop offset=".7" stop-color="#e0782a"/><stop offset="1" stop-color="#b5551a"/></linearGradient><pattern id="a3Knit" width="10" height="8" patternUnits="userSpaceOnUse"><path d="M0 0 L5 6 L10 0" stroke="#8a3610" stroke-width="1.4" fill="none" opacity=".45"/></pattern></defs>
      <path d="M14 62 C14 30 34 14 60 14 C86 14 106 30 106 62Z" fill="url(#a3Bean)" stroke="#5a2410" stroke-width="4"/><path d="M14 62 C14 30 34 14 60 14 C86 14 106 30 106 62Z" fill="url(#a3Knit)"/>
      <rect x="8" y="56" width="104" height="20" rx="8" fill="#c25e1c" stroke="#5a2410" stroke-width="4"/>
      <path d="M18 59 V73 M28 59 V73 M38 59 V73 M48 59 V73 M58 59 V73 M68 59 V73 M78 59 V73 M88 59 V73 M98 59 V73" stroke="#8a3610" stroke-width="2.5" opacity=".6"/>
      <circle cx="60" cy="13" r="11" fill="#fff4e2" stroke="#5a2410" stroke-width="3"/><circle cx="56" cy="9" r="4" fill="#fff"/>
      <path d="M30 40 C34 30 42 24 52 22" stroke="#fff" stroke-opacity=".42" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`
  };
  function svg(def, cls) {
    const h = def.map.length, w = Math.max(...def.map.map(r => r.length)); let r = '';
    def.map.forEach((row, y) => { let x = 0; while (x < row.length) { const c = row[x]; if (c === '.') { x++; continue; } let n = 1; while (row[x + n] === c) n++; r += `<rect x="${x}" y="${y}" width="${n}" height="1.02" fill="${def.pal[c]}"/>`; x += n; } });
    return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
  }
  // Emoji -> ícono pixel (para reemplazar automáticamente en la interfaz)
  const EMO = { '🏆': 'trophy', '🛍': 'bag', '🎨': 'palette', '⭐': 'star', '❄': 'snow', '🧊': 'snow', '📅': 'cal', '🗓': 'cal', '⏰': 'clock', '🕐': 'clock', '✅': 'check', '🌎': 'globe',
    '🔊': 'sound', '🔇': 'mute', '👤': 'user', '🔔': 'bell', '🔕': 'mute', '💬': 'chat', '🚪': 'door', '🎉': 'party', '🎁': 'gift', '💎': 'gem', '🔥': 'fire', '☀': 'sun', '🌅': 'sun',
    '🌸': 'flower', '🍂': 'leaf', '🍁': 'leaf', '🌱': 'seed', '💙': 'heart', '✨': 'spark', '☁': 'cloud', '🏅': 'medal', '📌': 'pin', '🗑': 'trash', '📋': 'note', '⚠': 'warn', '🔒': 'lock', '➕': 'plus', '🍅': 'tomato', '🐧': 'peng' };
  const RE = /(\p{Extended_Pictographic})️?/gu, SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'svg', 'SVG']);
  function pixelize(root) {
    if (!root) return; const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => {
      for (let p = n.parentNode; p && p !== root.parentNode; p = p.parentNode) if (SKIP.has(p.nodeName) || (p.classList && p.classList.contains('acc'))) return NodeFilter.FILTER_REJECT;
      RE.lastIndex = 0; return RE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP; } });
    const list = []; while (tw.nextNode()) list.push(tw.currentNode);
    list.forEach(n => {
      const s = n.nodeValue; let last = 0, out = '', any = false; RE.lastIndex = 0; let m;
      const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      while ((m = RE.exec(s))) { const k = EMO[m[1]]; if (!k) continue; any = true; out += esc(s.slice(last, m.index)) + svg(I[k], 'pe'); last = m.index + m[0].length; }
      if (!any) return; out += esc(s.slice(last));
      const span = document.createElement('span'); span.className = 'pe-t'; span.innerHTML = out; n.parentNode.replaceChild(span, n);
    });
  }
  G.PIX = { I, ACC, svg, EMO, pixelize, icon: (n, cls = 'pe') => I[n] ? svg(I[n], cls) : '', acc: (n, cls = '') => { if (ACC[n]) return svg(ACC[n], cls); /* diseño pixel: accesorios pixel (ACC3D queda como alternativa) */ if (!ACC3D[n]) return ''; const k = ++G.__accN; /* ids únicos por copia: si una copia está oculta, las demás no pierden sus colores */ return ACC3D[n].replace(/a3([A-Za-z]+)/g, `a3$1_${k}`).replace('<svg ', `<svg class="acc3d ${cls}" aria-hidden="true" `); } };
  G.__accN = 0;
})(typeof window !== 'undefined' ? window : globalThis);
