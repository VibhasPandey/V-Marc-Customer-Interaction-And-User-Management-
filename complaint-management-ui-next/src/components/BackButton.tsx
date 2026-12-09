import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

type BackButtonProps = {
  onClick: () => void;
  label?: string;
};

export default function BackButton({ onClick, label = 'Back' }: BackButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="border-qm-border bg-qm-card text-qm-text hover:bg-qm-blue-tint"
    >
      <ArrowLeft aria-hidden className="size-4" />
    </Button>
  );
}
