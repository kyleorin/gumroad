import * as React from "react";
import { Bar, XAxis, YAxis, Cell, BarChart, ResponsiveContainer, Tooltip, TooltipProps } from "recharts";

import { fetchContentPageAnalytics, ContentPageAnalytics as ContentPageAnalyticsData } from "$app/data/content_page_analytics";
import { assertResponseError } from "$app/utils/request";

import { Icon } from "$app/components/Icons";
import { LoadingSpinner } from "$app/components/LoadingSpinner";
import { showAlert } from "$app/components/server-components/Alert";

type PageData = ContentPageAnalyticsData["pages"][number];

const CustomTooltip = ({ active, payload }: TooltipProps<number, string>) => {
  if (!active || !payload?.[0]) return null;

  const data = payload[0].payload as PageData;
  return (
    <div className="rounded border border-border bg-filled p-2 text-sm shadow-lg">
      <div className="font-bold">{data.title}</div>
      <div>
        <strong>{data.views}</strong> {data.views === 1 ? "view" : "views"}
      </div>
      <div>
        <strong>{data.unique_viewers}</strong> unique {data.unique_viewers === 1 ? "viewer" : "viewers"}
      </div>
    </div>
  );
};

export const ContentPageAnalytics = ({
  productId,
  variantId,
  onPageClick,
}: {
  productId: string;
  variantId: string | null;
  onPageClick: (pageId: string) => void;
}) => {
  const [analytics, setAnalytics] = React.useState<ContentPageAnalyticsData | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [selectedBarIndex, setSelectedBarIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    const loadAnalytics = async () => {
      setIsLoading(true);
      try {
        const data = await fetchContentPageAnalytics(productId, variantId);
        setAnalytics(data);
      } catch (error) {
        assertResponseError(error);
        showAlert("Failed to load page analytics", "error");
      } finally {
        setIsLoading(false);
      }
    };

    void loadAnalytics();
  }, [productId, variantId]);

  if (isLoading) {
    return (
      <div className="flex min-h-40 items-center justify-center">
        <LoadingSpinner className="size-8" />
      </div>
    );
  }

  if (!analytics || analytics.pages.length === 0) {
    return (
      <div className="flex min-h-40 flex-col items-center justify-center gap-2 text-muted">
        <Icon name="bar-chart" className="size-8" />
        <p>No page view data available yet</p>
      </div>
    );
  }

  const maxViews = Math.max(...analytics.pages.map((p) => p.views), 1);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h4 className="font-bold">Page Views (Last 30 days)</h4>
        <div className="text-sm text-muted">
          {analytics.total_views} total views &middot; {analytics.total_unique_viewers} unique viewers
        </div>
      </div>

      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={analytics.pages}
            layout="vertical"
            margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
          >
            <XAxis type="number" domain={[0, maxViews]} hide />
            <YAxis
              type="category"
              dataKey="title"
              width={120}
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(var(--foreground), 0.05)" }} />
            <Bar
              dataKey="views"
              radius={[0, 4, 4, 0]}
              onClick={(data: PageData) => onPageClick(data.id)}
              style={{ cursor: "pointer" }}
            >
              {analytics.pages.map((_, index) => (
                <Cell
                  key={index}
                  className={selectedBarIndex === index ? "fill-accent" : "fill-foreground/20 hover:fill-foreground/30"}
                  onMouseEnter={() => setSelectedBarIndex(index)}
                  onMouseLeave={() => setSelectedBarIndex(null)}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="text-center text-xs text-muted">Click a bar to navigate to that page</p>
    </div>
  );
};
