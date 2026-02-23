import re
from collections import Counter
from typing import Optional

from django.contrib.auth.hashers import make_password
from django.db.models import QuerySet
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Comment, Post, UserProfile
from .serializers import (
    CommentSerializer,
    LoginSerializer,
    PostSerializer,
    RegisterSerializer,
    UserProfileSerializer,
    UserSummarySerializer,
)


def parse_limit(raw_limit: Optional[str], default: int, max_value: int) -> int:
    try:
        value = int(raw_limit or default)
    except (TypeError, ValueError):
        value = default
    return max(1, min(value, max_value))


def resolve_author(payload: dict) -> Optional[UserProfile]:
    author_username = (payload.get('author_username') or '').strip()
    author_name = (payload.get('author_name') or '').strip()

    if author_username:
        return UserProfile.objects.filter(username=author_username).first()
    if author_name:
        return UserProfile.objects.filter(display_name__iexact=author_name).first()
    return None


def handle_to_username(handle: str) -> tuple[str, bool]:
    followed = handle.endswith('-followed')
    base = handle.replace('-followed', '').replace('-follow', '')
    return base.strip(), followed


def user_to_link(user: UserProfile) -> str:
    if user.username == 'kristine':
        return '/kristine'
    return f'/{user.username}-follow'


class HealthView(APIView):
    def get(self, request):
        return Response({'status': 'ok'})


class PostListCreateView(APIView):
    def get_queryset(self) -> QuerySet[Post]:
        return Post.objects.select_related('author').prefetch_related('comments__author').order_by('-created_at')

    def get(self, request):
        serializer = PostSerializer(self.get_queryset(), many=True)
        return Response(serializer.data)

    def post(self, request):
        content = (request.data.get('content') or '').strip()
        if not content:
            return Response({'detail': 'content is required'}, status=status.HTTP_400_BAD_REQUEST)

        author = resolve_author(request.data)
        if author is None:
            return Response(
                {'detail': 'author_username or author_name must match an existing user'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        post = Post.objects.create(author=author, content=content)
        serializer = PostSerializer(post)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class PostCommentCreateView(APIView):
    def post(self, request, post_id: int):
        post = Post.objects.filter(id=post_id).first()
        if post is None:
            return Response({'detail': 'Post not found'}, status=status.HTTP_404_NOT_FOUND)

        content = (request.data.get('content') or '').strip()
        if not content:
            return Response({'detail': 'content is required'}, status=status.HTTP_400_BAD_REQUEST)

        author = resolve_author(request.data)
        if author is None:
            return Response(
                {'detail': 'author_username or author_name must match an existing user'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        comment = Comment.objects.create(post=post, author=author, content=content)
        serializer = CommentSerializer(comment)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class RegisterView(APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserProfileSerializer(user).data, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        return Response({'message': 'Login successful', 'user': UserProfileSerializer(user).data})


class UserListView(APIView):
    def get(self, request):
        limit = parse_limit(request.query_params.get('limit'), default=20, max_value=100)
        users = UserProfile.objects.order_by('-followers_count', '-created_at')[:limit]
        serializer = UserSummarySerializer(users, many=True)
        return Response(serializer.data)


class UserDetailView(APIView):
    def get(self, request, username: str):
        user = UserProfile.objects.filter(username=username).first()
        if user is None:
            return Response({'detail': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
        return Response(UserProfileSerializer(user).data)


class LegacyProfileByHandleView(APIView):
    def get(self, request, handle: str):
        username, followed = handle_to_username(handle)
        user = UserProfile.objects.filter(username=username).first()
        if user is None:
            return Response({'detail': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        return Response(
            {
                'followed': followed,
                'profile': UserProfileSerializer(user).data,
            }
        )


class UserSettingsView(APIView):
    def patch(self, request, username: str):
        user = UserProfile.objects.filter(username=username).first()
        if user is None:
            return Response({'detail': 'User not found'}, status=status.HTTP_404_NOT_FOUND)

        email = request.data.get('email')
        password = request.data.get('password')
        pronouns = request.data.get('pronouns')
        bio = request.data.get('bio')
        avatar = request.data.get('avatar')
        display_name = request.data.get('display_name')

        if email is not None:
            user.email = email
        if password is not None and password != '':
            user.password = make_password(password)
        if pronouns is not None:
            user.pronouns = pronouns
        if bio is not None:
            user.bio = bio
        if avatar is not None:
            user.avatar = avatar
        if display_name is not None:
            user.display_name = display_name

        user.save()
        return Response(UserProfileSerializer(user).data)


class DiscoverView(APIView):
    def get(self, request):
        limit = parse_limit(request.query_params.get('limit'), default=7, max_value=25)
        user_limit = parse_limit(request.query_params.get('users_limit'), default=8, max_value=30)

        posts = Post.objects.order_by('-created_at')[:500]
        hashtag_counter: Counter[str] = Counter()
        for post in posts:
            hashtag_counter.update(tag.lower() for tag in re.findall(r'#\w+', post.content))

        trends = [
            {'tag': tag, 'posts': count}
            for tag, count in hashtag_counter.most_common(limit)
        ]

        suggestions = UserSummarySerializer(
            UserProfile.objects.order_by('-followers_count', '-created_at')[:user_limit],
            many=True,
        ).data

        return Response({'trends': trends, 'suggestions': suggestions})


class NotificationFeedView(APIView):
    def get(self, request):
        username = (request.query_params.get('username') or '').strip()
        viewer = UserProfile.objects.filter(username=username).first() if username else None
        limit = parse_limit(request.query_params.get('limit'), default=30, max_value=100)

        notifications: list[dict] = []

        recent_posts = Post.objects.select_related('author').order_by('-created_at')[: limit * 2]
        for post in recent_posts:
            if not post.author:
                continue
            if viewer and post.author_id == viewer.id:
                continue
            notifications.append(
                {
                    'id': f'post-{post.id}',
                    'type': 'post',
                    'username': post.author.username,
                    'name': post.author.display_name or post.author.username,
                    'avatar': post.author.avatar or '/img/tin.jpg',
                    'message': post.content,
                    'created_at': post.created_at,
                    'link': user_to_link(post.author),
                }
            )

        recent_comments = Comment.objects.select_related('author', 'post__author').order_by('-created_at')[: limit * 2]
        for comment in recent_comments:
            if not comment.author:
                continue
            if viewer and comment.author_id == viewer.id:
                continue
            notifications.append(
                {
                    'id': f'comment-{comment.id}',
                    'type': 'comment',
                    'username': comment.author.username,
                    'name': comment.author.display_name or comment.author.username,
                    'avatar': comment.author.avatar or '/img/tin.jpg',
                    'message': comment.content,
                    'created_at': comment.created_at,
                    'link': user_to_link(comment.author),
                }
            )

        notifications.sort(key=lambda item: item['created_at'], reverse=True)
        return Response(notifications[:limit])


class RecentCommentsView(APIView):
    def get(self, request):
        limit = parse_limit(request.query_params.get('limit'), default=20, max_value=100)
        comments = Comment.objects.select_related('author').order_by('-created_at')[:limit]
        serializer = CommentSerializer(comments, many=True)
        return Response(serializer.data)
