class Api::V1::Technician::AvailabilityController < Api::V1::ApplicationController
  def show
    render json: { is_available: current_user.technician_profile.is_available }
  end

  def update
    if current_user.technician_profile.update(is_available: params[:is_available])
      render json: { is_available: current_user.technician_profile.is_available }
    else
      render json: { errors: current_user.technician_profile.errors.full_messages }, status: :unprocessable_entity
    end
  end
end
