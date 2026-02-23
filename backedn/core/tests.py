from django.test import TestCase
from django.contrib.auth.hashers import make_password

from .models import UserProfile


class ApiTests(TestCase):
    def setUp(self):
        self.user = UserProfile.objects.create(
            username='tester',
            display_name='Test User',
            email='tester@example.com',
            password=make_password('testpass123'),
            pronouns='they/them',
        )

    def test_health_endpoint(self):
        response = self.client.get('/api/health/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json().get('status'), 'ok')

    def test_posts_endpoint(self):
        response = self.client.get('/api/posts/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), [])

    def test_dynamic_endpoints(self):
        discover_response = self.client.get('/api/discover/')
        self.assertEqual(discover_response.status_code, 200)
        self.assertIn('trends', discover_response.json())
        self.assertIn('suggestions', discover_response.json())

        users_response = self.client.get('/api/users/')
        self.assertEqual(users_response.status_code, 200)
        self.assertEqual(len(users_response.json()), 1)

        legacy_profile = self.client.get('/api/profiles/legacy/tester-follow/')
        self.assertEqual(legacy_profile.status_code, 200)
        self.assertEqual(legacy_profile.json()['profile']['username'], 'tester')

    def test_login_and_create_post_comment(self):
        login_response = self.client.post(
            '/api/auth/login/',
            data={'username': 'tester', 'password': 'testpass123'},
            content_type='application/json',
        )
        self.assertEqual(login_response.status_code, 200)

        post_response = self.client.post(
            '/api/posts/',
            data={'content': 'Test post from API test', 'author_username': 'tester'},
            content_type='application/json',
        )
        self.assertEqual(post_response.status_code, 201)
        post_id = post_response.json()['id']

        comment_response = self.client.post(
            f'/api/posts/{post_id}/comments/',
            data={'content': 'Test comment', 'author_username': 'tester'},
            content_type='application/json',
        )
        self.assertEqual(comment_response.status_code, 201)
