const button = document.createElement('button');
button.type = 'button';
button.textContent = '⇄';
button.title = 'Switch Split Direction';
button.setAttribute('aria-label', 'Switch Split Direction');
button.style.cssText = `
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 12px;
  background: rgb(32 32 34 / 88%);
  color: white;
  box-shadow: 0 4px 18px rgb(0 0 0 / 28%), inset 0 0 0 1px rgb(255 255 255 / 12%);
  cursor: pointer;
  font: 16px/1 system-ui, sans-serif;
`;
button.addEventListener('click', () => {
  window.archway.send({ type: 'dev-command', id: 'toggle-split-orientation' });
});
document.documentElement.style.cssText = 'width:100%;height:100%;background:transparent';
document.body.style.cssText = 'width:100%;height:100%;margin:0;display:grid;place-items:center;background:transparent';
document.body.append(button);
