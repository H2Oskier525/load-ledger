// Enter/Go/Done in a text box closes the phone keyboard instead of submitting the form.
// (Password fields keep Enter-to-sign-in; multi-line notes still get a new line.)
document.addEventListener('keydown', (e) => {
  const t = e.target as HTMLElement;
  if (e.key !== 'Enter' || e.isComposing || !(t instanceof HTMLInputElement) || t.type === 'password') return;
  e.preventDefault();
  t.blur();
});
export {};
