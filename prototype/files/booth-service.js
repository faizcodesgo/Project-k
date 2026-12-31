/*
 * Data adapter for a host-provided Supabase client and current participant ID.
 * The database and storage must be provisioned separately. No connection is
 * created here and no local data is treated as a shared session.
 */
(function(){
  const unwrap = result => {
    if(result.error) throw new Error(result.error.message || 'The shared session could not be updated.')
    return result.data
  }
  window.createProjectKPhotoBoothService = function(client, participantId){
    if(!client || !participantId) return null
    const table = name => client.from(name)
    const bucket = () => client.storage.from('photo-booth')
    async function snapshot(id){
      const session=unwrap(await table('photo_sessions').select('*').eq('id',id).single())
      const participants=unwrap(await table('photo_participants').select('*').eq('session_id',id))
      const uploads=unwrap(await table('photo_uploads').select('*').eq('session_id',id))
      return {...session,participants,uploads}
    }
    async function create(){
      const session=unwrap(await table('photo_sessions').insert({creator_id:participantId,status:'waiting'}).select().single())
      unwrap(await table('photo_participants').insert({session_id:session.id,participant_id:participantId,side:0}))
      return snapshot(session.id)
    }
    async function join(invite){
      const session=unwrap(await table('photo_sessions').select('*').eq('invite_code',invite).single())
      const members=unwrap(await table('photo_participants').select('*').eq('session_id',session.id))
      if(!members.some(p=>p.participant_id===participantId)){
        if(members.length>=2)throw new Error('This session already has two participants.')
        unwrap(await table('photo_participants').insert({session_id:session.id,participant_id:participantId,side:1}))
      }
      return snapshot(session.id)
    }
    async function submit(id,files){
      if(files.length!==4 || files.some(f=>!f))throw new Error('Choose four photos first.')
      for(let slot=0;slot<4;slot++){
        const file=files[slot]
        const path=id+'/'+participantId+'/'+slot
        unwrap(await bucket().upload(path,file,{contentType:file.type || 'application/octet-stream',upsert:true}))
        unwrap(await table('photo_uploads').upsert({
          session_id:id,participant_id:participantId,slot,object_path:path
        },{onConflict:'session_id,participant_id,slot'}))
      }
      return finalize(id)
    }
    async function finalize(id){
      const state=await snapshot(id)
      const ready=state.participants.length===2 && state.participants.every(p=>
        new Set(state.uploads.filter(u=>u.participant_id===p.participant_id).map(u=>u.slot)).size===4)
      if(ready && state.status!=='complete'){
        const people=[...state.participants].sort((a,b)=>a.side-b.side)
        const images=[]
        for(let slot=0;slot<4;slot++)for(const person of people){
          const photo=state.uploads.find(u=>u.participant_id===person.participant_id&&u.slot===slot)
          images.push(await image(photo.object_path))
        }
        const strip=await window.renderProjectKPhotoStrip(images)
        const path=id+'/strip.png'
        unwrap(await bucket().upload(path,strip,{contentType:'image/png',upsert:true}))
        unwrap(await table('photo_gallery_entries').upsert({session_id:id,object_path:path},{onConflict:'session_id'}))
        unwrap(await table('photo_sessions').update({status:'complete'}).eq('id',id))
      }
      return snapshot(id)
    }
    async function image(path){return unwrap(await bucket().download(path))}
    function watch(id,changed){
      const channel=client.channel('photo-booth-'+id)
      for(const name of ['photo_sessions','photo_participants','photo_uploads','photo_gallery_entries']){
        const column=name==='photo_sessions'?'id':'session_id'
        channel.on('postgres_changes',{event:'*',schema:'public',table:name,filter:column+'=eq.'+id},changed)
      }
      channel.subscribe()
      return ()=>client.removeChannel(channel)
    }
    async function gallery(){
      const entries=unwrap(await table('photo_gallery_entries').select('session_id'))
      const states=await Promise.all(entries.map(e=>snapshot(e.session_id)))
      return states.filter(s=>s.status==='complete')
    }
    return {participantId,create,join,snapshot,submit,finalize,image,watch,gallery}
  }
  const connection=window.ProjectKPhotoBoothConnection
  window.projectKPhotoBooth=connection
    ? window.createProjectKPhotoBoothService(connection.client,connection.participantId)
    : null
})()
