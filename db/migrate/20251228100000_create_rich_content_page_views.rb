# frozen_string_literal: true

class CreateRichContentPageViews < ActiveRecord::Migration[7.1]
  def change
    create_table :rich_content_page_views do |t|
      t.bigint :rich_content_id, null: false
      t.bigint :link_id, null: false
      t.bigint :purchase_id
      t.bigint :url_redirect_id, null: false
      t.string :ip_address
      t.datetime :viewed_at, null: false

      t.timestamps
    end

    add_index :rich_content_page_views, :rich_content_id
    add_index :rich_content_page_views, :link_id
    add_index :rich_content_page_views, :purchase_id
    add_index :rich_content_page_views, [:link_id, :rich_content_id]
    add_index :rich_content_page_views, [:link_id, :viewed_at]
  end
end
