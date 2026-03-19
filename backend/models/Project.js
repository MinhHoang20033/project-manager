import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  name: String,
  desc: String,
  members: [
    {
      employeeId: String,
      assignment: String
    }
  ]
});

export default mongoose.model("Project", projectSchema);