import {
  ArrowRightLeft,
  BriefcaseBusiness,
  Building2,
  BusFront,
  ClipboardList,
  FileText,
  FolderOpen,
  GraduationCap,
  HandCoins,
  RotateCcw,
} from "lucide-react";

const categoryIcons = new Map([
  ["registration", ClipboardList],
  ["scholarship", HandCoins],
  ["residence", Building2],
  ["transport", BusFront],
  ["transfer", ArrowRightLeft],
  ["rejoin", RotateCcw],
  ["graduation", GraduationCap],
  ["internship", BriefcaseBusiness],
  ["admin", FileText],
  ["folder", FolderOpen],
]);

export function CategoryIcon({ name, size = 24 }: { name: string; size?: number }) {
  const Icon = categoryIcons.get(name) ?? FolderOpen;
  return <Icon size={size} aria-hidden="true" />;
}