/* VOLTIX · frontend (SPA sin dependencias) */
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const S={me:null,cat:null,perm:{}};
const MODS=[['inicio','Inicio'],['inventario','Inventario'],['entradas','Entradas'],['salidas','Salidas'],['reportes','Reportes'],['proveedores','Proveedores'],['usuarios','Usuarios'],['historial','Historial'],['configuracion','Configuración']];
const MESES=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

/* ── utilidades ── */
function toast(m,t=''){const d=document.createElement('div');d.className='toast '+t;d.textContent=m;$('#toasts').appendChild(d);setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),300)},3200)}
async function api(url,o={}){
  const init={method:o.method||'GET',credentials:'same-origin',headers:{}};
  if(o.body){init.headers['Content-Type']='application/json';init.body=JSON.stringify(o.body)}
  const r=await fetch(url,init);
  if(r.status===401){location='/login';throw new Error('401')}
  const d=await r.json().catch(()=>({}));
  if(!r.ok){toast(d.error||'Ocurrió un error','err');throw new Error(d.error||r.status)}
  return d;
}
const qs=o=>Object.entries(o).filter(([,v])=>v!==''&&v!=null).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');
const can=(m,n='ver')=>!!(S.perm[m]&&S.perm[m][n]);
const num=n=>Number(n).toLocaleString('es-MX');
function fmtDate(iso){if(!iso)return '—';const [y,m,d]=String(iso).slice(0,10).split('-');const f=(S.me?.config?.formato_fecha)||'DD/MM/AAAA';return f==='AAAA-MM-DD'?`${y}-${m}-${d}`:f==='MM/DD/AAAA'?`${m}/${d}/${y}`:`${d}/${m}/${y}`}
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const badge=e=>{const c=e==='Agotado'?'b-out pulse':e==='Stock bajo'?'b-low':'b-ok';return `<span class="badge ${c}">${esc(e)}</span>`};
const bold=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const opts=(arr,sel,ph)=>(ph!=null?`<option value="">${esc(ph)}</option>`:'')+arr.map(a=>{const [v,l]=Array.isArray(a)?a:[a,a];return `<option value="${esc(v)}" ${String(v)===String(sel)?'selected':''}>${esc(l)}</option>`}).join('');

/* ── animaciones ── */
function animate(root=document){
  $$('.reveal',root).forEach((e,i)=>e.style.animationDelay=(i*70)+'ms');
  $$('[data-count]',root).forEach(el=>{const to=+el.dataset.count,t0=performance.now(),d=900;(function f(t){const p=Math.min(1,(t-t0)/d);el.textContent=num(Math.round(to*(1-Math.pow(1-p,3))));if(p<1)requestAnimationFrame(f)})(t0)});
  requestAnimationFrame(()=>setTimeout(()=>{
    $$('[data-h]',root).forEach(e=>e.style.height=e.dataset.h+'%');
    $$('[data-w]',root).forEach(e=>e.style.width=e.dataset.w+'%');
    $$('.line path',root).forEach(p=>{const l=p.getTotalLength();p.style.setProperty('--len',l)})
  },60));
  $$('.kpi',root).forEach(k=>{
    k.onmousemove=e=>{const r=k.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;k.style.transform=`perspective(600px) rotateY(${x*10}deg) rotateX(${-y*10}deg) translateY(-3px)`;k.style.boxShadow='0 12px 24px rgba(0,51,41,.15)'};
    k.onmouseleave=()=>{k.style.transform='';k.style.boxShadow=''};
  });
}
document.addEventListener('click',e=>{const b=e.target.closest('.btn');if(!b)return;const r=document.createElement('span'),k=b.getBoundingClientRect(),s=Math.max(k.width,k.height);r.className='ripple';r.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-k.left-s/2}px;top:${e.clientY-k.top-s/2}px`;b.appendChild(r);setTimeout(()=>r.remove(),600)});
const view=html=>{const v=$('#view');v.innerHTML=html;animate(v)};
const mlabel=m=>MESES[+m.slice(5,7)-1];

/* ── gráficas ── */
function barChart(meses,ent,sal){
  const max=Math.max(1,...ent,...sal)*1.1;
  return `<div class="bars">${meses.map((m,i)=>`<div class="m"><div class="pair"><i class="e" data-h="${ent[i]/max*100}" data-v="${ent[i]}"></i><i class="s" data-h="${sal[i]/max*100}" data-v="${sal[i]}"></i></div></div>`).join('')}</div><div class="xl">${meses.map(m=>`<span>${mlabel(m)}</span>`).join('')}</div>`;
}
function lineChart(meses,ent,sal){
  const W=520,H=170,p=22,max=Math.max(1,...ent,...sal)*1.1,n=Math.max(1,meses.length-1);
  const pts=a=>a.map((v,i)=>[p+i*(W-2*p)/n,H-p-(v/max)*(H-2*p)]);
  const path=a=>pts(a).map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join(' ');
  const dots=(a,c)=>pts(a).map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="3.5" fill="${c}"/>`).join('');
  return `<svg class="line" viewBox="0 0 ${W} ${H+18}" width="100%"><g stroke="rgba(255,255,255,.12)">${[0,1,2].map(i=>`<line x1="${p}" x2="${W-p}" y1="${p+i*(H-2*p)/2}" y2="${p+i*(H-2*p)/2}"/>`).join('')}</g>
  <path d="${path(ent)}" fill="none" stroke="#B2F601" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px rgba(178,246,1,.7))"/>
  <path d="${path(sal)}" fill="none" stroke="#62C0F6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="animation-delay:.25s;filter:drop-shadow(0 0 6px rgba(98,192,246,.7))"/>
  ${dots(ent,'#B2F601')}${dots(sal,'#62C0F6')}
  ${meses.map((m,i)=>`<text x="${p+i*(W-2*p)/n}" y="${H+12}" text-anchor="middle" font-size="11" fill="#A9AEC2">${mlabel(m)}</text>`).join('')}</svg>`;
}
const legend=()=>`<div class="legend"><span><i style="background:#B2F601"></i>Entradas</span><span><i style="background:#62C0F6"></i>Salidas</span></div>`;

