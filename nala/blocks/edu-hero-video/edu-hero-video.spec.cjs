const video = (label) => `<div><video aria-label="${label}" width="320" height="180"></video></div>`;
const hero = (classes = '') => `<div class="edu-hero-video ${classes}">
  <div>${video('Mobile hero')}${video('Desktop hero')}</div>
  <div><div><h1>Study creatively</h1></div></div>
</div>`;

module.exports = {
  features: [{
    path: '/drafts/nala/blocks/edu-hero-video',
    heading: 'EDU hero video QA',
    count: 4,
    mobileAsset: 'media_196eb303a7c8dc3aeaff6bc73654730add9169bd0.mp4',
    desktopAsset: 'media_195c04c759ded21e7ce7cb32fd4c388ea2aeadfc6.mp4',
  }],
  hero,
  widths: [
    { width: 390, mobile: true, desktop: false },
    { width: 599, mobile: true, desktop: false },
    // The authored CSS includes both sides of the boundary.
    { width: 600, mobile: true, desktop: true },
    { width: 601, mobile: false, desktop: true },
    { width: 1440, mobile: false, desktop: true },
  ],
  rounded: [
    { variant: 's-rounded-corners', radius: '4px' },
    { variant: 'm-rounded-corners', radius: '8px' },
    { variant: 'l-rounded-corners', radius: '16px' },
  ],
};
