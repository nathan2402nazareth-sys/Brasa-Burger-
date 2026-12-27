const host = document.querySelector('#threeCanvas');
let promise=null;
function start(){
 if(promise)return promise;
 const progress=document.querySelector('#threeLoading');
 progress.textContent='Preparando geometria e iluminação…';
 promise=import('./showroom3d.js').then(mod=>mod.init()).catch(error=>{
  console.warn('Visualizador 3D indisponível:',error); progress.textContent='3D indisponível neste dispositivo. A galeria fotográfica abaixo continua funcionando.';
  document.querySelector('#threeStart').textContent='Tentar novamente';promise=null;
 });
 return promise;
}
document.querySelector('#threeStart').addEventListener('click',start);
document.querySelectorAll('[data-three-action],[data-three-color],[data-camera],#threeReset,#threeZoomIn,#threeZoomOut').forEach(b=>b.addEventListener('click',()=>{if(!document.querySelector('#threeView').hidden)return;start().then(()=>{if(!document.querySelector('#threeView').hidden)b.click()})},{capture:true}));
