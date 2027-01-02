import unittest
import bcrypt

from database.models import User


class PasswordHashingTests(unittest.TestCase):
    def test_new_password_uses_argon2id(self):
        user = User(email="argon@example.test", username="argon")
        user.set_password("StrongPassword123!")
        self.assertTrue(user.password_hash.startswith("$argon2id$"))
        self.assertTrue(user.verify_password("StrongPassword123!"))
        self.assertFalse(user.verify_password("WrongPassword123!"))

    def test_legacy_bcrypt_hash_is_upgraded_after_successful_login(self):
        user = User(email="legacy@example.test", username="legacy")
        user.password_hash = bcrypt.hashpw(
            b"LegacyPassword123!", bcrypt.gensalt()
        ).decode("utf-8")

        self.assertTrue(user.verify_password("LegacyPassword123!"))
        self.assertTrue(user.password_hash.startswith("$argon2id$"))
        self.assertTrue(user.verify_password("LegacyPassword123!"))


if __name__ == "__main__":
    unittest.main()
