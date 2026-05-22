const fs = require('fs');
let content = fs.readFileSync('c:\\Users\\emmer\\Downloads\\skill-tree-marketing.tsx', 'utf8');

// 1. Clean up broken code before RevenueCalculator
const fmtIndex = content.indexOf('const fmt = (n) => {');
const revIndex = content.indexOf('function RevenueCalculator() {');
if (fmtIndex !== -1 && fmtIndex < revIndex) {
  content = content.slice(0, fmtIndex) + content.slice(revIndex);
}

// 2. Remove dangling return of Slider inside RevenueCalculator
const danglingReturnRegex = /return \([\s\S]*?<div className="flex items-center justify-between[\s\S]*?ofm-slider[\s\S]*?<\/div>\s*\);\s*\};\s*/;
content = content.replace(danglingReturnRegex, '');

// 3. Inject full fmt and Slider
const goodCode = `
const fmt = (n) => {
  if (n >= 1000000) return (n / 1000000).toFixed(n >= 10000000 ? 0 : 1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'k';
  return n.toString();
};

const Slider = ({ label, tooltip, value, onChange, min, max, step = 1, suffix = '', icon, log = false }) => {
  const toS = (v) => log ? (Math.log(Math.max(v, 1)) - Math.log(Math.max(min, 1))) / (Math.log(max) - Math.log(Math.max(min, 1))) * 100 : ((v - min) / (max - min)) * 100;
  const fromS = (s) => log ? Math.round(Math.exp(Math.log(Math.max(min, 1)) + (s / 100) * (Math.log(max) - Math.log(Math.max(min, 1))))) : (s / 100) * (max - min) + min;
  const sV = toS(value);
  const [isEditing, setIsEditing] = React.useState(false);
  const [inputValue, setInputValue] = React.useState(value);

  React.useEffect(() => {
    if (!isEditing) setInputValue(value);
  }, [value, isEditing]);

  const handleBlur = () => {
    setIsEditing(false);
    let parsed = parseFloat(inputValue);
    if (!isNaN(parsed)) {
      if (parsed < min) parsed = min;
      if (parsed > max) parsed = max;
      onChange(parsed);
    } else {
      setInputValue(value);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          {icon}
          <span className="text-[11px] text-zinc-300 font-medium" style={{ fontFamily: '"Oswald", sans-serif' }}>{label}</span>
          <Tooltip text={tooltip}><HelpCircle size={11} /></Tooltip>
        </div>
        {isEditing ? (
          <div className="flex items-center gap-1">
            <input
              autoFocus
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onBlur={handleBlur}
              onKeyDown={(e) => e.key === 'Enter' && handleBlur()}
              className="w-20 bg-black border border-purple-500/50 rounded text-sm font-bold tabular-nums text-purple-200 px-1 text-right focus:outline-none focus:border-purple-400"
              style={{ fontFamily: '"Oswald", sans-serif' }}
            />
            <span className="text-sm font-bold text-purple-200" style={{ fontFamily: '"Oswald", sans-serif' }}>{suffix}</span>
          </div>
        ) : (
          <span 
            className="text-sm font-bold tabular-nums text-purple-200 cursor-pointer hover:text-white transition-colors" 
            style={{ fontFamily: '"Oswald", sans-serif', textShadow: '0 0 10px rgba(168, 85, 247, 0.5)' }}
            onClick={() => setIsEditing(true)}
            title="Нажмите, чтобы ввести значение"
          >
            {log ? fmt(value) : value.toLocaleString()}{suffix}
          </span>
        )}
      </div>
      <input
        type="range" min="0" max="100" step="0.1" value={sV}
        onChange={(e) => onChange(fromS(parseFloat(e.target.value)))}
        className="w-full h-1 appearance-none cursor-pointer ofm-slider rounded-full"
        style={{ background: \`linear-gradient(to right, #A855F7 0%, #C026D3 \${sV}%, rgba(168, 85, 247, 0.12) \${sV}%, rgba(168, 85, 247, 0.12) 100%)\` }}
      />
    </div>
  );
};
`;

content = content.replace('function RevenueCalculator() {', goodCode + '\\nfunction RevenueCalculator() {');
fs.writeFileSync('c:\\Users\\emmer\\Downloads\\skill-tree-marketing.tsx', content);
console.log("Fix script executed.");
