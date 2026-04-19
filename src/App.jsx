import { useState, useEffect, useMemo } from "react";

const EMAILJS_SERVICE_ID  = "service_0zktieu";
const EMAILJS_TEMPLATE_ID = "template_ln15cxe";
const EMAILJS_PUBLIC_KEY  = "0hgzu-aCH5p4P67MA";

const todayStr = () => new Date().toISOString().slice(0,10);
const daysUntil = (d) => d ? Math.ceil((new Date(d)-new Date(todayStr()))/86400000) : null;
const kmStatus  = (it) => { const r=(it.km_prox_mantencion||0)-(it.km_actual||0); return r<=0?"vencido":r<=(it.km_alerta||500)?"proximo":"vigente"; };
const dateStatus= (d) => { const v=daysUntil(d); return v===null?"sin-fecha":v<0?"vencido":v<=30?"proximo":"vigente"; };

const SC = { vigente:"#16A34A", proximo:"#D97706", vencido:"#DC2626", "sin-fecha":"#6B7280" };
const SB = { vigente:"rgba(22,163,74,0.12)", proximo:"rgba(217,119,6,0.12)", vencido:"rgba(220,38,38,0.12)", "sin-fecha":"rgba(107,114,128,0.12)" };
const SL = { vigente:"Vigente", proximo:"Por vencer", vencido:"Vencido", "sin-fecha":"Sin fecha" };

const TIPO_LIC  = ["Clase A1","Clase A2","Clase A3","Clase A4","Clase B","Clase C","Clase D","Clase E","Clase F"];
const TIPO_EXAM = ["Psicosensotécnico","Médico ocupacional","Altura física","Manejo en altura","Conducción segura","Otro"];

const inp = {width:"100%",padding:"9px 12px",borderRadius:8,border:"1px solid rgba(255,255,255,0.12)",background:"rgb(22,25,30)",color:"#fff",fontSize:13,outline:"none",boxSizing:"border-box"};
const lbl = {fontSize:12,fontWeight:600,color:"rgba(255,255,255,0.5)",marginBottom:4,display:"block"};
const btn = {display:"flex",alignItems:"center",gap:6,padding:"8px 14px",borderRadius:9,border:"1px solid rgba(255,255,255,0.12)",background:"rgba(255,255,255,0.05)",color:"rgba(255,255,255,0.8)",fontSize:13,cursor:"pointer",fontWeight:500};

async function enviarAlerta(toEmail,toName,subject,message){
  if(!EMAILJS_SERVICE_ID.startsWith("service_"))return false;
  try{const r=await fetch("https://api.emailjs.com/api/v1.0/email/send",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({service_id:EMAILJS_SERVICE_ID,template_id:EMAILJS_TEMPLATE_ID,user_id:EMAILJS_PUBLIC_KEY,template_params:{to_email:toEmail,to_name:toName,subject,message,nombre:toName,mensaje:message}})});return r.ok;}catch{return false;}
}

function Badge({st}){return <span style={{fontSize:11,fontWeight:700,padding:"3px 9px",borderRadius:20,color:SC[st],background:SB[st]}}>{SL[st]}</span>;}
function DaysChip({d}){const v=daysUntil(d);if(v===null)return <span style={{color:"rgba(255,255,255,0.3)",fontSize:12}}>—</span>;const st=dateStatus(d);const t=v<0?`Venció hace ${Math.abs(v)}d`:v===0?"Vence hoy":`${v}d restantes`;return <span style={{fontSize:11,fontWeight:700,color:SC[st]}}>{t}</span>;}

function Modal({open,onClose,title,children}){
  if(!open)return null;
  return(<div onClick={e=>e.target===e.currentTarget&&onClose()} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.72)",zIndex:900,display:"flex",alignItems:"center",justifyContent:"center",padding:"1rem"}}>
    <div style={{background:"rgb(28,31,40)",borderRadius:16,padding:"1.75rem",width:"min(580px,96vw)",maxHeight:"90vh",overflowY:"auto",boxShadow:"0 24px 64px rgba(0,0,0,0.6)"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"1.25rem"}}>
        <div style={{fontSize:16,fontWeight:700,color:"#fff"}}>{title}</div>
        <button onClick={onClose} style={{border:"none",background:"none",cursor:"pointer",fontSize:22,color:"rgba(255,255,255,0.4)",padding:4}}>×</button>
      </div>
      {children}
    </div>
  </div>);
}

