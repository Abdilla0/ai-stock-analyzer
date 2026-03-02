from django.urls import path
from . import views

urlpatterns = [
    path('analyze', views.analyze, name='analyze'),
    path('news', views.news, name='news'),
    path('compare', views.compare, name='compare'),
    path('health', views.health, name='health'),
]
