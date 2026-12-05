import argparse
from getpass import getpass

from sqlalchemy import select

from app.database import SessionLocal
from app.models import Admin, Role
from app.security import hash_password


def main():
    parser = argparse.ArgumentParser(description="Create the initial portal administrator")
    parser.add_argument("--name", required=True)
    parser.add_argument("--email", required=True)
    parser.add_argument("--role", choices=["admin", "coordinator"], default="admin")
    args = parser.parse_args()
    password = getpass("Admin password (minimum 10 characters): ")
    if len(password) < 10:
        parser.error("Password must contain at least 10 characters")
    with SessionLocal() as db:
        email = args.email.strip().lower()
        if db.scalar(select(Admin).where(Admin.email == email)):
            parser.error("An admin account with that email already exists")
        db.add(Admin(name=args.name.strip(), email=email, password_hash=hash_password(password), role=Role(args.role)))
        db.commit()
    print(f"Created admin account for {email}")


if __name__ == "__main__":
    main()
