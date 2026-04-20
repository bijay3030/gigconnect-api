class Api::V1::Auth::RegistrationsController < Devise::RegistrationsController
  respond_to :json

  def create
    role = registration_params[:role].presence || "user"

    unless %w[user technician].include?(role)
      return render json: { errors: ["Role must be user or technician"] }, status: :unprocessable_entity
    end

    user = User.new(registration_params.merge(role: role))

    User.transaction do
      user.save!
      user.create_technician_profile! if user.technician?
    end

    render json: {
      user: {
        id: user.id,
        role: user.role,
        first_name: user.first_name,
        email: user.email
      }
    }, status: :created
  rescue ActiveRecord::RecordInvalid
    render json: { errors: user.errors.full_messages }, status: :unprocessable_entity
  end

  private

  def registration_params
    params.require(:user).permit(
      :email,
      :password,
      :password_confirmation,
      :role,
      :first_name,
      :last_name,
      :phone,
      :avatar_url
    )
  end
end
