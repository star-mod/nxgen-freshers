import uuid

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Admin, Role, Student
from app.security import decode_access_token

bearer = HTTPBearer(auto_error=False)


def current_principal(credentials: HTTPAuthorizationCredentials | None = Depends(bearer), db: Session = Depends(get_db)):
    if not credentials:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Authentication required", headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = decode_access_token(credentials.credentials)
        identity, role = uuid.UUID(payload["sub"]), Role(payload["role"])
    except (jwt.PyJWTError, ValueError, KeyError):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or expired token")
    model = Student if role == Role.student else Admin
    user = db.get(model, identity)
    if not user or not user.is_active:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Account unavailable")
    return user, role


def require_student(principal=Depends(current_principal)):
    user, role = principal
    if role != Role.student:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Student access required")
    return user


def require_admin(principal=Depends(current_principal)):
    user, role = principal
    if role != Role.admin:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Admin access required")
    return user


def require_scanner(principal=Depends(current_principal)):
    user, role = principal
    if role not in (Role.admin, Role.coordinator):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Coordinator access required")
    return user
