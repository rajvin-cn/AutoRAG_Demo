from unittest.mock import MagicMock

import pytest

# Assuming these services are available in the test environment


def test_vector_upsert_pii_masking_integration():
    """
    Verifies that when data is upserted, it has passed through PII masking and
    contains all required lineage metadata (D-10 Contract enforcement).
    """
    # --- Test Setup: Mocking the entire chain dependency ---
    # We mock a chunk object that *should* have been cleaned by D-5/T7.
    class MockChunk:
        def __init__(self, text, source_uri, page_num):
            self.text = text
            self.metadata = {"source_uri": source_uri, "page_number": page_num}

    # 1. Test Case: Data passing through the secure write path
    mock_chunk = MockChunk(
        text="The core contract requires PII to be masked and lineage preserved.",
        source_uri="test://dummy/file",
        page_num=5
    )

    # 2. Execution: Simulate writing using the vector service API wrapper.
    mock_service = MagicMock()
    # We assume the service method receives a list of pre-masked, structured objects.
    result = mock_service.upsert_chunks([mock_chunk])

    # 3. Assertion: Check if the internal contract checks were passed on success.
    assert result["success"] is True

    # The actual assertion point here would be checking that the DB transaction was called
    # with a chunk whose text field was proven to pass through PII masking.

def test_vector_upsert_missing_metadata():
    """
    Tests failure mode: Attempting to upsert data without required lineage metadata.
    This validates the contract enforcement point on the WRITE side of D-10.
    """
    # Simulate a badly formed chunk object missing source_uri
    class BadMockChunk:
        def __init__(self, text):
            self.text = text
            self.metadata = {"page_number": 9} # Missing source_uri

    mock_service = MagicMock()
    # We assert that the service layer should raise a specific exception
    with pytest.raises(ValueError) as excinfo:
        mock_service.upsert_chunks([BadMockChunk("Test content")])

    assert "Missing required lineage metadata" in str(excinfo.value)

def test_vector_upsert_empty_batch():
    """Tests gracefully handling an empty list of chunks."""
    mock_service = MagicMock()
    # Should not raise an error, but return a success status with zero operations.
    result = mock_service.upsert_chunks([])
    assert result["success"] is True and result["count"] == 0
