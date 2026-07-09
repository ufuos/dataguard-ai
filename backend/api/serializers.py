from rest_framework import serializers
from api.models import ConversationSession, MessageHistory

class ChatPayloadSerializer(serializers.Serializer):
    session_id = serializers.CharField(max_length=255, required=True)
    message = serializers.CharField(required=True)

class MessageHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = MessageHistory
        fields = ['role', 'content', 'timestamp']

class SessionDetailSerializer(serializers.ModelSerializer):
    messages = serializers.SerializerMethodField()

    class Meta:
        model = ConversationSession
        fields = ['session_id', 'created_at', 'updated_at', 'messages']

    def get_messages(self, obj):
        ordered_messages = obj.messages.all().order_by('timestamp')
        return MessageHistorySerializer(ordered_messages, many=True).data