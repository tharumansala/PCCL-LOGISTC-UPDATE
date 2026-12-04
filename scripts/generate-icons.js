import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const logoPath = path.resolve('public/pccl-logo.png');
const logoBuffer = fs.readFileSync(logoPath);

async function generate() {
  console.log('Generating PWA & Android app icons from PCCL company logo...');

  // 192x192 standard icon
  await sharp(logoBuffer)
    .resize(192, 192, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile('public/pwa-192x192.png');
  console.log('✓ Created public/pwa-192x192.png');

  // 512x512 standard icon
  await sharp(logoBuffer)
    .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile('public/pwa-512x512.png');
  console.log('✓ Created public/pwa-512x512.png');

  // 512x512 Play Store icon on dark navy brand background
  const playstoreInner = await sharp(logoBuffer)
    .resize(440, 440, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: 15, g: 23, b: 42, alpha: 1 }, // #0f172a
    },
  })
    .composite([{ input: playstoreInner, gravity: 'centre' }])
    .png()
    .toFile('public/playstore-icon-512.png');
  console.log('✓ Created public/playstore-icon-512.png');

  // 512x512 maskable icon with safe-zone padding and navy background
  const maskableInner = await sharp(logoBuffer)
    .resize(396, 396, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: 15, g: 23, b: 42, alpha: 1 }, // #0f172a
    },
  })
    .composite([{ input: maskableInner, gravity: 'centre' }])
    .png()
    .toFile('public/pwa-maskable-512x512.png');
  console.log('✓ Created public/pwa-maskable-512x512.png');

  // 180x180 apple touch icon with clean navy background
  const appleInner = await sharp(logoBuffer)
    .resize(156, 156, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  await sharp({
    create: {
      width: 180,
      height: 180,
      channels: 4,
      background: { r: 15, g: 23, b: 42, alpha: 1 }, // #0f172a
    },
  })
    .composite([{ input: appleInner, gravity: 'centre' }])
    .png()
    .toFile('public/apple-touch-icon.png');
  console.log('✓ Created public/apple-touch-icon.png');

  // 32x32 favicon
  await sharp(logoBuffer)
    .resize(32, 32, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile('public/favicon-32x32.png');
  console.log('✓ Created public/favicon-32x32.png');

  console.log('All icons generated successfully!');
}

generate().catch((err) => {
  console.error('Error generating icons:', err);
  process.exit(1);
});
