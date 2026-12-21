// Kontrola v1.0 (PODGLĄD) – checklisty asysty i zadania menadżera.
// Tylko w panelu Admin. Dane zapisują się WYŁĄCZNIE na tym telefonie (localStorage), bez serwera.
// Listy: claude/kontrola-v1-listy.md (projekt V: Magazyn i zamówienia).
(function(){
"use strict";
const KV = "vm_k1";                       // klucz danych podglądu
const GAB = ["G1","G2","G3","G4"];
const KOD_ZN = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";   // bez O/0 i I/1

// d: c = odhaczenie, f = zdjęcie, n = liczba, t = tekst;  k: krytyczne
const L_START = [
  ["A1","Czysta odzież robocza, bez biżuterii, higiena rąk","c"],
  ["A2","Sprzątanie końcowe z poprzedniego dnia potwierdzone (F‑11) i gabinet faktycznie czysty","c",1],
  ["A3","Mydło, preparat do rąk, ręczniki dostępne","c"],
  ["A4","ŚOI i bariery dostępne","c"],
  ["A5","Pojemniki na odpady oznaczone i poniżej 2/3","c",1],
  ["A6","Pojemnik na ostre stabilny i poniżej 2/3","c",1],
  ["A7","Worek na odpady opisany datą i godziną otwarcia – zdjęcie etykiety","f",1],
  ["A8","Linie wodne przepłukane (2 min)","c",1],
  ["A9","Materiały do pierwszego pacjenta ważne i nienaruszone","c"],
  ["A10","Urządzenia uruchomione bez błędów i wycieków (usterka = STOP i zgłoszenie)","c",1],
  ["A11","Gabinet gotowy do pracy","c"]
];
const L_KONIEC = [
  ["B1","Wszystkie użyte narzędzia przekazane do dekontaminacji, w gabinecie nie ma brudnych narzędzi","c",1],
  ["B2","Końcówki, kątnice i prostnice przekazane do przygotowania","c",1],
  ["B3","Zużyte materiały jednorazowe i bariery usunięte","c"],
  ["B4","Odpady posegregowane, worki nieprzepełnione","c"],
  ["B5","Worki do 2/3 zamknięte, opisane, w chłodziarce – zdjęcie etykiety (albo „Pomiń”, jeśli worek nie był zamykany)","f",1],
  ["B6","Pojemnik na ostre sprawdzony; przy 2/3 zamknięty i wymieniony","c",1],
  ["B7","Fotel, lampa, uchwyty, stoliki, blaty zdezynfekowane – zdjęcie stanowiska","f",1],
  ["B8","Klawiatura, mysz, panel sterowania zdezynfekowane","c"],
  ["B9","Spluwaczka i system ssący oczyszczone i zdezynfekowane","c",1],
  ["B10","Pompa umyta i wyczyszczona","c"],
  ["B11","Linie wodne zabezpieczone lub przepłukane wg instrukcji unitu","c"],
  ["B12","Materiały i preparaty zamknięte, odłożone na miejsce","c"],
  ["B13","Uszkodzone, otwarte lub przeterminowane materiały odseparowane","c"],
  ["B14","Fotel / unit wyłączony – zdjęcie","f",1],
  ["B15","Klimatyzacja wyłączona","c"],
  ["B16","Kompresor odpowietrzony","c"],
  ["B17","Odzież skażona w zamkniętym worku do prania","c"],
  ["B19","Sprzęt wędrujący oddany na swoje miejsce","c"],
  ["B20","Sprzęt na baterie poniżej 50% na stacji ładowania G2/G3","c"],
  ["B21","Palodent i wiertła oddane (recepcja / sterylizacja)","c"],
  ["B18","Dla kolejnej zmiany: braki, awarie, kwarantanna (może zostać puste)","t"]
];
const L_STER = [
  ["S1","Rano: test Bowie‑Dicka / test próżni przed pierwszym cyklem – zdjęcie wydruku","f",1],
  ["S2","Rano: temperatura chłodziarki odpadów (°C, norma 2–8)","n",1],
  ["S3","Cykle sterylizacji wpisane (nr, program, parametry, wskaźnik, pakiety suche) – zdjęcie wydruku ostatniego cyklu","f",1],
  ["S4","Wieczorem: temperatura chłodziarki odpadów (°C)","n",1],
  ["S5","Strefy brudna / czysta / sterylna uporządkowane, pakiety sterylne przechowywane prawidłowo","c"]
];
const L_MD = [
  ["M1","Kto pracował i czy wszystkie checklisty są zrobione (zakładka Sprawdzanie)","c"],
  ["M2","Zdjęcia z ⚠ i różnice godzin powyżej 15 min – zaakceptowane albo odrzucone","c",1],
  ["M3","Zgłoszenia i incydenty z dnia – nadana kategoria (krytyczna 24 h / poważna 7 dni / drobna 30 dni)","c",1],
  ["M4","„Kto ma co”: czego nie oddano (sprzęt, Palodent, wiertła)","c"]
];
const L_MT = [
  ["T1","Rejestr cykli sterylizacji i testów kompletny","c",1],
  ["T2","Kontrola biologiczna wykonywana z wymaganą częstotliwością","c",1],
  ["T3","Pakiety sterylne: integralność i warunki przechowywania – zdjęcie","f"],
  ["T4","Roztwory robocze opisane, karty charakterystyki (SDS) dostępne","c"],
  ["T5","Worki i pojemniki na odpady opisane, nieprzepełnione – zdjęcie","f"],
  ["T6","Strefy brudna / czysta / sterylna: przepływ w jedną stronę przestrzegany","c"],
  ["T7","Końcówki: serwis, smarowanie, zgodność z instrukcją producenta","c"],
  ["T8","Czystość szaf, pojemników i miejsc magazynowania – zdjęcie","f"],
  ["T9","Przegląd otwartych niezgodności i działań naprawczych","c",1],
  ["T10","Czwartek: stany magazynu i lista do zamówienia (zamówienie w piątek rano)","c",1]
];
const L_MM = [
  ["R1","1. dzień roboczy: terminy ważności we wszystkich lokalizacjach; do 90 dni → rejestr F‑08","c",1],
  ["R2","Ważność wyrobów, środków, leków, zestawu przeciwwstrząsowego i apteczki – zdjęcie","f",1],
  ["R3","Kontrola biologiczna sterylizacji (min. raz w miesiącu) – zdjęcie wyniku","f",1],
  ["R4","Nadzór nad firmą sprzątającą (karta F‑13)","c"],
  ["R5","Segregator kontroli Sanepidu aktualny","c"],
  ["R6","Szkolenia i podpisy zapoznania z procedurami aktualne","c"],
  ["R7","Badania medycyny pracy, orzeczenia sanitarno‑epidemiologiczne, ocena ryzyka","c"],
  ["R8","Umowy: odpady, serwis autoklawu/klimatyzacji, pralnia, sprzątanie, DDD","c"],
  ["R9","Rejestr temperatur chłodziarki kompletny","c"],
  ["R10","Narzędzia uszkodzone, wycofane, w serwisie","c"],
  ["R11","Niezgodności z poprzedniego miesiąca zamknięte albo mają właściciela i termin","c",1]
];
const ALL = {}; [L_START,L_KONIEC,L_STER,L_MD,L_MT,L_MM].forEach(L=>L.forEach(i=>ALL[i[0]]=i));

// ---------- dane ----------
const load = () => LS.get(KV, null) || {dni:{}, md:{}, kody:{}, hash:{}, nz:[]};
let K = load();
function save(){
  try{ localStorage.setItem(KV, JSON.stringify(K)); return true; }
  catch(e){ say("Pamięć telefonu pełna – usuń dane testowe (na dole).", "err"); return false; }
}
const pad = n => String(n).padStart(2,"0");
const dzis = (d=new Date()) => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const hhmm = t => { const d=new Date(t); return pad(d.getHours())+":"+pad(d.getMinutes()); };
function tydz(d=new Date()){ const x=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())); const n=x.getUTCDay()||7; x.setUTCDate(x.getUTCDate()+4-n); const y=new Date(Date.UTC(x.getUTCFullYear(),0,1)); return x.getUTCFullYear()+"-T"+pad(Math.ceil(((x-y)/864e5+1)/7)); }
const mies = (d=new Date()) => d.getFullYear()+"-"+pad(d.getMonth()+1);
const fromHM = (hm, base) => { const [h,m]=String(hm||"").split(":").map(Number); const d=new Date(base||Date.now()); d.setHours(h||0,m||0,0,0); return d.getTime(); };
const kto = () => me() || "";
function dzien(o, d){ const key=d||dzis(); K.dni[key]=K.dni[key]||{}; K.dni[key][o]=K.dni[key][o]||{sesje:[], ster:null, kod:""}; return K.dni[key][o]; }

