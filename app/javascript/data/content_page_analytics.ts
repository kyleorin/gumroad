import { cast } from "ts-safe-cast";

import { request, ResponseError } from "$app/utils/request";

export type ContentPageAnalytics = {
  pages: {
    id: string;
    title: string;
    position: number;
    views: number;
    unique_viewers: number;
  }[];
  total_views: number;
  total_unique_viewers: number;
};

export const fetchContentPageAnalytics = async (
  productId: string,
  variantId?: string | null,
  startDate?: string,
  endDate?: string,
): Promise<ContentPageAnalytics> => {
  const params: Record<string, string> = {};
  if (variantId) params.variant_id = variantId;
  if (startDate) params.start_date = startDate;
  if (endDate) params.end_date = endDate;

  const response = await request({
    method: "GET",
    url: Routes.internal_product_content_page_analytics_index_path(productId, { params }),
    accept: "json",
  });

  if (!response.ok) throw new ResponseError();

  return cast<ContentPageAnalytics>(await response.json());
};
