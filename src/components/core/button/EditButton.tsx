import { IconButton, Tooltip } from "@mui/material";
import Image from "next/image";

export default function EditButton({ onClick }: { onClick?: () => void }) {
  return (
    <IconButton onClick={onClick}>
      <Tooltip title="Edit">
        <Image alt="edit icon" src={"/icons/edit.png"} width={20} height={20} />
      </Tooltip>
    </IconButton>
  );
}
