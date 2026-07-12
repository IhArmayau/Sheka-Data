from sqlalchemy import create_engine, Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

SQLALCHEMY_DATABASE_URL = "sqlite:///./sheka_data.db"

# Create the engine
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, unique=True, index=True)
    pin_hash = Column(String, nullable=True)

    # Relationship to transactions
    transactions = relationship("Transaction", back_populates="owner")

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

    # Foreign key link
    user_id = Column(Integer, ForeignKey("users.id"))
    owner = relationship("User", back_populates="transactions")

# Create the tables in the database
Base.metadata.create_all(bind=engine)
