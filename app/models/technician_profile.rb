class TechnicianProfile < ApplicationRecord
  belongs_to :user
  has_many :technician_services, dependent: :destroy
  has_many :service_categories, through: :technician_services
  has_many :bookings, dependent: :nullify
end
