# frozen_string_literal: true

class Api::Internal::ContentPageAnalyticsController < Api::Internal::BaseController
  include FetchProductByUniquePermalink

  before_action :authenticate_user!
  before_action :fetch_product_by_unique_permalink, only: :index

  def index
    e404 if @product.user != current_seller

    service = RichContentPageAnalyticsService.new(
      product: @product,
      variant_id: params[:variant_id],
      start_date: parse_date(params[:start_date]),
      end_date: parse_date(params[:end_date])
    )

    render json: {
      pages: service.page_views_by_content,
      total_views: service.total_views,
      total_unique_viewers: service.total_unique_viewers
    }
  end

  private
    def parse_date(date_string)
      return nil if date_string.blank?
      Time.zone.parse(date_string)
    rescue ArgumentError
      nil
    end
end
