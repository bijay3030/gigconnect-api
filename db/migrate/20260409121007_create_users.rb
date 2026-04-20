class CreateUsers < ActiveRecord::Migration[8.0]
  def change
    create_table :users do |t|
      t.string :email
      t.integer :role
      t.string :first_name
      t.string :last_name
      t.string :phone
      t.string :avatar_url
      t.boolean :is_active

      t.timestamps
    end
    add_index :users, :email, unique: true
  end
end
