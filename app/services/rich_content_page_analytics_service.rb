# frozen_string_literal: true

class RichContentPageAnalyticsService
  def initialize(product:, variant_id: nil, start_date: nil, end_date: nil)
    @product = product
    @variant_id = variant_id
    @start_date = start_date || 30.days.ago.beginning_of_day
    @end_date = end_date || Time.current.end_of_day
  end

  def page_views_by_content
    rich_contents = fetch_rich_contents

    page_views = RichContentPageView
      .where(rich_content_id: rich_contents.map(&:id))
      .where(viewed_at: @start_date..@end_date)
      .group(:rich_content_id)
      .count

    unique_viewers = RichContentPageView
      .where(rich_content_id: rich_contents.map(&:id))
      .where(viewed_at: @start_date..@end_date)
      .group(:rich_content_id)
      .distinct
      .count(:purchase_id)

    rich_contents.map do |content|
      {
        id: content.external_id,
        title: content.title.presence || "Untitled",
        position: content.position,
        views: page_views[content.id] || 0,
        unique_viewers: unique_viewers[content.id] || 0
      }
    end.sort_by { |c| c[:position] }
  end

  def total_views
    rich_contents = fetch_rich_contents

    RichContentPageView
      .where(rich_content_id: rich_contents.map(&:id))
      .where(viewed_at: @start_date..@end_date)
      .count
  end

  def total_unique_viewers
    rich_contents = fetch_rich_contents

    RichContentPageView
      .where(rich_content_id: rich_contents.map(&:id))
      .where(viewed_at: @start_date..@end_date)
      .distinct
      .count(:purchase_id)
  end

  private
    def fetch_rich_contents
      @rich_contents ||= begin
        if @variant_id.present? && !@product.has_same_rich_content_for_all_variants?
          variant = @product.base_variants.find_by(external_id: @variant_id)
          return [] unless variant

          variant.alive_rich_contents.order(:position)
        elsif @product.has_product_level_rich_content?
          @product.alive_rich_contents.order(:position)
        else
          # Aggregate across all variants when no specific variant is selected
          @product.alive_variants.flat_map(&:alive_rich_contents).sort_by(&:position)
        end
      end
    end
end
