class CreateTechnicianServices < ActiveRecord::Migration[8.0]
  def change
    create_table :technician_services do |t|
      t.references :technician_profile, null: false, foreign_key: true
      t.references :service_category, null: false, foreign_key: true

      t.timestamps
    end
  end
end
