"use client"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

type Option = { value: string; label: string }

type LabeledSelectProps = {
  name: string
  id: string
  placeholder: string
  options: Option[]
  required?: boolean
  onValueChange?: (value: string | null | undefined) => void
  className?: string
} & (
  | { value: string; defaultValue?: never }
  | { value?: never; defaultValue?: string }
)

export function LabeledSelect({
  name,
  id,
  defaultValue,
  value,
  placeholder,
  options,
  required,
  onValueChange,
  className,
}: LabeledSelectProps) {
  const valueProps =
    value !== undefined ? { value } : { defaultValue }

  return (
    <Select
      name={name}
      required={required}
      onValueChange={onValueChange}
      {...valueProps}
    >
      <SelectTrigger id={id} className={cn("w-full", className)}>
        <SelectValue placeholder={placeholder}>
          {(itemValue: string) =>
            options.find((option) => option.value === itemValue)?.label ??
            placeholder
          }
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
