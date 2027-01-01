 // Show a one-click way back to the stream, even when the options menu is closed.
 const channel=location.pathname.match(/^\/([a-z0-9_]+)\/?$/i)?.[1]
 if(channel&&/^(www\.)?twitch\.tv$/.test(location.hostname)&&!/^(directory|videos|downloads|settings|search|subscriptions|inventory|wallet)$/i.test(channel)){
  const url='https://www.twitch.tv/embed/'+channel+'/chat?darkpopout&parent='+location.hostname
  let chat
  const popout=()=>window.open('https://www.twitch.tv/popout/'+channel+'/chat','_blank','noopener,popup,width=390,height=640')
  function hideChat(){
   chat?.remove();chat=null
   b.classList.remove('chat')
   chatBtn.textContent=t('Чат Twitch','Twitch chat')
   dismiss.hidden=true
  }
  const chatBtn=action(t('Чат Twitch','Twitch chat'),()=>{
   if(chat){hideChat();return}
   if(w.innerWidth<520||w.innerHeight<240){popout();return}
   chat=add('iframe',b);chat.src=url;chat.title='Twitch'
   chat.style.cssText='position:fixed;right:0;top:0;width:min(45vw,340px);height:100%;border:0'
   b.classList.add('chat');chatBtn.textContent=t('Скрыть чат','Hide chat')
   dismiss.hidden=false;menu.hidden=true;wake()
  })
  const dismiss=button(t('Скрыть чат','Hide chat'),hideChat)
  icon(dismiss,'M3 4H21V20H3ZM14 4V20M7 9L10 12L7 15')
  header.insertBefore(dismiss,move);dismiss.hidden=true
  w.addEventListener('resize',()=>{
   if(chat&&(w.innerWidth<520||w.innerHeight<240))hideChat()
  },{signal:abort.signal})
  action(t('Чат отдельно ↗','Pop out chat ↗'),popout)
 }