/* ── modal de formulario ── */
function modal(title,fields,vals,onOk,okText='Guardar'){
  const ov=document.createElement('div');ov.className='ov';
  ov.innerHTML=`<form class="modal"><h3>${esc(title)}</h3>${fields.map(f=>`<label class="f">${esc(f.l)}</label>${f.t==='select'?`<select name="${f.n}">${opts(f.o,vals[f.n],f.ph)}</select>`:`<input name="${f.n}" type="${f.t||'text'}" value="${esc(vals[f.n]??'')}" ${f.r?'required':''} ${f.min!=null?`min="${f.min}"`:''} ${f.t==='password'?'autocomplete="new-password"':''}>`}`).join('')}<div class="foot"><button type="button" class="btn ghost" data-x>Cancelar</button><button class="btn">${okText}</button></div></form>`;
  document.body.appendChild(ov);
  const close=()=>{ov.style.opacity=0;setTimeout(()=>ov.remove(),150)};
  ov.onclick=e=>{if(e.target===ov||e.target.dataset.x!=null)close()};
  $('input,select',ov)?.focus();
  $('form',ov).onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));try{await onOk(d);close()}catch{}};
}
function detail(title,rows,extra=''){
  const ov=document.createElement('div');ov.className='ov';
  ov.innerHTML=`<div class="modal"><h3>${esc(title)}</h3><div class="list">${rows.map(([k,v])=>`<div class="row"><span style="color:var(--muted)">${esc(k)}</span><b>${v??'—'}</b></div>`).join('')}</div>${extra}<div class="foot"><button class="btn" data-x>Cerrar</button></div></div>`;
  document.body.appendChild(ov);ov.onclick=e=>{if(e.target===ov||e.target.dataset.x!=null)ov.remove()};
}
/* unidades de medida definidas en Configuración → códigos para los formularios («Pieza (pza)» → pza) */
const unitCode=u=>{const m=/\(([^)]+)\)/.exec(u);return (m?m[1]:u).trim().toLowerCase()};
const unitList=(cat,cur)=>{const l=[...new Set((cat.unidades||[]).map(unitCode).filter(Boolean))];['pza','m','rollo','caja'].forEach(u=>{if(!l.includes(u)&&!(cat.unidades||[]).length)l.push(u)});if(cur&&!l.includes(cur))l.push(cur);return l};
/* resumen de un registro del historial (acción con color + detalle) */
const accBadge=a=>`<span class="badge ${({Creó:'b-ok',Editó:'b-low',Eliminó:'b-out',Entrada:'b-in',Salida:'b-exit'})[a]||'b-low'}">${esc(a)}</span>`;
const fmtDT=s=>s?`${fmtDate(s)} ${String(s).slice(11,16)}`:'—';
function ask(msg,fn){const ov=document.createElement('div');ov.className='ov';ov.innerHTML=`<div class="modal"><h3>${esc(msg)}</h3><div class="foot"><button class="btn ghost" data-x>Cancelar</button><button class="btn" data-ok>Confirmar</button></div></div>`;document.body.appendChild(ov);ov.onclick=async e=>{if(e.target===ov||e.target.dataset.x!=null)ov.remove();if(e.target.dataset.ok!=null){ov.remove();try{await fn()}catch{}}}}

/* ── navegación ── */
const R={};
function buildNav(){
  const items=MODS.filter(([k])=>can(k)).concat([['ai','VOLTIX AI']]);
  $('#nav').innerHTML='<span class="pill"></span>'+items.map(([k,l],i)=>(k==='ai'?'<hr>':'')+`<a href="#/${k}" data-k="${k}">${l}</a>`).join('');
}
function markNav(k){
  const a=$$('#nav a');a.forEach(x=>x.classList.toggle('on',x.dataset.k===k));
  const on=$(`#nav a[data-k="${k}"]`),pill=$('#nav .pill');
  if(on&&pill){pill.style.opacity=1;pill.classList.toggle('sky',k==='ai');pill.style.transform=`translateY(${on.offsetTop}px)`}
}
async function route(){
  const k=(location.hash.replace('#/','')||'inicio').split('?')[0];
  const ok=k==='ai'||can(k);
  const key=ok&&R[k]?k:(can('inicio')?'inicio':'ai');
  markNav(key);
  $('#view').innerHTML='<div class="empty"><span class="spin" style="display:inline-block;width:22px;height:22px;border:3px solid var(--green);border-right-color:transparent;border-radius:50%;animation:spin .7s linear infinite"></span></div>';
  try{await R[key]()}catch(e){if(e.message!=='401')$('#view').innerHTML='<div class="empty">No se pudo cargar esta sección.</div>'}
}
const go=k=>{location.hash='#/'+k};