function Toast({msg,show}){return <div style={{position:"fixed",bottom:24,right:24,background:"rgb(28,31,40)",border:"1px solid rgba(255,255,255,0.12)",borderRadius:12,padding:"12px 18px",fontSize:13,color:"#fff",boxShadow:"0 8px 32px rgba(0,0,0,0.4)",transition:"all 0.3s",opacity:show?1:0,transform:show?"translateY(0)":"translateY(10px)",pointerEvents:"none",zIndex:999,maxWidth:320}}>{msg}</div>;}

function Confirm({open,msg,onOk,onCancel}){
  if(!open)return null;
  return(<div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:950,display:"flex",alignItems:"center",justifyContent:"center"}}>
    <div style={{background:"rgb(28,31,40)",borderRadius:14,padding:"1.5rem",width:"min(360px,90vw)",textAlign:"center",boxShadow:"0 16px 48px rgba(0,0,0,0.5)"}}>
      <div style={{fontSize:14,color:"rgba(255,255,255,0.8)",marginBottom:"1.25rem"}}>{msg}</div>
      <div style={{display:"flex",gap:8,justifyContent:"center"}}>
        <button onClick={onCancel} style={{...btn,padding:"8px 20px"}}>Cancelar</button>
        <button onClick={onOk} style={{...btn,background:"rgba(220,38,38,0.2)",color:"#F87171",border:"1px solid rgba(220,38,38,0.3)",padding:"8px 20px"}}>Eliminar</button>
      </div>
    </div>
  </div>);
}

function StatCards({data}){
  return(<div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:"1.25rem"}}>
    {data.map(s=><div key={s.l} style={{flex:"1 1 100px",background:"rgb(22,25,30)",borderRadius:12,padding:"12px 16px",border:`1px solid ${s.c}22`}}>
      <div style={{fontSize:24,fontWeight:800,color:s.c}}>{s.v}</div>
      <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginTop:2}}>{s.l}</div>
    </div>)}
  </div>);
}

function FormGrid({fields,form,setForm,extras}){
  return(<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.875rem"}}>
    {fields.map(([k,label,ph,type])=>(
      <div key={k} style={k==="obs"?{gridColumn:"1/-1"}:{}}>
        <label style={lbl}>{label}</label>
        {type==="select"?
          <select value={form[k]||""} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))} style={{...inp,cursor:"pointer"}}>
            {ph.map(o=><option key={o}>{o}</option>)}
          </select>:
        type==="textarea"?
          <textarea value={form[k]||""} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))} rows={2} style={{...inp,resize:"vertical"}}/>:
          <input type={type||"text"} value={form[k]||""} onChange={e=>setForm(p=>({...p,[k]:e.target.value}))} placeholder={ph} style={inp}/>
        }
      </div>
    ))}
    {extras}
  </div>);
}

