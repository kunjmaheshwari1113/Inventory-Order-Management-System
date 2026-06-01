import os
from dotenv import load_dotenv

# Load env variables from a .env file if it exists
load_dotenv()

class Settings:
    PROJECT_NAME: str = "Inventory & Order Management System"
    API_V1_STR: str = "/api"
    
    # Database
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL", 
        "postgresql://postgres:postgres@db:5432/inventory_db"
    )
    
    # CORS Origins (comma-separated list in env)
    CORS_ORIGINS_STR: str = os.getenv("CORS_ORIGINS", "*")
    
    @property
    def cors_origins(self) -> list[str]:
        if not self.CORS_ORIGINS_STR:
            return []
        return [origin.strip() for origin in self.CORS_ORIGINS_STR.split(",")]

settings = Settings()
