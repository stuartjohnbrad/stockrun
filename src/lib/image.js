/* Photos are shrunk to about 800 px JPEG on a canvas before saving.
 A phone photo can easily be 5 MB; at this size it is nearer 100 KB,
 which keeps IndexedDB small and the app snappy */

const MAX_SIZE = 800
const JPEG_QUALITY = 0.8

export async function shrinkImage(file) {
  const bitmap = await createImageBitmap(file)

  // scale down so the longest edge is MAX_SIZE; small images stay as they are
  const scale = Math.min(1, MAX_SIZE / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  // toBlob hands us a JPEG Blob; useItems stores its bytes in IndexedDB
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY))
}
