import sqlite3
import os

backend_dir = os.path.dirname(os.path.abspath(__file__))
db_paths = [
    os.path.join(backend_dir, 'instance', 'locaa_ai.db'),
    os.path.join(os.path.dirname(backend_dir), 'instance', 'locaa_ai.db'),
]

for db_path in db_paths:
    if not os.path.exists(db_path):
        continue
    print(f"Migrating database: {db_path}")
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()

    def add_col_if_missing(table, col, col_type):
        try:
            cur.execute(f"ALTER TABLE {table} ADD COLUMN {col} {col_type}")
            print(f"  + Added {col} to {table}")
        except Exception as e:
            pass

    # Users table
    add_col_if_missing('users', 'billing_cycle', "VARCHAR(10) DEFAULT 'monthly'")
    add_col_if_missing('users', 'subscription_start_date', "DATETIME")
    add_col_if_missing('users', 'subscription_end_date', "DATETIME")
    add_col_if_missing('users', 'videos_processed', "INTEGER DEFAULT 0")
    add_col_if_missing('users', 'clips_generated', "INTEGER DEFAULT 0")
    add_col_if_missing('users', 'uploads_published', "INTEGER DEFAULT 0")
    add_col_if_missing('users', 'youtube_channel_id', "VARCHAR(100)")
    add_col_if_missing('users', 'instagram_username', "VARCHAR(50)")
    add_col_if_missing('users', 'is_email_verified', "BOOLEAN DEFAULT 0")

    # Jobs table
    add_col_if_missing('jobs', 'download_progress', "INTEGER DEFAULT 0")
    add_col_if_missing('jobs', 'translation_progress', "INTEGER DEFAULT 0")
    add_col_if_missing('jobs', 'clips_completed', "INTEGER DEFAULT 0")
    add_col_if_missing('jobs', 'total_clips', "INTEGER DEFAULT 0")
    add_col_if_missing('jobs', 'processing_type', "VARCHAR(50) DEFAULT 'clips'")
    add_col_if_missing('jobs', 'title', "VARCHAR(255)")
    add_col_if_missing('jobs', 'description', "TEXT")
    add_col_if_missing('jobs', 'duration', "FLOAT")
    add_col_if_missing('jobs', 'thumbnail_url', "VARCHAR(255)")
    add_col_if_missing('jobs', 'clips_generated', "INTEGER DEFAULT 0")
    add_col_if_missing('jobs', 'clips_published', "INTEGER DEFAULT 0")
    add_col_if_missing('jobs', 'youtube_uploaded', "BOOLEAN DEFAULT 0")
    add_col_if_missing('jobs', 'instagram_uploaded', "BOOLEAN DEFAULT 0")
    add_col_if_missing('jobs', 'last_published_at', "DATETIME")

    conn.commit()
    conn.close()

print("All database migrations completed successfully!")
