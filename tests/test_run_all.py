import unittest
from unittest.mock import MagicMock, patch

from run_all import service_is_healthy


class TestServiceHealthProbe(unittest.TestCase):
    def test_accepts_expected_service_marker(self):
        response = MagicMock()
        response.status = 200
        response.read.return_value = b'{"service":"JM Vertex ExamIQ Backend"}'
        with patch("run_all.urlopen") as open_url:
            open_url.return_value.__enter__.return_value = response
            self.assertTrue(service_is_healthy("http://localhost:8000/health", "JM Vertex ExamIQ Backend"))

    def test_rejects_another_service_on_the_same_port(self):
        response = MagicMock()
        response.status = 200
        response.read.return_value = b'{"service":"Different application"}'
        with patch("run_all.urlopen") as open_url:
            open_url.return_value.__enter__.return_value = response
            self.assertFalse(service_is_healthy("http://localhost:8000/health", "JM Vertex ExamIQ Backend"))


if __name__ == "__main__":
    unittest.main()
