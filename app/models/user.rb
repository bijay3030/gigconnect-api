class User < ApplicationRecord
  include Devise::JWT::RevocationStrategies::JTIMatcher

  devise :database_authenticatable, :registerable,
         :jwt_authenticatable, jwt_revocation_strategy: self

  enum :role, { user: 0, technician: 1, admin: 2 }

  has_one :technician_profile, dependent: :destroy
  has_many :bookings, dependent: :destroy

  def full_name
    [first_name, last_name].compact.join(" ").strip
  end
end