// ── LICENCIAS ─────────────────────────────────────────────────────────────────
function LicenciasModule({showToast}){
  const [items,setItems]=useState([]);
  const [modal,setModal]=useState(false);
  const [edit,setEdit]=useState(null);
  const [confirm,setConfirm]=useState(null);
  const [search,setSearch]=useState("");
  const empty={conductor:"",rut:"",tipo:"Clase B",emision:"",vencimiento:"",responsable:"",email_resp:"",obs:""};
  const [form,setForm]=useState(empty);

  useEffect(()=>{try{const v=localStorage.getItem("flota_lic_v1");if(v)setItems(JSON.parse(v));}catch{}},[]);
  useEffect(()=>{localStorage.setItem("flota_lic_v1",JSON.stringify(items));},[items]);

  const save=async()=>{
    if(!form.conductor.trim())return;
    const isNew=!edit;
    if(isNew)setItems(p=>[...p,{...form,id:Date.now()}]);
    else setItems(p=>p.map(it=>it.id===edit?{...form,id:edit}:it));
    setModal(false);
    const st=dateStatus(form.vencimiento);
    if(form.email_resp&&(st==="proximo"||st==="vencido")){
      const d=daysUntil(form.vencimiento);
      const ok=await enviarAlerta(form.email_resp,form.responsable,st==="vencido"?"⚠️ Licencia vencida":"🔔 Licencia próxima a vencer",`Hola ${form.responsable},\n\nLa licencia ${form.tipo} de ${form.conductor} ${d<0?`venció hace ${Math.abs(d)} días`:`vence en ${d} días`}.\n\nPor favor gestiona la renovación.\n\n──────────────\nServiall · Control de Flota`);
      showToast(ok?"📧 Alerta enviada al responsable":"⚠️ Guardado, pero no se pudo enviar alerta");
    } else showToast(isNew?"✅ Licencia agregada":"✅ Licencia actualizada");
  };

  const filtered=useMemo(()=>{const q=search.toLowerCase();return items.filter(it=>!q||it.conductor.toLowerCase().includes(q)||(it.rut||"").includes(q)||(it.responsable||"").toLowerCase().includes(q));},[items,search]);
  const stats=[{l:"Total",v:items.length,c:"#60A5FA"},{l:"Vigentes",v:items.filter(it=>dateStatus(it.vencimiento)==="vigente").length,c:"#16A34A"},{l:"Por vencer",v:items.filter(it=>dateStatus(it.vencimiento)==="proximo").length,c:"#D97706"},{l:"Vencidas",v:items.filter(it=>dateStatus(it.vencimiento)==="vencido").length,c:"#DC2626"}];

  return(<div>
    <StatCards data={stats}/>
    <div style={{display:"flex",gap:8,marginBottom:"1rem",flexWrap:"wrap"}}>
      <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar conductor, RUT..." style={{...inp,flex:"1 1 200px",maxWidth:300}}/>
      <button onClick={()=>{setEdit(null);setForm(empty);setModal(true);}} style={{...btn,background:"#2563EB",color:"#fff",border:"none",marginLeft:"auto"}}>+ Agregar licencia</button>
    </div>
    <div style={{overflowX:"auto",borderRadius:12,border:"1px solid rgba(255,255,255,0.07)"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
        <thead><tr style={{background:"rgb(18,20,26)"}}>
          {["Conductor","RUT","Tipo","Emisión","Vencimiento","Días","Estado","Responsable",""].map(h=><th key={h} style={{padding:"10px 12px",textAlign:"left",fontSize:11,fontWeight:700,color:"rgba(255,255,255,0.4)",whiteSpace:"nowrap"}}>{h}</th>)}
        </tr></thead>
        <tbody>
          {filtered.length===0&&<tr><td colSpan={9} style={{padding:"3rem",textAlign:"center",color:"rgba(255,255,255,0.25)",fontSize:13}}>No hay licencias registradas</td></tr>}
          {filtered.map(it=><tr key={it.id} style={{borderTop:"1px solid rgba(255,255,255,0.05)"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.02)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
            <td style={{padding:"10px 12px",fontWeight:600,color:"#fff"}}>{it.conductor}</td>
            <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.45)",fontFamily:"monospace",fontSize:12}}>{it.rut||"—"}</td>
            <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.7)"}}>{it.tipo}</td>
            <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.4)",fontSize:12}}>{it.emision||"—"}</td>
            <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.7)",fontSize:12}}>{it.vencimiento||"—"}</td>
            <td style={{padding:"10px 12px"}}><DaysChip d={it.vencimiento}/></td>
            <td style={{padding:"10px 12px"}}><Badge st={dateStatus(it.vencimiento)}/></td>
            <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.45)",fontSize:12}}>{it.responsable||"—"}</td>
            <td style={{padding:"10px 12px"}}><div style={{display:"flex",gap:4}}>
              <button onClick={()=>{setEdit(it.id);setForm({...it});setModal(true);}} style={{...btn,padding:"4px 10px",fontSize:12}}>✏️</button>
              <button onClick={()=>setConfirm(it.id)} style={{...btn,padding:"4px 10px",fontSize:12,color:"#F87171"}}>✕</button>
            </div></td>
          </tr>)}
        </tbody>
      </table>
    </div>
    <Modal open={modal} onClose={()=>setModal(false)} title={edit?"Editar licencia":"Nueva licencia"}>
      <FormGrid form={form} setForm={setForm} fields={[["conductor","Conductor *","Nombre completo"],["rut","RUT","12.345.678-9"],["tipo","Tipo de licencia",TIPO_LIC,"select"],["_sp","","","_blank"],["emision","Fecha de emisión","","date"],["vencimiento","Fecha de vencimiento","","date"],["responsable","Responsable","Nombre responsable"],["email_resp","Email responsable","correo@empresa.cl"],["obs","Observaciones","...","textarea"]]}/>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end",marginTop:"1.25rem",borderTop:"1px solid rgba(255,255,255,0.08)",paddingTop:"1rem"}}>
        <button onClick={()=>setModal(false)} style={btn}>Cancelar</button>
        <button onClick={save} style={{...btn,background:"#2563EB",color:"#fff",border:"none",opacity:form.conductor.trim()?1:0.5}}>{edit?"Guardar cambios":"Agregar"}</button>
      </div>
    </Modal>
    <Confirm open={!!confirm} msg="¿Eliminar esta licencia?" onOk={()=>{setItems(p=>p.filter(it=>it.id!==confirm));setConfirm(null);showToast("🗑 Licencia eliminada");}} onCancel={()=>setConfirm(null)}/>
  </div>);
}

