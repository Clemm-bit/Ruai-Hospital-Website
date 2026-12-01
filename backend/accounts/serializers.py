import re
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User, CareerOpportunity, InsurancePartner, PatientFAQ, HospitalLeader


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["user_id"] = user.user_id
        token["full_name"] = user.full_name
        token["email"] = user.email
        token["role"] = user.role
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = {
            "user_id": self.user.user_id,
            "full_name": self.user.full_name,
            "email": self.user.email,
            "role": self.user.role,
        }
        return data


class PatientRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=10,
        style={"input_type": "password"}
    )

    class Meta:
        model = User
        fields = [
            "user_id",
            "full_name",
            "email",
            "phone",
            "password",
        ]
        read_only_fields = ["user_id"]

    def validate_email(self, value):
        value = value.strip().lower()

        if not value.endswith("@gmail.com"):
            raise serializers.ValidationError(
                "Only Gmail addresses ending in @gmail.com are allowed."
            )

        return value

    def validate_password(self, value):
        if not re.search(r"[A-Z]", value):
            raise serializers.ValidationError(
                "Password must contain at least one uppercase letter."
            )

        if not re.search(r"[a-z]", value):
            raise serializers.ValidationError(
                "Password must contain at least one lowercase letter."
            )

        if not re.search(r"[0-9]", value):
            raise serializers.ValidationError(
                "Password must contain at least one number."
            )

        if not re.search(r"[^A-Za-z0-9]", value):
            raise serializers.ValidationError(
                "Password must contain at least one special character."
            )

        return value

    def create(self, validated_data):
        return User.objects.create_user(
            email=validated_data["email"],
            full_name=validated_data["full_name"],
            password=validated_data["password"],
            phone=validated_data.get("phone"),
            role="patient",
            is_active=True,
            is_staff=False,
            is_superuser=False,
        )


class PatientProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "user_id",
            "full_name",
            "email",
            "phone",
            "created_at",
        ]
        read_only_fields = [
            "user_id",
            "email",
            "created_at",
        ]

class CareerOpportunitySerializer(serializers.ModelSerializer):
    class Meta:
        model = CareerOpportunity
        fields = '__all__'
        
class InsurancePartnerSerializer(serializers.ModelSerializer):
    class Meta:
        model = InsurancePartner
        fields = [
            'partner_id',
            'name',
            'logo_url',
            'coverage_type',
            'notes',
            'display_order',
            'status',
        ]


class PatientFAQSerializer(serializers.ModelSerializer):
    class Meta:
        model = PatientFAQ
        fields = [
            'faq_id',
            'question',
            'answer',
            'category',
            'display_order',
            'status',
        ]
        
class HospitalLeaderSerializer(serializers.ModelSerializer):
    class Meta:
        model = HospitalLeader
        fields = [
            'leader_id',
            'full_name',
            'role_title',
            'department',
            'qualifications',
            'bio',
            'photo_url',
            'show_on_home',
            'display_order',
            'status',
        ]