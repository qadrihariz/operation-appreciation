const profileAvatars={mascot_1:{src:'assets/avatars/CALM.png',label:'Green mascot'},mascot_2:{src:'assets/avatars/HAPPY.png',label:'Blue and purple mascot'},mascot_3:{src:'assets/avatars/GREATFUL.png',label:'Orange mascot'},mascot_4:{src:'assets/avatars/JOY.png',label:'Pink mascot'}};
function mountProfile(){
 const main=document.querySelector('main');
 main.innerHTML=`<div class="profile-view"><section class="profile-pane identity"><a class="profile-back" href="#scrapbook" aria-label="Back to Community stories">←</a><button class="profile-settings" aria-expanded="false">Settings</button><img class="profile-avatar" src="${profileAvatars.mascot_2.src}" alt="Blue and purple mascot"><h1></h1><p class="bio"></p><form hidden><label>Display name<input name="display_name" maxlength="40" required></label><label>About you<textarea name="bio" maxlength="180" rows="2"></textarea></label><fieldset class="avatar-picker"><legend>Choose your avatar</legend><img class="avatar-preview" src="${profileAvatars.mascot_2.src}" alt="Selected blue and purple mascot"><input type="hidden" name="avatar_id" value="mascot_2"><div class="avatar-options" role="group" aria-label="Choose one of four campaign mascots"></div></fieldset><button type="submit">Save changes</button></form><small class="notice" role="status"></small></section><section class="profile-pane"><div class="profile-head"><h2>My Bracelet</h2><small class="count"></small></div><iframe src="bracelet.html" title="Interactive charm bracelet"></iframe><p class="achievement" aria-live="polite"></p></section><section class="profile-pane"><h2>My Task</h2><div class="tasks">Loading progress…</div></section><section class="profile-pane"><h2>Your Little Moments</h2><div class="archive">Loading your notes…</div></section></div>`;
 const root=main.firstElementChild, find=s=>root.querySelector(s),form=find('form'),settings=find('.profile-settings'),notice=find('.notice'),frame=find('iframe');
 const avatarImage=find('.profile-avatar'),avatarPreview=find('.avatar-preview'),avatarOptions=find('.avatar-options');
 const controller=new AbortController(),signal=controller.signal, urls=[];
 const defaultName=member.user_metadata?.username||'Your profile';
 let tasks=[],loaded=false;
 const put=(parent,tag,text)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el};
 async function authorized(path,options={}){
  const session=await currentSession();if(!session)throw Error('Please sign in again.');
  const res=await fetch(projectUrl+path,{...options,headers:{apikey:publicKey,Authorization:'Bearer '+session.access_token,'Content-Type':'application/json'},cache:'no-store',signal});
  if(!res.ok)throw Error('Could not load or save your profile. Please try again.');
  return res;
 }
 function rpc(name,data={}){return authorized('/rest/v1/rpc/'+name,{method:'POST',body:JSON.stringify(data)})}
 function selectAvatar(id){if(!profileAvatars[id])id='mascot_2';form.elements.avatar_id.value=id;avatarPreview.src=profileAvatars[id].src;avatarPreview.alt='Selected '+profileAvatars[id].label.toLowerCase();avatarPreview.classList.toggle('avatar-image--happy',id==='mascot_2');avatarImage.src=profileAvatars[id].src;avatarImage.alt=profileAvatars[id].label;avatarImage.classList.toggle('avatar-image--happy',id==='mascot_2');for(const option of avatarOptions.children){const selected=option.dataset.avatar===id;option.setAttribute('aria-pressed',String(selected));if(selected)option.setAttribute('aria-current','true');else option.removeAttribute('aria-current')}}
 for(const [id,avatar] of Object.entries(profileAvatars)){const option=document.createElement('button');option.type='button';option.className='avatar-option';option.dataset.avatar=id;option.setAttribute('aria-label',avatar.label);option.setAttribute('aria-pressed','false');const image=document.createElement('img');image.src=avatar.src;image.alt='';image.draggable=false;if(id==='mascot_2')image.classList.add('avatar-image--happy');option.append(image);option.onclick=()=>selectAvatar(id);avatarOptions.append(option)}
 function showIdentity(name,bio,avatarId='mascot_2'){find('h1').textContent=name;find('.bio').textContent=bio;form.elements.display_name.value=name;form.elements.bio.value=bio;selectAvatar(avatarId)}
 showIdentity(defaultName,'','mascot_2');
 settings.disabled=true;
 settings.onclick=()=>{form.hidden=!form.hidden;settings.setAttribute('aria-expanded',String(!form.hidden));if(!form.hidden)form.elements.display_name.focus()};
 form.onsubmit=async e=>{e.preventDefault();const name=form.elements.display_name.value.trim(),bio=form.elements.bio.value.trim(),avatarId=form.elements.avatar_id.value;if(!name||!profileAvatars[avatarId])return;form.querySelector('button[type="submit"]').disabled=true;
 try{await rpc('oa_save_profile',{display_name:name,bio,avatar_id:avatarId});showIdentity(name,bio,avatarId);form.hidden=true;settings.setAttribute('aria-expanded','false');notice.textContent='Profile saved.'}catch(err){notice.textContent=err.message}finally{form.querySelector('button[type="submit"]').disabled=false}};
 function syncBand(){frame.contentWindow?.postMessage({type:'charm-state',slots:tasks.filter(t=>t.earned).map(t=>t.slot)},location.origin)}
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==frame.contentWindow)return;
 if(e.data?.type==='bracelet-ready')syncBand();
 if(e.data?.type==='charm-detail'){const task=tasks.find(t=>t.slot===e.data.slot&&t.earned);find('.achievement').textContent=e.data.slot===0?'Waterfall · Your starter charm, available when you join Operation Appreciation.':task?task.title+' · '+task.description:''}},{signal});
 frame.onload=syncBand;
 function showTasks(streak){const box=find('.tasks');box.replaceChildren();
 for(const task of tasks){const count=Math.min(streak,task.goal);put(box,'h3',task.title);put(box,'p',task.description);put(box,'small','Day '+count+' of '+task.goal+(task.earned?' · Charm earned':''));
 const marks=put(box,'div','');marks.className='day-marks';marks.setAttribute('aria-hidden','true');
 for(let i=0;i<task.goal;i++){const mark=put(marks,'span',i<count?'✓':'');if(i<count)mark.className='done'}
 const bar=put(box,'progress','');bar.max=task.goal;bar.value=count;bar.setAttribute('aria-label',task.title)}}
 function showArchive(notes){const box=find('.archive');box.replaceChildren();if(!notes.length){put(box,'p','Who made your journey a little easier?');const link=put(box,'a','Share your first little moment');link.href='#blog';return}
 const track=put(box,'div','');track.className='moments-track';track.tabIndex=0;track.setAttribute('aria-label','Your submitted notes');
 const format=new Intl.DateTimeFormat('en-SG',{timeZone:'Asia/Singapore',dateStyle:'medium'});
 const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);const img=entry.target;authorized('/storage/v1/object/authenticated/community-photos/'+encodeURIComponent(img.dataset.path)).then(r=>r.blob()).then(blob=>{if(signal.aborted)return;const url=URL.createObjectURL(blob);urls.push(url);img.src=url}).catch(()=>{img.alt='Photo unavailable'})}},{root:track,rootMargin:'100%'});
 signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
 for(const note of notes){const card=put(track,'article','');if(note.photo){const img=put(card,'img','');img.alt='Submitted photograph';img.dataset.path=note.photo;img.draggable=false;observer.observe(img)}put(card,'p',note.message);const date=put(card,'time',format.format(new Date(note.date)));date.dateTime=note.date}
 if(notes.length<2)return;
 const dots=put(box,'div','');dots.className='profile-dots';const cards=[...track.children];
 function go(i){track.scrollTo({left:cards[i].offsetLeft-cards[0].offsetLeft,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
 for(let i=0;i<3;i++){const b=put(dots,'button','');b.setAttribute('aria-label',['First notes','Middle notes','Latest carousel position'][i]);b.onclick=()=>go(Math.round(i*(cards.length-1)/2))}
 function highlight(){const max=track.scrollWidth-track.clientWidth;[...dots.children].forEach((b,i)=>b.setAttribute('aria-current',String(i===Math.round(2*track.scrollLeft/(max||1)))))}
 track.onscroll=highlight;highlight();let drag=null;
 track.onpointerdown=e=>{if(e.pointerType!=='mouse'||e.button!==0)return;drag={x:e.clientX,left:track.scrollLeft};track.setPointerCapture(e.pointerId);track.classList.add('dragging')};
 track.onpointermove=e=>{if(drag)track.scrollLeft=drag.left+drag.x-e.clientX};
 track.onpointerup=track.onpointercancel=()=>{if(!drag)return;const idx=Math.round(track.scrollLeft/(cards[1].offsetLeft-cards[0].offsetLeft));drag=null;track.classList.remove('dragging');go(Math.max(0,Math.min(cards.length-1,idx)))}}
 async function refresh(){try{const data=await (await rpc('oa_my_profile')).json();if(signal.aborted)return;
 if(!loaded){showIdentity(data.preferences?.display_name||defaultName,data.preferences?.bio||'',data.preferences?.avatar_id||'mascot_2');showArchive(data.notes);loaded=true}
 tasks=data.tasks||[];showTasks(data.streak);settings.disabled=false;find('.count').textContent=(1+tasks.filter(t=>t.earned).length)+' / 18 charms';syncBand();
 }catch(err){if(signal.aborted)return;notice.textContent=err.message;if(!loaded){find('.tasks').textContent='Progress unavailable.';find('.archive').textContent='Your notes could not load.'}}}
 refresh();const timer=setInterval(()=>{if(!document.hidden)refresh()},60000);
 releaseWall=()=>{controller.abort();clearInterval(timer);urls.forEach(URL.revokeObjectURL);releaseWall=()=>{}};
}
