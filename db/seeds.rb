# Service categories
categories = %w[Plumbing Carpentry Electrical Painting Cleaning Roofing HVAC Landscaping]
cats = categories.map { |name| ServiceCategory.create!(name:, is_active: true) }

# Admin
User.create!(
  email: "admin@gigconnect.com",
  password: "password123",
  role: :admin,
  first_name: "Super",
  last_name: "Admin",
  is_active: true
)

# Technicians
5.times do |i|
  user = User.create!(
    email: "tech#{i + 1}@gigconnect.com",
    password: "password123",
    role: :technician,
    first_name: "Tech",
    last_name: "User#{i + 1}",
    is_active: true
  )

  profile = TechnicianProfile.create!(
    user:,
    bio: "Experienced professional ##{i + 1}",
    hourly_rate: rand(30..80),
    is_verified: true,
    is_available: true,
    avg_rating: rand(3.5..5.0).round(1),
    total_jobs: rand(10..200),
    location: "City #{i + 1}"
  )

  cats.sample(2).each do |category|
    profile.technician_services.create!(service_category: category)
  end
end

# Users with bookings
3.times do |i|
  user = User.create!(
    email: "user#{i + 1}@gigconnect.com",
    password: "password123",
    role: :user,
    first_name: "Customer",
    last_name: (i + 1).to_s,
    is_active: true
  )

  Booking.create!(
    user:,
    technician_profile: TechnicianProfile.first,
    service_category: cats.first,
    status: :completed,
    scheduled_at: 3.days.ago,
    address: "123 Main St",
    description: "Sample job",
    quoted_price: 120,
    final_price: 115,
    payment_status: :paid
  )
end

puts "Seeded: 1 admin, 5 technicians, 3 users, #{Booking.count} bookings"
