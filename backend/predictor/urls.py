from django.urls import path
from . import views
 
urlpatterns = [
    path('predict/',         views.predict,          name='predict'),
    path('register/',        views.register,         name='register'),
    path('login/',           views.login_view,        name='login'),
    path('change-password/', views.change_password,  name='change_password'),
]
 


