import type { EmbroideryLetter } from '../types/portfolio';

/**
 * Hand-crafted serif-inspired SVG stroke paths for "TARUNIKA.B"
 * Coordinate space: viewBox="0 0 1080 190"
 * Baseline: y = 140, Cap height: y = 46, Centered horizontally around x = 528.
 */
export const EMBROIDERY_VIEWBOX = '0 0 1080 190';

export const EMBROIDERY_LETTERS: EmbroideryLetter[] = [
  {
    id: 'letter-t',
    character: 'T',
    strokes: [
      { id: 't-top', d: 'M 72 56 L 72 46 Q 108 45 144 46 L 144 56', stitchCount: 5 },
      { id: 't-stem', d: 'M 108 46 L 108 140', stitchCount: 5 },
      { id: 't-base', d: 'M 92 140 L 124 140', stitchCount: 2 },
    ],
  },
  {
    id: 'letter-a1',
    character: 'A',
    strokes: [
      { id: 'a1-arch', d: 'M 164 140 L 204 45 L 244 140', stitchCount: 10 },
      { id: 'a1-serif-l', d: 'M 155 140 L 173 140', stitchCount: 2 },
      { id: 'a1-serif-r', d: 'M 235 140 L 253 140', stitchCount: 2 },
      { id: 'a1-bar', d: 'M 179 108 Q 204 107 229 108', stitchCount: 3 },
    ],
  },
  {
    id: 'letter-r',
    character: 'R',
    strokes: [
      { id: 'r-top-serif', d: 'M 268 46 L 284 46', stitchCount: 2 },
      { id: 'r-stem', d: 'M 278 46 L 278 140', stitchCount: 5 },
      { id: 'r-base-serif', d: 'M 266 140 L 292 140', stitchCount: 2 },
      {
        id: 'r-bowl',
        d: 'M 278 46 L 312 46 C 344 46 346 93 312 94 L 278 94',
        stitchCount: 8,
      },
      {
        id: 'r-leg',
        d: 'M 308 94 C 322 111 334 127 346 140 L 356 140',
        stitchCount: 4,
      },
    ],
  },
  {
    id: 'letter-u',
    character: 'U',
    strokes: [
      { id: 'u-serif-l', d: 'M 372 46 L 392 46', stitchCount: 2 },
      {
        id: 'u-body',
        d: 'M 382 46 L 382 106 C 382 151 448 151 448 106 L 448 46',
        stitchCount: 11,
      },
      { id: 'u-serif-r', d: 'M 438 46 L 458 46', stitchCount: 2 },
    ],
  },
  {
    id: 'letter-n',
    character: 'N',
    strokes: [
      { id: 'n-base-serif', d: 'M 476 140 L 496 140', stitchCount: 2 },
      { id: 'n-left', d: 'M 486 140 L 486 46', stitchCount: 5 },
      { id: 'n-top-serif-l', d: 'M 476 46 L 490 46', stitchCount: 2 },
      { id: 'n-diag', d: 'M 486 46 L 552 140 L 552 46', stitchCount: 11 },
      { id: 'n-top-serif-r', d: 'M 542 46 L 562 46', stitchCount: 2 },
    ],
  },
  {
    id: 'letter-i',
    character: 'I',
    strokes: [
      { id: 'i-top', d: 'M 588 46 L 618 46', stitchCount: 2 },
      { id: 'i-stem', d: 'M 603 46 L 603 140', stitchCount: 5 },
      { id: 'i-base', d: 'M 588 140 L 618 140', stitchCount: 2 },
    ],
  },
  {
    id: 'letter-k',
    character: 'K',
    strokes: [
      { id: 'k-top-serif', d: 'M 644 46 L 668 46', stitchCount: 2 },
      { id: 'k-stem', d: 'M 656 46 L 656 140', stitchCount: 5 },
      { id: 'k-base-serif', d: 'M 644 140 L 668 140', stitchCount: 2 },
      { id: 'k-arm-serif', d: 'M 712 46 L 732 46', stitchCount: 2 },
      { id: 'k-arm', d: 'M 722 46 L 657 98', stitchCount: 5 },
      { id: 'k-leg', d: 'M 681 79 L 728 140', stitchCount: 5 },
      { id: 'k-leg-serif', d: 'M 716 140 L 738 140', stitchCount: 2 },
    ],
  },
  {
    id: 'letter-a2',
    character: 'A',
    strokes: [
      { id: 'a2-arch', d: 'M 758 140 L 798 45 L 838 140', stitchCount: 10 },
      { id: 'a2-serif-l', d: 'M 749 140 L 767 140', stitchCount: 2 },
      { id: 'a2-serif-r', d: 'M 829 140 L 847 140', stitchCount: 2 },
      { id: 'a2-bar', d: 'M 773 108 Q 798 107 823 108', stitchCount: 3 },
    ],
  },
  {
    id: 'letter-dot',
    character: '.',
    strokes: [
      {
        id: 'dot-knot',
        d: 'M 876 133 A 4 4 0 1 1 875.9 133 Z',
        stitchCount: 2,
        strokeScale: 1.15,
      },
    ],
  },
  {
    id: 'letter-b',
    character: 'B',
    strokes: [
      { id: 'b-top-serif', d: 'M 904 46 L 924 46', stitchCount: 2 },
      { id: 'b-stem', d: 'M 914 46 L 914 140', stitchCount: 5 },
      { id: 'b-base-serif', d: 'M 904 140 L 924 140', stitchCount: 2 },
      {
        id: 'b-upper-bowl',
        d: 'M 914 46 L 948 46 C 978 46 978 90 948 91 L 914 91',
        stitchCount: 7,
      },
      {
        id: 'b-lower-bowl',
        d: 'M 948 91 C 984 91 986 140 950 140 L 914 140',
        stitchCount: 7,
      },
    ],
  },
];
