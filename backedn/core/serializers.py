from django.contrib.auth.hashers import check_password, make_password
from rest_framework import serializers

from .models import Comment, Post, UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    posts_count = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = [
            'id',
            'username',
            'display_name',
            'email',
            'pronouns',
            'bio',
            'avatar',
            'followers_count',
            'following_count',
            'posts_count',
        ]

    def get_posts_count(self, obj: UserProfile) -> int:
        return obj.posts.count()


class UserSummarySerializer(serializers.ModelSerializer):
    posts_count = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = [
            'id',
            'username',
            'display_name',
            'avatar',
            'followers_count',
            'following_count',
            'posts_count',
        ]

    def get_posts_count(self, obj: UserProfile) -> int:
        return obj.posts.count()


class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['username', 'email', 'password', 'pronouns']
        extra_kwargs = {
            'password': {'write_only': True},
            'pronouns': {'required': False, 'allow_blank': True},
        }

    def validate_password(self, value: str) -> str:
        if len(value) < 6:
            raise serializers.ValidationError('Password must be at least 6 characters long.')
        return value

    def create(self, validated_data):
        raw_password = validated_data.pop('password')
        username = validated_data.get('username', '')
        user = UserProfile.objects.create(
            password=make_password(raw_password),
            display_name=username,
            avatar='/img/tin.jpg',
            **validated_data,
        )
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')
        user = UserProfile.objects.filter(username=username).first()
        if user is None or not check_password(password, user.password):
            raise serializers.ValidationError('Invalid username or password.')
        attrs['user'] = user
        return attrs


class CommentSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    author_image = serializers.SerializerMethodField()
    author_username = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ['id', 'post', 'author_name', 'author_image', 'author_username', 'content', 'created_at']
        read_only_fields = ['id', 'created_at', 'author_name', 'author_image', 'author_username', 'post']

    def get_author_name(self, obj: Comment) -> str:
        if obj.author:
            return obj.author.display_name or obj.author.username
        return 'Anonymous'

    def get_author_image(self, obj: Comment) -> str:
        if obj.author and obj.author.avatar:
            return obj.author.avatar
        return '/img/tin.jpg'

    def get_author_username(self, obj: Comment) -> str:
        if obj.author:
            return obj.author.username
        return ''


class PostSerializer(serializers.ModelSerializer):
    author_name = serializers.SerializerMethodField()
    author_image = serializers.SerializerMethodField()
    author_username = serializers.SerializerMethodField()
    comments = CommentSerializer(many=True, read_only=True)

    class Meta:
        model = Post
        fields = ['id', 'author_name', 'author_image', 'author_username', 'content', 'created_at', 'comments']
        read_only_fields = ['id', 'created_at', 'author_name', 'author_image', 'author_username', 'comments']

    def get_author_name(self, obj: Post) -> str:
        if obj.author:
            return obj.author.display_name or obj.author.username
        return 'Anonymous'

    def get_author_image(self, obj: Post) -> str:
        if obj.author and obj.author.avatar:
            return obj.author.avatar
        return '/img/tin.jpg'

    def get_author_username(self, obj: Post) -> str:
        if obj.author:
            return obj.author.username
        return ''
