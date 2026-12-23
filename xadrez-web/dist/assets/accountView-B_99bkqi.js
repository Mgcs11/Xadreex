(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))r(s);new MutationObserver(s=>{for(const o of s)if(o.type==="childList")for(const i of o.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&r(i)}).observe(document,{childList:!0,subtree:!0});function a(s){const o={};return s.integrity&&(o.integrity=s.integrity),s.referrerPolicy&&(o.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?o.credentials="include":s.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function r(s){if(s.ep)return;s.ep=!0;const o=a(s);fetch(s.href,o)}})();const d=(t,e="")=>`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${e?` class="${e}"`:""}>${t}</svg>`,p={brand:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="M7.5 19.5h9v-1.7c0-.9-.5-1.6-1.4-2l-1.1-.5.4-2.5 1.9-.9c.6-.3.9-.8.9-1.4 0-.6-.3-1.1-.8-1.4l-2.1-1.3-.9-2h-1.8l-.5 1.8-1.7.7c-1.1.5-1.7 1.4-1.7 2.6 0 .8.3 1.6 1 2.1l1.4 1.1-.7 1.3-1.1.5c-.9.4-1.4 1.1-1.4 2v1.7Z" fill="currentColor"/></svg>',home:()=>d('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>'),board:()=>d('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>'),arrowLeft:()=>d('<path d="M19 12H5M12 19l-7-7 7-7"/>'),play:()=>d('<path d="m7 4 12 8-12 8V4Z"/>'),pause:()=>d('<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'),plus:()=>d('<path d="M12 5v14M5 12h14"/>'),refresh:()=>d('<path d="M3 12a9 9 0 0 1 15.3-6.4L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.3 6.4L3 16"/><path d="M3 21v-5h5"/>'),undo:()=>d('<path d="M9 14 4 9l5-5"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>'),redo:()=>d('<path d="m15 14 5-5-5-5"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/>'),flip:()=>d('<path d="m7 3-4 4 4 4"/><path d="M3 7h13"/><path d="m17 21 4-4-4-4"/><path d="M21 17H8"/>'),palette:()=>d('<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.8-1.7 1.7-1.7H16c3.3 0 6-2.7 6-6 0-5-4.5-8.4-10-8.4Z"/>'),settings:()=>d('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>'),lightbulb:()=>d('<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V18h6v-1.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2Z"/>'),flag:()=>d('<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>'),copy:()=>d('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),download:()=>d('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>'),close:()=>d('<path d="M18 6 6 18M6 6l12 12"/>'),trophy:()=>d('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>'),handshake:()=>d('<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>'),clock:()=>d('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),users:()=>d('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),cpu:()=>d('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>'),globe:()=>d('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>'),first:()=>d('<path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/>'),prev:()=>d('<path d="m15 18-6-6 6-6"/>'),next:()=>d('<path d="m9 18 6-6-6-6"/>'),last:()=>d('<path d="m13 17 5-5-5-5"/><path d="m6 17 5-5-5-5"/>'),alert:()=>d('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>'),analysis:()=>d('<path d="M3 17l5-5 4 4 9-9"/><path d="M16 7h5v5"/>'),star:()=>d('<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.9 6.6 19.8l1-6.1-4.4-4.3 6.1-.9L12 3Z" fill="currentColor" stroke="none"/>'),book:()=>d('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z"/><path d="M4 19h16"/>'),checkCircle:()=>d('<path d="M5 12.5 9.5 17 19 7"/>'),check:()=>d('<path d="M6 12.5 10 16.5 18 8"/>'),tricky:()=>d('<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>'),missX:()=>d('<path d="M17 7 7 17M7 7l10 10" stroke-width="2.2"/>'),user:()=>d('<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>'),userPlus:()=>d('<circle cx="9" cy="8" r="4"/><path d="M2 20a7 7 0 0 1 14 0"/><path d="M19 8v6M16 11h6"/>'),logIn:()=>d('<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5M15 12H3"/>'),logOut:()=>d('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>'),shield:()=>d('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>'),eye:()=>d('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>'),eyeOff:()=>d('<path d="M10.73 5.08A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a13.2 13.2 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.5 13.5 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.39-1.61"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="m2 2 20 20"/>'),lock:()=>d('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),mail:()=>d('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>'),edit:()=>d('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>')};function ft(t){switch(t){case"brilliant":return"!!";case"great":return"!";case"best":return p.star();case"excellent":return p.checkCircle();case"good":return p.check();case"book":return p.book();case"tricky":return p.tricky();case"inaccuracy":return"?!";case"mistake":return"?";case"blunder":return"??";case"miss":return p.missX()}}function q(t){try{return window.localStorage.getItem(t)}catch{return null}}function G(t,e){try{return window.localStorage.setItem(t,e),!0}catch{return!1}}function be(t){try{window.localStorage.removeItem(t)}catch{}}const ge="xadrex-profiles-v1",ke="xadrez-pro-player-elo",J=800;function ve(){return`p_${Math.random().toString(36).slice(2,10)}${Date.now().toString(36).slice(-4)}`}function $e(){return{games:0,wins:0,losses:0,draws:0}}function T(t,e,a,r){const s=typeof t=="number"?t:parseInt(String(t??""),10);return Number.isFinite(s)?Math.max(e,Math.min(a,Math.round(s))):r}function ee(t){const e=t&&typeof t=="object"?t:{},a=String(e.name??"Jogador").trim().slice(0,20)||"Jogador",r=T(e.elo,100,3e3,J),s=e.stats&&typeof e.stats=="object"?e.stats:{};return{id:typeof e.id=="string"&&e.id.trim()?e.id:ve(),name:a,elo:r,stats:{games:T(s.games,0,999999,0),wins:T(s.wins,0,999999,0),losses:T(s.losses,0,999999,0),draws:T(s.draws,0,999999,0)},createdAt:typeof e.createdAt=="string"?e.createdAt:new Date().toISOString()}}function mt(){const t=q(ge);if(t)try{const o=JSON.parse(t),i=Array.isArray(o.profiles)?o.profiles.map(n=>ee(n)):[];if(i.length>0){const n=i[0];return{currentProfileId:typeof o.currentProfileId=="string"&&i.some(l=>l.id===o.currentProfileId)?o.currentProfileId:n.id,profiles:i}}}catch{}let e=J;const a=q(ke);a&&(e=T(a,100,3e3,J));const r=ee({id:ve(),name:"Jogador",elo:e,stats:$e()}),s={currentProfileId:r.id,profiles:[r]};return re(s),s}function re(t){return G(ge,JSON.stringify(t))}function K(t){const e=t.profiles.find(r=>r.id===t.currentProfileId);if(e)return e;const a=t.profiles[0]??ee({name:"Jogador",elo:J});return t.profiles.length===0&&t.profiles.push(a),t.currentProfileId=a.id,re(t),a}function z(t){const e=t.trim();return(e?e[0]:"J")?.toUpperCase()??"J"}function Te(t){return t<600?"Iniciante":t<900?"Casual":t<1200?"Intermediário":t<1500?"Avançado":t<1800?"Forte":t<2100?"Expert":"Mestre"}function Ie(t){return t<1e3?32:t<1600?24:16}function qe(t,e,a,r,s){if(s<2)return 0;const o=K(t);let i;e.winner?i=e.winner===a?1:0:i=.5;const n=1/(1+Math.pow(10,(r-o.elo)/400)),c=Math.round(Ie(o.elo)*(i-n)),l=Math.max(100,Math.min(3e3,o.elo+c)),u=l-o.elo;return o.elo=l,o.stats.games+=1,i===1?o.stats.wins+=1:i===0?o.stats.losses+=1:o.stats.draws+=1,re(t),u}const ye="xadreex-accounts-v1",j="xadreex-session-v1",Ne=1e5,Pe=2e3,we=20,_=[{id:"green",label:"Verde",bg:"#4f7d25",fg:"#ffffff"},{id:"emerald",label:"Esmeralda",bg:"#1e7a5a",fg:"#ffffff"},{id:"blue",label:"Azul",bg:"#2f6b9a",fg:"#ffffff"},{id:"amber",label:"Âmbar",bg:"#a36812",fg:"#ffffff"},{id:"purple",label:"Roxo",bg:"#6c4fa1",fg:"#ffffff"},{id:"slate",label:"Grafite",bg:"#52504c",fg:"#f1f1ed"}],De=[{id:"beginner",label:"Iniciante",elo:400,description:"Conhecendo as regras"},{id:"casual",label:"Casual",elo:800,description:"Jogo ocasionalmente"},{id:"intermediate",label:"Intermediário",elo:1200,description:"Táticas básicas"},{id:"advanced",label:"Avançado",elo:1500,description:"Partidas sérias"}],ne=new Set(_.map(t=>t.id)),He=/^[a-zA-Z0-9_.]+$/,Oe=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;function H(t){return _.find(e=>e.id===t)??_[0]}function Se(t){const e=t.trim();return e.length<2?"Informe um nome com pelo menos 2 caracteres.":e.length>24?"O nome pode ter no máximo 24 caracteres.":null}function _e(t){const e=t.trim().replace(/^@+/,"");return e.length<3?"O usuário precisa ter pelo menos 3 caracteres.":e.length>20?"O usuário pode ter no máximo 20 caracteres.":He.test(e)?e.startsWith(".")||e.endsWith(".")||e.includes("..")?"O usuário não pode começar, terminar ou repetir ponto (.).":null:"Use apenas letras, números, ponto (.) ou sublinhado (_)."}function Fe(t){const e=t.trim();return e?e.length>120||!Oe.test(e)?"Digite um e-mail válido.":null:"Informe um endereço de e-mail."}function Re(t){if(t.length<6)return{score:0,label:"Muito curta"};let e=0;return t.length>=8&&(e+=1),t.length>=12&&(e+=1),/[a-z]/.test(t)&&/[A-Z]/.test(t)&&(e+=1),/\d/.test(t)&&(e+=1),/[^a-zA-Z0-9]/.test(t)&&(e+=1),e<=1?{score:1,label:"Fraca"}:e<=3?{score:2,label:"Média"}:{score:3,label:"Forte"}}function A(t,e,a,r){const s=typeof t=="number"?t:parseInt(String(t??""),10);return Number.isFinite(s)?Math.max(e,Math.min(a,Math.round(s))):r}function Me(t){const e=new Uint8Array(6);return ie(e),`${t}_${F(e)}`}function Y(t){const{saltHex:e,passwordHashHex:a,hashAlgo:r,...s}=t;return{...s,stats:{...s.stats},recentMatches:s.recentMatches.map(o=>({...o}))}}function ie(t){if(typeof globalThis.crypto?.getRandomValues=="function"){globalThis.crypto.getRandomValues(t);return}for(let e=0;e<t.length;e++)t[e]=Math.floor(Math.random()*256)}function F(t){return Array.from(t,e=>e.toString(16).padStart(2,"0")).join("")}function Ue(t){const e=t.length%2===0?t:`0${t}`,a=new Uint8Array(e.length/2);for(let r=0;r<a.length;r++)a[r]=parseInt(e.slice(r*2,r*2+2),16)||0;return a}function Ve(t,e){if(t.length!==e.length)return!1;let a=0;for(let r=0;r<t.length;r++)a|=t.charCodeAt(r)^e.charCodeAt(r);return a===0}const Be=new Uint32Array([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]);function M(t,e){return t>>>e|t<<32-e}function ue(t){const e=t.length*8,a=t.length+9+63&-64,r=new Uint8Array(a);r.set(t),r[t.length]=128;const s=new DataView(r.buffer);s.setUint32(a-8,Math.floor(e/4294967296),!1),s.setUint32(a-4,e>>>0,!1);let o=1779033703,i=3144134277,n=1013904242,c=2773480762,l=1359893119,u=2600822924,h=528734635,b=1541459225;const w=new Uint32Array(64);for(let y=0;y<a;y+=64){for(let m=0;m<16;m++)w[m]=s.getUint32(y+m*4,!1);for(let m=16;m<64;m++){const P=w[m-15]??0,D=w[m-2]??0,B=M(P,7)^M(P,18)^P>>>3,Q=M(D,17)^M(D,19)^D>>>10;w[m]=(w[m-16]??0)+B+(w[m-7]??0)+Q>>>0}let S=o,E=i,x=n,X=c,L=l,U=u,V=h,W=b;for(let m=0;m<64;m++){const P=M(L,6)^M(L,11)^M(L,25),D=L&U^~L&V,B=W+P+D+(Be[m]??0)+(w[m]??0)>>>0,Q=M(S,2)^M(S,13)^M(S,22),Ce=S&E^S&x^E&x,Le=Q+Ce>>>0;W=V,V=U,U=L,L=X+B>>>0,X=x,x=E,E=S,S=B+Le>>>0}o=o+S>>>0,i=i+E>>>0,n=n+x>>>0,c=c+X>>>0,l=l+L>>>0,u=u+U>>>0,h=h+V>>>0,b=b+W>>>0}const C=new Uint8Array(32),v=new DataView(C.buffer);return v.setUint32(0,o,!1),v.setUint32(4,i,!1),v.setUint32(8,n,!1),v.setUint32(12,c,!1),v.setUint32(16,l,!1),v.setUint32(20,u,!1),v.setUint32(24,h,!1),v.setUint32(28,b,!1),C}function ze(t,e){const r=new TextEncoder().encode(`${e}:${t}`);let s=ue(r);for(let o=1;o<Pe;o++){const i=new Uint8Array(s.length+r.length);i.set(s,0),i.set(r,s.length),s=ue(i)}return F(s)}async function oe(t,e,a){if(a!=="sha256-iter"&&typeof globalThis.crypto?.subtle?.importKey=="function"&&typeof globalThis.crypto?.subtle?.deriveBits=="function"){const s=new TextEncoder,o=await globalThis.crypto.subtle.importKey("raw",s.encode(t),"PBKDF2",!1,["deriveBits"]),i=Ue(e),n=i.buffer.slice(i.byteOffset,i.byteOffset+i.byteLength),c=await globalThis.crypto.subtle.deriveBits({name:"PBKDF2",salt:n,iterations:Ne,hash:"SHA-256"},o,256);return{hashHex:F(new Uint8Array(c)),algo:"pbkdf2-sha256"}}return{hashHex:ze(t,e),algo:"sha256-iter"}}async function le(t,e){try{const{hashHex:a}=await oe(t,e.saltHex,e.hashAlgo);return Ve(a,e.passwordHashHex)}catch{return!1}}function k(){const t=q(ye);if(!t)return[];try{const e=JSON.parse(t);return Array.isArray(e)?e.filter(a=>!!(a&&typeof a=="object"&&"id"in a)).map(a=>{const r=ne.has(a.avatarColor)?a.avatarColor:"green",s=a.stats??{games:0,wins:0,losses:0,draws:0},o=String(a.username??"").trim(),i=String(a.email??"").trim();return{id:String(a.id),displayName:String(a.displayName??"Jogador").trim().slice(0,24)||"Jogador",username:o,usernameLower:o.toLowerCase(),email:i,emailLower:i.toLowerCase(),avatarColor:r,elo:A(a.elo,100,3e3,800),stats:{games:A(s.games,0,999999,0),wins:A(s.wins,0,999999,0),losses:A(s.losses,0,999999,0),draws:A(s.draws,0,999999,0)},recentMatches:Array.isArray(a.recentMatches)?a.recentMatches.slice(0,we):[],saltHex:String(a.saltHex??""),passwordHashHex:String(a.passwordHashHex??""),hashAlgo:a.hashAlgo==="sha256-iter"?"sha256-iter":"pbkdf2-sha256",createdAt:typeof a.createdAt=="string"?a.createdAt:new Date().toISOString(),lastLoginAt:typeof a.lastLoginAt=="string"?a.lastLoginAt:new Date().toISOString()}}):[]}catch{return[]}}function N(t){return G(ye,JSON.stringify(t))}function R(){const t=q(j);if(!t)return null;try{const e=JSON.parse(t);return typeof e.accountId=="string"&&e.accountId.trim()?{accountId:e.accountId,signedInAt:typeof e.signedInAt=="string"?e.signedInAt:new Date().toISOString()}:null}catch{return null}}function Ae(t){const e={accountId:t,signedInAt:new Date().toISOString()};G(j,JSON.stringify(e))}function Ee(){const t=R();if(!t)return null;const e=k().find(a=>a.id===t.accountId);return e?Y(e):null}function bt(t){const e=Ee();if(e)return{isAuthenticated:!0,id:e.id,displayName:e.displayName,username:e.username,email:e.email,avatarColor:e.avatarColor,elo:e.elo,stats:{...e.stats},recentMatches:e.recentMatches.map(r=>({...r})),createdAt:e.createdAt};const a=K(t);return{isAuthenticated:!1,id:a.id,displayName:a.name,username:null,email:null,avatarColor:"slate",elo:a.elo,stats:{...a.stats},recentMatches:[],createdAt:a.createdAt}}async function Je(t,e){const a=Se(t.displayName);if(a)return{ok:!1,error:a,field:"displayName"};const r=t.username.trim().replace(/^@+/,""),s=_e(r);if(s)return{ok:!1,error:s,field:"username"};const o=t.email.trim(),i=Fe(o);if(i)return{ok:!1,error:i,field:"email"};if(t.password.length<6)return{ok:!1,error:"A senha precisa ter pelo menos 6 caracteres.",field:"password"};if(t.password!==t.confirmPassword)return{ok:!1,error:"As senhas não coincidem.",field:"confirmPassword"};const n=k(),c=r.toLowerCase(),l=o.toLowerCase();if(n.some(x=>x.usernameLower===c))return{ok:!1,error:"Este nome de usuário já está em uso neste navegador.",field:"username"};if(n.some(x=>x.emailLower===l))return{ok:!1,error:"Este e-mail já possui uma conta neste navegador.",field:"email"};const u=new Uint8Array(16);ie(u);const h=F(u),{hashHex:b,algo:w}=await oe(t.password,h),C=new Date().toISOString(),v=t.avatarColor&&ne.has(t.avatarColor)?t.avatarColor:"green",y=A(e?e.elo:t.initialElo??800,100,3e3,800),S=e?{games:A(e.stats.games,0,999999,0),wins:A(e.stats.wins,0,999999,0),losses:A(e.stats.losses,0,999999,0),draws:A(e.stats.draws,0,999999,0)}:{games:0,wins:0,losses:0,draws:0},E={id:Me("acc"),displayName:t.displayName.trim().slice(0,24),username:r,usernameLower:c,email:o,emailLower:l,avatarColor:v,elo:y,stats:S,recentMatches:[],saltHex:h,passwordHashHex:b,hashAlgo:w,createdAt:C,lastLoginAt:C};return n.push(E),N(n)?(Ae(E.id),{ok:!0,data:Y(E)}):{ok:!1,error:"Não foi possível salvar a conta neste navegador."}}async function Ke(t,e){const a=t.trim().replace(/^@+/,"").toLowerCase();if(!a)return{ok:!1,error:"Informe seu e-mail ou nome de usuário.",field:"identifier"};if(!e)return{ok:!1,error:"Digite sua senha.",field:"password"};const r=k(),s=r.find(i=>i.emailLower===a||i.usernameLower===a);return s?await le(e,s)?(s.lastLoginAt=new Date().toISOString(),N(r),Ae(s.id),{ok:!0,data:Y(s)}):{ok:!1,error:"E-mail/usuário ou senha incorretos."}:{ok:!1,error:"E-mail/usuário ou senha incorretos."}}function Ze(){be(j)}function Ge(t){const e=R();if(!e)return{ok:!1,error:"Nenhuma conta conectada."};const a=k(),r=a.find(s=>s.id===e.accountId);if(!r)return{ok:!1,error:"Conta não encontrada."};if(t.displayName!==void 0){const s=Se(t.displayName);if(s)return{ok:!1,error:s,field:"displayName"};r.displayName=t.displayName.trim().slice(0,24)}return t.avatarColor!==void 0&&ne.has(t.avatarColor)&&(r.avatarColor=t.avatarColor),N(a)?{ok:!0,data:Y(r)}:{ok:!1,error:"Não foi possível salvar as alterações."}}async function je(t,e,a){const r=R();if(!r)return{ok:!1,error:"Nenhuma conta conectada."};const s=k(),o=s.find(h=>h.id===r.accountId);if(!o)return{ok:!1,error:"Conta não encontrada."};if(!await le(t,o))return{ok:!1,error:"Senha atual incorreta.",field:"currentPassword"};if(e.length<6)return{ok:!1,error:"A nova senha precisa ter pelo menos 6 caracteres.",field:"newPassword"};if(a!==void 0&&e!==a)return{ok:!1,error:"A confirmação da nova senha não coincide.",field:"confirmNewPassword"};const n=new Uint8Array(16);ie(n);const c=F(n),{hashHex:l,algo:u}=await oe(e,c);return o.saltHex=c,o.passwordHashHex=l,o.hashAlgo=u,N(s)?{ok:!0,data:!0}:{ok:!1,error:"Não foi possível atualizar a senha."}}async function Ye(t){const e=R();if(!e)return{ok:!1,error:"Nenhuma conta conectada."};const a=k(),r=a.findIndex(i=>i.id===e.accountId);if(r===-1)return{ok:!1,error:"Conta não encontrada."};const s=a[r];return await le(t,s)?(a.splice(r,1),N(a),be(j),{ok:!0,data:!0}):{ok:!1,error:"Senha incorreta. A conta não foi excluída.",field:"deletePassword"}}function Xe(t){return t<1e3?32:t<1600?24:16}function gt(t,e){const a=R();if(!a)return e.mode!=="ai"?0:qe(t,e.over,e.playerColor,e.opponentElo,e.plyCount);if(e.plyCount<2)return 0;const r=k(),s=r.find(l=>l.id===a.accountId);if(!s)return 0;let o="draw",i=.5;e.over.winner&&(e.over.winner===e.playerColor?(o="win",i=1):(o="loss",i=0));let n=0;if(e.mode==="ai"){const l=1/(1+Math.pow(10,(e.opponentElo-s.elo)/400)),u=Math.round(Xe(s.elo)*(i-l)),h=Math.max(100,Math.min(3e3,s.elo+u));n=h-s.elo,s.elo=h}s.stats.games+=1,o==="win"?s.stats.wins+=1:o==="loss"?s.stats.losses+=1:s.stats.draws+=1;const c={id:Me("m"),date:new Date().toISOString(),mode:e.mode,opponentName:e.opponentName.slice(0,32),opponentElo:e.opponentElo,result:o,eloDelta:n,plyCount:e.plyCount,reason:e.over.reason};return s.recentMatches=[c,...s.recentMatches].slice(0,we),N(r),n}const ce=[{id:"classic",name:"Clássico",description:"Creme e nogueira",light:"#f0e3c8",dark:"#9c7a54"},{id:"wood",name:"Madeira",description:"Mogno artesanal",light:"#ebd1ab",dark:"#9f603a"},{id:"green",name:"Verde tradicional",description:"Estilo torneio",light:"#eeeed2",dark:"#769656"},{id:"blue",name:"Azul",description:"Ardósia fria",light:"#e3ebf0",dark:"#5f829c"},{id:"purple",name:"Roxo",description:"Lavanda e ametista",light:"#ece7f2",dark:"#7a609c"},{id:"minimal-gray",name:"Cinza minimalista",description:"Neutro e limpo",light:"#e6e6e4",dark:"#85878a"},{id:"dark",name:"Dark",description:"Grafite noturno",light:"#6d737d",dark:"#383c44"},{id:"neon",name:"Neon",description:"Ciano e obsidiana",light:"#2b3545",dark:"#141923"}],We=[{id:"classic",name:"Clássico (Cburnett)"},{id:"neo",name:"Neo (Chessnut)"},{id:"modern",name:"Merida"},{id:"wood",name:"Espacial 3D"},{id:"alpha",name:"Alto contraste"},{id:"neon",name:"Neon"}],de=[{id:"unlimited",label:"Sem limite",shortLabel:"Livre",minutes:0,increment:0,enabled:!1},{id:"1+0",label:"1 minuto",shortLabel:"1 min",minutes:1,increment:0,enabled:!0},{id:"3+0",label:"3 minutos",shortLabel:"3 min",minutes:3,increment:0,enabled:!0},{id:"5+0",label:"5 minutos",shortLabel:"5 min",minutes:5,increment:0,enabled:!0},{id:"10+0",label:"10 minutos",shortLabel:"10 min",minutes:10,increment:0,enabled:!0},{id:"15+0",label:"15 minutos",shortLabel:"15 min",minutes:15,increment:0,enabled:!0},{id:"30+0",label:"30 minutos",shortLabel:"30 min",minutes:30,increment:0,enabled:!0}],xe="xadreex-settings-v2",Qe="xadrez-pro-settings",te=ce.find(t=>t.id==="green"),g={boardTheme:"green",pieceStyle:"classic",useCustomSquares:!1,customLightSquare:te.light,customDarkSquare:te.dark,boardSize:"medium",showLegalMoves:!0,highlightLastMove:!0,showCoords:!0,animations:!0,sounds:!0,timePreset:"10+0",timeMinutes:10,timeIncrement:0},et=new Set(ce.map(t=>t.id)),tt=new Set(We.map(t=>t.id)),at=new Set(["small","medium","large"]),st=new Set([...de.map(t=>t.id),"custom"]),rt=/^#[0-9a-fA-F]{6}$/,he={green:"green",brown:"classic",walnut:"wood",wood:"wood",blue:"blue",ice:"blue",ocean:"blue",violet:"purple",rose:"purple",mono:"minimal-gray",slate:"minimal-gray",highcontrast:"dark"};function Z(t,e){return typeof t=="string"&&rt.test(t.trim())?t.trim().toLowerCase():e}function pe(t,e,a,r){const s=typeof t=="number"?t:parseInt(String(t??""),10);return Number.isFinite(s)?Math.max(e,Math.min(a,Math.round(s))):r}function nt(t){return ce.find(e=>e.id===t)??te}function it(t){return de.find(e=>e.id===t)??null}function ot(t,e,a){if(!a)return"unlimited";const r=de.find(s=>s.enabled&&s.minutes===t&&s.increment===e);return r?r.id:"custom"}function ae(t){const e=t&&typeof t=="object"?t:{};let a=g.boardTheme;typeof e.boardTheme=="string"&&et.has(e.boardTheme)?a=e.boardTheme:typeof e.theme=="string"&&he[e.theme]&&(a=he[e.theme]);let r=g.pieceStyle;typeof e.pieceStyle=="string"&&tt.has(e.pieceStyle)?r=e.pieceStyle:e.pieceStyle==="glass"&&(r="modern");const s=typeof e.boardSize=="string"&&at.has(e.boardSize)?e.boardSize:g.boardSize,o=nt(a),i=!!e.useCustomSquares,n=Z(e.customLightSquare,o.light),c=Z(e.customDarkSquare,o.dark),l=typeof e.showLegalMoves=="boolean"?e.showLegalMoves:typeof e.legalMoves=="boolean"?e.legalMoves:g.showLegalMoves,u=typeof e.highlightLastMove=="boolean"?e.highlightLastMove:typeof e.lastMove=="boolean"?e.lastMove:g.highlightLastMove,h=typeof e.showCoords=="boolean"?e.showCoords:typeof e.coords=="boolean"?e.coords:g.showCoords,b=typeof e.animations=="boolean"?e.animations:g.animations,w=typeof e.sounds=="boolean"?e.sounds:g.sounds,C=pe(e.timeMinutes,0,180,g.timeMinutes),v=pe(e.timeIncrement??e.increment,0,60,g.timeIncrement);let y;return typeof e.timePreset=="string"&&st.has(e.timePreset)?y=e.timePreset:typeof e.useTimer=="boolean"?y=ot(C,v,e.useTimer):y=g.timePreset,{boardTheme:a,pieceStyle:r,useCustomSquares:i,customLightSquare:n,customDarkSquare:c,boardSize:s,showLegalMoves:l,highlightLastMove:u,showCoords:h,animations:b,sounds:w,timePreset:y,timeMinutes:y==="unlimited"?0:Math.max(1,C||1),timeIncrement:y==="unlimited"?0:v}}function vt(){const t=q(xe);if(t)try{return ae(JSON.parse(t))}catch{return{...g}}const e=q(Qe);if(e)try{const a=ae(JSON.parse(e));return lt(a),a}catch{return{...g}}return{...g}}function lt(t){const e=ae(t);return G(xe,JSON.stringify(e))}function yt(t){if(t.timePreset==="unlimited")return{enabled:!1,initialMs:0,incrementMs:0,label:"Sem limite"};const e=it(t.timePreset),a=e?e.minutes:Math.max(1,t.timeMinutes),r=e?e.increment:Math.max(0,t.timeIncrement),s=r>0?`${a}+${r}`:`${a} min`;return{enabled:!0,initialMs:a*60*1e3,incrementMs:r*1e3,label:s}}function wt(t,e){t.dataset.boardTheme=e.boardTheme,t.dataset.boardSize=e.boardSize,t.classList.toggle("hide-coords",!e.showCoords),e.useCustomSquares?(t.style.setProperty("--sq-light",Z(e.customLightSquare,"#eeeed2")),t.style.setProperty("--sq-dark",Z(e.customDarkSquare,"#769656"))):(t.style.removeProperty("--sq-light"),t.style.removeProperty("--sq-dark"))}function f(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}const ct='button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',I=new Map;function fe(t){return Array.from(t.querySelectorAll(ct)).filter(e=>e.offsetParent!==null||e===document.activeElement)}function dt(t,e){const a=I.get(t);a?.closeTimer&&(clearTimeout(a.closeTimer),a.closeTimer=null);const r=document.activeElement instanceof HTMLElement?document.activeElement:null,s=i=>{const n=Array.from(I.keys());if(n[n.length-1]===t){if(i.key==="Escape"){i.preventDefault(),i.stopPropagation(),se(t);return}if(i.key==="Tab"){const c=fe(t);if(c.length===0)return;const l=c[0],u=c[c.length-1];i.shiftKey?(document.activeElement===l||!t.contains(document.activeElement))&&(i.preventDefault(),u.focus()):(document.activeElement===u||!t.contains(document.activeElement))&&(i.preventDefault(),l.focus())}}},o=i=>{i.target===t&&se(t)};t.classList.remove("hidden"),t.setAttribute("aria-hidden","false"),t.addEventListener("click",o),document.addEventListener("keydown",s,!0),I.set(t,{modal:t,opener:r,onKeyDown:s,onBackdropClick:o,onClose:e?.onClose,closeTimer:null}),requestAnimationFrame(()=>{t.classList.add("is-open"),(e?.initialFocus??fe(t)[0])?.focus()})}function se(t,e=!0){const a=I.get(t);if(!a){t.classList.add("hidden"),t.classList.remove("is-open"),t.setAttribute("aria-hidden","true");return}I.delete(t),t.removeEventListener("click",a.onBackdropClick),document.removeEventListener("keydown",a.onKeyDown,!0),t.classList.remove("is-open"),t.setAttribute("aria-hidden","true"),e&&a.onClose&&a.onClose();const s=typeof window<"u"&&window.matchMedia?.("(prefers-reduced-motion: reduce)").matches?0:160;setTimeout(()=>{I.has(t)||t.classList.add("hidden")},s),a.opener&&document.contains(a.opener)&&a.opener.focus()}let O=null;function ut(){if(O&&document.contains(O))return O;const t=document.getElementById("toast-container");if(t)return O=t,t;const e=document.createElement("div");return e.id="toast-container",e.className="toast-container",e.setAttribute("role","status"),e.setAttribute("aria-live","polite"),document.body.appendChild(e),O=e,e}function $(t,e="info",a=3200){const r=ut(),s=document.createElement("div");s.className=`toast toast-${e}`,s.textContent=t,r.appendChild(s),requestAnimationFrame(()=>{s.classList.add("is-visible")}),setTimeout(()=>{s.classList.remove("is-visible"),setTimeout(()=>s.remove(),220)},a)}function ht(t){return new Promise(e=>{let a=!1;const r=i=>{a||(a=!0,se(s,!1),setTimeout(()=>s.remove(),200),e(i))},s=document.createElement("div");s.className="modal modal-confirm hidden",s.setAttribute("role","alertdialog"),s.setAttribute("aria-modal","true"),s.setAttribute("aria-labelledby","confirm-dialog-title"),s.setAttribute("aria-describedby","confirm-dialog-desc"),s.innerHTML=`
      <div class="modal-card">
        <div class="modal-header">
          <div>
            <h2 class="modal-title" id="confirm-dialog-title">${f(t.title)}</h2>
            <p class="modal-desc" id="confirm-dialog-desc">${f(t.description)}</p>
          </div>
          <button type="button" class="btn btn-icon btn-ghost btn-sm" data-confirm-cancel aria-label="Fechar">${p.close()}</button>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn" data-confirm-cancel>${f(t.cancelLabel??"Cancelar")}</button>
          <button type="button" class="btn ${t.danger?"btn-danger-solid":"btn-primary"}" data-confirm-ok>${f(t.confirmLabel??"Confirmar")}</button>
        </div>
      </div>
    `,document.body.appendChild(s),s.querySelectorAll("[data-confirm-cancel]").forEach(i=>{i.addEventListener("click",()=>r(!1))});const o=s.querySelector("[data-confirm-ok]");o?.addEventListener("click",()=>r(!0)),dt(s,{onClose:()=>r(!1),initialFocus:o})})}function me(t){try{const e=new Date(t);return Number.isNaN(e.getTime())?"":e.toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"})}catch{return""}}function pt(t){return t==="ai"?"Computador":t==="online"?"Sala online":"2 jogadores"}class St{constructor(e,a){this.container=e,this.opts=a,this.authTab=a.initialTab??"signup",this.render()}authTab;subTab="overview";draftColor="green";draftInitialElo=800;editColor="green";busy=!1;setAuthTab(e){this.authTab=e,this.render()}refresh(){this.render()}render(){const e=Ee();e?(this.editColor=e.avatarColor,this.renderDashboard(e)):this.renderAuthForms()}renderAuthForms(){const e=K(this.opts.getGuestStore()),a=e.stats.games>0,r=H(this.draftColor),s=this.authTab==="signup",o=De.map(n=>`
        <button
          type="button"
          class="skill-option${this.draftInitialElo===n.elo?" is-selected":""}"
          data-skill-elo="${n.elo}"
          aria-pressed="${this.draftInitialElo===n.elo}"
        >
          <span class="skill-option-top">
            <span class="skill-option-label">${f(n.label)}</span>
            <span class="skill-option-elo">${n.elo}</span>
          </span>
          <span class="skill-option-desc">${f(n.description)}</span>
        </button>
      `).join(""),i=(n,c)=>_.map(l=>`
          <button
            type="button"
            class="avatar-swatch${n===l.id?" is-selected":""}"
            style="background:${l.bg};color:${l.fg};"
            ${c}="${l.id}"
            aria-label="Cor ${f(l.label)}"
            aria-pressed="${n===l.id}"
            title="${f(l.label)}"
          ></button>
        `).join("");this.container.innerHTML=`
      <div class="account-view account-view-auth">
        <div class="auth-tabs" role="tablist" aria-label="Autenticação">
          <button
            type="button"
            class="auth-tab${s?" is-active":""}"
            role="tab"
            aria-selected="${s}"
            data-auth-tab="signup"
          >
            ${p.userPlus()}
            <span>Criar conta</span>
          </button>
          <button
            type="button"
            class="auth-tab${s?"":" is-active"}"
            role="tab"
            aria-selected="${!s}"
            data-auth-tab="login"
          >
            ${p.logIn()}
            <span>Entrar</span>
          </button>
        </div>

        <form class="auth-form${s?"":" hidden"}" data-auth-signup-form novalidate>
          <div class="auth-avatar-row">
            <div class="avatar avatar-lg" data-signup-avatar-preview style="background:${r.bg};color:${r.fg};border-color:transparent;">J</div>
            <div class="auth-avatar-controls">
              <span class="field-label">Cor do avatar</span>
              <div class="avatar-swatch-row">${i(this.draftColor,"data-signup-color")}</div>
            </div>
          </div>

          <div class="auth-grid-2">
            <div class="field">
              <label class="field-label" for="acc-display-name">Nome de exibição</label>
              <input id="acc-display-name" name="displayName" class="input" type="text" maxlength="24" autocomplete="name" placeholder="Ex.: Ana Silva" required />
            </div>
            <div class="field">
              <label class="field-label" for="acc-username">Usuário</label>
              <div class="input-prefix-wrap">
                <span class="input-prefix" aria-hidden="true">@</span>
                <input id="acc-username" name="username" class="input input-with-prefix" type="text" maxlength="20" autocomplete="username" placeholder="ana_xadrez" required />
              </div>
            </div>
          </div>

          <div class="field">
            <label class="field-label" for="acc-email">E-mail</label>
            <div class="input-prefix-wrap">
              <span class="input-prefix input-prefix-icon" aria-hidden="true">${p.mail()}</span>
              <input id="acc-email" name="email" class="input input-with-prefix" type="email" maxlength="120" autocomplete="email" placeholder="voce@exemplo.com" required />
            </div>
          </div>

          <div class="auth-grid-2">
            <div class="field">
              <label class="field-label" for="acc-password">Senha</label>
              <div class="input-suffix-wrap">
                <input id="acc-password" name="password" class="input input-with-suffix" type="password" autocomplete="new-password" placeholder="Mín. 6 caracteres" required />
                <button type="button" class="input-eye-btn" data-toggle-pw="acc-password" aria-label="Mostrar senha">${p.eye()}</button>
              </div>
              <div class="pw-strength" data-pw-strength aria-live="polite">
                <div class="pw-strength-bars">
                  <span class="pw-bar"></span>
                  <span class="pw-bar"></span>
                  <span class="pw-bar"></span>
                </div>
                <span class="pw-strength-label" data-pw-label>Mínimo 6 caracteres</span>
              </div>
            </div>

            <div class="field">
              <label class="field-label" for="acc-password-confirm">Confirmar senha</label>
              <div class="input-suffix-wrap">
                <input id="acc-password-confirm" name="confirmPassword" class="input input-with-suffix" type="password" autocomplete="new-password" placeholder="Repita a senha" required />
                <button type="button" class="input-eye-btn" data-toggle-pw="acc-password-confirm" aria-label="Mostrar confirmação de senha">${p.eye()}</button>
              </div>
            </div>
          </div>

          <div class="field">
            <span class="field-label">Nível inicial de xadrez</span>
            <div class="skill-options-grid">${o}</div>
          </div>

          ${a?`
            <label class="auth-checkbox-row">
              <input type="checkbox" id="acc-import-guest" checked />
              <span>Importar estatísticas atuais de convidado (${e.elo} Elo · ${e.stats.games} partidas)</span>
            </label>
          `:""}

          <div class="auth-error hidden" role="alert" data-auth-error="signup"></div>

          <button type="submit" class="btn btn-primary btn-lg auth-submit" data-signup-submit>
            ${p.userPlus()}
            <span>Criar conta</span>
          </button>

          <p class="auth-vault-note">
            ${p.shield()}
            <span>Conta salva localmente neste navegador com senha criptografada (PBKDF2-SHA256). Nenhum dado é enviado a servidores externos.</span>
          </p>
        </form>

        <form class="auth-form${s?" hidden":""}" data-auth-login-form novalidate>
          <div class="field">
            <label class="field-label" for="login-identifier">E-mail ou usuário</label>
            <div class="input-prefix-wrap">
              <span class="input-prefix input-prefix-icon" aria-hidden="true">${p.user()}</span>
              <input id="login-identifier" name="identifier" class="input input-with-prefix" type="text" autocomplete="username" placeholder="voce@exemplo.com ou @usuario" required />
            </div>
          </div>

          <div class="field">
            <label class="field-label" for="login-password">Senha</label>
            <div class="input-suffix-wrap">
              <input id="login-password" name="password" class="input input-with-suffix" type="password" autocomplete="current-password" placeholder="Sua senha" required />
              <button type="button" class="input-eye-btn" data-toggle-pw="login-password" aria-label="Mostrar senha">${p.eye()}</button>
            </div>
          </div>

          <div class="auth-error hidden" role="alert" data-auth-error="login"></div>

          <button type="submit" class="btn btn-primary btn-lg auth-submit" data-login-submit>
            ${p.logIn()}
            <span>Entrar</span>
          </button>

          <div class="auth-switch-hint">
            <span>Ainda não tem conta?</span>
            <button type="button" class="link-btn" data-auth-tab="signup">Criar conta agora</button>
          </div>

          <p class="auth-vault-note">
            ${p.shield()}
            <span>Autenticação local segura com verificação de hash criptográfico neste dispositivo.</span>
          </p>
        </form>
      </div>
    `,this.bindAuthEvents()}bindAuthEvents(){this.container.querySelectorAll("[data-auth-tab]").forEach(c=>{c.addEventListener("click",()=>{const l=c.dataset.authTab;!l||l===this.authTab||(this.authTab=l,this.renderAuthForms())})}),this.bindPasswordToggles();const e=this.container.querySelector("#acc-display-name"),a=this.container.querySelector("[data-signup-avatar-preview]");e?.addEventListener("input",()=>{a&&(a.textContent=z(e.value||"J"))}),this.container.querySelectorAll("[data-signup-color]").forEach(c=>{c.addEventListener("click",()=>{const l=c.dataset.signupColor;if(!l)return;this.draftColor=l;const u=H(l);a&&(a.style.background=u.bg,a.style.color=u.fg),this.container.querySelectorAll("[data-signup-color]").forEach(h=>{const b=h.dataset.signupColor===l;h.classList.toggle("is-selected",b),h.setAttribute("aria-pressed",String(b))})})}),this.container.querySelectorAll("[data-skill-elo]").forEach(c=>{c.addEventListener("click",()=>{const l=parseInt(c.dataset.skillElo??"",10);Number.isFinite(l)&&(this.draftInitialElo=l,this.container.querySelectorAll("[data-skill-elo]").forEach(u=>{const h=parseInt(u.dataset.skillElo??"",10)===l;u.classList.toggle("is-selected",h),u.setAttribute("aria-pressed",String(h))}))})});const r=this.container.querySelector("#acc-password"),s=this.container.querySelector("[data-pw-strength]"),o=this.container.querySelector("[data-pw-label]");r?.addEventListener("input",()=>{const c=Re(r.value);s&&(s.dataset.score=r.value?String(c.score):""),o&&(o.textContent=r.value?`Força: ${c.label}`:"Mínimo 6 caracteres")});const i=this.container.querySelector("[data-auth-signup-form]");i?.addEventListener("submit",c=>{c.preventDefault(),!this.busy&&this.handleSignupSubmit(i)});const n=this.container.querySelector("[data-auth-login-form]");n?.addEventListener("submit",c=>{c.preventDefault(),!this.busy&&this.handleLoginSubmit(n)})}async handleSignupSubmit(e){const a=e.querySelector('[data-auth-error="signup"]'),r=e.querySelector("[data-signup-submit]"),s=(e.querySelector("#acc-display-name")?.value??"").trim(),o=(e.querySelector("#acc-username")?.value??"").trim(),i=(e.querySelector("#acc-email")?.value??"").trim(),n=e.querySelector("#acc-password")?.value??"",c=e.querySelector("#acc-password-confirm")?.value??"",l=e.querySelector("#acc-import-guest"),u=K(this.opts.getGuestStore()),h=l&&l.checked&&u.stats.games>0?{elo:u.elo,stats:u.stats}:void 0;this.busy=!0,r&&(r.disabled=!0),a&&(a.textContent="",a.classList.add("hidden"));const b=await Je({displayName:s,username:o,email:i,password:n,confirmPassword:c,avatarColor:this.draftColor,initialElo:this.draftInitialElo},h);if(this.busy=!1,r&&(r.disabled=!1),!b.ok){a&&(a.textContent=b.error,a.classList.remove("hidden")),this.focusField(b.field,e);return}this.subTab="overview",this.opts.onAuthChange(),this.render(),$(`Conta criada! Bem-vindo, ${b.data.displayName}`,"success"),this.opts.isModal&&this.opts.onRequestClose?.()}async handleLoginSubmit(e){const a=e.querySelector('[data-auth-error="login"]'),r=e.querySelector("[data-login-submit]"),s=e.querySelector("#login-identifier")?.value??"",o=e.querySelector("#login-password")?.value??"";this.busy=!0,r&&(r.disabled=!0),a&&(a.textContent="",a.classList.add("hidden"));const i=await Ke(s,o);if(this.busy=!1,r&&(r.disabled=!1),!i.ok){a&&(a.textContent=i.error,a.classList.remove("hidden")),this.focusField(i.field,e);return}this.subTab="overview",this.opts.onAuthChange(),this.render(),$(`Olá novamente, ${i.data.displayName}!`,"success"),this.opts.isModal&&this.opts.onRequestClose?.()}focusField(e,a){const s=e?{displayName:"#acc-display-name",username:"#acc-username",email:"#acc-email",password:"#acc-password",confirmPassword:"#acc-password-confirm",identifier:"#login-identifier",currentPassword:"#sec-cur-pw",newPassword:"#sec-new-pw",confirmNewPassword:"#sec-confirm-pw",deletePassword:"#sec-del-pw"}[e]:void 0;s&&a.querySelector(s)?.focus()}renderDashboard(e){const a=H(e.avatarColor),r=H(this.editColor),s=me(e.createdAt),o=e.recentMatches.length===0?`
          <div class="matches-empty">
            <p>Nenhuma partida registrada ainda nesta conta.</p>
            <a href="./xadrez.html" class="btn btn-sm btn-primary">Jogar uma partida</a>
          </div>
        `:e.recentMatches.map(n=>{const c=n.result==="win"?"V":n.result==="draw"?"E":"D",l=n.mode==="ai"?`${n.eloDelta>=0?"+":""}${n.eloDelta} Elo`:"Amistosa",u=n.mode==="ai"?n.eloDelta>0?"is-pos":n.eloDelta<0?"is-neg":"":"";return`
                <div class="match-row">
                  <span class="match-pill is-${n.result}" aria-label="${n.result==="win"?"Vitória":n.result==="draw"?"Empate":"Derrota"}">${c}</span>
                  <div class="match-meta">
                    <span class="match-opp">${f(n.opponentName)}</span>
                    <span class="match-sub">${f(pt(n.mode))} · ${n.plyCount} lances · ${f(me(n.date))}</span>
                  </div>
                  <span class="match-delta ${u}">${f(l)}</span>
                </div>
              `}).join(""),i=_.map(n=>`
        <button
          type="button"
          class="avatar-swatch${this.editColor===n.id?" is-selected":""}"
          style="background:${n.bg};color:${n.fg};"
          data-edit-color="${n.id}"
          aria-label="Cor ${f(n.label)}"
          aria-pressed="${this.editColor===n.id}"
          title="${f(n.label)}"
        ></button>
      `).join("");this.container.innerHTML=`
      <div class="account-view account-view-dashboard">
        <div class="dash-hero">
          <div class="avatar avatar-xl" style="background:${a.bg};color:${a.fg};border-color:transparent;">${f(z(e.displayName))}</div>
          <div class="dash-identity">
            <h3 class="dash-name">${f(e.displayName)}</h3>
            <p class="dash-handle">@${f(e.username)} · ${f(e.email)}</p>
            <p class="dash-meta">${e.elo} Elo · ${Te(e.elo)}${s?` · Membro desde ${f(s)}`:""}</p>
          </div>
        </div>

        <div class="profile-stats-row">
          <div class="stat-box"><span class="stat-value">${e.stats.wins}</span><span class="stat-label">Vitórias</span></div>
          <div class="stat-box"><span class="stat-value">${e.stats.draws}</span><span class="stat-label">Empates</span></div>
          <div class="stat-box"><span class="stat-value">${e.stats.losses}</span><span class="stat-label">Derrotas</span></div>
        </div>

        <div class="auth-subtabs" role="tablist" aria-label="Seções da conta">
          <button type="button" class="auth-subtab${this.subTab==="overview"?" is-active":""}" role="tab" aria-selected="${this.subTab==="overview"}" data-sub-tab="overview">Resumo</button>
          <button type="button" class="auth-subtab${this.subTab==="edit"?" is-active":""}" role="tab" aria-selected="${this.subTab==="edit"}" data-sub-tab="edit">Editar perfil</button>
          <button type="button" class="auth-subtab${this.subTab==="security"?" is-active":""}" role="tab" aria-selected="${this.subTab==="security"}" data-sub-tab="security">Segurança</button>
        </div>

        <div class="${this.subTab==="overview"?"":"hidden"}">
          <h4 class="section-heading">Partidas recentes</h4>
          <div class="matches-list">${o}</div>
        </div>

        <form class="auth-form${this.subTab==="edit"?"":" hidden"}" data-edit-profile-form novalidate>
          <div class="auth-avatar-row">
            <div class="avatar avatar-lg" data-edit-avatar-preview style="background:${r.bg};color:${r.fg};border-color:transparent;">${f(z(e.displayName))}</div>
            <div class="auth-avatar-controls">
              <span class="field-label">Cor do avatar</span>
              <div class="avatar-swatch-row">${i}</div>
            </div>
          </div>
          <div class="field">
            <label class="field-label" for="edit-display-name">Nome de exibição</label>
            <input id="edit-display-name" class="input" type="text" maxlength="24" value="${f(e.displayName)}" required />
          </div>
          <div class="auth-error hidden" role="alert" data-auth-error="edit"></div>
          <button type="submit" class="btn btn-primary">${p.edit()}<span>Salvar alterações</span></button>
        </form>

        <div class="security-sections${this.subTab==="security"?"":" hidden"}">
          <form class="auth-form" data-change-pw-form novalidate>
            <h4 class="section-heading" style="margin:0;">Alterar senha</h4>
            <div class="field">
              <label class="field-label" for="sec-cur-pw">Senha atual</label>
              <div class="input-suffix-wrap">
                <input id="sec-cur-pw" class="input input-with-suffix" type="password" autocomplete="current-password" required />
                <button type="button" class="input-eye-btn" data-toggle-pw="sec-cur-pw" aria-label="Mostrar senha atual">${p.eye()}</button>
              </div>
            </div>
            <div class="auth-grid-2">
              <div class="field">
                <label class="field-label" for="sec-new-pw">Nova senha</label>
                <div class="input-suffix-wrap">
                  <input id="sec-new-pw" class="input input-with-suffix" type="password" autocomplete="new-password" placeholder="Mín. 6 caracteres" required />
                  <button type="button" class="input-eye-btn" data-toggle-pw="sec-new-pw" aria-label="Mostrar nova senha">${p.eye()}</button>
                </div>
              </div>
              <div class="field">
                <label class="field-label" for="sec-confirm-pw">Confirmar nova</label>
                <div class="input-suffix-wrap">
                  <input id="sec-confirm-pw" class="input input-with-suffix" type="password" autocomplete="new-password" required />
                  <button type="button" class="input-eye-btn" data-toggle-pw="sec-confirm-pw" aria-label="Mostrar confirmação">${p.eye()}</button>
                </div>
              </div>
            </div>
            <div class="auth-error hidden" role="alert" data-auth-error="password"></div>
            <button type="submit" class="btn btn-primary">${p.lock()}<span>Atualizar senha</span></button>
          </form>

          <div class="divider"></div>

          <form class="danger-zone" data-delete-account-form novalidate>
            <h4 class="section-heading" style="color:var(--danger-text);margin:0;">Excluir conta</h4>
            <p class="field-help">Esta ação remove permanentemente esta conta, seu Elo e seu histórico deste navegador.</p>
            <div class="field">
              <label class="field-label" for="sec-del-pw">Confirme sua senha</label>
              <input id="sec-del-pw" class="input" type="password" autocomplete="current-password" placeholder="Digite sua senha para confirmar" required />
            </div>
            <div class="auth-error hidden" role="alert" data-auth-error="delete"></div>
            <button type="submit" class="btn btn-danger">Excluir conta permanentemente</button>
          </form>
        </div>

        <div class="dash-footer">
          ${this.opts.isModal?`<a href="./conta.html" class="btn btn-sm btn-ghost">${p.user()}<span>Abrir página da conta</span></a>`:"<span></span>"}
          <button type="button" class="btn btn-sm" data-auth-logout>
            ${p.logOut()}
            <span>Sair da conta</span>
          </button>
        </div>
      </div>
    `,this.bindDashboardEvents()}bindDashboardEvents(){this.container.querySelectorAll("[data-sub-tab]").forEach(i=>{i.addEventListener("click",()=>{const n=i.dataset.subTab;!n||n===this.subTab||(this.subTab=n,this.render())})}),this.bindPasswordToggles();const e=this.container.querySelector("#edit-display-name"),a=this.container.querySelector("[data-edit-avatar-preview]");e?.addEventListener("input",()=>{a&&(a.textContent=z(e.value||"J"))}),this.container.querySelectorAll("[data-edit-color]").forEach(i=>{i.addEventListener("click",()=>{const n=i.dataset.editColor;if(!n)return;this.editColor=n;const c=H(n);a&&(a.style.background=c.bg,a.style.color=c.fg),this.container.querySelectorAll("[data-edit-color]").forEach(l=>{const u=l.dataset.editColor===n;l.classList.toggle("is-selected",u),l.setAttribute("aria-pressed",String(u))})})});const r=this.container.querySelector("[data-edit-profile-form]");r?.addEventListener("submit",i=>{i.preventDefault();const n=r.querySelector('[data-auth-error="edit"]'),c=e?.value??"",l=Ge({displayName:c,avatarColor:this.editColor});if(!l.ok){n&&(n.textContent=l.error,n.classList.remove("hidden"));return}this.opts.onAuthChange(),this.render(),$("Perfil atualizado","success")});const s=this.container.querySelector("[data-change-pw-form]");s?.addEventListener("submit",async i=>{if(i.preventDefault(),this.busy)return;const n=s.querySelector('[data-auth-error="password"]'),c=s.querySelector("#sec-cur-pw")?.value??"",l=s.querySelector("#sec-new-pw")?.value??"",u=s.querySelector("#sec-confirm-pw")?.value??"";this.busy=!0;const h=await je(c,l,u);if(this.busy=!1,!h.ok){n&&(n.textContent=h.error,n.classList.remove("hidden")),this.focusField(h.field,s);return}s.reset(),n&&n.classList.add("hidden"),$("Senha atualizada com sucesso","success")});const o=this.container.querySelector("[data-delete-account-form]");o?.addEventListener("submit",async i=>{if(i.preventDefault(),this.busy)return;const n=o.querySelector('[data-auth-error="delete"]'),c=o.querySelector("#sec-del-pw")?.value??"";if(!c){n&&(n.textContent="Digite sua senha para excluir a conta.",n.classList.remove("hidden"));return}if(!await ht({title:"Excluir conta permanentemente?",description:"Seu perfil, Elo e histórico de partidas desta conta serão removidos deste navegador.",confirmLabel:"Excluir conta",cancelLabel:"Cancelar",danger:!0}))return;this.busy=!0;const u=await Ye(c);if(this.busy=!1,!u.ok){n&&(n.textContent=u.error,n.classList.remove("hidden")),this.focusField(u.field,o);return}this.authTab="signup",this.opts.onAuthChange(),this.render(),$("Conta excluída","info")}),this.container.querySelector("[data-auth-logout]")?.addEventListener("click",()=>{Ze(),this.authTab="login",this.opts.onAuthChange(),this.render(),$("Você saiu da sua conta","info")})}bindPasswordToggles(){this.container.querySelectorAll("[data-toggle-pw]").forEach(e=>{e.addEventListener("click",()=>{const a=e.dataset.togglePw,r=a?this.container.querySelector(`#${a}`):null;if(!r)return;const s=r.type==="password";r.type=s?"text":"password",e.innerHTML=s?p.eyeOff():p.eye(),e.setAttribute("aria-label",s?"Ocultar senha":"Mostrar senha")})})}}export{St as A,ce as B,g as D,We as P,de as T,mt as a,wt as b,H as c,z as d,Te as e,f,bt as g,Ze as h,p as i,$ as j,nt as k,vt as l,se as m,yt as n,dt as o,ht as p,gt as q,ft as r,lt as s,Ee as t};
