document.documentElement.style.cssText = 'width:100%;height:100%;cursor:col-resize';
document.body.style.cssText = 'width:100%;height:100%;margin:0;cursor:col-resize;user-select:none';

let activePointer: number | null = null;

window.addEventListener('pointerdown', (event) => {
  if (event.button !== 0 || activePointer !== null) return;
  activePointer = event.pointerId;
  document.body.setPointerCapture(event.pointerId);
  window.archway.send({ type: 'begin-sidebar-resize', x: event.clientX });
  event.preventDefault();
});

window.addEventListener('pointermove', (event) => {
  if (event.pointerId !== activePointer) return;
  window.archway.send({ type: 'sidebar-resize-move', x: event.clientX });
});

function finish(event: PointerEvent): void {
  if (event.pointerId !== activePointer) return;
  activePointer = null;
  window.archway.send({ type: 'sidebar-resize-end', x: event.clientX });
}
window.addEventListener('pointerup', finish);
window.addEventListener('pointercancel', finish);
window.addEventListener('dblclick', () => {
  window.archway.send({ type: 'resize-sidebar', width: 190 });
});
