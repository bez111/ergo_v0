"use client"

import { Button } from "@/components/ui/button"
import type React from "react"

interface CyberButtonProps {
  children: React.ReactNode
  onClick?: () => void
  variant?: "default" | "outline" | "ghost"
  size?: "default" | "sm" | "lg" | "icon"
  className?: string
  style?: React.CSSProperties
  asChild?: boolean
}

export function CyberButton({
  children,
  onClick,
  variant = "default",
  size = "default",
  className,
  style,
  asChild = false,
}: CyberButtonProps) {
  return (
    <div style={style} className="transition-transform duration-200 hover:scale-[1.02] active:scale-[0.95]">
      <Button 
        variant={variant} 
        size={size} 
        onClick={onClick} 
        className={className} 
        asChild={asChild}
      >
        {children}
      </Button>
    </div>
  )
}
