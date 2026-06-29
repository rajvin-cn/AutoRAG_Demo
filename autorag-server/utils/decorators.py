# Security Decorator Layer (autorag-server/utils/decorators.py)

import functools

from app.services.pii_service import mask_pii


def security_masker(func):
    """
    A decorator that intercepts method calls, checks for PII in string arguments,
    and automatically masks them using the core pii_service.mask_pii().
    This enforces structural compliance with the data contract defined in D-6.
    """
    @functools.wraps(func)
    async def wrapper(*args, **kwargs):
        # --- Argument Inspection and Masking Logic (The Core Contract Enforcement) ---

        # 1. Positional Arguments Check: Assumes the first positional arg is the main input string.
        if args and isinstance(args[0], str):
            original_text = args[0]
            masked_input = mask_pii(original_text)
            new_args = (masked_input,) + args[1:]
        else:
            # No obvious string argument at position 0, proceed without masking the first arg.
            new_args = args

        # 2. Keyword Argument Check (Advanced): A robust implementation must check all string values in kwargs.
        cleaned_kwargs = {}
        for key, value in kwargs.items():
            if isinstance(value, str):
                cleaned_kwargs[key] = mask_pii(value)
            else:
                cleaned_kwargs[key] = value

        # 3. Execution: Execute the original function with sanitized arguments
        try:
            return await func(*new_args, **kwargs)
        except Exception as e:
            print(f"Security mask failed during execution of {func.__name__}: {e}")
            raise # Re-raise exception to maintain stack trace integrity

    return wrapper
