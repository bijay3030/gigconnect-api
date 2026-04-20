class CreateBookings < ActiveRecord::Migration[8.0]
  def change
    create_table :bookings do |t|
      t.references :user, null: false, foreign_key: true
      t.references :technician_profile, null: false, foreign_key: true
      t.references :service_category, null: false, foreign_key: true
      t.integer :status
      t.datetime :scheduled_at
      t.string :address
      t.text :description
      t.decimal :quoted_price
      t.decimal :final_price
      t.integer :payment_status

      t.timestamps
    end
  end
end
