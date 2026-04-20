class CreateTechnicianProfiles < ActiveRecord::Migration[8.0]
  def change
    create_table :technician_profiles do |t|
      t.references :user, null: false, foreign_key: true
      t.text :bio
      t.decimal :hourly_rate
      t.boolean :is_verified
      t.boolean :is_available
      t.decimal :avg_rating
      t.integer :total_jobs
      t.string :location

      t.timestamps
    end
  end
end
