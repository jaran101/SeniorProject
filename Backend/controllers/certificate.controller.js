
import prisma from "../config/prisma.js";
import createError from "../utils/createError.js";
import fs from "fs";


export const createCertificate = async (req, res, next) => {
  try {
    const { Users_Id, Certificate_Name, Organization, Issue_Date } = req.body;
    const user = await prisma.users.findUnique({
      where: {
        Users_Id: Number(Users_Id)
      }
    });
    if (!user) {
      createError(404, "User not found");
    }
    if (user.Role !== "TECHNICIAN") {
      createError(403, "Only technicians can create certificates");
    }
    if (!Certificate_Name) {
      createError(400, "Certificate name is required");
    }
    if (!req.file) {
      createError(400, "Certificate image is required");
    }
    const certificate = await prisma.certificates.create({
      data: {
        Users_Id: Number(Users_Id),
        Certificate_Name,
        Organization,
        Certificate_Image: req.file.filename,
        Issue_Date: Issue_Date ? new Date(Issue_Date) : null
      }
    });

    res.status(201).json({
      message: "Certificate created successfully.",
      result: certificate
    });
  } catch (err) {
    next(err);
  }
};

export const getMyCertificates = async (req, res, next) => {
  try {
    const { Users_Id } = req.params;
    const certificates = await prisma.certificates.findMany({
      where: {
        Users_Id: Number(Users_Id)
      },
      orderBy: {
        Created_At: "desc"
      }
    });
    res.json({
      result: certificates
    });
  } catch (err) {
    next(err);
  }
};

export const updateCertificate = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Users_Id, Certificate_Name, Organization, Issue_Date } = req.body;
    const user = await prisma.users.findUnique({
      where: {
        Users_Id: Number(Users_Id)
      }
    });
    if (!user) {
      createError(404, "User not found");
    }
    if (user.Role !== "TECHNICIAN") {
      createError(403, "Only technicians can update certificates");
    }
    const certificate = await prisma.certificates.findUnique({
      where: {
        Certificate_Id: Number(id)
      }
    });
    if (!certificate) {
      createError(404, "Certificate not found");
    }
    if (certificate.Users_Id !== Number(Users_Id)) {
      createError(403, "Access Denied");
    }
    if (Certificate_Name === "") {
      createError(400, "Certificate name is required");
    }
    const result = await prisma.certificates.update({
      where: {
        Certificate_Id: Number(id)
      },
      data: {
        Certificate_Name,
        Organization,
        Issue_Date: Issue_Date ? new Date(Issue_Date) : undefined,
        Certificate_Image: req.file?.filename
      }
    });
    if (req.file && certificate.Certificate_Image) {
      if (fs.existsSync(`uploads/certificates/${certificate.Certificate_Image}`)) {
        fs.unlinkSync(`uploads/certificates/${certificate.Certificate_Image}`);
      }
    }
    res.json({
      message: "Update Certificate Success",
      result
    });
  } catch (err) {
    next(err);
  }
};

export const deleteCertificate = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { Users_Id } = req.body;
    const user = await prisma.users.findUnique({
      where: {
        Users_Id: Number(Users_Id)
      }
    });
    if (!user) {
      createError(404, "User not found");
    }
    if (user.Role !== "TECHNICIAN") {
      createError(403, "Only technicians can delete certificates");
    }
    const certificate = await prisma.certificates.findUnique({
      where: {
        Certificate_Id: Number(id)
      }
    });
    if (!certificate) {
      createError(404, "Certificate not found");
    }
    if (certificate.Users_Id !== Number(Users_Id)) {
      createError(403, "Access Denied");
    }
    await prisma.certificates.delete({
      where: {
        Certificate_Id: Number(id)
      }
    });
    if (certificate.Certificate_Image) {
      if (fs.existsSync(`uploads/certificates/${certificate.Certificate_Image}`)) {
        fs.unlinkSync(`uploads/certificates/${certificate.Certificate_Image}`);
      }
    }
    res.json({
      message: "Delete Certificate Success"
    });
  } catch (err) {
    next(err);
  }
};

