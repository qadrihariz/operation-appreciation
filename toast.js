(()=>{
 let region=null,active=null,timer=0,removeTimer=0;
 function getRegion(){
  if(region?.isConnected)return region;
  region=document.createElement('div');region.id='oa-toast-region';region.setAttribute('role','status');region.setAttribute('aria-live','polite');region.setAttribute('aria-atomic','true');
  document.body.append(region);return region;
 }
 function dismiss(){
  clearTimeout(timer);clearTimeout(removeTimer);
  if(!active)return;
  const old=active;active=null;old.classList.remove('is-visible');
  removeTimer=setTimeout(()=>old.remove(),240);
 }
 function show({title='Objective complete!',message='',icon='✓',artwork=''}={}){
  dismiss();
  const host=getRegion(),toast=document.createElement('div');toast.className='oa-toast';
  if(artwork){const image=document.createElement('img');image.className='oa-toast__art';image.src=artwork;image.alt='';toast.append(image)}
  else{const mark=document.createElement('span');mark.className='oa-toast__icon';mark.setAttribute('aria-hidden','true');mark.textContent=icon;toast.append(mark)}
  const copy=document.createElement('div');copy.className='oa-toast__copy';
  const heading=document.createElement('strong');heading.className='oa-toast__title';heading.textContent=title;
  const detail=document.createElement('span');detail.className='oa-toast__message';detail.textContent=message;
  copy.append(heading,detail);toast.append(copy);
  const close=document.createElement('button');close.type='button';close.className='oa-toast__close';close.setAttribute('aria-label','Dismiss notification');close.textContent='×';close.addEventListener('click',dismiss);toast.append(close);
  host.replaceChildren(toast);active=toast;
  requestAnimationFrame(()=>{if(active===toast)toast.classList.add('is-visible')});
  timer=setTimeout(dismiss,4000);
 }
 window.OAToast={show,dismiss};
})();
