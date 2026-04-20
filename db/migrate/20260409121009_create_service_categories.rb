class CreateServiceCategories < ActiveRecord::Migration[8.0]
  def change
    create_table :service_categories do |t|
      t.string :name
      t.string :icon_url
      t.text :description
      t.boolean :is_active

      t.timestamps
    end
  end
end
