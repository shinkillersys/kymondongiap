import { FiveElement, HeavenlyStem } from '../engine/qimen/constants';
import { STEM_ELEMENT } from '../engine/qimen/constants';

export function elementColorVar(el: FiveElement): string {
  switch (el) {
    case 'Kim':
      return 'var(--el-kim)';
    case 'Mộc':
      return 'var(--el-moc)';
    case 'Thủy':
      return 'var(--el-thuy)';
    case 'Hỏa':
      return 'var(--el-hoa)';
    case 'Thổ':
      return 'var(--el-tho)';
  }
}

export function stemColorVar(stem: HeavenlyStem | null): string {
  if (!stem) return 'var(--text-primary)';
  return elementColorVar(STEM_ELEMENT[stem]);
}
