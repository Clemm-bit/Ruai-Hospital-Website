from rest_framework import generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import User, CareerOpportunity
from .serializers import (
    CustomTokenObtainPairSerializer,
    PatientRegistrationSerializer,
    PatientProfileSerializer,
    CareerOpportunitySerializer,
)


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class PatientRegistrationView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = PatientRegistrationSerializer
    permission_classes = [AllowAny]


class PatientProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = PatientProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        user = self.request.user

        if user.role != "patient":
            raise PermissionDenied("Only patients can access this profile.")

        return user


@api_view(['GET'])
@permission_classes([AllowAny])
def list_career_opportunities(request):
    queryset = CareerOpportunity.objects.filter(status='open')
    category = request.query_params.get('category')
    if category in ['vacancy', 'internship']:
        queryset = queryset.filter(category=category)
    serializer = CareerOpportunitySerializer(queryset, many=True)
    return Response(serializer.data)