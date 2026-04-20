class Booking < ApplicationRecord
  belongs_to :user
  belongs_to :technician_profile
  belongs_to :service_category

  enum :status, {
    pending: 0,
    confirmed: 1,
    in_progress: 2,
    completed: 3,
    cancelled: 4
  }

  enum :payment_status, {
    unpaid: 0,
    paid: 1,
    refunded: 2
  }
end
