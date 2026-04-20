class Api::V1::Technician::EarningsController < Api::V1::ApplicationController
  def index
    profile = current_user.technician_profile
    bookings = profile.bookings

    total_earnings = bookings.where(status: :completed).sum(:quoted_price)
    pending_earnings = bookings.where(status: [:confirmed, :in_progress]).sum(:quoted_price)
    total_jobs = bookings.count
    completed_jobs = bookings.where(status: :completed).count

    render json: {
      earnings: {
        total: total_earnings,
        pending: pending_earnings,
        total_jobs: total_jobs,
        completed_jobs: completed_jobs,
        avg_rating: profile.avg_rating
      }
    }
  end
end
