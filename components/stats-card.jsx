import { Card, CardContent } from "./ui/card"
import { Badge } from "./ui/badge"
import { TrendingUp, TrendingDown } from "lucide-react"
import { cn } from "@/lib/utils"

export function StatsCard({ title, value, icon, trend, trendUp, badge, className, iconClassName }) {
  return (
    <Card className={cn("bg-gray-900 border-gray-800", className)}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between mb-4">
          <div className={cn("p-2 bg-gray-800 rounded-lg", iconClassName)}>{icon}</div>
          {badge && (
            <Badge variant="secondary" className="bg-pirelli-red/20 text-pirelli-red border-0">
              {badge}
            </Badge>
          )}
        </div>
        <p className="text-sm text-gray-400 mb-1">{title}</p>
        <p className="text-3xl font-bold text-white mb-2">{value}</p>
        {trend && (
          <div className="flex items-center gap-1 text-sm">
            {trendUp ? (
              <TrendingUp className="w-4 h-4 text-green-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500" />
            )}
            <span className={trendUp ? "text-green-500" : "text-red-500"}>{trend}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
