const menu=document.getElementById('menu');
menu.addEventListener('click',()=>document.querySelector('.topbar nav').classList.toggle('open'));
document.querySelectorAll('.topbar nav a').forEach(a=>a.addEventListener('click',()=>document.querySelector('.topbar nav').classList.remove('open')));
const picker=document.getElementById('diagramFiles');
const grid=document.getElementById('diagramGrid');
const placeholders=()=>grid.querySelectorAll('.diagram-placeholder').forEach((el,i)=>{el.querySelector('small').textContent='Adicione uma imagem para substituir este espaço';});
picker.addEventListener('change',event=>{
  [...event.target.files].forEach(file=>{
    if(!file.type.startsWith('image/')) return;
    const url=URL.createObjectURL(file);
    const card=document.createElement('div');card.className='diagram-card';
    const img=document.createElement('img');img.src=url;img.alt=file.name;
    const caption=document.createElement('span');caption.textContent=file.name;
    const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Remover imagem');
    remove.addEventListener('click',()=>{URL.revokeObjectURL(url);card.remove();});
    card.append(img,caption,remove);grid.append(card);
  });
  picker.value='';
});
