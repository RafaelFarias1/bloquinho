// O post-it descola da página quando a pessoa toca nele.
import { menosMovimento } from '../../pecas/movimento.js';

export function descolaPostIt(postIt) {
  if (menosMovimento()) return;
  const { left, top, width, height } = postIt.getBoundingClientRect(), largura = postIt.offsetWidth, altura = postIt.offsetHeight;
  const solto = postIt.cloneNode(true);
  solto.removeAttribute('data-a');
  solto.setAttribute('aria-hidden', 'true');
  solto.tabIndex = -1;
  solto.classList.remove('postit--in');
  solto.classList.add('fx-peel');
  Object.assign(solto.style, {
    position: 'fixed', left: `${left + width / 2 - largura / 2}px`, top: `${top + height / 2 - altura / 2}px`,
    width: `${largura}px`, height: `${altura}px`, margin: '0', zIndex: '45', pointerEvents: 'none', transformOrigin: '50% 0',
  });
  document.body.append(solto);
  solto.animate([
    { transform: 'perspective(900px) rotate(-1.1deg)', opacity: 1 },
    { transform: 'perspective(900px) rotateX(38deg) rotate(1deg)', opacity: 1, offset: 0.35 },
    { transform: 'perspective(900px) translate(70px,-240px) rotateX(55deg) rotate(18deg) scale(.85)', opacity: 0 },
  ], { duration: 560, easing: 'cubic-bezier(.45,0,.7,.4)', fill: 'forwards' }).onfinish = () => solto.remove();
}
