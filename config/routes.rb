Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do

      # Auth (public)
      post   "auth/register", to: "auth/registrations#create"
      post   "auth/login",    to: "auth/sessions#create"
      delete "auth/logout",   to: "auth/sessions#destroy"

      # Public browse
      get "service_categories", to: "public/service_categories#index"
      get "technicians",        to: "public/technicians#index"
      get "workers",            to: "public/technicians#index" # Alias for frontend
      get "technicians/:id",    to: "public/technicians#show"
      get "workers/:id",        to: "public/technicians#show" # Alias for frontend

      # User layer
      namespace :user do
        resources :bookings, only: %i[index show create destroy]
        resources :reviews,  only: %i[create]
        resource  :profile,  only: %i[show update]
      end
      # Aliases for frontend convenience
      get  "workers",     to: "public/technicians#index"
      get  "workers/:id", to: "public/technicians#show"
      post "bookings",    to: "user/bookings#create"

      # Technician layer
      namespace :technician do
        resource  :profile,      only: %i[show update]
        resources :bookings,     only: %i[index show update]
        get  "earnings",      to: "earnings#index"
        get  "availability",  to: "availability#show"
        patch "availability", to: "availability#update"
      end

      # Admin layer
      namespace :admin do
        get "dashboard", to: "dashboard#index"
        resources :users,              only: %i[index show update destroy]
        resources :technicians,        only: %i[index show update destroy]
        resources :bookings,           only: %i[index show update]
        resources :service_categories
        get "reports/revenue"
        get "reports/bookings"
      end
    end
  end

  get "up" => "rails/health#show", as: :rails_health_check
end
