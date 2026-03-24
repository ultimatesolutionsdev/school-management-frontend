// components/ui/icon-button.tsx
import { Button } from "@/components/ui/button";

interface IconButtonProps {
  icon: React.ReactNode;
  onClick?: () => void;
  className?: string; // ✅ add this
}

export function IconButton({
  icon,
  onClick,
  className,
  ...props
}: IconButtonProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className={`p-2 rounded-md hover:bg-gray-100 cursor-pointer ${className}`}
      onClick={onClick}
      {...props}
    >
      {icon}
    </Button>
  );
}
