
from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.exceptions import PermissionDenied

from .department_models import Department
from .department_serializers import DepartmentSerializer


class DepartmentListCreateView(generics.ListCreateAPIView):
    serializer_class = DepartmentSerializer

    def get_queryset(self):
        queryset = Department.objects.order_by("department_name")

        # Administrators can see active and inactive departments.
        if (
            self.request.user.is_authenticated
            and self.request.user.role == "super_admin"
        ):
            return queryset

        # Public visitors only see active departments.
        return queryset.filter(is_active=True)

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAuthenticated()]

    def perform_create(self, serializer):
        if self.request.user.role != "super_admin":
            raise PermissionDenied(
                "Only the super administrator can add departments."
            )
        serializer.save()


class DepartmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = DepartmentSerializer
    queryset = Department.objects.all()
    lookup_field = "department_id"

    def get_permissions(self):
        if self.request.method == "GET":
            return [AllowAny()]
        return [IsAuthenticated()]

    def perform_update(self, serializer):
        if self.request.user.role != "super_admin":
            raise PermissionDenied(
                "Only the super administrator can edit departments."
            )
        serializer.save()

    def perform_destroy(self, instance):
        if self.request.user.role != "super_admin":
            raise PermissionDenied(
                "Only the super administrator can delete departments."
            )
        instance.delete()
