class Api::V1::Public::TechniciansController < Api::V1::Public::BaseController
  def index
    technicians = TechnicianProfile
      .includes(:user, :service_categories)
      .where(is_available: true)
      .order(avg_rating: :desc, total_jobs: :desc)

    render json: {
      technicians: technicians.map { |technician| serialize_card(technician) }
    }
  end

  def show
    technician = TechnicianProfile
      .includes(:user, :service_categories)
      .find(params[:id])

    render json: { technician: serialize_detail(technician) }
  end

  private

  def serialize_card(technician)
    {
      id: technician.id,
      name: [technician.user.first_name, technician.user.last_name].compact.join(" ").strip,
      location: technician.location,
      avg_rating: technician.avg_rating,
      total_jobs: technician.total_jobs,
      hourly_rate: technician.hourly_rate,
      is_verified: technician.is_verified,
      service_categories: technician.service_categories.order(:name).pluck(:name)
    }
  end

  def serialize_detail(technician)
    serialize_card(technician).merge(
      bio: technician.bio,
      is_available: technician.is_available
    )
  end
end
