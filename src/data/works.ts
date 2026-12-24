import type { ImageMetadata } from 'astro';
import river from '../assets/work/image1.jpg';
import riverFar from '../assets/work/image2.jpg';
import riverNear from '../assets/work/image3.jpg';
import storm from '../assets/work/image4.jpg';
import wood from '../assets/work/image5.jpg';
import turbine from '../assets/work/image6.jpg';
import curtains from '../assets/early/cover.jpg';
import hang from '../assets/early/hang.jpg';
import bed from '../assets/early/work1.png';
import yellow from '../assets/early/work2.png';
import room from '../assets/early/work3.png';
import family from '../assets/early/work4.png';
import bedChair from '../assets/early/work5.png';
import skirts from '../assets/early/work6.png';
import circles from '../assets/early/work7.png';
import chairs from '../assets/early/work8.png';
import falling from '../assets/early/work9.png';

/** Fill in any of title, medium, size and year and a caption appears under the work. Leave out what isn't known. */
export interface Work {
  img: ImageMetadata;
  alt: string;
  title?: string;
  medium?: string;
  size?: string;
  year?: string;
}

const define = <K extends string>(w: Record<K, Work>) => w;

export const works = define({
  river: { img: river, alt: 'Painting of a pale river curving past yellow reeds and a dark wood, under heavy grey cloud. The near bank is built from thick, broken strokes of white, ochre and blue.' },
  riverFar: { img: riverFar, alt: 'Close-up of the river painting: orange reeds flicking across a blue-grey sky, and ridges of yellow-green paint along the far bank.' },
  riverNear: { img: riverNear, alt: 'Close-up of the river painting: thick white, ochre and deep blue paint scraped and scored with diagonal lines, with small touches of red.' },
  storm: { img: storm, alt: 'Painting of storm cloud in brown, cream and black sweeping over dark green fields and patches of bright standing water.' },
  wood: { img: wood, alt: 'Drawing of a dense black wood on white paper, with thin pencil wind turbines rising behind it and smudged violet, ochre and dark red below.' },
  turbine: { img: turbine, alt: 'Drawing of a single pale wind turbine beyond a mass of black woodland, against a peach and grey sky.' },
  curtains: { img: curtains, alt: 'Ink drawing on graph paper of patterned curtains hanging in a row, from solid black to bare outline.' },
  bed: { img: bed, alt: 'Drawing on graph paper of a bed seen from its foot, with chairs drawn over it in white.' },
  yellow: { img: yellow, alt: 'A bright yellow toy wardrobe with two round handles, lying on paper marked with charcoal.' },
  room: { img: room, alt: 'Dark, layered drawing on graph paper of a wardrobe, a set of drawers and a curtain, with a loose circle on the floor.' },
  family: { img: family, alt: 'Drawing on graph paper of dark patterned curtains above drawers and picture frames, with an old framed family photograph among them.' },
  bedChair: { img: bedChair, alt: 'Drawing on brown graph paper of a bed in thin overlapping lines, with a small white chair tipped at its foot.' },
  skirts: { img: skirts, alt: 'Ink drawing on squared paper of a gathered, leaf-patterned curtain beside a small dark window and a chair.' },
  circles: { img: circles, alt: 'Drawing of smudged graphite circles spiralling inwards, with faint loose lines around them.' },
  chairs: { img: chairs, alt: 'Drawing on graph paper of many overlapping chairs bursting outwards from one white chair.' },
  falling: { img: falling, alt: 'Tall ink drawing on squared paper: a patterned curtain at the top, and chairs falling away to a solid black shape.' },
  hang: { img: hang, alt: 'A stepladder standing in a white gallery, beside a row of five small dark drawings on the wall.' },
});
export type WorkId = keyof typeof works;
export const instagram = 'https://www.instagram.com/mariewilliamsart/';
