class Api::V1::Public::BaseController < Api::V1::ApplicationController
  skip_before_action :authenticate_user!
end
