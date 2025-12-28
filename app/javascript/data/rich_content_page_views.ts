import { request } from "$app/utils/request";

export const createRichContentPageView = async (data: {
  richContentId: string;
  urlRedirectId: string;
  purchaseId: string | null;
}) => {
  await request({
    method: "POST",
    url: Routes.rich_content_page_views_path({ format: "json" }),
    accept: "json",
    data: {
      rich_content_id: data.richContentId,
      url_redirect_id: data.urlRedirectId,
      purchase_id: data.purchaseId,
    },
  });
};
