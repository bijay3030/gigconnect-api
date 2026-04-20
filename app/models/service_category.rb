class ServiceCategory < ApplicationRecord
  has_many :technician_services, dependent: :destroy
  has_many :technician_profiles, through: :technician_services
  has_many :bookings, dependent: :nullify
end
