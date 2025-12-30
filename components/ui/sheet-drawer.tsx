"use client"

import * as React from "react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion, AnimatePresence } from "framer-motion"

interface SheetDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
  side?: "left" | "right" | "top" | "bottom"
}

const SheetDrawer = ({
  open,
  onOpenChange,
  children,
  side = "right",
}: SheetDrawerProps) => {
  React.useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => {
      document.body.style.overflow = ""
    }
  }, [open])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            initial={{
              x: side === "right" ? "100%" : side === "left" ? "-100%" : 0,
              y: side === "top" ? "-100%" : side === "bottom" ? "100%" : 0,
            }}
            animate={{
              x: 0,
              y: 0,
            }}
            exit={{
              x: side === "right" ? "100%" : side === "left" ? "-100%" : 0,
              y: side === "top" ? "-100%" : side === "bottom" ? "100%" : 0,
            }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className={cn(
              "fixed z-50 bg-background border-l shadow-xl",
              side === "right" && "inset-y-0 right-0 w-full sm:w-[600px]",
              side === "left" && "inset-y-0 left-0 w-full sm:w-[600px]",
              side === "top" && "inset-x-0 top-0 h-[400px]",
              side === "bottom" && "inset-x-0 bottom-0 h-[400px]"
            )}
          >
            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

const SheetDrawerContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col h-full", className)}
    {...props}
  >
    {children}
  </div>
))
SheetDrawerContent.displayName = "SheetDrawerContent"

const SheetDrawerHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6 border-b", className)}
    {...props}
  >
    {children}
  </div>
))
SheetDrawerHeader.displayName = "SheetDrawerHeader"

const SheetDrawerTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn("text-lg font-semibold leading-none tracking-tight", className)}
    {...props}
  />
))
SheetDrawerTitle.displayName = "SheetDrawerTitle"

const SheetDrawerDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
))
SheetDrawerDescription.displayName = "SheetDrawerDescription"

const SheetDrawerClose = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    onClose?: () => void
  }
>(({ className, onClose, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none",
      className
    )}
    onClick={onClose}
    {...props}
  >
    <X className="h-4 w-4" />
    <span className="sr-only">Close</span>
  </button>
))
SheetDrawerClose.displayName = "SheetDrawerClose"

const SheetDrawerBody = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex-1 overflow-y-auto p-6", className)}
    {...props}
  >
    {children}
  </div>
))
SheetDrawerBody.displayName = "SheetDrawerBody"

const SheetDrawerFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 p-6 border-t", className)}
    {...props}
  />
))
SheetDrawerFooter.displayName = "SheetDrawerFooter"

export {
  SheetDrawer,
  SheetDrawerContent,
  SheetDrawerHeader,
  SheetDrawerTitle,
  SheetDrawerDescription,
  SheetDrawerClose,
  SheetDrawerBody,
  SheetDrawerFooter,
}

