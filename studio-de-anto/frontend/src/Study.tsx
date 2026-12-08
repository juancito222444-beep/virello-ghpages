import {useEffect,useRef,useState} from 'react'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import './study.css'

function Tutor(){
 const host=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const el=host.current!
  let renderer:T.WebGLRenderer
  try{renderer=new T.WebGLRenderer({alpha:true,antialias:true})}catch{return}
  let closed=false
  const camera=new T.PerspectiveCamera(36,1,.1,30),scene=new T.Scene()
  camera.position.z=5.8
  const light=new T.DirectionalLight(0xffffff,2.4)
  light.position.set(3,4,6)
  scene.add(new T.HemisphereLight(0xffffff,0xc0baff,2),light)
  renderer.setSize(170,170);renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  function dispose(root:T.Object3D){
   root.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();[o.material].flat().forEach(m=>m.dispose())}})
  }
  new GLTFLoader().load('/assets/anto.glb',g=>{
   if(closed){dispose(g.scene);return}
   scene.add(g.scene)
   const turn=(v:number)=>{g.scene.rotation.y=v;renderer.render(scene,camera)}
   turn(.22);el.append(renderer.domElement);el.classList.add('ready')
   el.onpointermove=e=>turn((e.clientX-el.getBoundingClientRect().left)/170*2-1)
   el.onpointerleave=()=>turn(.22)
   el.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn(g.scene.rotation.y+(e.key==='ArrowRight'?.2:-.2))}}
  },undefined,()=>{})
  return ()=>{closed=true;el.onpointermove=el.onpointerleave=el.onkeydown=null;dispose(scene);renderer.dispose();renderer.domElement.remove();el.classList.remove('ready')}
 },[])
 return <div className="tutor" ref={host} tabIndex={0} aria-label="ANTO en 3D. Gira con el puntero o las flechas laterales."/>
}
type Session={id:string,topic:string,date:string,time:string,end:string,notes:string,done:boolean}
function iso(d:Date){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function shift(date:string,n:number){const d=new Date(date+'T12:00');d.setDate(d.getDate()+n);return iso(d)}
const day=(d:string)=>new Date(d+'T12:00').toLocaleDateString('es-PE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
function guide(s:Session){
 return `Actúa como mi profesor universitario. Repaso de ${s.topic} para el ${day(s.date)}, de ${s.time} a ${s.end}.
${s.notes?'Mis apuntes y dudas: '+s.notes:'Empieza desde los fundamentos.'}
Prioriza los apuntes y archivos que adjunto. Señala los vacíos, distingue tus ejemplos del material y no inventes citas ni páginas.
1. Distribuye los minutos disponibles entre diagnóstico, explicación, práctica y comprobación. Indica qué debo poder hacer al terminar.
2. Define cada concepto y símbolo antes de usarlo. Explica por qué funciona cada paso y de dónde sale cada fórmula, sin saltos. Para humanidades distingue causas, hechos y consecuencias.
3. Desarrolla dos ejemplos completos, uno básico y uno de examen. Comprueba los resultados. Señala tres errores frecuentes y cómo detectarlos.
4. Plantea cinco preguntas de dificultad creciente. Separa el solucionario razonado con criterios de puntaje para que pueda intentar resolverlas primero.
5. Termina con una ficha breve para memorizar y actividades concretas de recuperación activa para el ${day(shift(s.date,1))}, el ${day(shift(s.date,3))} y el ${day(shift(s.date,7))}. Pregúntame qué parte quiero practicar y espera mi respuesta.`
}
function calendar(rows:Session[]){
 const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Anto//Estudio//ES']
 for(const s of rows){
  const at=(v:string)=>(s.date+'T'+v+'00').replace(/[-:]/g,'')
  lines.push('BEGIN:VEVENT','UID:'+s.id+'@anto.local','DTSTAMP:'+stamp,'DTSTART:'+at(s.time),'DTEND:'+at(s.end),'SUMMARY:'+s.topic.replace(/[\\,;]/g,'\\$&'),'END:VEVENT')
 }
 lines.push('END:VCALENDAR','')
 const enc=new TextEncoder()
 const data=lines.map(line=>{let result='',n=0;for(const c of line){const size=enc.encode(c).length;if(n+size>75){result+='\r\n ';n=1}result+=c;n+=size}return result}).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/calendar'}));a.download='Estudio.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
export default function Study({project,review}:{project:string,review:(q:string)=>void}){
 const key='anto.schedule.1.'+project,today=iso(new Date())
 const blank={id:'',date:today,time:'18:00',end:'19:00',topic:'',notes:'',done:false}
 const [rows,setRows]=useState<Session[]|null>(()=>{try{const data=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(data)?data:null}catch{return null}})
 const [form,set]=useState(blank),[error,warn]=useState('')
 if(!rows)return <p>No se pudo leer la agenda. Revisa el almacenamiento de este navegador.</p>
 function save(next:Session[]){
  try{next.sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));localStorage.setItem(key,JSON.stringify(next));setRows(next);warn('');return true}
  catch{warn('No se pudo guardar. Comprueba el espacio del navegador.');return false}
 }
 return <div className="study"><section><div className="mentor"><Tutor/><div><b>ANTO · TUTOR 3D</b><h2>Tu próxima sesión</h2><p>Mueve el puntero sobre ANTO para girarlo.</p></div></div>
 <form onSubmit={e=>{e.preventDefault()
 if(!form.topic.trim()||form.end<=form.time)return warn('Escribe un tema y elige una hora final posterior al inicio.')
 const others=rows.filter(s=>s.id!==form.id)
 if(others.some(s=>s.date===form.date&&s.time<form.end&&s.end>form.time))return warn('Ya tienes una sesión en ese horario.')
 if(save([...others,{...form,topic:form.topic.trim(),id:form.id||crypto.randomUUID()}]))set({...blank,date:form.date})
 }}>
 <label>Curso y tema<input required maxLength={120} placeholder="Mateco 3 · Estabilidad" value={form.topic} onChange={e=>set({...form,topic:e.target.value})}/></label>
 <label>Fecha<input required type="date" max="9998-12-31" value={form.date} onChange={e=>set({...form,date:e.target.value})}/></label>
 <div className="times">{(['time','end'] as const).map(k=><label key={k}>{k==='time'?'Inicio':'Fin'}<input type="time" required value={form[k]} onChange={e=>set({...form,[k]:e.target.value})}/></label>)}</div>
 <label>Apuntes y dudas<textarea rows={3} maxLength={4000} placeholder="¿Qué paso te cuesta más?" value={form.notes} onChange={e=>set({...form,notes:e.target.value})}/></label>
 {error&&<p role="alert">{error}</p>}<button className="button primary">{form.id?'Guardar cambios':'Agendar sesión'}</button>
 {form.id&&<button type="button" className="button secondary" onClick={()=>{set(blank);warn('')}}>Cancelar</button>}</form></section>
 <section><div className="studyline"><h2>Mi agenda</h2><button className="button secondary" disabled={!rows.length} onClick={()=>calendar(rows)}>Exportar .ics</button></div>
 <p>Hora local · {rows.filter(s=>s.done).length} de {rows.length} completadas. Se guarda en este navegador por proyecto. Abre el archivo .ics con Calendario de Mac para importar los horarios.</p>
 {!rows.length&&<h3>Agrega tu primera sesión para preparar el repaso.</h3>}
 {rows.map((s,i)=><div key={s.id}>{rows[i-1]?.date!==s.date&&<h3>{day(s.date)}</h3>}<article>
 <b>{s.time} – {s.end} {s.done?' · Completada':''}</b><h2>{s.topic}</h2>{s.notes&&<p>{s.notes}</p>}
 <details><summary>Ver plan de repaso</summary><p>{guide(s)}</p></details>
 <div className="studyline"><button className="button primary" onClick={()=>review(guide(s))}>Preparar repaso</button>
 <button onClick={()=>save(rows.map(r=>r.id===s.id?{...r,done:!r.done}:r))}>{s.done?'Reabrir':'Completar'}</button>
 <button onClick={()=>{set(s);warn('');document.querySelector<HTMLInputElement>('.study input')?.focus()}}>Editar</button>
 <button onClick={()=>{if(confirm('¿Eliminar esta sesión?')&&save(rows.filter(r=>r.id!==s.id))&&form.id===s.id)set(blank)}}>Eliminar</button></div></article></div>)}
 <p>Preparar repaso abre un borrador en el chat de ANTO. Puedes adjuntar el material antes de pulsar Enviar.</p></section></div>
}
