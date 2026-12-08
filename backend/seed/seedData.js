import bcrypt from "bcryptjs";
import Customer from "../models/Customer.js";
import Hub from "../models/Hub.js";

export async function seedData() {
  const hubs = [
    { name: "Ahmedabad Central", city: "Ahmedabad", pincode: "380001", isOperational: true },
    { name: "Vadodara Hub", city: "Vadodara", pincode: "390001", isOperational: true },
    { name: "Surat North", city: "Surat", pincode: "395003", isOperational: false }
  ];
  for (const hub of hubs) {
    await Hub.updateOne({ name: hub.name }, { $setOnInsert: hub }, { upsert: true });
  }

  const accounts = [
    { name: "SwiftParcel Demo Customer", email: "customer@swiftparcel.test", password: "Customer123!", role: "customer" },
    { name: "SwiftParcel Demo Agent", email: "agent@swiftparcel.test", password: "Agent123!", role: "agent" }
  ];
  for (const account of accounts) {
    const exists = await Customer.exists({ email: account.email });
    if (!exists) {
      await Customer.create({
        ...account,
        password: await bcrypt.hash(account.password, 10)
      });
    }
  }
}
