/**
 * Letras REMM dibujadas a mano a partir del rótulo de la fachada (partiendo de los
 * contornos de Playfair Display 900, engrosadas y con serifas en cuña).
 * Unidades: altura de mayúscula 700, línea base en y = 700.
 */

// Serifa inferior-izquierda/superior-izquierda comunes: cuña con unión curva al asta.
const R =
  'M-15 0 L330 0 C505 0 615 68 615 190 C615 300 535 356 452 378 L700 672 Q713 692 752 694 L752 700 L470 700 L470 694 Q512 690 522 672 ' +
  'L302 386 L240 386 L240 590 Q240 670 296 678 L296 700 L-15 700 L-15 678 Q40 670 40 590 L40 110 Q40 30 -15 22 Z ' +
  'M240 56 L240 330 L322 330 C405 330 452 280 452 192 C452 106 405 56 322 56 Z';

const E =
  'M-15 0 L605 0 L605 205 L586 205 Q576 78 466 56 L240 56 L240 320 L398 320 Q418 312 422 262 L446 262 L446 438 L422 438 Q418 390 398 382 ' +
  'L240 382 L240 644 L482 644 Q598 626 608 492 L628 492 L628 700 L-15 700 L-15 678 Q40 670 40 590 L40 110 Q40 30 -15 22 Z';

const M =
  'M-15 0 L252 0 L480 532 L680 0 L915 0 L915 22 Q860 30 860 110 L860 590 Q860 670 915 678 L915 700 L606 700 L606 678 Q660 670 660 590 ' +
  'L660 214 L474 700 L442 700 L106 176 L106 590 Q106 670 152 678 L152 700 L-15 700 L-15 678 Q40 670 40 590 L40 110 Q40 30 -15 22 Z';

export const letras = [
  { id: 'R', d: R, x: 0, w: 767 },
  { id: 'E', d: E, x: 880, w: 643 },
  { id: 'M1', d: M, x: 1640, w: 930 },
  { id: 'M2', d: M, x: 2690, w: 930 },
];

// Caja total: de -15 a 2690+915 = 3605
export const caja = { x: -75, y: -60, w: 3740, h: 820 };
export const viewBox = `${caja.x} ${caja.y} ${caja.w} ${caja.h}`;

// Grietas finas que cruzan las letras (como juntas del mosaico que atraviesan la cerámica)
export const grietas = [
  'M120 -10 L170 240 L140 470 L190 720',
  'M520 120 L590 300',
  'M1000 -10 L1060 330 L1010 720',
  'M1720 260 L1790 520 L1760 720',
  'M2300 -10 L2380 300',
  'M2800 100 L2860 420 L2830 720',
  'M3380 -10 L3440 260 L3410 560',
];
