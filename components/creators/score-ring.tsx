import { scoreToColor, scoreToBucket } from "@/lib/utils"
import { cn } from "@/lib/utils"

interface ScoreRingProps {
  score: number | null
  size?: "sm" | "md" | "lg"
}

export function ScoreRing({ score, size = "md" }: ScoreRingProps) {
  if (score === null) return <span className="text-sm text-gray-400">—</span>

  const sizeClasses = {
    sm: "h-10 w-10 text-sm",
    md: "h-14 w-14 text-base",
    lg: "h-20 w-20 text-xl",
  }

  const ringColor = score >= 80 ? "ring-green-500" : score >= 65 ? "ring-yellow-500" : score >= 45 ? "ring-orange-400" : "ring-red-400"

  return (
    <div className={cn("rounded-full ring-2 flex items-center justify-center flex-col", sizeClasses[size], ringColor)}>
      <span className={cn("font-bold leading-none", scoreToColor(score))}>{score}</span>
      {size !== "sm" && <span className="text-xs text-gray-400 leading-none mt-0.5">/100</span>}
    </div>
  )
}
