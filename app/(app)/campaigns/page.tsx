import { Header } from "@/components/layout/header"
import { getCampaigns } from "@/actions/campaigns"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus, Megaphone, Calendar } from "lucide-react"
import { formatDate } from "@/lib/utils"

const TYPE_LABELS: Record<string, string> = {
  affiliate_push: "Affiliate Push",
  gifting: "Gifting",
  ugc_content: "UGC Content",
  whitelisting: "Whitelisting",
  collab_post: "Collab Post",
  seasonal_launch: "Seasonal Launch",
}

export default async function CampaignsPage() {
  const campaigns = await getCampaigns()

  return (
    <div className="flex flex-col flex-1">
      <Header title="Campaigns" subtitle={`${campaigns.length} campaigns`} />
      <main className="flex-1 p-6">
        <div className="flex justify-end mb-4">
          <Button size="sm">
            <Plus className="h-4 w-4 mr-1.5" />New Campaign
          </Button>
        </div>

        {campaigns.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Megaphone className="h-10 w-10 text-gray-300 mb-3" />
            <p className="text-gray-500 font-medium">No campaigns yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {campaigns.map((c) => (
              <Link key={c.id} href={`/campaigns/${c.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardContent className="pt-5">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <h3 className="font-semibold text-gray-900 leading-tight">{c.name}</h3>
                      <Badge variant={c.active ? "success" : "outline"} className="text-xs shrink-0">
                        {c.active ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="flex gap-1.5 mb-3">
                      <Badge variant="secondary" className="text-xs">{TYPE_LABELS[c.type] ?? c.type}</Badge>
                    </div>
                    {c.description && (
                      <p className="text-xs text-gray-500 line-clamp-2 mb-3">{c.description}</p>
                    )}
                    {c.product_focus && (
                      <p className="text-xs text-gray-600"><span className="font-medium">Product:</span> {c.product_focus}</p>
                    )}
                    {(c.start_date || c.end_date) && (
                      <div className="flex items-center gap-1.5 mt-2 text-xs text-gray-400">
                        <Calendar className="h-3 w-3" />
                        {formatDate(c.start_date)} — {formatDate(c.end_date)}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
