from django.urls import path

from .views import (
    DiscoverView,
    HealthView,
    LoginView,
    LegacyProfileByHandleView,
    NotificationFeedView,
    PostCommentCreateView,
    PostListCreateView,
    RecentCommentsView,
    RegisterView,
    UserDetailView,
    UserListView,
    UserSettingsView,
)

urlpatterns = [
    path('health/', HealthView.as_view(), name='health'),
    path('discover/', DiscoverView.as_view(), name='discover'),
    path('notifications/', NotificationFeedView.as_view(), name='notifications'),
    path('comments/recent/', RecentCommentsView.as_view(), name='recent-comments'),
    path('posts/', PostListCreateView.as_view(), name='post-list-create'),
    path('posts/<int:post_id>/comments/', PostCommentCreateView.as_view(), name='post-comment-create'),
    path('auth/register/', RegisterView.as_view(), name='auth-register'),
    path('auth/login/', LoginView.as_view(), name='auth-login'),
    path('users/', UserListView.as_view(), name='users-list'),
    path('users/<str:username>/', UserDetailView.as_view(), name='user-detail'),
    path('users/<str:username>/settings/', UserSettingsView.as_view(), name='user-settings'),
    path('profiles/legacy/<str:handle>/', LegacyProfileByHandleView.as_view(), name='legacy-profile'),
]