// ── EXÁMENES ──────────────────────────────────────────────────────────────────
function ExamenesModule({showToast}){
  const [items,setItems]=useState([]);
  const [modal,setModal]=useState(false);
  const [edit,setEdit]=useState(null);
  const [confirm,setConfirm]=useState(null);
  const [search,setSearch]=useState("");
  const empty={conductor:"",tipo:"Psicosensotécnico",fecha_realizacion:"",vencimiento:"",responsable:"",email_resp:"",resultado:"",obs:""};
  const [form,setForm]=useState(empty);

  useEffect(()=>{try{const v=localStorage.getItem("flota_exam_v1");if(v)setItems(JSON.parse(v));}catch{}},[]);
  useEffect(()=>{localStorage.setItem("flota_exam_v1",JSON.stringify(items));},[items]);

  const save=async()=>{
    if(!form.conductor.trim())return;
    const isNew=!edit;
    if(isNew)setItems(p=>[...p,{...form,id:Date.now()}]);
    else setItems(p=>p.map(it=>it.id===edit?{...form,id:edit}:it));
    setModal(false);
    const st=dateStatus(form.vencimiento);
    if(form.email_resp&&(st==="proximo"||st==="vencido")){
      const d=daysUntil(form.vencimiento);
      const ok=await enviarAlerta(form.email_resp,form.responsable,st==="vencido"?"⚠️ Examen vencido":"🔔 Examen próximo a vencer",`Hola ${form.responsable},\n\nEl examen ${form.tipo} de ${form.conductor} ${d<0?`venció hace ${Math.abs(d)} días`:`vence en ${d} días`}.\n\nPor favor coordina la renovación.\n\n──────────────\nServiall · Control de Flota`);
      showToast(ok?"📧 Alerta enviada":"⚠️ Guardado, no se pudo enviar alerta");
    } else showToast(isNew?"✅ Examen agregado":"✅ Examen actualizado");
  };

  const filtered=useMemo(()=>{const q=search.toLowerCase();return items.filter(it=>!q||it.conductor.toLowerCase().includes(q)||it.tipo.toLowerCase().includes(q)||(it.responsable||"").toLowerCase().includes(q));},[items,search]);
  const stats=[{l:"Total",v:items.length,c:"#60A5FA"},{l:"Vigentes",v:items.filter(it=>dateStatus(it.vencimiento)==="vigente").length,c:"#16A34A"},{l:"Por vencer",v:items.filter(it=>dateStatus(it.vencimiento)==="proximo").length,c:"#D97706"},{l:"Vencidos",v:items.filter(it=>dateStatus(it.vencimiento)==="vencido").length,c:"#DC2626"}];

  return(<div>
    <StatCards data={stats}/>
    <div style={{display:"flex",gap:8,marginBottom:"1rem",flexWrap:"wrap"}}>
      <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar conductor, tipo..." style={{...inp,flex:"1 1 200px",maxWidth:300}}/>
      <button onClick={()=>{setEdit(null);setForm(empty);setModal(true);}} style={{...btn,background:"#0D9488",color:"#fff",border:"none",marginLeft:"auto"}}>+ Agregar examen</button>
    </div>
    <div style={{overflowX:"auto",borderRadius:12,border:"1px solid rgba(255,255,255,0.07)"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
        <thead><tr style={{background:"rgb(18,20,26)"}}>
          {["Conductor","Tipo","Realización","Vencimiento","Días","Estado","Resultado","Responsable",""].map(h=><th key={h} style={{padding:"10px 12px",textAlign:"left",fontSize:11,fontWeight:700,color:"rgba(255,255,255,0.4)",whiteSpace:"nowrap"}}>{h}</th>)}
        </tr></thead>
        <tbody>
          {filtered.length===0&&<tr><td colSpan={9} style={{padding:"3rem",textAlign:"center",color:"rgba(255,255,255,0.25)",fontSize:13}}>No hay exámenes registrados</td></tr>}
          {filtered.map(it=><tr key={it.id} style={{borderTop:"1px solid rgba(255,255,255,0.05)"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.02)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
            <td style={{padding:"10px 12px",fontWeight:600,color:"#fff"}}>{it.conductor}</td>
            <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.7)"}}>{it.tipo}</td>
            <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.4)",fontSize:12}}>{it.fecha_realizacion||"—"}</td>
            <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.7)",fontSize:12}}>{it.vencimiento||"—"}</td>
            <td style={{padding:"10px 12px"}}><DaysChip d={it.vencimiento}/></td>
            <td style={{padding:"10px 12px"}}><Badge st={dateStatus(it.vencimiento)}/></td>
            <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.45)",fontSize:12}}>{it.resultado||"—"}</td>
            <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.45)",fontSize:12}}>{it.responsable||"—"}</td>
            <td style={{padding:"10px 12px"}}><div style={{display:"flex",gap:4}}>
              <button onClick={()=>{setEdit(it.id);setForm({...it});setModal(true);}} style={{...btn,padding:"4px 10px",fontSize:12}}>✏️</button>
              <button onClick={()=>setConfirm(it.id)} style={{...btn,padding:"4px 10px",fontSize:12,color:"#F87171"}}>✕</button>
            </div></td>
          </tr>)}
        </tbody>
      </table>
    </div>
    <Modal open={modal} onClose={()=>setModal(false)} title={edit?"Editar examen":"Nuevo examen"}>
      <FormGrid form={form} setForm={setForm} fields={[["conductor","Conductor *","Nombre completo"],["tipo","Tipo de examen",TIPO_EXAM,"select"],["fecha_realizacion","Fecha de realización","","date"],["vencimiento","Fecha de vencimiento","","date"],["responsable","Responsable","Nombre responsable"],["email_resp","Email responsable","correo@empresa.cl"],["resultado","Resultado","Apto / No apto"],["_sp2","","","_blank"],["obs","Observaciones","...","textarea"]]}/>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end",marginTop:"1.25rem",borderTop:"1px solid rgba(255,255,255,0.08)",paddingTop:"1rem"}}>
        <button onClick={()=>setModal(false)} style={btn}>Cancelar</button>
        <button onClick={save} style={{...btn,background:"#0D9488",color:"#fff",border:"none",opacity:form.conductor.trim()?1:0.5}}>{edit?"Guardar cambios":"Agregar"}</button>
      </div>
    </Modal>
    <Confirm open={!!confirm} msg="¿Eliminar este examen?" onOk={()=>{setItems(p=>p.filter(it=>it.id!==confirm));setConfirm(null);showToast("🗑 Examen eliminado");}} onCancel={()=>setConfirm(null)}/>
  </div>);
}

