export const SUNNIE_PHOTOS = Object.freeze([
  { src: 'assets/sunnie/img_2423.webp', position: '50% 60%', alt: 'Sunnie at bath time' },
  { src: 'assets/sunnie/img_2729.webp', position: '40% 50%', alt: 'Sunnie curled up on a chair' },
  { src: 'assets/sunnie/img_4168.webp', position: '50% 60%', alt: 'Sunnie smiling at bath time' },
  { src: 'assets/sunnie/img_4219.webp', position: '50% 40%', alt: 'Sunnie snuggled in a blanket' },
  { src: 'assets/sunnie/img_4293.webp', position: '50% 40%', alt: 'Sunnie looking at the camera' },
  { src: 'assets/sunnie/img_4712.webp', position: '65% 65%', alt: 'Sunnie enjoying the outdoors' }
]);

// Photos are chosen separately from the die; repeats are allowed.
export function randomPhoto(random = Math.random) {
  return SUNNIE_PHOTOS[Math.floor(random() * SUNNIE_PHOTOS.length)];
}
