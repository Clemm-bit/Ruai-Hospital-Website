
from rest_framework import generics, permissions

from .models import HospitalLeader
from .serializers import HospitalLeaderSerializer


class IsSuperAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == "super_admin"
        )


class HospitalLeaderListCreateView(generics.ListCreateAPIView):
    serializer_class = HospitalLeaderSerializer
    permission_classes = [IsSuperAdmin]

    def get_queryset(self):
        return HospitalLeader.objects.order_by(
            "display_order", "leader_id"
        )


class HospitalLeaderDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = HospitalLeaderSerializer
    permission_classes = [IsSuperAdmin]
    lookup_field = "leader_id"

    def get_queryset(self):
        return HospitalLeader.objects.all()
