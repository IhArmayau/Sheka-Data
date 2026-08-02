from sqlalchemy import create_engine, Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
import os

# Dynamically switch between Supabase PostgreSQL on Render and local SQLite for development
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./sheka_data.db")

# Create the engine (handling SQLite-specific thread arguments safely)
if SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
    engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
else:
    engine = create_engine(SQLALCHEMY_DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, unique=True, index=True)
    pin_hash = Column(String, nullable=True)

    # Monnify Reserved Account Fields
    monnify_account_number = Column(String, nullable=True)
    monnify_bank_name = Column(String, nullable=True)
    monnify_account_name = Column(String, nullable=True)

    # Strict isolation: Relationship to ensure a user only sees their own transactions
    transactions = relationship("Transaction", back_populates="owner", cascade="all, delete-orphan")

    def set_pin(self, pin):
        """Hashes the full PIN before saving to the database."""
        self.pin_hash = generate_password_hash(str(pin))

    def verify_pin(self, pin):
        """Compares a raw PIN against the stored hash (Full 6-digit check)."""
        if not self.pin_hash:
            return False
        return check_password_hash(self.pin_hash, str(pin))

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    reference = Column(String, unique=True, index=True)
    amount = Column(Float)
    txn_type = Column(String)  # 'Credit' or 'Debit'
    status = Column(String, default="Success")
    description = Column(String, nullable=True)
    date = Column(DateTime, default=datetime.now)

    # Secure foreign key tying every transaction strictly to a specific string user_id
    user_id = Column(String, ForeignKey("users.user_id"), nullable=False)
    owner = relationship("User", back_populates="transactions")

# Create the tables in the database
Base.metadata.create_all(bind=engine)
