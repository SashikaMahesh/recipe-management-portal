const mongoose = require("mongoose");
const User = require("../models/User");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("✅ Connected to MongoDB");

    // Automatically create initial admin if none exists
    await createInitialAdmin();
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  }
};

const createInitialAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: "admin" });

    if (!adminExists) {
      console.log("🔍 No admin user found. Creating initial admin...");

      const adminData = {
        username: process.env.INITIAL_ADMIN_USERNAME || "admin",
        email: process.env.INITIAL_ADMIN_EMAIL || "admin@portal.com",
        password: process.env.INITIAL_ADMIN_PASSWORD || "Admin@123",
        role: "admin",
        profile: {
          firstName: "System",
          lastName: "Administrator",
          bio: "Initial system administrator",
        },
      };

      const admin = new User(adminData);
      await admin.save();

      console.log("✅ Initial admin created successfully!");
      console.log("📧 Email:", adminData.email);
      console.log("👤 Username:", adminData.username);
      console.log(
        "⚠️  IMPORTANT: Please change the default password after first login!"
      );
      console.log("🔗 Login at: /login");

      // Create a setup log file for reference
      const fs = require("fs");
      const setupInfo = `
RECIPE PORTAL - INITIAL ADMIN SETUP
===================================
✅ Admin Created: ${new Date().toISOString()}
📧 Email: ${adminData.email}
👤 Username: ${adminData.username}
🔐 Default Password: ${adminData.password}

⚠️  SECURITY NOTICE:
- Please login and change the password immediately
- Delete this file after initial setup
- Create additional admin users through the admin panel

🔗 Next Steps:
1. Start the application
2. Navigate to /login
3. Login with the credentials above
4. Change password in profile settings
5. Create additional admin users if needed
      `;

      try {
        fs.writeFileSync("ADMIN_SETUP.txt", setupInfo);
        console.log("📄 Setup details saved to ADMIN_SETUP.txt");
      } catch (writeError) {
        console.log(
          "⚠️  Could not create setup file, but admin was created successfully"
        );
      }
    } else {
      console.log("✅ Admin user already exists - skipping initial setup");
    }
  } catch (error) {
    console.error("❌ Error creating initial admin:", error);
  }
};

module.exports = { connectDB };