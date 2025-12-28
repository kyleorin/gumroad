# frozen_string_literal: true

class RichContentPageView < ApplicationRecord
  include TimestampScopes

  belongs_to :rich_content
  belongs_to :link
  belongs_to :purchase, optional: true
  belongs_to :url_redirect

  validates :viewed_at, presence: true

  class << self
    def create_page_view!(rich_content_id:, link_id:, url_redirect_id:, purchase_id: nil, ip_address: nil)
      create!(
        rich_content_id:,
        link_id:,
        url_redirect_id:,
        purchase_id:,
        ip_address:,
        viewed_at: Time.current
      )
    end
  end
end
