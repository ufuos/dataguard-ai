# api/serializers.py
from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework.validators import UniqueValidator

from .models import UserMemory, ChatSession, Message, Document


# ==========================================
# 1. USER & AUTHENTICATION SERIALIZERS
# ==========================================

class UserSerializer(serializers.ModelSerializer):
    """
    Standard serializer to represent a User instance securely across the API.
    """
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']
        read_only_fields = ['id']


class RegisterSerializer(serializers.ModelSerializer):
    """
    Handles secure user registration. Validates password strength, email uniqueness,
    and automatically hashes the password using Django's hasher.
    """
    email = serializers.EmailField(
        required=True,
        validators=[UniqueValidator(queryset=User.objects.all(), message="A user with this email already exists.")]
    )
    # write_only ensures the password never leaks out in GET/POST response payloads
    password = serializers.CharField(
        write_only=True, 
        required=True, 
        validators=[validate_password]
    )
    password_confirm = serializers.CharField(
        write_only=True, 
        required=True
    )

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password_confirm', 'first_name', 'last_name']

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        return attrs

    def create(self, validated_data):
        # Remove confirmation password before passing to the manager
        validated_data.pop('password_confirm')
        
        # Create user utilizing the helper manager to auto-hash passwords
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', '')
        )
        return user


# ==========================================
# 2. MEMORY API SERIALIZERS
# ==========================================

class UserMemorySerializer(serializers.ModelSerializer):
    """
    Serializes the AI platform's UserMemory object.
    Includes custom dictionary validation to protect the JSON field schema integrity.
    """
    user = UserSerializer(read_only=True)

    class Meta:
        model = UserMemory
        fields = ['id', 'user', 'context_data', 'updated_at']
        read_only_fields = ['id', 'user', 'updated_at']

    def validate_context_data(self, value):
        """
        Verify that context_data payload remains a valid flat structure dictionary.
        """
        if not isinstance(value, dict):
            raise serializers.ValidationError("Context data must be a structured JSON Object (dictionary).")
        return value


# ==========================================
# 3. CHAT AGENT API SERIALIZERS
# ==========================================

class MessageSerializer(serializers.ModelSerializer):
    """
    Serializes individual message cards inside a conversation session.
    """
    class Meta:
        model = Message
        fields = ['id', 'session', 'sender', 'content', 'metadata', 'created_at']
        read_only_fields = ['id', 'session', 'created_at']


class ChatSessionSerializer(serializers.ModelSerializer):
    """
    Serializes chat windows. In order to keep list views light and fast,
    it only loads nested messages if requested, or provides a message count natively.
    """
    user = serializers.StringRelatedField(read_only=True)
    message_count = serializers.SerializerMethodField()
    # Nested message list remains read-only to avoid bulk creation anomalies 
    messages = MessageSerializer(many=True, read_only=True)

    class Meta:
        model = ChatSession
        fields = ['id', 'user', 'title', 'message_count', 'messages', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']

    def get_message_count(self, obj) -> int:
        return obj.messages.count()


# ==========================================
# 4. DOCS API SERIALIZERS
# ==========================================

class DocumentSerializer(serializers.ModelSerializer):
    """
    Serializes Markdown knowledge documents. Automatically tracks author metadata.
    """
    created_by = UserSerializer(read_only=True)

    class Meta:
        model = Document
        fields = ['id', 'title', 'content', 'created_by', 'is_public', 'tags', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']

    def validate_title(self, value):
        if len(value.strip()) < 3:
            raise serializers.ValidationError("Document title must be at least 3 characters long.")
        return value