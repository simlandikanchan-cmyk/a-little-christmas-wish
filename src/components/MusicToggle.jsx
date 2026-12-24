import { content } from '../data/content.js'

export default function MusicToggle({ playing, onToggle, error }) {
  return (
    <>
      <button
        className="music-toggle"
        type="button"
        onClick={onToggle}
        aria-pressed={playing}
        aria-label={playing ? content.ui.stopMusic : content.ui.playMusic}
        aria-describedby={error ? 'music-error' : undefined}
      >
        <span className={`music-toggle__mark ${playing ? 'music-toggle__mark--playing' : ''}`} aria-hidden="true">
          <i /><i /><i />
        </span>
        <span>{playing ? content.ui.musicOn : content.ui.musicOff}</span>
      </button>
      {error && <span id="music-error" className="visually-hidden" role="status">{error}</span>}
    </>
  )
}
