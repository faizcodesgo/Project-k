(()=>{
 const [ice,dinner]=clips, reel=$('.reel'), button=$('#mix')
 let active=false, ready=false, playing=false, ended=false, current=dinner, manual=false
 function pause(){
   playing=false
   reel.classList.add('paused')
   clips.forEach(v=>v.pause())
   if(ready)button.textContent=ended?'Replay ↻':'Play ▷'
 }
 async function play(){
   if(!ready||!active||document.hidden)return
   playing=true
   button.textContent='Pause Ⅱ'
   try{await current.play()}catch(e){if(e.name!=='AbortError')pause()}
 }
 for(const v of clips){
   v.onplaying=()=>{
     if(!playing||current!==v){v.pause();return}
     reel.classList.remove('paused')
     reel.classList.add(v===dinner?'playing':'dessert')
   }
   v.onwaiting=()=>reel.classList.add('paused')
   v.ontimeupdate=()=>{
     if(!playing||v!==current)return
     if(v===dinner&&v.currentTime>=5.15){dinner.pause();current=ice;play()}
     else if(v===ice&&v.currentTime>=21){ended=true;pause()}
   }
 }
 async function prepare(){
   ready=false;ended=false;current=dinner;button.textContent='Loading…'
   reel.className='reel'
   try{
     await Promise.all(clips.map((v,n)=>new Promise((resolve,reject)=>{
       v.onseeked=resolve;v.onerror=reject;v.currentTime=n?2.8:3.5
     })))
     ready=true;button.textContent='Play ▷'
     if(!motion.matches||manual)play()
   }catch{button.textContent='Video unavailable'}
 }
 button.onclick=()=>{
   if(playing){manual=false;pause();return}
   manual=true
   if(ended)prepare()
   else play()
 }
 const sync=()=>{
   if(!active||document.hidden)pause()
   else if(!motion.matches&&!ended&&!manual&&!reel.classList.contains('playing'))play()
 }
 new IntersectionObserver(([entry])=>{
   active=entry.isIntersecting&&entry.intersectionRatio>=.5
   sync()
 },{threshold:[0,.5]}).observe($('#supper'))
 motion.addEventListener('change',pause)
 document.addEventListener('visibilitychange',sync)
 prepare()
})()
