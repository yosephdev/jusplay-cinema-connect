interface SubtitleSelectorProps {
  tracks: TextTrack[];
  onSelect: (track: TextTrack | null) => void;
}

export const SubtitleSelector = ({ tracks, onSelect }: SubtitleSelectorProps) => {
  return (
    <select aria-label="Select Subtitle" onChange={(e) => onSelect(tracks[Number(e.target.value)] || null)}>
      <option value="">Off</option>
      {tracks.map((track, index) => (
        <option key={index} value={index}>
          {track.label}
        </option>
      ))}
    </select>
  );
}; 