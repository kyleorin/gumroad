# frozen_string_literal: true

class RichContentPageViewsController < ApplicationController
  skip_before_action :check_suspended

  def create
    render json: { success: create_page_view!(params) }
  end

  private
    def create_page_view!(params)
      return false if params[:url_redirect_id].blank? || params[:rich_content_id].blank?

      url_redirect_id = ObfuscateIds.decrypt(params[:url_redirect_id])
      url_redirect = UrlRedirect.find_by(id: url_redirect_id)
      return false unless url_redirect

      rich_content_id = RichContent.find_by(external_id: params[:rich_content_id])&.id
      return false unless rich_content_id

      purchase_id = params[:purchase_id].present? ? ObfuscateIds.decrypt(params[:purchase_id]) : url_redirect.purchase_id
      link_id = url_redirect.link_id

      RichContentPageView.create_page_view!(
        rich_content_id:,
        link_id:,
        url_redirect_id:,
        purchase_id:,
        ip_address: request.remote_ip
      )
      true
    rescue ActiveRecord::RecordNotFound, ActiveRecord::RecordInvalid
      false
    end
end
