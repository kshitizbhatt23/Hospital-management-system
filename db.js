const mongoose = require("mongoose");

mongoose
  .connect(
    "mongodb+srv://kshitizbhatt23_db_user:CKtugWZ7Mb1B04QS@kshitiz.dza5uy6.mongodb.net/hospital-automation?retryWrites=true&w=majority&appName=kshitiz",
    {
      family: 4,
    }
  )
  .then(() => {
    console.log("Database is connected");
  })
  .catch((error) => {
    console.log("Error:", error);
  });
