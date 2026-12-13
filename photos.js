export const SUNNIE_PHOTOS = Object.freeze([
  { src: 'SunniePhoto/IMG_2423.JPG', position: '50% 60%', alt: 'Sunnie at bath time' },
  { src: 'SunniePhoto/IMG_2729.jpg', position: '40% 50%', alt: 'Sunnie curled up on a chair' },
  { src: 'SunniePhoto/IMG_4168.JPG', position: '50% 60%', alt: 'Sunnie smiling at bath time' },
  { src: 'SunniePhoto/IMG_4219.JPG', position: '50% 40%', alt: 'Sunnie snuggled in a blanket' },
  { src: 'SunniePhoto/IMG_4293.JPG', position: '50% 40%', alt: 'Sunnie looking at the camera' },
  { src: 'SunniePhoto/IMG_4712.jpeg', position: '65% 65%', alt: 'Sunnie enjoying the outdoors' }
]);

// Photos are chosen separately from the die; repeats are allowed.
export function randomPhoto(random = Math.random) {
  return SUNNIE_PHOTOS[Math.floor(random() * SUNNIE_PHOTOS.length)];
}
