class Api::V1::Auth::SessionsController < Devise::SessionsController
  respond_to :json
  before_action :authenticate_user!, only: :destroy

  def create
    self.resource = warden.authenticate!(auth_options)
    sign_in(resource_name, resource)

    token = request.env["warden-jwt_auth.token"] ||
            response.headers["Authorization"]&.split(" ")&.last

    render json: {
      token: token,
      user: {
        id: resource.id,
        role: resource.role,
        first_name: resource.first_name,
        email: resource.email
      }
    }, status: :ok
  end

  def destroy
    sign_out(resource_name)
    render json: { message: "logged_out" }, status: :ok
  end
end
