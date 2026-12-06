const $=s=>document.querySelector(s);
const messages=$('#messages'),promptInput=$('#prompt'),form=$('#chatForm'),send=$('#send'),clear=$('#clear'),fileInput=$('#files'),preview=$('#attachments');
let history=[],files=[];
function addMessage(role,content){const el=document.createElement('div');el.className=`message ${role}`;el.textContent=content;messages.appendChild(el);messages.scrollTop=messages.scrollHeight;return el;}
function render(){preview.replaceChildren();files.forEach((f,i)=>{const chip=document.createElement('div');chip.className='file-chip';if(/\.(png|jpe?g)$/i.test(f.name)){const img=document.createElement('img');const url=URL.createObjectURL(f);img.onload=img.onerror=()=>URL.revokeObjectURL(url);img.src=url;img.alt='';chip.append(img);}const text=document.createElement('span');text.textContent=`${f.name} (${Math.ceil(f.size/1024)} KB)`;const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.disabled=send.disabled;remove.onclick=()=>{files.splice(i,1);render();};chip.append(text,remove);preview.append(chip);});}
function select(items){if(send.disabled)return;for(const f of items){if(/\.(csproj|sln)$/i.test(f.name)){alert("این فرمت پشتیبانی نمی‌شود.");continue;}if(files.length>=5||f.size>10*1024*1024){alert('حداکثر ۵ فایل، هر فایل ۱۰ مگابایت.');break;}files.push(f);}render();}
fileInput.onchange=()=>{select(fileInput.files);fileInput.value='';};
const container=$('.container');
let dragDepth=0;
const isFiles=e=>Array.from(e.dataTransfer?.types||[]).includes('Files');
window.addEventListener('dragenter',e=>{if(!isFiles(e))return;e.preventDefault();dragDepth++;container.classList.add('dragging');});
window.addEventListener('dragover',e=>{if(!isFiles(e))return;e.preventDefault();e.dataTransfer.dropEffect=send.disabled?'none':'copy';});
window.addEventListener('dragleave',e=>{if(!isFiles(e))return;if(--dragDepth<=0){dragDepth=0;container.classList.remove('dragging');}});
window.addEventListener('drop',e=>{if(!isFiles(e))return;e.preventDefault();dragDepth=0;container.classList.remove('dragging');select(e.dataTransfer.files);});
clear.onclick=()=>{history=[];files=[];render();messages.replaceChildren();};
async function json(response){const data=await response.json();if(!response.ok)throw Error(data.error||'Request failed');return data;}
form.addEventListener('submit',async e=>{e.preventDefault();const prompt=promptInput.value.trim();if((!prompt&&!files.length)||send.disabled)return;const selected=[...files];send.disabled=clear.disabled=fileInput.disabled=true;render();const user=addMessage('user',[prompt||'فایل‌ها را بررسی کن.',...selected.map(f=>'📎 '+f.name)].join('\n'));const loading=addMessage('assistant','در حال پردازش...');let pushed=false;
try{let images=[];let content=prompt||'فایل‌ها را بررسی کن.';if(selected.length){const body=new FormData();selected.forEach(f=>body.append('files',f));const data=await json(await fetch('/api/attachments',{method:'POST',body}));for(const a of data.attachments){if(a.image){images.push({type:'image_url',image_url:{url:a.image}});continue;}content+='\n\n'+JSON.stringify({attachment:a.name,text:a.text,filesRead:a.count,skipped:a.skipped});user.textContent+=`\n${a.name}: ${a.count} فایل خوانده شد${a.skipped?'، بخشی از محتوا خوانده نشد':''}`;}}
history.push({role:'user',content:images.length?[{type:'text',text:content},...images]:content});pushed=true;const data=await json(await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:history})}));renderAnswer(loading,data.content,data.model);history.push({role:'assistant',content:data.content});promptInput.value='';files=[];
}catch(err){if(pushed)history.pop();loading.textContent='خطا: '+err.message;}finally{send.disabled=clear.disabled=fileInput.disabled=false;render();promptInput.focus();messages.scrollTop=messages.scrollHeight;}});


function copyButton(text, label) {
 const button=document.createElement('button');
 button.type='button'; button.className='copy-button'; button.textContent=label;
 button.addEventListener('click',async()=>{
  try { await navigator.clipboard.writeText(text); button.textContent='✓ کپی شد'; }
  catch { button.textContent='کپی ناموفق'; }
  setTimeout(()=>{button.textContent=label;},1800);
 });
 return button;
}
function renderAnswer(el, raw, model) {
 el.replaceChildren(); el.classList.add('formatted-answer');
 const header=document.createElement('div'); header.className='answer-header';
 const name=document.createElement('span'); name.textContent=model||'DeepSeek';
 header.append(name,copyButton(raw,'کپی پاسخ'));
 const content=document.createElement('div'); content.className='markdown-body';
 if(window.marked && window.DOMPurify) {
  const html=marked.parse(raw,{gfm:true,breaks:false});
  content.innerHTML=DOMPurify.sanitize(html,{ALLOWED_TAGS:['p','br','hr','h1','h2','h3','h4','h5','h6','strong','em','del','blockquote','ul','ol','li','pre','code','table','thead','tbody','tr','th','td','a','span'],ALLOWED_ATTR:['href','title','class','start'],ALLOW_DATA_ATTR:false,ALLOW_ARIA_ATTR:false});
  for(const a of content.querySelectorAll('a')) { a.target='_blank'; a.rel='noopener noreferrer'; }
  for(const pre of content.querySelectorAll('pre')) {
   const code=pre.querySelector('code'); if(!code)continue;
   const original=code.textContent;
   const lang=[...code.classList].find(c=>c.startsWith('language-'))?.slice(9)||'text';
   const wrapper=document.createElement('div');wrapper.className='code-block';wrapper.dir='ltr';
   const bar=document.createElement('div');bar.className='code-header';
   const title=document.createElement('span');title.textContent=lang;
   bar.append(title,copyButton(original,'کپی کد'));
   pre.replaceWith(wrapper);wrapper.append(bar,pre);
   if(window.hljs && lang!=='text' && hljs.getLanguage(lang)) hljs.highlightElement(code);
  }
  for(const table of content.querySelectorAll('table')) { const wrap=document.createElement('div');wrap.className='table-scroll';table.replaceWith(wrap);wrap.append(table); }
 } else { content.textContent=raw;content.classList.add('plain-fallback'); }
 el.append(header,content);
}
