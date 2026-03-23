import { IconButton, Tooltip } from "@mui/material";
import Image from "next/image";

export default function RemoveButton({ onClick }: { onClick?: () => void }) {
  return (
    <IconButton onClick={onClick}>
      <Tooltip title="Remove">
        <Image
          alt="remove icon"
          src={"/icons/remove.png"}
          width={20}
          height={20}
        />
      </Tooltip>
    </IconButton>
  );
}
