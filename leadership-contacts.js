(() => {
  'use strict';
  const greetings={
    'STØRRI':['Got news? A question? Royal gossip?','Send it my way on Telegram or Discord.'],
    'The Emperor':['Your King is listening.','Bring your counsel. The realm moves together.'],
    'WarKatz':['A matter for the Queen?','Let’s keep the hall in order and our allies close.'],
    'Rogal Sandorn':['Need a knight in your corner?','You have my shield. Send word.'],
    'SeRj':['Word from beyond the borders?','Share what you’ve heard. I’ll bring the next tale.'],
    'RocketStar':['Bring the details. We’ll make a plan.','Clear heads. Sharp strategy. Ready ranks.'],
    'CHOCBERRY':['There’s always room by the hearth.','New face or old friend, you’re welcome here.']
  };
  const localizedGreetings={
    ru:{
      'STØRRI':['Есть новости? Вопрос? Дворцовые сплетни?','Пиши мне в Telegram или Discord.'],
      'The Emperor':['Твой король слушает.','Поделись своим советом. Мы действуем сообща.'],
      'WarKatz':['Есть дело к королеве?','Будем держать зал в порядке, а союзников рядом.'],
      'Rogal Sandorn':['Нужен рыцарь на твоей стороне?','Мой щит к твоим услугам. Дай знать.'],
      'SeRj':['Есть вести из-за границы?','Расскажи, что слышал. Следующая история за мной.'],
      'RocketStar':['Расскажи подробнее. Составим план.','Ясный ум. Точная стратегия. Строй готов.'],
      'CHOCBERRY':['У очага всегда найдётся место.','Новичок ты или давний друг, тебе здесь рады.']
    },
    vi:{
      'STØRRI':['Có tin mới? Có câu hỏi? Hay chuyện phiếm chốn cung đình?','Nhắn cho mình qua Telegram hoặc Discord nhé.'],
      'The Emperor':['Nhà vua đang lắng nghe.','Hãy góp ý. Cả vương quốc cùng tiến bước.'],
      'WarKatz':['Có chuyện cần thưa với nữ hoàng?','Hãy giữ đại sảnh ngăn nắp và thắt chặt tình đồng minh.'],
      'Rogal Sandorn':['Cần một hiệp sĩ sát cánh?','Khiên của ta sẽ che chở cho bạn. Cứ nhắn nhé.'],
      'SeRj':['Có tin gì từ bên kia biên giới?','Kể mình nghe những gì bạn biết. Chuyện tiếp theo để mình mang về.'],
      'RocketStar':['Cho mình biết chi tiết. Ta sẽ cùng lên kế hoạch.','Đầu óc tỉnh táo. Chiến lược sắc bén. Đội ngũ sẵn sàng.'],
      'CHOCBERRY':['Bên bếp lửa luôn còn chỗ.','Dù mới đến hay là bạn cũ, bạn luôn được chào đón.']
    },
    tr:{
      'STØRRI':['Haber var mı? Bir soru mu? Yoksa saray dedikodusu mu?','Telegram ya da Discord’dan bana yaz.'],
      'The Emperor':['Kralın seni dinliyor.','Fikrini paylaş. Diyar olarak birlikte ilerleriz.'],
      'WarKatz':['Kraliçeye iletilecek bir mesele mi var?','Salonda düzeni koruyalım, müttefiklerimizi yakın tutalım.'],
      'Rogal Sandorn':['Yanında bir şövalyeye mi ihtiyacın var?','Kalkanım senin yanında. Haber ver yeter.'],
      'SeRj':['Sınırların ötesinden haber mi var?','Duyduklarını anlat. Bir sonraki hikâyeyi ben getireyim.'],
      'RocketStar':['Ayrıntıları anlat. Birlikte plan yapalım.','Sakin zihinler. Keskin strateji. Saflar hazır.'],
      'CHOCBERRY':['Ocak başında her zaman yer var.','İster yeni gelmiş ol ister eski dost, burada hoş geldin.']
    },
    fr:{
      'STØRRI':['Des nouvelles ? Une question ? Des potins de la cour ?','Écris-moi sur Telegram ou Discord.'],
      'The Emperor':['Ton roi t’écoute.','Fais-nous part de ton avis. Le royaume avance ensemble.'],
      'WarKatz':['Une affaire à soumettre à la reine ?','Gardons la halle en ordre et nos alliés près de nous.'],
      'Rogal Sandorn':['Besoin d’un chevalier à tes côtés ?','Mon bouclier est à ton service. Fais-moi signe.'],
      'SeRj':['Des nouvelles d’au-delà des frontières ?','Raconte-moi ce que tu as entendu. Je rapporterai la prochaine histoire.'],
      'RocketStar':['Donne-moi les détails. On préparera un plan.','Des esprits lucides. Une stratégie affûtée. Des rangs prêts.'],
      'CHOCBERRY':['Il y a toujours de la place près du foyer.','Nouveau visage ou vieil ami, tu es le bienvenu ici.']
    },
    id:{
      'STØRRI':['Ada kabar? Mau tanya sesuatu? Atau ada gosip istana?','Kirim pesan ke aku lewat Telegram atau Discord.'],
      'The Emperor':['Rajamu mendengarkan.','Sampaikan pendapatmu. Negeri ini melangkah bersama.'],
      'WarKatz':['Ada urusan untuk sang ratu?','Mari jaga ketertiban aula dan hubungan dengan sekutu.'],
      'Rogal Sandorn':['Butuh kesatria di sisimu?','Perisaiku siap melindungimu. Kirim kabar saja.'],
      'SeRj':['Ada kabar dari seberang perbatasan?','Ceritakan apa yang kamu dengar. Kisah berikutnya kubawa pulang.'],
      'RocketStar':['Ceritakan rinciannya. Kita susun rencana bersama.','Pikiran jernih. Strategi tajam. Barisan siap.'],
      'CHOCBERRY':['Selalu ada tempat di dekat perapian.','Pendatang baru atau kawan lama, kamu selalu disambut di sini.']
    }
  };
  document.querySelectorAll('.officer-message').forEach((details,index)=>{
    const card=details.closest('.officer-card,.r5-command-card');
    if(!card)return;
    const name=card.querySelector('h2,h3').textContent;
    const button=document.createElement('button');button.type='button';button.className='contact-message-button';button.textContent='Message';button.setAttribute('aria-label','Message '+name);button.setAttribute('aria-expanded','false');
    const panel=document.createElement('div');panel.className='contact-card-view';panel.inert=true;panel.setAttribute('aria-hidden','true');panel.id='contact-card-'+index;button.setAttribute('aria-controls',panel.id);
    const back=document.createElement('button');back.type='button';back.className='contact-card-back';back.textContent='← Back';
    const portrait=card.querySelector('.officer-avatar').cloneNode();portrait.className='contact-card-avatar';portrait.alt='';
    const identity=document.createElement('strong');identity.className='contact-card-name';identity.textContent=name;
    const greeting=greetings[name]||['Send word to the hall','Choose how you’d like to get in touch.'];
    const heading=document.createElement('h3');heading.className='contact-card-heading';heading.textContent=greeting[0];
    const introduction=document.createElement('p');introduction.className='contact-card-introduction';introduction.textContent=greeting[1];
    const options=document.createElement('div');options.className='contact-card-options';
    details.querySelectorAll('a').forEach(link=>{
      const a=link.cloneNode();a.className='contact-card-option';
      const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');icon.classList.add('contact-platform-icon');
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',link.textContent==='Telegram'?'M21.4 3.2 18 20c-.2 1-1 1.2-1.8.5l-5.2-3.8-2.5 2.4c-.3.3-.5.5-1 .5l.4-5.3L17.5 6c.4-.4-.1-.6-.6-.3L5 13.2l-5-1.6c-1.1-.4-1.1-1.1.2-1.6L20 2.4c.9-.3 1.6.2 1.4.8Z':'M19.7 4.7a18 18 0 0 0-4.4-1.4l-.6 1.2a16 16 0 0 0-5.4 0l-.6-1.2a18 18 0 0 0-4.4 1.4C1.5 8.8.7 12.8 1.1 16.8a18 18 0 0 0 5.4 2.7l1.1-1.8-1.7-.8.4-.3a13 13 0 0 0 11.4 0l.4.3-1.7.8 1.1 1.8a18 18 0 0 0 5.4-2.7c.5-4.6-.8-8.6-3.2-12.1ZM8.5 14.6c-1 0-1.7-.9-1.7-2s.7-2 1.7-2 1.7.9 1.7 2-.8 2-1.7 2Zm7 0c-1 0-1.7-.9-1.7-2s.7-2 1.7-2 1.7.9 1.7 2-.7 2-1.7 2Z');icon.append(path);
      const label=document.createElement('strong');label.textContent=link.textContent;
      a.append(icon,label);options.append(a);
    });
    function localize(){
      const lang=document.documentElement.lang;
      const copy=window.GUL_PAGE_COPY?.[lang];
      const message=copy?.['kingdom.message']??'Message';
      button.textContent=message;
      button.setAttribute('aria-label',message+' · '+name);
      back.textContent=copy?.['contact.back']??'← Back';
      const [title,text]=localizedGreetings[lang]?.[name]??greeting;
      heading.textContent=title;
      introduction.textContent=text;
    }
    localize();
    window.addEventListener('guild-language-change',localize);
    panel.append(back,portrait,identity,heading,introduction,options);details.replaceWith(button);card.append(panel);
    const originals=[...card.children].filter(n=>n!==panel);
    function toggle(open){
      originals.forEach(n=>n.inert=open);panel.inert=!open;panel.setAttribute('aria-hidden',String(!open));card.classList.toggle('contact-card-active',open);button.setAttribute('aria-expanded',String(open));
      if(open){
        back.focus({preventScroll:true});
        const headerHeight=document.querySelector('.site-header')?.getBoundingClientRect().height || 0;
        if(card.getBoundingClientRect().top<headerHeight){
          card.style.scrollMarginTop=(headerHeight+16)+'px';
          card.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
        }
      }else button.focus({preventScroll:true});
    }
    button.addEventListener('click',()=>toggle(true));back.addEventListener('click',()=>toggle(false));
    panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();toggle(false);}});
  });
})();
