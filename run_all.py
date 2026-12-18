"""
Unified Launcher for JM Vertex ExamIQ
Runs both the FastAPI Backend (Port 8000) and Flask Frontend (Port 3000) concurrently.
Usage:
    python run_all.py
"""

import os
import subprocess
import sys
import time
from pathlib import Path
from urllib.error import URLError
from urllib.request import urlopen


ROOT_DIR = Path(__file__).resolve().parent


def get_python_executable() -> str:
    """Prefer the project environment so the launcher uses installed dependencies."""
    venv_python = (
        ROOT_DIR / ".venv" / "Scripts" / "python.exe"
        if os.name == "nt"
        else ROOT_DIR / ".venv" / "bin" / "python"
    )
    return str(venv_python) if venv_python.is_file() else sys.executable


def service_is_healthy(url: str, service_name: str) -> bool:
    """Return whether the URL responds with this application's service marker."""
    try:
        with urlopen(url, timeout=1) as response:
            body = response.read().decode("utf-8", errors="replace")
            return response.status == 200 and service_name in body
    except (URLError, TimeoutError, OSError):
        return False


def wait_for_service(
    process: subprocess.Popen,
    url: str,
    service_name: str,
    label: str,
    timeout: float = 30,
) -> bool:
    """Wait until a service responds successfully or its process exits."""
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if service_is_healthy(url, service_name):
            return True
        if process.poll() is not None:
            print(f"❌ {label} stopped during startup (exit code {process.returncode}).")
            return False
        time.sleep(0.5)
    print(f"❌ {label} did not become ready within {timeout:g} seconds.")
    return False


def main():
    print("=" * 70)
    print("🚀 JM Vertex ExamIQ — Full Stack Launcher")
    print("=" * 70)
    print("Starting Backend & Frontend services...")

    python_executable = get_python_executable()
    print(f"Using Python: {python_executable}")

    backend_proc = None
    frontend_proc = None
    try:
        # Reuse an existing ExamIQ process rather than colliding with its port.
        if service_is_healthy("http://127.0.0.1:8000/health", "JM Vertex ExamIQ Backend"):
            print("  [Backend]  Reusing healthy service on http://localhost:8000 ...")
        else:
            backend_proc = subprocess.Popen(
                [python_executable, "run_backend.py"],
                stdout=None,
                stderr=None,
                cwd=ROOT_DIR,
            )
            print("  [Backend]  Starting FastAPI on http://localhost:8000 ...")
            if not wait_for_service(
                backend_proc,
                "http://127.0.0.1:8000/health",
                "JM Vertex ExamIQ Backend",
                "Backend",
            ):
                return 1

        if service_is_healthy("http://127.0.0.1:3000/", "JM Vertex ExamIQ"):
            print("  [Frontend] Reusing healthy service on http://localhost:3000 ...")
        else:
            frontend_proc = subprocess.Popen(
                [python_executable, "app.py"],
                stdout=None,
                stderr=None,
                cwd=ROOT_DIR,
            )
            print("  [Frontend] Starting Flask on http://localhost:3000 ...")
            if not wait_for_service(
                frontend_proc,
                "http://127.0.0.1:3000/",
                "JM Vertex ExamIQ",
                "Frontend",
            ):
                return 1

        print("\n" + "=" * 70)
        print("✅ All services are healthy:")
        print("   🌐 Frontend Portal : http://localhost:3000")
        print("   ⚡ FastAPI Backend  : http://localhost:8000/api/v1")
        print("   📖 Swagger Docs    : http://localhost:8000/docs")
        print("   📑 ReDoc           : http://localhost:8000/redoc")
        print("=" * 70)
        print("Press Ctrl+C to exit; services started by this run will stop, reused services stay running.\n")

        while True:
            time.sleep(1)
            # Check if any process terminated unexpectedly
            if backend_proc is not None and backend_proc.poll() is not None:
                print("⚠️ Backend server process stopped.")
                break
            if frontend_proc is not None and frontend_proc.poll() is not None:
                print("⚠️ Frontend server process stopped.")
                break
    except KeyboardInterrupt:
        print("\nStopping ExamIQ services...")
    finally:
        for proc, name in [(backend_proc, "Backend"), (frontend_proc, "Frontend")]:
            if proc is not None and proc.poll() is None:
                try:
                    proc.terminate()
                    proc.wait(timeout=3)
                except subprocess.TimeoutExpired:
                    proc.kill()
                print(f"  Stopped {name}")
        print("Done. Goodbye!")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

