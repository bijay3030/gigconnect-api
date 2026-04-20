class TechnicianService < ApplicationRecord
  belongs_to :technician_profile
  belongs_to :service_category
end