/* ── Inicio ── */
R.inicio=async()=>{
  const d=await api('/api/dashboard'),k=d.kpis;
  const kp=[[k.total,'Productos registrados','c-w'],[k.disponibles,'Productos disponibles','c-ok'],[k.bajo,'Con stock bajo','c-low'],[k.agotados,'Productos agotados','c-out']];
  view(`<div class="head"><h2>Panel principal</h2><span style="color:var(--muted)">Actualizado: ${fmtDate(d.hoy)}</span></div>
  <div class="grid g4">${kp.map(([v,l,c])=>`<div class="kpi reveal ${c}"><b data-count="${v}">0</b><span>${l}</span></div>`).join('')}</div>
  <div class="grid g21" style="margin-top:16px">
    <div class="card reveal"><div style="display:flex;justify-content:space-between"><h3>Entradas y salidas de mercancía</h3>${legend()}</div>${barChart(d.meses,d.entradas,d.salidas)}</div>
    <div class="card reveal"><h3>Necesitan reposición</h3><div class="list">${d.reposicion.map(r=>`<div class="row"><div><b>${esc(r.nombre)}</b><small>${esc(r.codigo)} · Stock ${r.existencias} / mín. ${r.minimo}</small></div>${badge(r.estado)}</div>`).join('')||'<div class="empty">Todo en orden 🎉</div>'}</div></div>
  </div>
  <div class="grid g21" style="margin-top:16px">
    <div class="card reveal"><h3>Movimientos recientes</h3><div class="tw" style="max-height:none"><table class="tbl"><thead><tr><th>Fecha</th><th>Tipo</th><th>Producto</th><th>Cantidad</th><th>Responsable</th></tr></thead><tbody>${d.movimientos.map(m=>`<tr><td>${fmtDate(m.fecha)}</td><td><span class="badge ${m.tipo==='Entrada'?'b-in':'b-exit'}">${m.tipo}</span></td><td>${esc(m.producto)}</td><td>${m.cantidad} ${esc(m.unidad)}</td><td>${esc(m.usuario||'—')}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="card reveal"><h3>Accesos rápidos</h3>
      ${can('inventario','editar')?'<button class="btn block" data-go="inventario" data-new>+ Nuevo producto</button>':''}
      ${can('entradas','editar')?'<button class="btn block" data-go="entradas">Registrar entrada</button>':''}
      ${can('salidas','editar')?'<button class="btn block" data-go="salidas">Registrar salida</button>':''}
      ${can('reportes')?'<button class="btn block" data-go="reportes">Generar reporte</button>':''}</div>
  </div>`);
  $$('[data-go]').forEach(b=>b.onclick=()=>{if(b.hasAttribute('data-new'))sessionStorage.setItem('voltix_new','1');go(b.dataset.go)});
};

/* ── Inventario ── */
R.inventario=async()=>{
  const cat=S.cat=await api('/api/catalogos');
  const per=+(S.me.config.registros_pagina||25);let page=1,f={},timer;
  view(`<div class="head"><h2>Inventario</h2>${can('inventario','editar')?'<button class="btn" id="new">+ Nuevo producto</button>':''}</div>
  <div class="filters reveal"><input id="fc" placeholder="Código…"><input class="grow" id="fq" placeholder="Buscar por nombre…">
  <select id="fk">${opts(cat.categorias,'','Categoría')}</select><select id="fp">${opts(cat.proveedores.map(p=>[p.id,p.empresa]),'','Proveedor')}</select>
  <select id="fu">${opts(cat.ubicaciones,'','Ubicación')}</select><select id="fe">${opts(['Disponible','Stock bajo','Agotado'],'','Estado')}</select></div>
  <div class="tw reveal"><table class="tbl"><thead><tr><th>Código</th><th>Producto</th><th>Categoría</th><th>Marca</th><th>Proveedor</th><th>Existencias</th><th>Unidad</th><th>Mín.</th><th>Ubicación</th><th>Estado</th><th>Acciones</th></tr></thead><tbody id="tb"></tbody></table></div><div class="pager" id="pg"></div>`);
  const load=async()=>{
    const d=await api('/api/productos?'+qs({...f,page,per}));
    $('#tb').innerHTML=d.rows.map((r,i)=>`<tr class="reveal" style="animation-delay:${i*30}ms"><td>${esc(r.codigo)}</td><td>${esc(r.nombre)}</td><td>${esc(r.categoria)}</td><td>${esc(r.marca)}</td><td>${esc(r.proveedor||'—')}</td><td>${r.existencias}</td><td>${esc(r.unidad)}</td><td>${r.minimo}</td><td>${esc(r.ubicacion)}</td><td>${S.me.config.indicadores==='0'?'':badge(r.estado)}</td><td><div class="acts"><button class="sm" data-a="v" data-i="${r.id}">Ver</button>${can('inventario','editar')?`<button class="sm" data-a="e" data-i="${r.id}">Editar</button><button class="sm danger" data-a="d" data-i="${r.id}">Eliminar</button>`:''}</div></td></tr>`).join('')||'<tr><td colspan="11" class="empty">Sin resultados</td></tr>';
    const pages=Math.max(1,Math.ceil(d.total/per)),from=d.total?(page-1)*per+1:0;
    const nums=[...new Set([1,page-1,page,page+1,pages])].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b);
    let h='',last=0;nums.forEach(n=>{if(n-last>1)h+='<button disabled>…</button>';h+=`<button class="${n===page?'on':''}" data-p="${n}">${n}</button>`;last=n});
    $('#pg').innerHTML=`<span>Mostrando ${from} a ${Math.min(page*per,d.total)} de ${num(d.total)} productos</span><div><button data-p="${Math.max(1,page-1)}">‹</button>${h}<button data-p="${Math.min(pages,page+1)}">›</button></div>`;
    const rows=d.rows;
    $$('#tb [data-a]').forEach(b=>b.onclick=()=>{const r=rows.find(x=>x.id==b.dataset.i);({v:async()=>{
        let extra='';
        if(can('historial')){try{const h=await api('/api/historial?'+qs({producto_id:r.id,per:5}));if(h.rows.length)extra=`<h4 style="margin:14px 0 6px;font-size:12px;color:var(--muted)">ÚLTIMOS CAMBIOS</h4><div class="list">${h.rows.map(x=>`<div class="row"><div><b>${esc(x.accion)} · ${esc(x.usuario)}</b><small>${esc(x.detalle)}</small></div><small>${fmtDT(x.fecha_hora)}</small></div>`).join('')}</div>`}catch{}}
        detail(r.nombre,[['Código',esc(r.codigo)],['Categoría',esc(r.categoria)],['Marca',esc(r.marca)],['Proveedor',esc(r.proveedor||'—')],['Existencias',`${r.existencias} ${esc(r.unidad)}`],['Mínimo',r.minimo],['Ubicación',esc(r.ubicacion)],['Estado',badge(r.estado)]],extra)},e:()=>form(r),d:()=>ask(`¿Eliminar «${r.nombre}»? Se conserva su historial.`,async()=>{await api('/api/productos/'+r.id,{method:'DELETE'});toast('Producto eliminado');load()})})[b.dataset.a]()});
    $$('#pg [data-p]').forEach(b=>b.onclick=()=>{page=+b.dataset.p;load()});
  };
  const form=r=>modal(r?'Editar producto':'Nuevo producto',[{n:'nombre',l:'Nombre',r:1},{n:'categoria',l:'Categoría',r:1},{n:'marca',l:'Marca'},{n:'proveedor_id',l:'Proveedor',t:'select',o:cat.proveedores.map(p=>[p.id,p.empresa]),ph:'— Sin proveedor —'},{n:'existencias',l:'Existencias',t:'number',min:0},{n:'unidad',l:'Unidad',t:'select',o:unitList(cat,r?.unidad)},{n:'minimo',l:'Stock mínimo',t:'number',min:0},{n:'ubicacion',l:'Ubicación (ej. A-01)'}],r||{existencias:0,minimo:S.me.config.stock_minimo_default||10,unidad:'pza'},async d=>{await api(r?'/api/productos/'+r.id:'/api/productos',{method:r?'PUT':'POST',body:d});toast(r?'Producto actualizado':'Producto creado');load()});
  $('#new')?.addEventListener('click',()=>form());
  if(sessionStorage.getItem('voltix_new')){sessionStorage.removeItem('voltix_new');can('inventario','editar')&&form()}
  const map={fc:'codigo',fq:'q',fk:'categoria',fp:'proveedor',fu:'ubicacion',fe:'estado'};
  Object.keys(map).forEach(id=>$('#'+id).oninput=()=>{f[map[id]]=$('#'+id).value;page=1;clearTimeout(timer);timer=setTimeout(load,250)});
  load();
};

/* ── Entradas y Salidas (misma plantilla) ── */
function movModule(tipo){
  return async()=>{
    const ent=tipo==='entradas',cat=S.cat=await api('/api/catalogos'),prods=cat.productos,editable=can(tipo,'editar');
    const f={desde:today().slice(0,8)+'01',hasta:today()};
    const P=id=>prods.find(p=>p.id==id);
    view(`<div class="head"><h2>${ent?'Entradas':'Salidas'} de productos</h2>${editable?`<button class="btn" id="foc">+ Registrar ${ent?'entrada':'salida'}</button>`:''}</div>
    <div class="filters reveal"><input class="grow" id="fq" placeholder="Buscar por código o nombre del producto…">
      ${ent?`<select id="fx">${opts(cat.proveedores.map(p=>[p.id,p.empresa]),'','Proveedor')}</select>`:`<select id="fx">${opts(cat.motivos,'','Motivo de salida')}</select>`}
      <input type="date" id="fd" value="${f.desde}" title="Desde"><input type="date" id="fh" value="${f.hasta}" title="Hasta"></div>
    <div class="grid" style="grid-template-columns:${editable?'2.1fr 1fr':'1fr'};align-items:start">
      <div class="tw reveal"><table class="tbl"><thead><tr><th>Folio</th><th>Producto</th>${ent?'<th>Proveedor</th><th>Cantidad</th>':'<th>Retirado</th><th>Restante</th><th>Motivo</th>'}<th>Fecha</th><th>Responsable</th><th>Acciones</th></tr></thead><tbody id="tb"></tbody></table></div>
      ${editable?`<div class="card reg reveal ${ent?'in':'out'}" id="reg">
        <div class="reg-ok"><svg viewBox="0 0 24 24" fill="none" stroke="${ent?'#B2F601':'#62C0F6'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" opacity=".35"/><path d="M7 12.5l3.2 3.2L17 9"/></svg><b id="okt"></b><span id="oks"></span></div>
        <div class="reg-h"><div class="ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ent?'<path d="M12 4v12m0 0l-5-5m5 5l5-5"/><path d="M5 20h14"/>':'<path d="M12 20V8m0 0l-5 5m5-5l5 5"/><path d="M5 4h14"/>'}</svg></div><div><small>${ent?'NUEVA ENTRADA':'NUEVA SALIDA'}</small><h3>Registrar ${ent?'entrada':'salida'}</h3></div></div>
        <label class="f">Producto</label><select id="p">${opts(prods.map(p=>[p.id,`${p.codigo} · ${p.nombre}`]),'','Selecciona…')}</select>
        <div class="gauge"><div class="gh"><span id="g0">—</span><em>→</em><b id="g1">—</b></div><div class="gbar"><i class="cur" id="gcur" style="width:0"></i><i class="chg" id="gchg" style="width:0"></i><u id="gmin" style="left:0;display:none"></u></div><small id="inf">Selecciona un producto</small></div>
        <div class="grid g2"><div><label class="f">Cantidad</label><div class="qty"><button type="button" id="qm" aria-label="Menos">−</button><input id="c" type="number" min="1" value=""><button type="button" id="qp" aria-label="Más">+</button></div></div><div><label class="f">Fecha</label><input id="fe" type="date" value="${today()}"></div></div>
        ${ent?`<label class="f">Proveedor</label><select id="pv">${opts(cat.proveedores.map(p=>[p.id,p.empresa]),'')}</select>`:`<label class="f">Motivo de salida</label><select id="mt">${opts(cat.motivos,'')}</select>`}
        <label class="f">Observaciones</label><textarea id="ob" rows="2" maxlength="250"></textarea>
        <button class="btn block go" id="sv" style="margin-top:14px" disabled>Guardar</button></div>`:''}
    </div>`);
    const load=async()=>{
      const a={q:$('#fq').value,desde:$('#fd').value,hasta:$('#fh').value};a[ent?'proveedor':'motivo']=$('#fx').value;
      const d=await api(`/api/${tipo}?`+qs(a));
      $('#tb').innerHTML=d.rows.map((r,i)=>`<tr class="reveal" style="animation-delay:${i*35}ms"><td>${esc(r.folio)}</td><td>${esc(r.producto)}<br><small style="color:var(--muted)">${esc(r.codigo)}</small></td>${ent?`<td>${esc(r.proveedor||'—')}</td><td class="pos">+${r.cantidad} ${esc(r.unidad)}</td>`:`<td><b>−${r.cantidad} ${esc(r.unidad)}</b></td><td>${r.restante===0?'<span class="badge b-out">0</span>':r.restante<10?`<span class="badge b-low">${r.restante}</span>`:r.restante}</td><td>${esc(r.motivo)}</td>`}<td>${fmtDate(r.fecha)}</td><td>${esc(r.responsable||'—')}</td><td><div class="acts"><button class="sm" data-a="v" data-i="${r.id}">Ver</button>${editable?`<button class="sm" data-a="e" data-i="${r.id}">Editar</button>`:''}</div></td></tr>`).join('')||`<tr><td colspan="9" class="empty">Sin movimientos en este periodo</td></tr>`;
      $$('#tb [data-a]').forEach(b=>b.onclick=()=>{const r=d.rows.find(x=>x.id==b.dataset.i);
        if(b.dataset.a==='v')detail(r.folio,[['Producto',esc(r.producto)],['Código',esc(r.codigo)],['Cantidad',`${r.cantidad} ${esc(r.unidad)}`],['Fecha',fmtDate(r.fecha)],['Responsable',esc(r.responsable||'—')],ent?['Proveedor',esc(r.proveedor||'—')]:['Motivo',esc(r.motivo)],['Observaciones',esc(r.observaciones||'—')]]);
        else modal('Editar '+r.folio,[{n:'observaciones',l:'Observaciones'}],r,async v=>{await api(`/api/${tipo}/${r.id}`,{method:'PUT',body:v});toast('Observaciones actualizadas');load()})});
    };
    let t;['fq','fx','fd','fh'].forEach(id=>$('#'+id).oninput=()=>{clearTimeout(t);t=setTimeout(load,250)});
    if(editable){
      const refresh=()=>{
        const p=P($('#p').value),c=+$('#c').value||0,sv=$('#sv'),g1=$('#g1'),cur=$('#gcur'),chg=$('#gchg'),mn=$('#gmin');
        if(!p){$('#inf').innerHTML='Selecciona un producto';sv.disabled=true;sv.textContent='Guardar';$('#g0').textContent='—';g1.textContent='—';g1.className='';cur.style.width=chg.style.width='0';mn.style.display='none';return}
        $('#inf').innerHTML=`Existencias ${ent?'actuales':'disponibles'}: <b>${p.existencias} ${esc(p.unidad)}</b> · Mínimo: ${p.minimo}`;
        if(ent&&$('#pv')&&!$('#pv').dataset.t&&p.proveedor_id)$('#pv').value=p.proveedor_id;
        const nuevo=ent?p.existencias+c:p.existencias-c,bad=!ent&&c>p.existencias,mov=bad?p.existencias:c;
        const total=Math.max(ent?p.existencias+c:p.existencias,p.minimo*1.4,1)*1.05;
        $('#g0').textContent=`${p.existencias} ${p.unidad}`;g1.textContent=`${bad?p.existencias:nuevo} ${p.unidad}`;
        g1.className=(bad||(!ent&&nuevo===0))?'zero':nuevo<p.minimo?'warn':'';
        cur.style.width=((ent?p.existencias:p.existencias-mov)/total*100)+'%';chg.style.width=(mov/total*100)+'%';
        mn.style.display='';mn.style.left=(p.minimo/total*100)+'%';
        sv.disabled=c<=0||bad;
        sv.textContent=bad?`Solo hay ${p.existencias} ${p.unidad}`:c>0?(ent?`Guardar · nuevo stock ${nuevo}`:`Guardar · quedarán ${nuevo} ${p.unidad}`):'Guardar';
      };
      [['qm',-1],['qp',1]].forEach(([id,d])=>$('#'+id).onclick=()=>{const v=Math.max(0,(+$('#c').value||0)+d);$('#c').value=v||'';refresh()});
      ['p','c'].forEach(id=>$('#'+id).oninput=refresh);$('#pv')&&($('#pv').onchange=e=>e.target.dataset.t=1);
      $('#foc').onclick=()=>{$('#p').focus();$('#p').scrollIntoView({behavior:'smooth',block:'center'})};
      $('#sv').onclick=async()=>{
        const b={producto_id:$('#p').value,cantidad:$('#c').value,fecha:$('#fe').value,observaciones:$('#ob').value};
        ent?b.proveedor_id=$('#pv').value:b.motivo=$('#mt').value;
        const unidad=P($('#p').value)?.unidad||'';
        const r=await api('/api/'+tipo,{method:'POST',body:b});
        toast(`${r.folio} registrada · stock ${ent?r.nuevo_stock:r.restante}`);
        const reg=$('#reg');$('#okt').textContent=`${r.folio} registrada`;$('#oks').textContent=`Stock ahora: ${ent?r.nuevo_stock:r.restante} ${unidad}`;
        reg.classList.add('done');setTimeout(()=>reg.classList.remove('done'),1600);
        S.cat=await api('/api/catalogos');prods.splice(0,prods.length,...S.cat.productos);$('#c').value='';$('#ob').value='';refresh();load();
      };
    }
    load();
  };
}
R.entradas=movModule('entradas');R.salidas=movModule('salidas');

/* ── Reportes ── */
R.reportes=async()=>{
  const cat=S.cat=await api('/api/catalogos');
  const hoy=today(),ini=new Date();ini.setMonth(ini.getMonth()-5);ini.setDate(1);
  view(`<div class="head"><h2>Reportes</h2><div style="display:flex;gap:10px"><button class="btn ghost" id="ex">Exportar</button><button class="btn ghost" onclick="print()">Imprimir</button></div></div>
  <div class="filters reveal"><select id="rt" style="flex:2"><option value="existencias">Tipo de reporte: Existencias generales</option><option value="bajo">Tipo de reporte: Stock bajo y agotados</option><option value="movimientos">Tipo de reporte: Movimientos del periodo</option></select>
  <input type="date" id="rd" value="${ini.toISOString().slice(0,10)}"><input type="date" id="rh" value="${hoy}"><select id="rc">${opts(cat.categorias,'','Categoría: Todas')}</select><button class="btn" id="gen" style="flex:.6">Generar reporte</button></div><div id="rep"></div>`);
  const par=()=>({desde:$('#rd').value,hasta:$('#rh').value,categoria:$('#rc').value});
  const gen=async()=>{
    const d=await api('/api/reportes?'+qs(par())),k=d.kpis,mx=Math.max(1,...d.categorias.map(c=>c.n));
    $('#rep').innerHTML=`<div class="grid g4">${[[k.total,'Productos en inventario','c-w'],[k.recibidas,'Unidades recibidas','c-ok'],[k.retiradas,'Unidades retiradas','c-sky'],[k.criticos,'Stock bajo o agotados','c-low']].map(([v,l,c])=>`<div class="kpi reveal ${c}"><b data-count="${v}">0</b><span>${l}</span></div>`).join('')}</div>
    <div class="grid g2" style="margin-top:16px"><div class="card reveal"><div style="display:flex;justify-content:space-between"><h3>Entradas y salidas por mes</h3>${legend()}</div>${lineChart(d.meses,d.entradas,d.salidas)}</div>
    <div class="card reveal"><h3>Productos por categoría</h3>${d.categorias.map(c=>`<div class="hbar"><span>${esc(c.categoria)}</span><div data-w="${c.n/mx*100}"></div><b>${c.n}</b></div>`).join('')}</div></div>
    <div class="grid g2" style="margin-top:16px"><div class="card reveal"><h3>Productos con stock bajo</h3><table class="tbl"><thead><tr><th>Código</th><th>Producto</th><th>Stock</th><th>Mín.</th></tr></thead><tbody>${d.bajos.map(r=>`<tr><td>${esc(r.codigo)}</td><td>${esc(r.nombre)}</td><td>${r.existencias}</td><td>${r.minimo}</td></tr>`).join('')||'<tr><td colspan="4" class="empty">Ninguno</td></tr>'}</tbody></table></div>
    <div class="card reveal"><h3>Productos agotados</h3><table class="tbl"><thead><tr><th>Código</th><th>Producto</th><th>Última salida</th><th>Proveedor</th></tr></thead><tbody>${d.agotados.map(r=>`<tr><td>${esc(r.codigo)}</td><td>${esc(r.nombre)}</td><td>${fmtDate(r.ultima_salida)}</td><td>${esc(r.proveedor||'—')}</td></tr>`).join('')||'<tr><td colspan="4" class="empty">Ninguno</td></tr>'}</tbody></table></div></div>`;
    animate($('#rep'));
  };
  $('#gen').onclick=gen;$('#ex').onclick=()=>{location='/api/reportes/export?'+qs({...par(),tipo:$('#rt').value})};
  gen();
};

/* ── Proveedores ── */
R.proveedores=async()=>{
  const ed=can('proveedores','editar');let cur=null,t;
  view(`<div class="head"><h2>Proveedores</h2>${ed?'<button class="btn" id="np">+ Nuevo proveedor</button>':''}</div>
  <div class="filters reveal"><input class="grow" id="fq" placeholder="Buscar proveedor por nombre…"><select id="fe" style="max-width:160px">${opts(['Activo','Inactivo'],'','Estado')}</select></div>
  <div class="grid" style="grid-template-columns:${ed?'2.4fr 1fr':'1fr'};align-items:start"><div class="tw reveal"><table class="tbl"><thead><tr><th>Empresa</th><th>Contacto</th><th>Teléfono</th><th>Correo</th><th>Dirección</th><th>Productos</th><th>Estado</th><th>Acciones</th></tr></thead><tbody id="tb"></tbody></table></div>
  ${ed?`<div class="card reveal"><h3 id="ft">Nuevo proveedor</h3>${[['empresa','Nombre de la empresa','Razón social'],['contacto','Nombre del contacto','Nombre completo'],['telefono','Teléfono','00 0000 0000'],['correo','Correo electrónico','correo@empresa.com'],['direccion','Dirección','Calle, número, ciudad']].map(([n,l,p])=>`<label class="f">${l}</label><input id="f_${n}" placeholder="${p}">`).join('')}<label class="f">Estado</label><select id="f_estado"><option>Activo</option><option>Inactivo</option></select><button class="btn block" id="sv" style="margin-top:16px">Guardar proveedor</button></div>`:''}</div>`);
  const fill=r=>{cur=r;if(!ed)return;['empresa','contacto','telefono','correo','direccion'].forEach(n=>$('#f_'+n).value=r?.[n]||'');$('#f_estado').value=r?.estado||'Activo';$('#ft').textContent=r?'Editar proveedor':'Nuevo proveedor';$('#f_empresa').focus()};
  const load=async()=>{
    const d=await api('/api/proveedores?'+qs({q:$('#fq').value,estado:$('#fe').value}));
    $('#tb').innerHTML=d.rows.map((r,i)=>`<tr class="reveal" style="animation-delay:${i*40}ms"><td><b>${esc(r.empresa)}</b></td><td>${esc(r.contacto)}</td><td>${esc(r.telefono)}</td><td>${esc(r.correo)}</td><td>${esc(r.direccion)}</td><td>${r.productos}</td><td><span class="badge ${r.estado==='Activo'?'b-ok':'b-off'}">${r.estado}</span></td><td><div class="acts"><button class="sm" data-a="v" data-i="${r.id}">Ver</button>${ed?`<button class="sm" data-a="e" data-i="${r.id}">Editar</button><button class="sm danger" data-a="d" data-i="${r.id}">Eliminar</button>`:''}</div></td></tr>`).join('')||'<tr><td colspan="8" class="empty">Sin proveedores</td></tr>';
    $$('#tb [data-a]').forEach(b=>b.onclick=()=>{const r=d.rows.find(x=>x.id==b.dataset.i);
      if(b.dataset.a==='v')detail(r.empresa,[['Contacto',esc(r.contacto)],['Teléfono',esc(r.telefono)],['Correo',esc(r.correo)],['Dirección',esc(r.direccion)],['Productos',r.productos],['Estado',r.estado]]);
      else if(b.dataset.a==='e')fill(r);
      else ask(`¿Eliminar a «${r.empresa}»? Sus productos quedarán sin proveedor.`,async()=>{await api('/api/proveedores/'+r.id,{method:'DELETE'});toast('Proveedor eliminado');load()})});
  };
  [$('#fq'),$('#fe')].forEach(e=>e.oninput=()=>{clearTimeout(t);t=setTimeout(load,250)});
  if(ed){$('#np').onclick=()=>fill(null);$('#sv').onclick=async()=>{const b=Object.fromEntries(['empresa','contacto','telefono','correo','direccion','estado'].map(n=>[n,$('#f_'+n).value]));await api(cur?'/api/proveedores/'+cur.id:'/api/proveedores',{method:cur?'PUT':'POST',body:b});toast('Proveedor guardado');fill(null);load()}}
  load();
};

/* ── Usuarios ── */
R.usuarios=async()=>{
  const cat=await api('/api/catalogos'),ed=can('usuarios','editar');let rol=cat.roles.includes('Almacenista')?'Almacenista':cat.roles[0],t;
  view(`<div class="head"><h2>Usuarios</h2>${ed?'<button class="btn" id="nu">+ Nuevo usuario</button>':''}</div>
  <div class="filters reveal"><input class="grow" id="fq" placeholder="Buscar por nombre…"><select id="fr" style="max-width:200px">${opts(cat.roles,'','Tipo de usuario')}</select></div>
  <div class="grid" style="grid-template-columns:2fr 1fr;align-items:start"><div class="tw reveal"><table class="tbl"><thead><tr><th>Nombre completo</th><th>Usuario</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Registro</th><th>Acciones</th></tr></thead><tbody id="tb"></tbody></table></div>
  <div class="card reveal"><h3>Permisos por rol</h3><div class="chips" id="rc"></div><div id="pm"></div>${ed?'<button class="btn block" id="sp" style="margin-top:14px">Guardar permisos</button>':''}</div></div>`);
  const fields=u=>[{n:'nombre',l:'Nombre completo',r:1},{n:'usuario',l:'Usuario',r:1},{n:'correo',l:'Correo',t:'email'},{n:'rol',l:'Rol',t:'select',o:cat.roles},{n:'estado',l:'Estado',t:'select',o:['Activo','Inactivo']},{n:'password',l:u?'Nueva contraseña (opcional)':'Contraseña (mín. 8)',t:'password',r:!u}];
  const load=async()=>{
    const d=await api('/api/usuarios?'+qs({q:$('#fq').value,rol:$('#fr').value}));
    $('#tb').innerHTML=d.rows.map((r,i)=>`<tr class="reveal" style="animation-delay:${i*40}ms"><td><b>${esc(r.nombre)}</b></td><td>${esc(r.usuario)}</td><td>${esc(r.correo)}</td><td><span class="badge" style="border:1px solid var(--green)">${esc(r.rol)}</span></td><td><span class="badge ${r.estado==='Activo'?'b-ok':'b-off'}">${r.estado}</span></td><td>${fmtDate(r.registro)}</td><td><div class="acts"><button class="sm" data-a="v" data-i="${r.id}">Ver</button>${ed?`<button class="sm" data-a="e" data-i="${r.id}">Editar</button>`:''}</div></td></tr>`).join('');
    $$('#tb [data-a]').forEach(b=>b.onclick=()=>{const r=d.rows.find(x=>x.id==b.dataset.i);b.dataset.a==='v'?detail(r.nombre,[['Usuario',esc(r.usuario)],['Correo',esc(r.correo)],['Rol',esc(r.rol)],['Estado',r.estado],['Registro',fmtDate(r.registro)]]):modal('Editar usuario',fields(1),r,async v=>{await api('/api/usuarios/'+r.id,{method:'PUT',body:v});toast('Usuario actualizado');load()})});
  };
  const perms=async()=>{
    $('#rc').innerHTML=cat.roles.map(r=>`<button class="chip ${r===rol?'on':''}" data-r="${r}">${r}</button>`).join('');
    $$('#rc .chip').forEach(c=>c.onclick=()=>{rol=c.dataset.r;perms()});
    const {permisos}=await api('/api/permisos/'+encodeURIComponent(rol)),lock=rol==='Administrador'||!ed;
    $('#pm').innerHTML=`<div class="perm" style="font-weight:700"><span style="font-weight:400;color:var(--muted)">Rol: ${esc(rol)}</span><span>Ver</span><span>Editar</span></div>`+MODS.map(([k,l])=>`<div class="perm"><span>${l}</span><input type="checkbox" data-k="${k}" data-n="ver" ${permisos[k]?.ver?'checked':''} ${lock?'disabled':''}>${k==='historial'?'<span></span>':`<input type="checkbox" data-k="${k}" data-n="editar" ${permisos[k]?.editar?'checked':''} ${lock?'disabled':''}>`}</div>`).join('');
    $$('#pm input').forEach(i=>i.onchange=()=>{const row=i.closest('.perm');if(i.dataset.n==='editar'&&i.checked)$('[data-n=ver]',row).checked=true;if(i.dataset.n==='ver'&&!i.checked)$('[data-n=editar]',row).checked=false});
    if($('#sp'))$('#sp').style.display=lock?'none':'';
  };
  $('#sp')?.addEventListener('click',async()=>{const p={};$$('#pm input').forEach(i=>{(p[i.dataset.k]??={})[i.dataset.n]=i.checked});await api('/api/permisos/'+encodeURIComponent(rol),{method:'PUT',body:{permisos:p}});toast('Permisos guardados')});
  $('#nu')?.addEventListener('click',()=>modal('Nuevo usuario',fields(0),{rol:'Almacenista',estado:'Activo'},async v=>{await api('/api/usuarios',{method:'POST',body:v});toast('Usuario creado');load()}));
  [$('#fq'),$('#fr')].forEach(e=>e.oninput=()=>{clearTimeout(t);t=setTimeout(load,250)});
  load();perms();
};

/* ── Configuración ── */
R.configuracion=async()=>{
  const c=S.me.config,ed=can('configuracion','editar');let unidades=JSON.parse(c.unidades||'[]');
  const sw=(id,l)=>`<div class="srow"><span>${l}</span><label class="sw"><input type="checkbox" id="${id}" ${c[id]==='1'?'checked':''} ${ed?'':'disabled'}><span></span></label></div>`;
  view(`<div class="head"><h2>Configuración</h2>${ed?'<button class="btn" id="sv">Guardar cambios</button>':''}</div>
  <div class="grid g3" style="align-items:start">
   <div class="card reveal"><h3>Información de la empresa</h3>${[['nombre_empresa','Nombre de la empresa'],['direccion','Dirección'],['telefono','Teléfono'],['correo','Correo electrónico']].map(([n,l])=>`<label class="f">${l}</label><input id="${n}" value="${esc(c[n])}" ${ed?'':'disabled'}>`).join('')}</div>
   <div style="display:grid;gap:16px"><div class="card reveal"><h3>Stock mínimo</h3><label class="f">Stock mínimo predeterminado</label><input id="stock_minimo_default" type="number" min="0" value="${esc(c.stock_minimo_default)}"><label class="f">Aplicar a</label><select id="aplicar_a">${opts(['Productos nuevos','Todos los productos'],c.aplicar_a)}</select></div>
   <div class="card reveal"><h3>Unidades de medida</h3><div id="un"></div>${ed?'<button class="btn ghost" id="au" style="margin-top:10px">+ Agregar unidad</button>':''}</div></div>
   <div style="display:grid;gap:16px"><div class="card reveal"><h3>Alertas de existencias</h3>${sw('alerta_minimo','Alertar al llegar al mínimo')}${sw('alerta_agotado','Alertar productos agotados')}${sw('resumen_diario','Resumen diario por correo')}</div>
   <div class="card reveal"><h3>Preferencias de visualización</h3><label class="f">Registros por página</label><select id="registros_pagina">${opts(['10','25','50','100'],c.registros_pagina)}</select><label class="f">Formato de fecha</label><select id="formato_fecha">${opts(['DD/MM/AAAA','MM/DD/AAAA','AAAA-MM-DD'],c.formato_fecha)}</select>${sw('indicadores','Mostrar indicadores de estado')}</div></div></div>`);
  const ru=()=>{$('#un').innerHTML=unidades.map((u,i)=>`<div class="srow"><span>${esc(u)}</span>${ed?`<button class="sm" data-i="${i}">Editar</button>`:''}</div>`).join('');$$('#un [data-i]').forEach(b=>b.onclick=()=>modal('Editar unidad',[{n:'u',l:'Nombre',r:1}],{u:unidades[b.dataset.i]},v=>{unidades[b.dataset.i]=v.u;ru()}))};ru();
  $('#au')?.addEventListener('click',()=>modal('Agregar unidad',[{n:'u',l:'Nombre (ej. Caja)',r:1}],{},v=>{unidades.push(v.u);ru()}));
  $('#sv')?.addEventListener('click',async()=>{
    const b={unidades};['nombre_empresa','direccion','telefono','correo','stock_minimo_default','aplicar_a','registros_pagina','formato_fecha'].forEach(k=>b[k]=$('#'+k).value);['alerta_minimo','alerta_agotado','resumen_diario','indicadores'].forEach(k=>b[k]=$('#'+k).checked?'1':'0');
    const apply=b.aplicar_a==='Todos los productos';
    const run=async()=>{await api('/api/config',{method:'PUT',body:b});S.me=await api('/api/me');$('#empresa').textContent=S.me.config.nombre_empresa;toast('Configuración guardada')};
    apply?ask(`Esto cambiará el mínimo de TODOS los productos a ${b.stock_minimo_default}. ¿Continuar?`,run):run();
  });
};

/* ── Historial de cambios ── */
R.historial=async()=>{
  const ENT={producto:'Producto',proveedor:'Proveedor',usuario:'Usuario',entrada:'Entrada',salida:'Salida',permisos:'Permisos',config:'Configuración',sesion:'Accesos'};
  const per=+(S.me.config.registros_pagina||25);let page=1,t,filled=false;
  view(`<div class="head"><h2>Historial de cambios</h2><button class="btn ghost" id="ex">Exportar</button></div>
  <div class="filters reveal"><input class="grow" id="fq" placeholder="Buscar por elemento o detalle…"><select id="fe">${opts(Object.entries(ENT),'','Tipo')}</select><select id="fu"><option value="">Usuario</option></select>
    <input type="date" id="fd" title="Desde"><input type="date" id="fh" title="Hasta"></div>
  <div class="tw reveal"><table class="tbl"><thead><tr><th>Fecha y hora</th><th>Usuario</th><th>Acción</th><th>Elemento</th><th>Detalle</th><th>Acciones</th></tr></thead><tbody id="tb"></tbody></table></div><div class="pager" id="pg"></div>`);
  const par=()=>({q:$('#fq').value,entidad:$('#fe').value,usuario:$('#fu').value,desde:$('#fd').value,hasta:$('#fh').value});
  const load=async()=>{
    const d=await api('/api/historial?'+qs({...par(),page,per}));
    if(!filled){filled=true;$('#fu').innerHTML=opts(d.usuarios,'','Usuario')}
    $('#tb').innerHTML=d.rows.map((r,i)=>`<tr class="reveal" style="animation-delay:${i*25}ms"><td>${fmtDT(r.fecha_hora)}</td><td>${esc(r.usuario)}</td><td>${accBadge(r.accion)}</td><td><b>${esc(r.referencia||ENT[r.entidad]||r.entidad)}</b><br><small style="color:var(--muted)">${esc(ENT[r.entidad]||r.entidad)}</small></td><td>${esc(r.detalle)}</td><td><div class="acts"><button class="sm" data-i="${r.id}">Ver</button></div></td></tr>`).join('')||'<tr><td colspan="6" class="empty">Sin cambios registrados con esos filtros</td></tr>';
    $$('#tb [data-i]').forEach(b=>b.onclick=()=>{const r=d.rows.find(x=>x.id==b.dataset.i);
      detail(`${r.accion} · ${r.referencia||ENT[r.entidad]}`,[['Fecha y hora',fmtDT(r.fecha_hora)],['Usuario',esc(r.usuario)],['Tipo',esc(ENT[r.entidad]||r.entidad)],...(r.cambios?Object.entries(r.cambios).map(([k,[a,n]])=>[k,`${esc(a===''||a==null?'—':a)} → ${esc(n===''||n==null?'—':n)}`]):[['Detalle',esc(r.detalle)]])])});
    const pages=Math.max(1,Math.ceil(d.total/per)),from=d.total?(page-1)*per+1:0;
    const nums=[...new Set([1,page-1,page,page+1,pages])].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b);
    let h='',last=0;nums.forEach(n=>{if(n-last>1)h+='<button disabled>…</button>';h+=`<button class="${n===page?'on':''}" data-p="${n}">${n}</button>`;last=n});
    $('#pg').innerHTML=`<span>Mostrando ${from} a ${Math.min(page*per,d.total)} de ${num(d.total)} cambios</span><div><button data-p="${Math.max(1,page-1)}">‹</button>${h}<button data-p="${Math.min(pages,page+1)}">›</button></div>`;
    $$('#pg [data-p]').forEach(b=>b.onclick=()=>{page=+b.dataset.p;load()});
  };
  ['fq','fe','fu','fd','fh'].forEach(id=>$('#'+id).oninput=()=>{page=1;clearTimeout(t);t=setTimeout(load,250)});
  $('#ex').onclick=()=>{location='/api/historial/export?'+qs(par())};
  load();
};

/* ── VOLTIX AI ── */
R.ai=async()=>{
  const SUG=['Hola','¿Qué materiales tienen existencias bajas?','¿Qué productos están agotados?','¿Cuáles tienen más salidas?','¿Qué necesita reabastecimiento?','¿A qué proveedor le pido lo que falta?','¿Qué cambios se hicieron hoy?','Resumen del inventario'];
  const chipHtml=(a,d0=0)=>a.map((t,i)=>`<button class="chip" data-s="${esc(t)}" style="animation-delay:${d0+i*80}ms">${esc(t)}</button>`).join('');
  view(`<div class="head"><div><h2>VOLTIX AI · Asistente inteligente</h2><div class="sub">Consulta existencias, movimientos y reportes del inventario escribiendo en lenguaje natural.</div></div><span class="tag">Solo consulta y análisis</span></div>
  <div class="ai"><div class="card chat reveal"><div class="sug"><small>PREGUNTAS SUGERIDAS</small><div class="chips">${chipHtml(SUG)}</div></div>
   <div class="msgs" id="ms"><div class="a"><small>VOLTIX AI</small>¡Hola, ${esc(S.me.nombre.split(' ')[0])}! Soy <b>VOLTIX AI</b>. Pregúntame por existencias, agotados, salidas, proveedores o la ubicación de un producto. Yo solo consulto: para registrar cambios usa los módulos.<div class="chips">${chipHtml(SUG.slice(1,4),200)}</div></div></div>
   <form class="composer" id="cf"><input id="ci" placeholder="Escribe tu consulta, por ejemplo: «¿Dónde está ubicado el foco LED 9W?»" maxlength="300" autocomplete="off"><button class="btn">Enviar</button></form></div>
  <div class="card panel reveal"><div class="ph">Panel de resultados</div><div class="pb" id="pn"></div></div></div>`);
  const ms=$('#ms'),pn=$('#pn');
  const panel=p=>{
    if(p.restringido){pn.innerHTML='<div class="empty">🔒 Acceso restringido</div>';return}
    let h=`<div class="pk">${(p.kpis||[]).map(k=>`<div><b data-count="${k.v}">0</b>${esc(k.l)}</div>`).join('')}</div>`;
    if(p.ficha)h+=`<div class="list" style="margin:4px 0 12px">${p.ficha.map(([k,v])=>`<div class="row"><span style="color:var(--muted)">${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}</div>`;
    if(p.tabla)h+=`<h4>${esc((p.titulo||'').toUpperCase())}</h4><table class="tbl"><thead><tr>${p.cols.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${p.tabla.map(r=>`<tr>${r.map((c,i)=>`<td>${['Agotado','Stock bajo','Disponible'].includes(c)?badge(c):esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    if(p.sugerencias?.length)h+=`<h4>SUGERENCIAS DE REABASTECIMIENTO</h4>`+p.sugerencias.map((s,i)=>`<div class="sg" style="animation-delay:${i*90}ms"><b>${esc(s.prod)}:</b> ${esc(s.texto)}</div>`).join('');
    if(p.link)h+=`<p style="margin-top:12px"><a href="#/${p.link.ruta}"><b>${esc(p.link.texto)}</b></a></p>`;
    pn.innerHTML=h;animate(pn);
  };
  const typeIn=el=>{let i=0;const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[];while(tw.nextNode())nodes.push(tw.currentNode);nodes.forEach(n=>{const f=document.createDocumentFragment();n.textContent.split(/(\s+)/).forEach(w=>{if(!w.trim()){f.append(w);return}const s=document.createElement('span');s.className='w';s.style.animationDelay=(i++*28)+'ms';s.textContent=w;f.append(s)});n.replaceWith(f)})};
  const send=async text=>{
    text=text.trim();if(!text)return;
    ms.insertAdjacentHTML('beforeend',`<div class="u">${esc(text)}</div><div class="a" id="tp"><small>VOLTIX AI</small><span class="typing"><i></i><i></i><i></i></span></div>`);ms.scrollTop=ms.scrollHeight;$('#ci').value='';
    try{
      const d=await api('/api/ai',{method:'POST',body:{mensaje:text}});
      const bubble=$('#tp');bubble.removeAttribute('id');bubble.innerHTML=`<small>VOLTIX AI</small><span>${bold(d.mensaje)}</span>`;typeIn(bubble);
      if(d.chips?.length)bubble.insertAdjacentHTML('beforeend',`<div class="chips">${chipHtml(d.chips,bubble.querySelectorAll('.w').length*28+150)}</div>`);
      setTimeout(()=>panel(d.panel||{}),250);
    }catch{const b=$('#tp');if(b){b.removeAttribute('id');b.innerHTML='<small>VOLTIX AI</small>No pude procesar tu consulta ahora. Inténtalo de nuevo.'}}
    ms.scrollTop=ms.scrollHeight;
  };
  $('#cf').onsubmit=e=>{e.preventDefault();send($('#ci').value)};
  $('.chat').addEventListener('click',e=>{const c=e.target.closest('.chip[data-s]');if(c)send(c.dataset.s)});
  const ci=$('#ci'),ph=SUG.slice(1);let pi=0;const rot=setInterval(()=>{if(!document.body.contains(ci))return clearInterval(rot);ci.placeholder='Prueba: «'+ph[pi++%ph.length]+'»'},3500);
  const k=can('inventario')?await api('/api/ai',{method:'POST',body:{mensaje:'resumen del inventario'}}).catch(()=>null):null;
  if(k)panel({kpis:k.panel.kpis});
};

/* ── arranque ── */
(async()=>{
  S.me=await api('/api/me');S.perm=S.me.permisos;
  $('#rolname').textContent=`${S.me.rol} · ${S.me.nombre.split(' ')[0]}`;
  $('#empresa').textContent=S.me.config.nombre_empresa||'';
  $('#out').onclick=async()=>{await api('/api/logout',{method:'POST'});location='/login'};
  buildNav();window.addEventListener('hashchange',route);window.addEventListener('resize',()=>markNav((location.hash.replace('#/','')||'inicio')));
  route();
})();
