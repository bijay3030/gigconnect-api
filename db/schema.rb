# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.0].define(version: 2026_04_09_121413) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "bookings", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "technician_profile_id", null: false
    t.bigint "service_category_id", null: false
    t.integer "status"
    t.datetime "scheduled_at"
    t.string "address"
    t.text "description"
    t.decimal "quoted_price"
    t.decimal "final_price"
    t.integer "payment_status"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["service_category_id"], name: "index_bookings_on_service_category_id"
    t.index ["technician_profile_id"], name: "index_bookings_on_technician_profile_id"
    t.index ["user_id"], name: "index_bookings_on_user_id"
  end

  create_table "notifications", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.string "title"
    t.text "body"
    t.string "notifiable_type"
    t.integer "notifiable_id"
    t.datetime "read_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_notifications_on_user_id"
  end

  create_table "reviews", force: :cascade do |t|
    t.bigint "booking_id", null: false
    t.bigint "user_id", null: false
    t.bigint "technician_profile_id", null: false
    t.integer "rating"
    t.text "comment"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["booking_id"], name: "index_reviews_on_booking_id"
    t.index ["technician_profile_id"], name: "index_reviews_on_technician_profile_id"
    t.index ["user_id"], name: "index_reviews_on_user_id"
  end

  create_table "service_categories", force: :cascade do |t|
    t.string "name"
    t.string "icon_url"
    t.text "description"
    t.boolean "is_active"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "technician_profiles", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.text "bio"
    t.decimal "hourly_rate"
    t.boolean "is_verified"
    t.boolean "is_available"
    t.decimal "avg_rating"
    t.integer "total_jobs"
    t.string "location"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_technician_profiles_on_user_id"
  end

  create_table "technician_services", force: :cascade do |t|
    t.bigint "technician_profile_id", null: false
    t.bigint "service_category_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["service_category_id"], name: "index_technician_services_on_service_category_id"
    t.index ["technician_profile_id"], name: "index_technician_services_on_technician_profile_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "email"
    t.integer "role"
    t.string "first_name"
    t.string "last_name"
    t.string "phone"
    t.string "avatar_url"
    t.boolean "is_active"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "encrypted_password", default: "", null: false
    t.string "jti", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["jti"], name: "index_users_on_jti", unique: true
  end

  add_foreign_key "bookings", "service_categories"
  add_foreign_key "bookings", "technician_profiles"
  add_foreign_key "bookings", "users"
  add_foreign_key "notifications", "users"
  add_foreign_key "reviews", "bookings"
  add_foreign_key "reviews", "technician_profiles"
  add_foreign_key "reviews", "users"
  add_foreign_key "technician_profiles", "users"
  add_foreign_key "technician_services", "service_categories"
  add_foreign_key "technician_services", "technician_profiles"
end
