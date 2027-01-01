// a button that copies a link and says so
export function copyButton(link) {
  const button = Object.assign(document.createElement('button'), {
    type: 'button',
    className: 'act',
    textContent: 'Copy the link',
  });
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(link);
      button.textContent = 'Copied';
    } catch {
      const box = Object.assign(document.createElement('input'), { value: link, readOnly: true });
      button.replaceWith(box);
      box.select();
    }
  };
  return button;
}
