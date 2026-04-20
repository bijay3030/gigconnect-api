class Api::V1::User::BookingsController < Api::V1::ApplicationController
  def index
    bookings = current_user.bookings
      .includes(:technician_profile, :service_category)
      .order(created_at: :desc)

    render json: {
      bookings: bookings.map { |b| serialize_booking(b) }
    }
  end

  def show
    booking = current_user.bookings.find(params[:id])
    render json: { booking: serialize_booking(booking) }
  end

  def create
    technician = TechnicianProfile.find(params[:workerId])
    
    # Use provided category_id or default to the technician's first category
    category_id = params[:serviceCategoryId] || technician.service_category_ids.first

    booking = current_user.bookings.new(
      technician_profile: technician,
      service_category_id: category_id,
      scheduled_at: params[:date],
      description: params[:description],
      quoted_price: technician.hourly_rate * (params[:hours].to_f || 1),
      status: :pending,
      payment_status: :unpaid
    )

    if booking.save
      render json: { booking: serialize_booking(booking) }, status: :created
    else
      render json: { errors: booking.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    booking = current_user.bookings.find(params[:id])
    if booking.pending?
      booking.cancelled!
      render json: { message: "Booking cancelled" }
    else
      render json: { error: "Cannot cancel a booking that is not pending" }, status: :unprocessable_entity
    end
  end

  private

  def serialize_booking(booking)
    {
      id: booking.id,
      status: booking.status,
      scheduled_at: booking.scheduled_at,
      quoted_price: booking.quoted_price,
      technician: {
        id: booking.technician_profile.id,
        name: booking.technician_profile.user.full_name,
        avatar_url: booking.technician_profile.user.avatar_url
      },
      category: booking.service_category.name
    }
  end
end
