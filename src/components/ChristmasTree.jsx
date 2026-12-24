import { content } from '../data/content.js'

export default function ChristmasTree({ className = '', glowing = false }) {
  return (
    <svg
      className={`christmas-tree ${glowing ? 'christmas-tree--glowing' : ''} ${className}`}
      viewBox="0 0 260 370"
      role="img"
      aria-label={content.ui.treeDescription}
    >
      <path className="tree-trunk" d="M120 322h20l7 26h-34z" />
      <path className="tree-branch" d="M130 25c-15 37-29 57-54 82 13-4 23-4 34-1-23 29-46 50-75 73 20-5 35-5 49-1-20 24-41 44-69 62 27-4 48-3 66 2-17 21-33 39-53 56 38-8 72-6 102-4 31-2 65-4 102 4-20-17-36-35-53-56 18-5 39-6 66-2-28-18-49-38-69-62 14-4 29-4 49 1-29-23-52-44-75-73 11-3 21-3 34 1-25-25-39-45-54-82z" />
      <path className="tree-line" d="M127 45c-6 44 24 61 9 99-12 30 11 46 0 77-9 23 5 40 2 67M96 111c13 4 22 8 34 5m-62 59c19 6 41 3 57 13m48-76c-15 5-25 10-40 7m64 59c-18 6-39 4-54 15m-70 41c24 5 46 2 67 12m62-13c-21 7-42 4-59 12" />
      <path className="tree-star" d="m130 10 4 9 10 1-8 6 3 10-9-6-9 6 3-10-8-6 10-1z" />
      <g className="tree-lights">
        <circle cx="124" cy="89" r="3" /><circle cx="151" cy="114" r="3" />
        <circle cx="92" cy="160" r="3" /><circle cx="163" cy="178" r="3" />
        <circle cx="77" cy="221" r="3" /><circle cx="188" cy="238" r="3" />
        <circle cx="117" cy="264" r="3" /><circle cx="146" cy="303" r="3" />
        <circle cx="55" cy="277" r="2.5" /><circle cx="205" cy="286" r="2.5" />
      </g>
    </svg>
  )
}
