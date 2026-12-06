(() => {
  const form=document.querySelector('[data-migration-form]'); if(!form) return;
  const status=form.querySelector('[role="status"]');
  const messages={
    en:'Applications are unavailable here right now. Contact guild leadership from the Leadership page.',
    ru:'Приём заявок сейчас недоступен. Свяжитесь с руководством на странице «Руководство».',
    vi:'Hiện chưa thể gửi đơn ở đây. Hãy liên hệ ban lãnh đạo qua trang Ban lãnh đạo.',
    tr:'Başvurular şu anda burada kullanılamıyor. Liderlik sayfasından lonca yönetimine ulaşın.',
    fr:'Les candidatures sont indisponibles ici pour le moment. Contactez la direction depuis la page Direction.',
    id:'Pendaftaran di sini belum tersedia. Hubungi pimpinan guild melalui halaman Kepemimpinan.'
  };
  form.addEventListener('submit',event=>{
    const endpoint=window.GUL_MIGRATION_ENDPOINT || '';
    if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) {
      event.preventDefault(); status.textContent=messages[document.documentElement.lang] || messages.en; return;
    }
    if(!navigator.onLine) {
      event.preventDefault(); status.textContent=messages[document.documentElement.lang] || messages.en; return;
    }
    form.action=endpoint; form.target='_self';
  });
})();
