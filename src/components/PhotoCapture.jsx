import { shrinkImage } from '../lib/image.js'
import { useObjectUrl } from '../hooks/useObjectUrl.js'

/* <input type="file" capture="environment"> opens the phone's camera
 app straight to the rear lens; on a desktop it is just a file picker.
 The chosen photo is shrunk on a canvas, then previewed */
export default function PhotoCapture({ photo, onChange }) {
  const url = useObjectUrl(photo)

  async function handleFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    onChange(await shrinkImage(file))
  }

  return (
    <div className="photo-capture">
      {url ? (
        <img src={url} alt="Item" className="photo-capture__preview" />
      ) : (
        <div className="photo-capture__empty">No photo yet</div>
      )}
      <label className="btn photo-capture__button">
        {photo ? 'Retake photo' : 'Take photo'}
        {/* visually hidden rather than hidden, so keyboard users can still tab to it */}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFile}
          className="visually-hidden"
        />
      </label>
    </div>
  )
}
