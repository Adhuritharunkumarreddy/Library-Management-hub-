import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDB } from "./db.js";
import User from "./models/User.js";
import Book from "./models/Book.js";
import Member from "./models/Member.js";
import Checkout from "./models/Checkout.js";

const LOAN_DAYS = 14;

const BOOKS = [
  { title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", isbn: "9780441478125", category: "Science Fiction", copiesTotal: 2 },
  { title: "Braiding Sweetgrass", author: "Robin Wall Kimmerer", isbn: "9781571313560", category: "Nature", copiesTotal: 3 },
  { title: "The Warmth of Other Suns", author: "Isabel Wilkerson", isbn: "9780679763888", category: "History", copiesTotal: 1 },
  { title: "Kitchen Confidential", author: "Anthony Bourdain", isbn: "9780060899226", category: "Memoir", copiesTotal: 2 },
  { title: "Clean Code", author: "Robert C. Martin", isbn: "9780132350884", category: "Software Engineering", copiesTotal: 3 },
  { title: "The Pragmatic Programmer", author: "David Thomas & Andrew Hunt", isbn: "9780135957059", category: "Software Engineering", copiesTotal: 2 },
  { title: "Design Patterns", author: "Gamma, Helm, Johnson & Vlissides", isbn: "9780201633610", category: "Software Engineering", copiesTotal: 2 },
  { title: "Structure and Interpretation of Computer Programs", author: "Harold Abelson & Gerald Jay Sussman", isbn: "9780262510875", category: "Computer Science", copiesTotal: 1 },
  { title: "Introduction to Algorithms", author: "Cormen, Leiserson, Rivest & Stein", isbn: "9780262046305", category: "Computer Science", copiesTotal: 2 },
  { title: "The Mythical Man-Month", author: "Frederick P. Brooks Jr.", isbn: "9780201835953", category: "Software Engineering", copiesTotal: 1 },
  { title: "Refactoring", author: "Martin Fowler", isbn: "9780134757599", category: "Software Engineering", copiesTotal: 2 },
  { title: "Designing Data-Intensive Applications", author: "Martin Kleppmann", isbn: "9781449373320", category: "Software Engineering", copiesTotal: 2 },
  { title: "Cracking the Coding Interview", author: "Gayle Laakmann McDowell", isbn: "9780984782857", category: "Computer Science", copiesTotal: 3 },
];

async function run() {
  await connectDB(process.env.MONGODB_URI);

  console.log("Clearing existing data…");
  await Promise.all([
    User.deleteMany({}),
    Book.deleteMany({}),
    Member.deleteMany({}),
    Checkout.deleteMany({}),
  ]);

  console.log("Creating demo accounts…");
  const admin = await User.create({
    username: "admin",
    name: "Ms. Ortega",
    role: "admin",
    passwordHash: await bcrypt.hash("admin123", 10),
  });
  const student = await User.create({
    username: "student",
    name: "Priya Nair",
    role: "student",
    passwordHash: await bcrypt.hash("student123", 10),
  });

  console.log("Adding roster…");
  const studentMember = await Member.create({
    name: student.name,
    email: `${student.username}@campus.edu`,
    userId: student._id,
  });
  await Member.create({ name: "Aarav Shah", email: "aarav.shah@example.com" });

  console.log("Adding books…");
  const books = await Book.insertMany(BOOKS);

  console.log("Adding a sample loan…");
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + LOAN_DAYS);
  const cleanCode = books.find((b) => b.title === "Clean Code");
  await Checkout.create({ bookId: cleanCode._id, memberId: studentMember._id, dueDate });

  console.log("\nDone! Demo logins:");
  console.log("  admin   / admin123");
  console.log("  student / student123");
  process.exit(0);
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
