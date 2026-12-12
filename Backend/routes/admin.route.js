import express from "express";
import { adminUpdateProfile, deleteUser, adminCreateUser 
  ,updateRole,adminDeleteService,adminUpdateUser } from "../controllers/admin.controller.js";
import { verifytoken } from "../middleware/verifytoken.js";
import multer from "../middleware/upload.js";

const route = express.Router();

route.patch("/admineditprofile/:UserEdit_Id", verifytoken, multer, adminUpdateProfile);
route.delete("/removeuser", verifytoken, deleteUser);
route.post("/adduserbyadmin", verifytoken, adminCreateUser);
route.patch("/updaterole",verifytoken,updateRole);
route.delete("/adminremoveservice/:ServiceEdit_Id", adminDeleteService);
route.patch("/adminedituser/:UserEdit_Id", verifytoken, adminUpdateUser);
export default route;