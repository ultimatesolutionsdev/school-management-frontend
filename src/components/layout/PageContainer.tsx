"use client";
import { ReactNode } from "react";

interface PageContainerProps {
  children: ReactNode;
}

export default function PageContainer({ children }: PageContainerProps) {
  return (
    <div className="bg-gray-100 p-4 flex-1">
      <div className="bg-white p-6 rounded-lg h-[86vh] overflow-auto">
        {children}
      </div>
    </div>
  );
}