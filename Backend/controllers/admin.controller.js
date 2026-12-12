import prisma from "../config/prisma.js";
import createError from "../utils/createError.js";
import fs from "fs";
import bcrypt from "bcrypt";
export const adminUpdateProfile = async (req, res, next) => {
  try {
    const {Users_Id,First_Name,Last_Name,Phone,
      Gender,Birth_Date,PromptPay_Id} = req.body;
    const { UserEdit_Id } = req.params;
    let Avatar;
    const admin = await prisma.users.findUnique({
      where: {
        Users_Id: Number(Users_Id)
      }
    });
    if (!admin) {
      createError(404, "User not found");
    }
    if (admin.Role !== "ADMIN") {
      createError(403, "You are not an admin");
    }
    const profile = await prisma.profiles.findUnique({
      where: {
        Users_Id: Number(UserEdit_Id)
      }
    });
    if (!profile) {
      createError(404, "Profile not found");
    }
    if (req.file) {
      if (profile.Avatar) {
        if (fs.existsSync(`uploads/${profile.Avatar}`)) {
          fs.unlinkSync(`uploads/${profile.Avatar}`);
        }
      }
      Avatar = req.file.filename;
    }
    const result = await prisma.profiles.update({
      where: {
        Users_Id: Number(UserEdit_Id)
      },
      data: {
        First_Name,
        Last_Name,
        Phone,
        Gender,
        Birth_Date: Birth_Date ? new Date(Birth_Date) : null,
        PromptPay_Id,
        Avatar
      }
    });
    res.json({ message: "Admin update profile success", result });
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const {Users_Id,DeleteUser_Id}=req.body
    const user = await prisma.users.findUnique({
      where: {
        Users_Id: Number(DeleteUser_Id),
      },
    });
    if (!user) {
      createError(404, "User not found");
    }
    const checkroleuser = await prisma.users.findUnique({
      where: {
        Users_Id: Number(Users_Id),
      },
    });
    if (checkroleuser.Role !== "ADMIN") {
      createError(403, "Only Admin can delete user");
    }
    await prisma.users.delete({
      where: {
        Users_Id: Number(DeleteUser_Id),
      },
    });
    res.json({ message: "Delete User Success", });
  } catch (err) {
    next(err);
  }
};

export const adminCreateUser = async (req, res, next) => {
  try {
    const { Users_Id, Email, Password, Role, Status } = req.body;
    const admin = await prisma.users.findUnique({
      where: {
        Users_Id: Number(Users_Id)
      }
    });
    if (!admin) {
      createError(404, "User not found");
    }
    if (admin.Role !== "ADMIN") {
      createError(403, "You are not an admin");
    }
    if (!Email || !Password || !Role) {
      createError(400, "Please enter all required fields");
    }
    const checkEmail = await prisma.users.findUnique({
      where: {
        Email: Email
      }
    });
    if (checkEmail) {
      createError(400, "Email already exists");
    }
    const hashPassword = bcrypt.hashSync(Password, 10);
    const result = await prisma.users.create({
      data: {
        Email: Email,
        Password: hashPassword,
        Role: Role,
        Status: Status || "ACTIVE"
      }
    });
    res.json({ message: "Create User Success", result });
  } catch (err) {
    next(err);
  }
};

export const updateRole = async (req, res, next) => {
  try {
    const { Users_Id, Role } = req.body;
    const admin = await prisma.users.findUnique({
      where: {
        Users_Id: Number(Users_Id)
      }
    });
    if (!admin) {
      createError(404, "Admin not found");
    }
    if (admin.Role !== "ADMIN") {
      createError(403, "You are not an admin");
    }
    const user = await prisma.users.findUnique({
      where: {
        Users_Id: Number(req.params.id)
      }
    });
    if (!user) {
      createError(404, "User not found");
    }
    const result = await prisma.users.update({
      where: {
        Users_Id: Number(req.params.id)
      },
      data: {
        Role
      }
    });
    res.json({ message: "update role success", result });
  } catch (err) {
    next(err);
  }
};

export const adminDeleteService = async (req, res, next) => {
  try {
    const { Users_Id } = req.body;
    const { ServiceEdit_Id } = req.params;
    const admin = await prisma.users.findUnique({
      where: {
        Users_Id: Number(Users_Id)
      }
    });
    if (!admin) {
      createError(404, "Admin not found");
    }
    if (admin.Role !== "ADMIN") {
      createError(403, "You are not an admin");
    }
    const service = await prisma.services.findUnique({
      where: {
        Service_Id: Number(ServiceEdit_Id)
      }
    });
    if (!service) {
      createError(404, "Service not found");
    }
    await prisma.services.delete({
      where: {
        Service_Id: Number(ServiceEdit_Id)
      }
    });
    if (service.Image) {
      if (fs.existsSync(`uploads/${service.Image}`)) {
        fs.unlinkSync(`uploads/${service.Image}`);
      }
    }
    res.json({ message: "Admin Delete Service Success" });
  } catch (err) {
    next(err);
  }
};

export const adminUpdateUser = async (req, res, next) => {
  try {
    const { Users_Id, Email, Password, Status } = req.body;
    const { UserEdit_Id } = req.params;
    const admin = await prisma.users.findUnique({
      where: {
        Users_Id: Number(Users_Id)
      }
    });
    if (!admin) {
      createError(404, "Admin not found");
    }
    if (admin.Role !== "ADMIN") {
      createError(403, "You are not an admin");
    }
    const user = await prisma.users.findUnique({
      where: {
        Users_Id: Number(UserEdit_Id)
      }
    });
    if (!user) {
      createError(404, "User not found");
    }
    if (Email && Email !== user.Email) {
      const checkEmail = await prisma.users.findUnique({
        where: {
          Email: Email
        }
      });
      if (checkEmail) {
        createError(400, "Email already exists");
      }
    }
    let hashPassword;
    if (Password) {
      hashPassword = bcrypt.hashSync(Password, 10);
    }
    const result = await prisma.users.update({
      where: {
        Users_Id: Number(UserEdit_Id)
      },
      data: {
        Email: Email ? Email : undefined,
        Password: hashPassword,
        Status: Status ? Status : undefined
      },
      select: {
        Users_Id: true,
        Email: true,
        Role: true,
        Status: true,
        Created_At: true,
        Updated_At: true
      }
    });
    res.json({ message: "Admin Update User Success", result });
  } catch (err) {
    next(err);
  }
};