interface QualitySelectorProps {
  current: string;
  options: string[];
  onChange: (quality: string) => void;
}

export const QualitySelector = ({ current, options, onChange }: QualitySelectorProps) => {
  return (
    <select 
      value={current}
      onChange={(e) => onChange(e.target.value)}
      className="bg-transparent text-white text-sm"
      title="Video Quality"
    >
      {options.map(quality => (
        <option key={quality} value={quality}>
          {quality}p
        </option>
      ))}
    </select>
  );
}; 