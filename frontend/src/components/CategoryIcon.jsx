import {
  AcUnit,
  Bolt,
  Computer,
  DesktopWindows,
  DeveloperBoard,
  Dns,
  Keyboard,
  Memory,
  Storage,
} from '@mui/icons-material';
import { normalizeCategory } from '../utils/hardware';

export default function CategoryIcon({ category, size = 20 }) {
  const iconProps = { sx: { fontSize: size, color: '#52525b' } };
  switch (normalizeCategory(category)) {
    case 'CPU':
      return <Memory {...iconProps} />;
    case 'GPU':
      return <DesktopWindows {...iconProps} />;
    case 'RAM':
      return <Dns {...iconProps} />;
    case 'Motherboard':
      return <DeveloperBoard {...iconProps} />;
    case 'SSD':
      return <Storage {...iconProps} />;
    case 'PSU':
      return <Bolt {...iconProps} />;
    case 'Case':
      return <Computer {...iconProps} />;
    case 'Cooler':
      return <AcUnit {...iconProps} />;
    default:
      return <Keyboard {...iconProps} />;
  }
}