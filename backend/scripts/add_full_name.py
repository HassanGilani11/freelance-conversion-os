from sqlalchemy import text
from app.core.database import engine

def add_full_name_column():
    with engine.connect() as conn:
        print("Adding full_name column to users table...")
        try:
            conn.execute(text("ALTER TABLE users ADD COLUMN full_name VARCHAR;"))
            conn.commit()
            print("Successfully added full_name column.")
        except Exception as e:
            print(f"Error adding column: {e}")
            print("Maybe it already exists?")

if __name__ == "__main__":
    add_full_name_column()
