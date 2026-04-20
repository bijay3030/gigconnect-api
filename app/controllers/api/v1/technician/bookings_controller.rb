class Api::V1::Technician::BookingsController < Api::V1::ApplicationController
  before_action :ensure_technician!

  def index
    bookings = current_user.technician_profile.bookings
      .includes(:user, :service_category)
      .order(scheduled_at: :asc)

    render json: {
      bookings: bookings.map { |b| serialize_booking(b) }
    }
  end

  def show
    booking = current_user.technician_profile.bookings.find(params[:id])
    render json: { booking: serialize_booking(booking) }
  end

  def update
    booking = current_user.technician_profile.bookings.find(params[:id])
    if booking.update(status: params[:status])
      render json: { booking: serialize_booking(booking) }
    else
      render json: { errors: booking.errors.full_messages }, status: :unprocessable_entity
    end
  end

  private

  def ensure_technician!
    render json: { error: "Not a technician" }, status: :forbidden unless current_user.technician?
  end

  def serialize_booking(booking)
    {
      id: booking.id,
      status: booking.status,
      scheduled_at: booking.scheduled_at,
      quoted_price: booking.quoted_price,
      customer: {
        id: booking.user.id,
        name: booking.user.full_name,
        avatar_url: booking.user.avatar_url,
        phone: booking.user.phone
      },
      category: booking.service_category.name,
      description: booking.description
    }
  end
end
