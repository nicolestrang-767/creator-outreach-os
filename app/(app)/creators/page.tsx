import { Header } from "@/components/layout/header"
import { getCreators } from "@/actions/creators"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { StageBadge } from "@/components/creators/stage-badge"
import { formatNumber, scoreToColor } from "@/lib/utils"
import Link from "next/link"
import { Users, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CreatorsFilter } from "@/components/creators/creators-filter"

interface SearchParams { search?: string; stage?: string; segment?: string; platform?: string; scoreBucket?: string }

export default async function CreatorsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams
  const creators = await getCreators(params)

  return (
    <div className="flex flex-col flex-1">
      <Header title="Creators" subtitle={`${creators.length} creators`} />
      <main className="flex-1 p-6">
        <div className="flex items-center justify-between mb-4">
          <CreatorsFilter />
          <Button size="sm" asChild>
            <Link href="/creators/new"><Plus className="h-4 w-4 mr-1.5" />Add Creator</Link>
          </Button>
        </div>

        {creators.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Users className="h-10 w-10 text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">No creators found</p>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your filters or add a new creator.</p>
          </div>
        ) : (
          <div className="border rounded-lg overflow-hidden bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Creator</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Niche</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Segments</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Followers</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Eng%</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Score</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Stage</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Open To</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {creators.map((creator) => (
                  <tr key={creator.id} className="hover:bg-gray-50 group">
                    <td className="px-4 py-3">
                      <Link href={`/creators/${creator.id}`} className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-semibold shrink-0">
                          {creator.display_name?.charAt(0) ?? "?"}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 group-hover:text-blue-600">@{creator.handle}</p>
                          <p className="text-xs text-gray-400">{creator.display_name}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-600 max-w-[160px]">
                      <p className="truncate text-xs">{creator.niche ?? "—"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(creator.segments ?? []).slice(0, 2).map((s) => (
                          <Badge key={s} variant="outline" className="text-xs py-0 px-1.5">{s}</Badge>
                        ))}
                        {(creator.segments ?? []).length > 2 && (
                          <Badge variant="outline" className="text-xs py-0 px-1.5">+{creator.segments.length - 2}</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right text-gray-700 font-medium">
                      {creator.follower_count ? formatNumber(creator.follower_count) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right text-gray-700">
                      {creator.engagement_rate ? `${creator.engagement_rate}%` : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`font-bold ${scoreToColor(creator.overall_score ?? 0)}`}>
                        {creator.overall_score ?? "—"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <StageBadge stage={creator.outreach_stage as any} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {creator.open_to_affiliate && <Badge variant="secondary" className="text-xs py-0 px-1.5">Aff</Badge>}
                        {creator.open_to_gifting && <Badge variant="outline" className="text-xs py-0 px-1.5">Gift</Badge>}
                        {creator.open_to_ugc_only && <Badge variant="outline" className="text-xs py-0 px-1.5">UGC</Badge>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
