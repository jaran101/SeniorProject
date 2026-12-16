import express from "express";
import multer from "../middleware/upload.js";
import { verifytoken } from "../middleware/verifytoken.js";
import { validate, updateemailcheema } from "../utils/validate.js";
import {
  createProfile, upProfile, getMyProfile, updateProfile, updateEmail, updatePassword,
  updateStatus, getAllUser, getUserById, getUserByEmail, amountUser, editServiceArea,
  getProfileById
} from "../controllers/profile.controller.js";
import {
  createCertificate, getMyCertificates, updateCertificate, deleteCertificate
} from "../controllers/certificate.controller.js";
import certificateUpload from "../middleware/certificateUpload.js";
const route = express.Router();
route.post("/newprofile", verifytoken, createProfile);
route.post("/uploadprofile", verifytoken, multer, upProfile);
route.patch("/updateprofile", verifytoken, multer, updateProfile);
route.get("/readmyprofile/:id", verifytoken, getMyProfile);
route.get("/readprofile/:id", getProfileById);
route.get("/listuser", getAllUser);
route.get("/readuser/:user_id", getUserById);
route.get("/readuserbyemail/:email", getUserByEmail);
route.get("/amountuser", amountUser);
route.patch("/updateemail", verifytoken, validate(updateemailcheema), updateEmail);
route.patch("/updatepassword", verifytoken, updatePassword);
route.patch("/updatestatus", verifytoken, updateStatus);
route.patch("/updateservicearea", verifytoken, editServiceArea);
route.post("/newcertificate", verifytoken, certificateUpload, createCertificate);
route.get("/listmycertificate/:Users_Id", getMyCertificates);
route.patch("/updatecertificate/:id", verifytoken, certificateUpload, updateCertificate);
route.delete("/deletecertificate/:id", verifytoken, deleteCertificate);
export default route;