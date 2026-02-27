from sqlalchemy import inspect
from app.core.database import engine
from app.models.user import User

def check_columns():
    inspector = inspect(engine)
    
    for table in ['users', 'subscriptions']:
        columns = [col['name'] for col in inspector.get_columns(table)]
        print(f"Columns in {table} table: {columns}")

if __name__ == "__main__":
    check_columns()
