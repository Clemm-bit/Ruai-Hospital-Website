from rest_framework import generics, permissions

from .models import PatientFAQ
from .serializers import PatientFAQSerializer


class IsSuperAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "super_admin"
        )


class FAQListCreateView(generics.ListCreateAPIView):
    serializer_class = PatientFAQSerializer
    permission_classes = [IsSuperAdmin]
    queryset = PatientFAQ.objects.all()

    def get_queryset(self):
        return PatientFAQ.objects.order_by("display_order", "faq_id")


class FAQDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PatientFAQSerializer
    permission_classes = [IsSuperAdmin]
    queryset = PatientFAQ.objects.all()
    lookup_field = "faq_id"