
from sqlalchemy import inspect, text

from app.database import engine


def migrate_database():

    inspector = inspect(engine)

    columns = {
        column["name"]
        for column in inspector.get_columns("analysis_history")
    }

    migrations = {
        "score_category": "VARCHAR(50)",
        "score_description": "TEXT",
        "skill_gap_analysis": "JSON",
        "category_performance": "JSON"
    }

    with engine.begin() as connection:

        for column_name, column_type in migrations.items():

            if column_name not in columns:

                connection.execute(
                    text(
                        f"ALTER TABLE analysis_history "
                        f"ADD COLUMN {column_name} {column_type}"
                    )
                )

                print(f"Added column: {column_name}")

            else:
                print(f"Already exists: {column_name}")

    print("\nDatabase migration completed successfully!")


if __name__ == "__main__":
    migrate_database()
