"""Authentication dependencies."""

from fastapi import Header, HTTPException, status

from app.auth.schemas import AuthenticatedUser


async def get_current_user(
    authorization: str | None = Header(default=None),
) -> AuthenticatedUser:
    """
    Resolve authenticated user from JWT.

    Placeholder implementation.
    Later this will validate Supabase JWTs properly.
    """

    if authorization is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authorization header.",
        )

    # TODO:
    # Replace with real Supabase JWT verification
    # using Supabase JWKS / public keys.

    return AuthenticatedUser(
        user_id="demo-user",
        email="demo@autorag.ai",
        organization_id="demo-org",
        role="admin",
    )
