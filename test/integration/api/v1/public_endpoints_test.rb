require "test_helper"

class Api::V1::PublicEndpointsTest < ActionDispatch::IntegrationTest
  fixtures :none

  setup do
    @active_category = ServiceCategory.create!(
      name: "Plumbing",
      is_active: true
    )
    @inactive_category = ServiceCategory.create!(
      name: "Legacy",
      is_active: false
    )

    @technician_user = User.create!(
      email: "tech-public@example.com",
      password: "password123",
      role: :technician,
      first_name: "Tech",
      last_name: "One"
    )

    @technician_profile = TechnicianProfile.create!(
      user: @technician_user,
      bio: "Licensed plumber",
      hourly_rate: 40,
      is_verified: true,
      is_available: true,
      avg_rating: 4.7,
      total_jobs: 12,
      location: "Kathmandu"
    )

    TechnicianService.create!(
      technician_profile: @technician_profile,
      service_category: @active_category
    )
  end

  test "GET /api/v1/service_categories returns only active categories" do
    get "/api/v1/service_categories"

    assert_response :success
    body = JSON.parse(response.body)

    assert_equal 1, body.fetch("categories").size
    assert_equal @active_category.id, body.fetch("categories").first.fetch("id")
  end

  test "GET /api/v1/technicians returns public technician cards without auth" do
    get "/api/v1/technicians"

    assert_response :success
    body = JSON.parse(response.body)
    technician = body.fetch("technicians").first

    assert_equal @technician_profile.id, technician.fetch("id")
    assert_equal "Tech One", technician.fetch("name")
    assert_equal ["Plumbing"], technician.fetch("service_categories")
  end

  test "GET /api/v1/technicians/:id returns technician detail without auth" do
    get "/api/v1/technicians/#{@technician_profile.id}"

    assert_response :success
    body = JSON.parse(response.body)
    technician = body.fetch("technician")

    assert_equal @technician_profile.id, technician.fetch("id")
    assert_equal "Licensed plumber", technician.fetch("bio")
    assert_equal ["Plumbing"], technician.fetch("service_categories")
  end
end
