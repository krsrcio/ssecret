from django.db import models


class UserProfile(models.Model):
    username = models.CharField(max_length=50, unique=True)
    display_name = models.CharField(max_length=100, blank=True)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=255)
    pronouns = models.CharField(max_length=32, blank=True, default='')
    bio = models.TextField(blank=True, default='')
    avatar = models.CharField(max_length=255, blank=True, default='/img/tin.jpg')
    followers_count = models.PositiveIntegerField(default=0)
    following_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['username']

    def __str__(self) -> str:
        return self.username


class Post(models.Model):
    author = models.ForeignKey(
        UserProfile,
        on_delete=models.SET_NULL,
        related_name='posts',
        blank=True,
        null=True,
    )
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self) -> str:
        author_name = self.author.display_name if self.author and self.author.display_name else 'Unknown'
        return f'{author_name}: {self.content[:40]}'


class Comment(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name='comments')
    author = models.ForeignKey(
        UserProfile,
        on_delete=models.SET_NULL,
        related_name='comments',
        blank=True,
        null=True,
    )
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self) -> str:
        author_name = self.author.display_name if self.author and self.author.display_name else 'Unknown'
        return f'{author_name}: {self.content[:40]}'
