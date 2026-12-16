document.documentElement.style.cssText = 'width:100%;height:100%;cursor:col-resize';
document.body.style.cssText = 'width:100%;height:100%;margin:0;cursor:col-resize;user-select:none';

window.addEventListener('pointermove', (event) => {
  window.archway.send({ type: 'sidebar-resize-move', x: event.clientX });
});
window.addEventListener('pointerup', (event) => {
  window.archway.send({ type: 'sidebar-resize-end', x: event.clientX });
});
window.addEventListener('pointercancel', (event) => {
  window.archway.send({ type: 'sidebar-resize-end', x: event.clientX });
});
