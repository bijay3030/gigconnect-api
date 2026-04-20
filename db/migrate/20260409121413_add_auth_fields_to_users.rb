class AddAuthFieldsToUsers < ActiveRecord::Migration[8.0]
  def change
    add_column :users, :encrypted_password, :string, null: false, default: ""
    add_column :users, :jti, :string, null: false
    add_index :users, :jti, unique: true
  end
end