// ---------- zdjęcie: EXIF + skrót + pomniejszenie ----------
function exifTime(buf){
  try{
    const v=new DataView(buf); if(v.getUint16(0)!==0xFFD8) return 0;
    let o=2;
    while(o<v.byteLength-4){
      const m=v.getUint16(o), len=v.getUint16(o+2);
      if(m===0xFFE1 && v.getUint32(o+4)===0x45786966){
        const t=o+10, le=v.getUint16(t)===0x4949;
        const u16=p=>v.getUint16(t+p,le), u32=p=>v.getUint32(t+p,le);
        const str=(p,n)=>{ let s=""; for(let i=0;i<n-1;i++) s+=String.fromCharCode(v.getUint8(t+p+i)); return s; };
        const find=(ifd,tag)=>{ const n=u16(ifd); for(let i=0;i<n;i++){ const e=ifd+2+i*12; if(u16(e)===tag) return e; } return 0; };
        const ifd0=u32(4); let s="";
        const ex=find(ifd0,0x8769);
        if(ex){ const sub=u32(ex+8), e=find(sub,0x9003); if(e) s=str(u32(e+8),20); }
        if(!s){ const e=find(ifd0,0x0132); if(e) s=str(u32(e+8),20); }
        const mm=s.match(/^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d):(\d\d)/);
        return mm ? new Date(+mm[1],mm[2]-1,+mm[3],+mm[4],+mm[5],+mm[6]).getTime() : 0;
      }
      if((m&0xFF00)!==0xFF00) break;
      o+=2+len;
    }
  }catch(e){}
  return 0;
}
async function hashBuf(buf){
  try{ const h=await crypto.subtle.digest("SHA-256", buf); return Array.from(new Uint8Array(h)).slice(0,10).map(b=>b.toString(16).padStart(2,"0")).join(""); }
  catch(e){ let h=0; const a=new Uint8Array(buf); for(let i=0;i<a.length;i+=97) h=(h*31+a[i])|0; return "x"+(h>>>0).toString(16)+a.length; }
}
function shrink(file){
  return new Promise(res=>{
    const img=new Image(), url=URL.createObjectURL(file);
    img.onload=()=>{ const s=Math.min(1, 640/Math.max(img.width,img.height)); const c=document.createElement("canvas");
      c.width=Math.round(img.width*s); c.height=Math.round(img.height*s); c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg",0.6)); };
    img.onerror=()=>{ URL.revokeObjectURL(url); res(""); };
    img.src=url;
  });
}
// ocena zdjęcia: okno = od startu sesji (−15 min) do teraz (+5 min), ten sam dzień
async function foto(file, okno){
  const buf=await file.arrayBuffer();
  let t=exifTime(buf), zr="exif";
  if(!t){ t=file.lastModified||0; zr=t?"plik":"brak"; }
  const h=await hashBuf(buf), d=await shrink(file);
  const now=Date.now(), fl=[];
  if(zr==="brak") fl.push("brak daty zdjęcia");
  else if(t < (okno||now)-15*60e3 || t > now+5*60e3) fl.push("zdjęcie zrobione "+(dzis(new Date(t))===dzis()? "o "+hhmm(t) : new Date(t).toLocaleString("pl-PL")));
  if(zr==="plik") fl.push("czas z pliku, nie z aparatu");
  if(K.hash[h]) fl.push("to samo zdjęcie było już użyte ("+K.hash[h]+")");
  return {d, t, zr, h, fl, wys:now};
}

// ---------- wspólne rysowanie listy ----------
function itemHtml(it, val, pref){
  const [id, txt, typ, kr] = it, v = val||{};
  const done = gotowe(v);
  let right="";
  if(v.nz){
    const zd = v.nz.foto ? `<img class="kmini" src="${v.nz.foto.d}" alt="">${(v.nz.foto.fl||[]).map(f=>`<span class="kwarn">⚠ ${esc(f)}</span>`).join("")}` : `<label class="knzfoto">📷 Dodaj zdjęcie niezgodności<input type="file" accept="image/*" hidden data-k="${pref}|${id}|g"></label>`;
    return `<li class="kit knz"><div class="ktx">${kr?'<b class="kred">●</b> ':""}${esc(txt)}<div class="knzop">✗ Niezgodne: ${esc(v.nz.opis)}</div><div class="ksub"><span>${hhmm(v.nz.t)}</span>${zd}<button class="kpom" data-k="${pref}|${id}|u">Cofnij</button></div></div><div class="kbtn kbx on">✗</div></li>`;
  }
  if(typ==="c") right=`<button class="kbtn ${v.ok?"on":""}" data-k="${pref}|${id}|c">${v.ok?"✓":"○"}</button>`;
  if(typ==="f") right=`<label class="kbtn ${v.ok?"on":""}">${v.ok?"✓":"📷"}<input type="file" accept="image/*" hidden data-k="${pref}|${id}|f"></label>`;
  if(typ==="n") right=`<input class="knum" type="number" inputmode="decimal" step="0.1" value="${v.ok?esc(v.val):""}" placeholder="°C" data-k="${pref}|${id}|n">`;
  let sub="";
  if(v.ok && v.t) sub+=`<span>${hhmm(v.t)}</span>`;
  if(typ==="n" && v.ok && (+v.val<2 || +v.val>8)) sub+=`<span class="kwarn">⚠ poza normą 2–8°C${+v.val>10?" – procedura awaryjna, zgłoś menadżerowi":""}</span>`;
  if(v.foto){ sub+=`<img class="kmini" src="${v.foto.d}" alt="">`; (v.foto.fl||[]).forEach(f=>sub+=`<span class="kwarn">⚠ ${esc(f)}</span>`); }
  if(v.pom) sub+=`<span class="kwarn">Pominięte: ${esc(v.pom)}</span>`;
  const pom = (!v.ok && !v.pom && typ!=="t") ? `<button class="kpom" data-k="${pref}|${id}|p">Pomiń…</button>` : (v.pom ? `<button class="kpom" data-k="${pref}|${id}|u">Cofnij</button>` : "");
  const nzb = (!v.ok && !v.pom && typ!=="t") ? `<button class="kbtn kbx" data-k="${pref}|${id}|x" title="Niezgodne">✗</button>` : "";
  if(typ==="t") return `<li class="kit"><div class="ktx">${esc(txt)}</div><textarea class="ktxt" rows="2" data-k="${pref}|${id}|t" placeholder="np. brak kompresów, turbina 2 do serwisu">${esc(v.val||"")}</textarea></li>`;
  return `<li class="kit ${done?"kdone":""} ${kr?"kkr":""}"><div class="ktx">${kr?'<b class="kred">●</b> ':""}${esc(txt)}<div class="ksub">${sub}${pom}</div></div><div class="kbtns">${right}${nzb}</div></li>`;
}
const gotowe = v => !!(v && (v.ok || v.pom || (v.nz && v.nz.foto)));
const zrobione = (L, vals) => L.filter(i=>i[2]!=="t").every(i=>gotowe(vals[i[0]]));
const ileZrob = (L, vals) => L.filter(i=>i[2]!=="t" && gotowe(vals[i[0]])).length + "/" + L.filter(i=>i[2]!=="t").length + (L.some(i=>(vals[i[0]]||{}).nz) ? " · ✗ "+L.filter(i=>(vals[i[0]]||{}).nz).length+" niezgodne" : "");

// ================= ASYSTA =================
let kasStep = null;   // "koniec" gdy otwarty formularz zakończenia
function kAsDraw(){
  const host=$("kAs"); if(!host) return;
  const o=kto();
  if(!o){ host.innerHTML=`<div class="kbox">Na tym telefonie nie wybrano osoby. Wybierz siebie w zakładce 📦 Wydaj, potem wróć tutaj.</div>`; return; }
  const D=dzien(o), ses=D.sesje, akt=ses.find(s=>!s.koniecR);
  let h=`<div class="kbox kme">👤 <b>${esc(o)}</b> · ${new Date().toLocaleDateString("pl-PL",{weekday:"long",day:"numeric",month:"long"})}</div>`;
  // zamknięte gabinety
  ses.filter(s=>s.koniecR).forEach(s=>{ h+=`<div class="kbox kclosed">✔ ${esc(s.gab)} · ${esc(s.startH)}–${esc(s.koniecH)} ${Math.abs(fromHM(s.startH,s.startR)-s.startR)>15*60e3||Math.abs(fromHM(s.koniecH,s.koniecR)-s.koniecR)>15*60e3?'<span class="kwarn">⚠ godzina poprawiona o >15 min</span>':""}</div>`; });
  if(D.kod){
    h+=`<div class="kkod"><div>Twój kod do wypłaty</div><b>${esc(D.kod)}</b><div class="hint">Podaj go w recepcji – wpisują go w potwierdzeniu pobrania pieniędzy.</div></div>`;
  } else if(!akt){
    h+=`<div class="kbox"><div class="tl">Zaczynam pracę w gabinecie</div>
      <div class="kgab">${GAB.map(g=>`<button data-gab="${g}" class="${kAsGab===g?"on":""}">${g}</button>`).join("")}</div>
      <div class="srow"><span class="kl">Godzina</span><input id="kAsStartH" type="time" value="${hhmm(Date.now())}"></div>
      <button class="big ok" id="kAsStart" ${kAsGab?"":"disabled"}>▶ Zaczynam pracę${kAsGab?" w "+kAsGab:""}</button></div>`;
    if(ses.length) h+=`<button class="big" id="kAsDzien">🏁 Kończę dzień – pokaż kod</button>`;
  } else {
    const kon = kasStep==="koniec" || akt.konOtw;
    h+=`<div class="kbox kopen">🟢 Pracuję w <b>${esc(akt.gab)}</b> od ${esc(akt.startH)}</div>`;
    h+=`<div class="tl">Przed pracą · ${ileZrob(L_START, akt.start)}</div><ul class="klist">${L_START.map(i=>itemHtml(i, akt.start[i[0]], "s")).join("")}</ul>`;
    if(!kon){
      h+=`<button class="big" id="kAsKon" ${zrobione(L_START, akt.start)?"":"disabled"}>⏹ Kończę pracę w ${esc(akt.gab)}</button>`;
      if(!zrobione(L_START, akt.start)) h+=`<div class="hint">Najpierw odhacz albo pomiń z powodem wszystkie punkty „Przed pracą”.</div>`;
    } else {
      h+=`<div class="tl">Po pracy · ${ileZrob(L_KONIEC, akt.kon)}</div><ul class="klist">${L_KONIEC.map(i=>itemHtml(i, akt.kon[i[0]], "k")).join("")}</ul>
        <div class="srow"><span class="kl">Koniec o</span><input id="kAsKonH" type="time" value="${esc(akt.konH||hhmm(Date.now()))}"></div>
        <button class="big ok" id="kAsZamknij" ${zrobione(L_KONIEC, akt.kon)?"":"disabled"}>✔ Zamykam ${esc(akt.gab)}</button>`;
      if(!zrobione(L_KONIEC, akt.kon)) h+=`<div class="hint">Każdy punkt odhacz, zrób zdjęcie albo „Pomiń…” z powodem. <b class="kred">●</b> = krytyczne.</div>`;
    }
  }
  // lista 3 – osoba wyznaczona
  const S=D.ster;
  h+=`<details class="kbox" ${S?"open":""}><summary>🧪 Sterylizacja i chłodziarka (osoba wyznaczona)${S?" · "+ileZrob(L_STER,S):""}</summary>
    ${S?`<ul class="klist">${L_STER.map(i=>itemHtml(i, S[i[0]], "x")).join("")}</ul>`:`<div class="hint">Włącz, jeśli dziś jesteś osobą wyznaczoną do sterylizacji i pomiarów temperatury.</div><button class="sm" id="kAsSter">Jestem dziś osobą wyznaczoną</button>`}
  </details>`;
  host.innerHTML=h;
}
let kAsGab = "";
function aktSes(){ const D=dzien(kto()); return D.sesje.find(s=>!s.koniecR); }
function valsFor(pref){ const D=dzien(kto()), a=aktSes(); if(pref==="s") return a.start; if(pref==="k") return a.kon; if(pref==="x") return D.ster; return null; }
function oknoFor(pref){ const a=aktSes(); if(pref==="x"){ const d=new Date(); d.setHours(0,0,0,0); return d.getTime(); } return a ? a.startR : Date.now(); }

// ================= MENADŻER =================
let kmTab = LS.get("vm_k1tab","dzis");
function kMnDraw(){
  const host=$("kMn"); if(!host) return;
  const tabs=[["dzis","Dziś"],["spr","Sprawdzanie"],["tyd","Tydzień"],["mies","Miesiąc"],["nz","Niezgodności"]];
  let h=`<div class="kgab ktabs">${tabs.map(([t,n])=>`<button data-km="${t}" class="${kmTab===t?"on":""}">${n}${t==="nz"&&otwNz()?" ("+otwNz()+")":""}</button>`).join("")}</div>`;
  if(kmTab==="dzis"){ const v=mdVals("d", dzis()); h+=`<div class="tl">Codziennie · ${dzis()} · ${ileZrob(L_MD,v)}</div><ul class="klist">${L_MD.map(i=>itemHtml(i, v[i[0]], "d")).join("")}</ul>`; }
  if(kmTab==="tyd"){ const v=mdVals("w", tydz()); h+=`<div class="tl">Co tydzień · ${tydz()} · ${ileZrob(L_MT,v)}</div><ul class="klist">${L_MT.map(i=>itemHtml(i, v[i[0]], "w")).join("")}</ul>`; }
  if(kmTab==="mies"){ const v=mdVals("m", mies()); h+=`<div class="tl">Co miesiąc · ${mies()} · ${ileZrob(L_MM,v)}</div><ul class="klist">${L_MM.map(i=>itemHtml(i, v[i[0]], "m")).join("")}</ul>
    <div class="hint">Co pół roku (kwiecień, październik): pełna kontrola wewnętrzna AUD‑01. Do 15 stycznia: roczny plan kontroli. Przypomnienia dojdą w kolejnej wersji.</div>`; }
  if(kmTab==="spr") h+=kMnSpr();
  if(kmTab==="nz") h+=kMnNz();
  host.innerHTML=h;
}
function mdVals(p, okres){ const o=kto()||"menadżer"; K.md[o]=K.md[o]||{}; const k=p+"|"+okres; K.md[o][k]=K.md[o][k]||{}; return K.md[o][k]; }
const otwNz = () => K.nz.filter(n=>!n.zamk).length;
function kMnSpr(){
  const d=$("kMnDay")?.value || dzis(), dzien_=K.dni[d]||{};
  let h=`<div class="srow"><span class="kl">Dzień</span><input id="kMnDay" type="date" value="${d}"></div>
    <div class="srow"><input id="kMnKod" placeholder="Kod z potwierdzenia wypłaty" autocomplete="off"><button class="sm" id="kMnKodGo">Sprawdź</button></div><div id="kMnKodOut"></div>`;
  const os=Object.keys(dzien_);
  if(!os.length) return h+`<div class="kbox">Brak checklist z tego dnia na tym telefonie.</div><div class="hint">Wersja podglądowa: menadżer widzi tylko to, co zrobiono na tym samym telefonie.</div>`;
  os.forEach(o=>{
    const D=dzien_[o];
    h+=`<div class="kbox"><div class="tl">👤 ${esc(o)} ${D.kod?`· kod <b>${esc(D.kod)}</b>`:'· <span class="kwarn">bez kodu</span>'}</div>`;
    D.sesje.forEach((s,si)=>{
      const flags=[];
      if(Math.abs(fromHM(s.startH,s.startR)-s.startR)>15*60e3) flags.push(`start wpisany ${s.startH}, kliknięty ${hhmm(s.startR)}`);
      if(s.koniecR && Math.abs(fromHM(s.koniecH,s.koniecR)-s.koniecR)>15*60e3) flags.push(`koniec wpisany ${s.koniecH}, kliknięty ${hhmm(s.koniecR)}`);
      h+=`<div class="ksesja"><b>${esc(s.gab)}</b> ${esc(s.startH)}–${s.koniecR?esc(s.koniecH):"…"} · przed ${ileZrob(L_START,s.start)} · po ${ileZrob(L_KONIEC,s.kon)}`;
      flags.forEach(f=>h+=`<div class="kwarn">⚠ ${esc(f)}</div>`);
      const all=[...L_START.map(i=>[i,s.start[i[0]]]), ...L_KONIEC.map(i=>[i,s.kon[i[0]]])];
      all.forEach(([i,v])=>{ if(!v) return;
        if(v.pom) h+=`<div class="kwarn">Pominięte ${i[0]}: ${esc(v.pom)}</div>`;
        if(v.nz) h+=`<div class="kfoto nie">${v.nz.foto?`<img src="${v.nz.foto.d}" alt="">`:""}<div><div><b>${i[0]}</b> ${esc(i[1].split(" – ")[0])}</div><div class="kwarn">✗ Niezgodne: ${esc(v.nz.opis)}</div>${v.nz.foto?`<div class="hint">zdjęcie ${v.nz.foto.t?hhmm(v.nz.foto.t):"?"}</div>${(v.nz.foto.fl||[]).map(f=>`<div class="kwarn">⚠ ${esc(f)}</div>`).join("")}`:'<div class="kwarn">bez zdjęcia</div>'}<div class="hint">→ w zakładce Niezgodności</div></div></div>`;
        if(i[0]==="B18" && v.val) h+=`<div class="hint">📝 ${esc(v.val)}</div>`;
        if(v.foto){
          const oc=v.ocena||"";
          h+=`<div class="kfoto ${oc}"><img src="${v.foto.d}" alt=""><div><div><b>${i[0]}</b> ${esc(i[1].split(" – ")[0])}</div><div class="hint">zrobione ${v.foto.t?hhmm(v.foto.t):"?"} · wysłane ${hhmm(v.foto.wys)}</div>
            ${(v.foto.fl||[]).map(f=>`<div class="kwarn">⚠ ${esc(f)}</div>`).join("")}
            ${oc==="ok"?'<div class="kok">✔ zaakceptowane</div>':oc==="nie"?`<div class="kwarn">✖ odrzucone: ${esc(v.ocKom||"")}</div>`:`<div class="row"><button class="sm" data-oc="${d}|${o}|${si}|${i[0]}|ok">✔ OK</button><button class="sm kodrz" data-oc="${d}|${o}|${si}|${i[0]}|nie">✖ Odrzuć</button></div>`}
          </div></div>`;
        }
      });
      h+=`</div>`;
    });
    if(D.ster) h+=`<div class="ksesja">🧪 Sterylizacja · ${ileZrob(L_STER,D.ster)} ${["S2","S4"].map(k=>D.ster[k]&&D.ster[k].ok?` · ${k}: ${esc(D.ster[k].val)}°C`:"").join("")}</div>`;
    h+=`</div>`;
  });
  return h;
}
function kMnNz(){
  const lst=K.nz.map((n,i)=>[n,i]).filter(([n])=>!n.anul);
  if(!lst.length) return `<div class="kbox">Brak niezgodności. Powstają, gdy ktoś oznaczy punkt ✗ albo gdy odrzucisz zdjęcie w „Sprawdzanie”.</div>`;
  return lst.reverse().map(([n,i])=>{ const dni={krytyczna:1,"poważna":7,drobna:30}[n.kat]; const termin=dni?new Date(n.t+dni*864e5).toLocaleDateString("pl-PL"):"";
    const kat = n.kat ? `<b>${esc(n.kat)}</b>` : `<b class="kwarn">do oceny</b>`;
    const katBtn = (!n.kat && !n.zamk) ? `<div class="row"><button class="sm kodrz" data-nzk="${i}|krytyczna">Krytyczna 24 h</button><button class="sm" data-nzk="${i}|poważna">Poważna 7 dni</button><button class="sm" data-nzk="${i}|drobna">Drobna 30 dni</button></div>` : "";
    return `<div class="kbox ${n.zamk?"kclosed":""}">${kat} · ${esc(n.co)}<div class="hint">${esc(n.kto)} · ${new Date(n.t).toLocaleDateString("pl-PL")}${termin?" · termin "+termin:""}${n.zrodlo?" · zgłoszone na liście":""}</div><div>${esc(n.kom)}</div>${n.foto?`<img class="kmini" src="${n.foto.d}" alt="" style="width:96px;height:96px;margin-top:6px">`:""}${katBtn}${n.zamk?'<div class="kok">✔ zamknięta</div>':(n.kat?`<button class="sm" data-nzz="${i}">Zamknij</button>`:"")}</div>`; }).join("");
}

// ---------- zdarzenia ----------
function target(pref){ if("skx".includes(pref)) return valsFor(pref); const p={d:["d",dzis()],w:["w",tydz()],m:["m",mies()]}[pref]; return mdVals(p[0],p[1]); }
function redraw(pref){ save(); if("skx".includes(pref)) kAsDraw(); else kMnDraw(); }
document.addEventListener("click", e=>{
  const g=e.target.closest("[data-gab]"); if(g && g.closest("#kAs")){ kAsGab=g.dataset.gab; kAsDraw(); return; }
  if(e.target.id==="kAsStart"){ const o=kto(), D=dzien(o), now=Date.now(); const H=$("kAsStartH").value||hhmm(now);
    D.sesje.push({gab:kAsGab, startH:H, startR:now, start:{}, kon:{}}); kAsGab=""; save(); kAsDraw(); say("Gabinet otwarty – odhacz listę „Przed pracą”.", "ok"); return; }
  if(e.target.id==="kAsKon"){ aktSes().konOtw=true; save(); kAsDraw(); return; }
  if(e.target.id==="kAsZamknij"){ const a=aktSes(); a.koniecR=Date.now(); a.koniecH=$("kAsKonH").value||hhmm(a.koniecR); delete a.konOtw; save(); kAsDraw(); say("✔ "+a.gab+" zamknięty. Zacznij kolejny gabinet albo zakończ dzień.", "ok"); return; }
  if(e.target.id==="kAsDzien"){ const o=kto(), D=dzien(o);
    if(D.sesje.some(s=>!s.koniecR)) return say("Najpierw zamknij gabinet.", "err");
    if(D.ster && !zrobione(L_STER, D.ster)) return say("Dokończ listę 🧪 Sterylizacja i chłodziarka.", "err");
    let k; do{ k=Array.from({length:4},()=>KOD_ZN[Math.floor(Math.random()*KOD_ZN.length)]).join(""); }while(K.kody[k]);
    D.kod=k; K.kody[k]={kto:o, d:dzis(), t:Date.now()}; save(); kAsDraw(); say("🏁 Dzień zakończony. Kod do wypłaty: "+k, "ok"); return; }
  if(e.target.id==="kAsSter"){ dzien(kto()).ster={}; save(); kAsDraw(); return; }
  if(e.target.id==="kAsReset"){ if(!confirm("Usunąć wszystkie dane testowe checklist z tego telefonu?")) return; K={dni:{}, md:{}, kody:{}, hash:{}, nz:[]}; save(); kAsDraw(); kMnDraw(); say("Dane testowe usunięte.", "ok"); return; }
  const km=e.target.closest("[data-km]"); if(km){ kmTab=km.dataset.km; LS.set("vm_k1tab",kmTab); kMnDraw(); return; }
  if(e.target.id==="kMnKodGo"){ const c=($("kMnKod").value||"").trim().toUpperCase(), r=K.kody[c];
    $("kMnKodOut").innerHTML = r ? `<div class="kok">✔ Kod ${esc(c)} jest prawdziwy: ${esc(r.kto)}, ${esc(r.d)}</div>` : `<div class="kwarn">✖ Nie ma takiego kodu${c?" ("+esc(c)+")":""}.</div>`; return; }
  const oc=e.target.closest("[data-oc]"); if(oc){ const [d,o,si,id,w]=oc.dataset.oc.split("|"); const s=K.dni[d][o].sesje[+si]; const v=s.start[id]||s.kon[id];
    if(w==="nie"){ const kom=prompt("Dlaczego odrzucasz? (trafi do niezgodności)"); if(kom===null) return;
      const kat=(prompt("Kategoria: k = krytyczna (24 h), p = poważna (7 dni), d = drobna (30 dni)","p")||"p").trim().toLowerCase()[0];
      v.ocena="nie"; v.ocKom=kom; K.nz.push({t:Date.now(), kto:o, co:id+" "+ALL[id][1].split(" – ")[0]+" ("+s.gab+", "+d+")", kom, kat:{k:"krytyczna",d:"drobna"}[kat]||"poważna"});
    } else v.ocena="ok";
    save(); kMnDraw(); return; }
  const nzk=e.target.closest("[data-nzk]"); if(nzk){ const [i,k]=nzk.dataset.nzk.split("|"); K.nz[+i].kat=k; K.nz[+i].t=K.nz[+i].t||Date.now(); save(); kMnDraw(); return; }
  const nzz=e.target.closest("[data-nzz]"); if(nzz){ K.nz[+nzz.dataset.nzz].zamk=Date.now(); save(); kMnDraw(); return; }
  const b=e.target.closest("button[data-k]"); if(!b || !b.closest("#kAs,#kMn")) return;
  const [pref,id,act]=b.dataset.k.split("|"), V=target(pref);
  if(act==="c"){ V[id] = V[id]&&V[id].ok ? {} : {ok:1, t:Date.now()}; }
  if(act==="p"){ const r=prompt("Powód pominięcia ("+id+"):"); if(!r) return; V[id]={pom:r, t:Date.now()}; }
  if(act==="x"){ const r=prompt("Co jest niezgodne / niezrobione? ("+id+")"); if(!r) return;
    const D=dzis(), a=("skx".includes(pref) && pref!=="x") ? aktSes() : null;
    K.nz.push({t:Date.now(), kto:kto()||"menadżer", co:id+" "+ALL[id][1].split(" – ")[0]+(a?" ("+a.gab+", "+D+")":" ("+D+")"), kom:r, kat:"", zrodlo:1});
    V[id]={nz:{opis:r, t:Date.now(), i:K.nz.length-1}}; say("Oznaczone jako niezgodne – dodaj zdjęcie.", "err"); }
  if(act==="u"){ if(V[id]&&V[id].nz&&K.nz[V[id].nz.i]) K.nz[V[id].nz.i].anul=1; V[id]={}; }
  redraw(pref);
});
document.addEventListener("change", async e=>{
  const el=e.target; if(!el.dataset || !el.dataset.k || !el.closest("#kAs,#kMn")) return;
  if(el.id==="kMnDay") return;
  const [pref,id,act]=el.dataset.k.split("|"), V=target(pref);
  if(act==="f"){ const f=el.files&&el.files[0]; if(!f) return; say("Zapisuję zdjęcie…");
    const F=await foto(f, oknoFor(pref)); if(!F.d) return say("Nie udało się odczytać zdjęcia.", "err");
    K.hash[F.h]=(id+" "+dzis()); V[id]={ok:1, t:Date.now(), foto:F};
    say(F.fl.length ? "Zdjęcie zapisane, ale z uwagą: "+F.fl.join("; ") : "✓ Zdjęcie zapisane.", F.fl.length?"err":"ok"); }
  if(act==="g"){ const f=el.files&&el.files[0]; if(!f || !V[id] || !V[id].nz) return; say("Zapisuję zdjęcie…");
    const F=await foto(f, oknoFor(pref)); if(!F.d) return say("Nie udało się odczytać zdjęcia.", "err");
    K.hash[F.h]=(id+" "+dzis()); V[id].nz.foto=F; if(K.nz[V[id].nz.i]) K.nz[V[id].nz.i].foto=F;
    say("✓ Zdjęcie niezgodności zapisane – trafi do menadżera.", "ok"); }
  if(act==="n"){ const x=parseFloat(String(el.value).replace(",", ".")); V[id] = isNaN(x) ? {} : {ok:1, t:Date.now(), val:x}; }
  if(act==="t"){ V[id]={ok:1, val:el.value, t:Date.now()}; }
  redraw(pref);
});
document.addEventListener("change", e=>{ if(e.target.id==="kMnDay") kMnDraw(); });

window.kAsDraw=kAsDraw; window.kMnDraw=kMnDraw;
})();
try{ if(typeof adTab!=="undefined"){ if(adTab==="kas") kAsDraw(); if(adTab==="kmn") kMnDraw(); } }catch(e){}
