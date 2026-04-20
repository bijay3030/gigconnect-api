class Api::V1::Public::ServiceCategoriesController < Api::V1::Public::BaseController
  def index
    categories = ServiceCategory.where(is_active: true).order(:name)

    render json: {
      categories: categories.map { |category| serialize_category(category) }
    }
  end

  private

  def serialize_category(category)
    {
      id: category.id,
      name: category.name,
      icon_url: category.icon_url,
      description: category.description
    }
  end
end