// ── CAMIONETAS ────────────────────────────────────────────────────────────────
function CamionetasModule({showToast}){
  const [items,setItems]=useState([]);
  const [modal,setModal]=useState(false);
  const [edit,setEdit]=useState(null);
  const [confirm,setConfirm]=useState(null);
  const [search,setSearch]=useState("");
  const empty={patente:"",marca:"",modelo:"",anio:"",km_actual:"0",km_prox_mantencion:"0",km_alerta:"500",ultima_mantencion:"",responsable:"",email_resp:"",obs:""};
  const [form,setForm]=useState(empty);

  useEffect(()=>{try{const v=localStorage.getItem("flota_cam_v1");if(v)setItems(JSON.parse(v));}catch{}},[]);
  useEffect(()=>{localStorage.setItem("flota_cam_v1",JSON.stringify(items));},[items]);

  const toItem=(f,id)=>({...f,id,km_actual:parseInt(f.km_actual)||0,km_prox_mantencion:parseInt(f.km_prox_mantencion)||0,km_alerta:parseInt(f.km_alerta)||500});

  const save=async()=>{
    if(!form.patente.trim())return;
    const isNew=!edit;
    const item=toItem(form,edit||Date.now());
    if(isNew)setItems(p=>[...p,item]);
    else setItems(p=>p.map(it=>it.id===edit?item:it));
    setModal(false);
    const st=kmStatus(item);
    if(form.email_resp&&(st==="proximo"||st==="vencido")){
      const km=(item.km_prox_mantencion||0)-(item.km_actual||0);
      const ok=await enviarAlerta(form.email_resp,form.responsable,st==="vencido"?"⚠️ Mantención vencida":"🔔 Mantención próxima",`Hola ${form.responsable},\n\nEl vehículo ${form.patente} (${form.marca} ${form.modelo}) ${km<=0?`superó el km de mantención en ${Math.abs(km)} km`:`está a ${km} km de mantención`}.\n\nPor favor coordina el servicio técnico.\n\n──────────────\nServiall · Control de Flota`);
      showToast(ok?"📧 Alerta enviada":"⚠️ Guardado, no se pudo enviar alerta");
    } else showToast(isNew?"✅ Vehículo agregado":"✅ Vehículo actualizado");
  };

  const updateKm=(id,val)=>{
    setItems(p=>p.map(it=>{
      if(it.id!==id)return it;
      const prev=kmStatus(it);
      const updated={...it,km_actual:parseInt(val)||0};
      const next=kmStatus(updated);
      if(it.email_resp&&next!==prev&&(next==="proximo"||next==="vencido")){
        const km=(updated.km_prox_mantencion||0)-(updated.km_actual||0);
        enviarAlerta(it.email_resp,it.responsable,next==="vencido"?"⚠️ Mantención vencida":"🔔 Mantención próxima",`Hola ${it.responsable},\n\nEl vehículo ${it.patente} ${km<=0?`superó el km de mantención en ${Math.abs(km)} km`:`está a ${km} km de mantención`}.\n\n──────────────\nServiall · Control de Flota`);
        showToast("📧 Alerta de km enviada automáticamente");
      }
      return updated;
    }));
  };

  const filtered=useMemo(()=>{const q=search.toLowerCase();return items.filter(it=>!q||it.patente.toLowerCase().includes(q)||(it.marca||"").toLowerCase().includes(q)||(it.modelo||"").toLowerCase().includes(q)||(it.responsable||"").toLowerCase().includes(q));},[items,search]);
  const stats=[{l:"Total",v:items.length,c:"#60A5FA"},{l:"Al día",v:items.filter(it=>kmStatus(it)==="vigente").length,c:"#16A34A"},{l:"Por mantener",v:items.filter(it=>kmStatus(it)==="proximo").length,c:"#D97706"},{l:"Vencidas",v:items.filter(it=>kmStatus(it)==="vencido").length,c:"#DC2626"}];

  return(<div>
    <StatCards data={stats}/>
    <div style={{display:"flex",gap:8,marginBottom:"1rem",flexWrap:"wrap"}}>
      <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar patente, marca, modelo..." style={{...inp,flex:"1 1 200px",maxWidth:300}}/>
      <button onClick={()=>{setEdit(null);setForm(empty);setModal(true);}} style={{...btn,background:"#7C3AED",color:"#fff",border:"none",marginLeft:"auto"}}>+ Agregar vehículo</button>
    </div>
    <div style={{overflowX:"auto",borderRadius:12,border:"1px solid rgba(255,255,255,0.07)"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
        <thead><tr style={{background:"rgb(18,20,26)"}}>
          {["Patente","Vehículo","Km actual","Próx. mantención","Km restantes","Estado","Últ. mantención","Responsable",""].map(h=><th key={h} style={{padding:"10px 12px",textAlign:"left",fontSize:11,fontWeight:700,color:"rgba(255,255,255,0.4)",whiteSpace:"nowrap"}}>{h}</th>)}
        </tr></thead>
        <tbody>
          {filtered.length===0&&<tr><td colSpan={9} style={{padding:"3rem",textAlign:"center",color:"rgba(255,255,255,0.25)",fontSize:13}}>No hay vehículos registrados</td></tr>}
          {filtered.map(it=>{const st=kmStatus(it);const km=(it.km_prox_mantencion||0)-(it.km_actual||0);return(
            <tr key={it.id} style={{borderTop:"1px solid rgba(255,255,255,0.05)"}} onMouseEnter={e=>e.currentTarget.style.background="rgba(255,255,255,0.02)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
              <td style={{padding:"10px 12px",fontWeight:700,color:"#fff",fontFamily:"monospace"}}>{it.patente}</td>
              <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.7)"}}>{it.marca} {it.modelo}{it.anio?` (${it.anio})`:""}</td>
              <td style={{padding:"10px 12px"}}>
                <input type="number" value={it.km_actual||0} onChange={e=>updateKm(it.id,e.target.value)} style={{...inp,width:90,padding:"4px 8px",fontSize:12,textAlign:"right"}}/>
              </td>
              <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.55)",fontSize:12,fontFamily:"monospace"}}>{(it.km_prox_mantencion||0).toLocaleString()} km</td>
              <td style={{padding:"10px 12px"}}><span style={{fontSize:12,fontWeight:700,color:SC[st]}}>{km<=0?`−${Math.abs(km).toLocaleString()} km`:`${km.toLocaleString()} km`}</span></td>
              <td style={{padding:"10px 12px"}}><Badge st={st}/></td>
              <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.4)",fontSize:12}}>{it.ultima_mantencion||"—"}</td>
              <td style={{padding:"10px 12px",color:"rgba(255,255,255,0.45)",fontSize:12}}>{it.responsable||"—"}</td>
              <td style={{padding:"10px 12px"}}><div style={{display:"flex",gap:4}}>
                <button onClick={()=>{setEdit(it.id);setForm({...it,km_actual:String(it.km_actual),km_prox_mantencion:String(it.km_prox_mantencion),km_alerta:String(it.km_alerta)});setModal(true);}} style={{...btn,padding:"4px 10px",fontSize:12}}>✏️</button>
                <button onClick={()=>setConfirm(it.id)} style={{...btn,padding:"4px 10px",fontSize:12,color:"#F87171"}}>✕</button>
              </div></td>
            </tr>
          );})}
        </tbody>
      </table>
    </div>
    <Modal open={modal} onClose={()=>setModal(false)} title={edit?"Editar vehículo":"Nuevo vehículo"}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0.875rem"}}>
        {[["patente","Patente *","ABCD12"],["marca","Marca","Toyota"],["modelo","Modelo","Hilux"],["anio","Año","2022"],["responsable","Responsable","Nombre responsable"],["email_resp","Email responsable","correo@empresa.cl"]].map(([k,l,p])=>(
          <div key={k}><label style={lbl}>{l}</label><input value={form[k]||""} onChange={e=>setForm(pr=>({...pr,[k]:e.target.value}))} placeholder={p} style={inp}/></div>
        ))}
        {[["km_actual","Km actual"],["km_prox_mantencion","Km próxima mantención"],["km_alerta","Alertar cuando queden (km)"]].map(([k,l])=>(
          <div key={k}><label style={lbl}>{l}</label><input type="number" value={form[k]||"0"} onChange={e=>setForm(pr=>({...pr,[k]:e.target.value}))} style={inp}/></div>
        ))}
        <div><label style={lbl}>Fecha última mantención</label><input type="date" value={form.ultima_mantencion||""} onChange={e=>setForm(pr=>({...pr,ultima_mantencion:e.target.value}))} style={inp}/></div>
        <div style={{gridColumn:"1/-1"}}><label style={lbl}>Observaciones</label><textarea value={form.obs||""} onChange={e=>setForm(pr=>({...pr,obs:e.target.value}))} rows={2} style={{...inp,resize:"vertical"}}/></div>
      </div>
      <div style={{display:"flex",gap:8,justifyContent:"flex-end",marginTop:"1.25rem",borderTop:"1px solid rgba(255,255,255,0.08)",paddingTop:"1rem"}}>
        <button onClick={()=>setModal(false)} style={btn}>Cancelar</button>
        <button onClick={save} style={{...btn,background:"#7C3AED",color:"#fff",border:"none",opacity:form.patente.trim()?1:0.5}}>{edit?"Guardar cambios":"Agregar"}</button>
      </div>
    </Modal>
    <Confirm open={!!confirm} msg="¿Eliminar este vehículo?" onOk={()=>{setItems(p=>p.filter(it=>it.id!==confirm));setConfirm(null);showToast("🗑 Vehículo eliminado");}} onCancel={()=>setConfirm(null)}/>
  </div>);
}

// ── APP ───────────────────────────────────────────────────────────────────────
export default function App(){
  const [tab,setTab]=useState("licencias");
  const [toast,setToast]=useState({show:false,msg:""});
  const showToast=(msg)=>{setToast({show:true,msg});setTimeout(()=>setToast({show:false,msg:""}),3500);};
  const TABS=[{id:"licencias",label:"🪪 Licencias de conducir",c:"#2563EB"},{id:"examenes",label:"🩺 Exámenes",c:"#0D9488"},{id:"camionetas",label:"🚗 Camionetas",c:"#7C3AED"}];
  return(
    <div style={{minHeight:"100vh",background:"rgb(15,17,22)",fontFamily:"'Segoe UI',system-ui,sans-serif",color:"#fff",position:"relative",overflow:"hidden"}}>
      <img src="data:image/png;base64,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RQAAvHeEJwAAQwhPAACGEJ4AAAwhPAEAGEJ4AgAwhPAEAGAI4QkAwBDCEwCAIYQnAABDCE8AAIYQngAADCE8AQAYQngCADCE8AQAYAjhCQDAEMITAIAhhCcAAEMITwAAhhCeAAAMITwBABhCeAIAMITwBABgCOEJAMAQwhMAgCGEJwAAQwhPAACGEJ4AAAwhPAEAGEJ4AgAwhPAEAGAI4QkAwBDCEwCAIYQnAABDCE8AAIYQngAADCE8AQAYQngCADCE8AQAYAjhCQDAEMITAIAhhCcAAEMITwAAhhCeAAAMITwBABhCeAIAMITwBABgCOEJAMAQwhMAgCGEJwAAQwhPAACGEJ4AAAwhPAEAGEJ4AgAwhPAEAGAI4QkAwBDCEwCAIYQnAABDCE8AAIYQngAADCE8AQAYQngCADCE8AQAYAjhCQDAEMITAIAhhCcAAEMITwAAhhCeAAAMITwBABhCeAIAMITwBABgCOEJAMAQwhMAgCGEJwAAQwhPAACGEJ4AAAwhPAEAGEJ4AgAwhPAEAGAI4QkAwBDCEwCAIYQnAABDCE8AAIYQngAADCE8AQAYQngCADCE8AQAYAjhCQDAEMITAIAhhCcAAEMITwAAhhCeAAAMITwBABhCeAIAMITwBABgCOEJAMAQwhMAgCGEJwAAQwhPAACGEJ4AAAwhPAEAGEJ4AgAwhPAEAGAI4QkAwBDCEwCAIYQnAABDCE8AAIYQngAADCE8AQAYQngCADCE8AQAYAjhCQDAEMITAIAhhCcAAEMITwAAhhCeAAAMITwBABhCeAIAMITwBABgCOEJAMAQwhMAgCGEJwAAQwhPAACGEJ4AAAwhPAEAGEJ4AgAwhPAEAGAI4QkAwBDCEwCAIYQnAABDCE8AAIYQngAADCE8AQAYQngCADCE8AQAYAjhCQDAEMITAIAhhCcAAEMITwAAhhCeAAAMITwBABhCeAIAMITwBABgCOEJAMAQwhMAgCGEJwAAQwhPAACGEJ4AAAwhPAEAGEJ4AgAwhPAEAGAI4QkAwBDCEwCAIYQnAABDCE8AAIYQngAADCE8AQAYQngCADCE8AQAYAjhCQDAEMITAIAhhCcAAEMITwAAhhCeAAAMITwBABhCeAIAMITwBABgCOEJAMAQwhMAgCGEJwAAQwhPAACGEJ4AAAwhPAEAGEJ4AgAwhPAEAGAI4QkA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" alt="" style={{position:"fixed",bottom:"-80px",right:"-80px",width:"45vw",maxWidth:480,opacity:0.04,pointerEvents:"none",zIndex:0}}/>
      <header style={{background:"rgb(18,20,26)",borderBottom:"1px solid rgba(255,255,255,0.07)",padding:"0 1.5rem",height:60,display:"flex",alignItems:"center",gap:14,position:"sticky",top:0,zIndex:100}}>
        <div style={{background:"#CC0000",borderRadius:8,padding:"5px 10px",flexShrink:0}}>
          <img src="data:image/png;base64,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" alt="Serviall" style={{height:24,objectFit:"contain"}}/>
        </div>
        <div style={{fontSize:15,fontWeight:700,color:"#fff"}}>Control de Flota</div>
        <div style={{fontSize:12,color:"rgba(255,255,255,0.3)",borderLeft:"1px solid rgba(255,255,255,0.1)",paddingLeft:12,marginLeft:2}}>Serviall RT</div>
      </header>
      <div style={{background:"rgb(18,20,26)",borderBottom:"1px solid rgba(255,255,255,0.07)",padding:"0 1.5rem",display:"flex",gap:2,overflowX:"auto"}}>
        {TABS.map(t=><button key={t.id} onClick={()=>setTab(t.id)} style={{padding:"14px 20px",border:"none",background:"transparent",cursor:"pointer",fontSize:13,fontWeight:tab===t.id?700:400,color:tab===t.id?t.c:"rgba(255,255,255,0.4)",borderBottom:tab===t.id?`2px solid ${t.c}`:"2px solid transparent",transition:"all 0.2s",whiteSpace:"nowrap"}}>{t.label}</button>)}
      </div>
      <main style={{padding:"1.5rem",maxWidth:1200,margin:"0 auto",position:"relative",zIndex:1}}>
        {tab==="licencias"&&<LicenciasModule showToast={showToast}/>}
        {tab==="examenes"&&<ExamenesModule showToast={showToast}/>}
        {tab==="camionetas"&&<CamionetasModule showToast={showToast}/>}
      </main>
      <Toast msg={toast.msg} show={toast.show}/>
    </div>
  );
}
