
import { Router } from "express";
import prisma from "../config/database";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { authMiddleware, AuthRequest } from "./middleware";

const router = Router();

// Register
router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "ข้อมูลไม่ครบ",
        available: false,
      });
    }

    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email นี้ถูกใช้งานแล้ว",
        available: false,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
      },
    });

    return res.status(201).json({
      message: "สมัครสมาชิกสำเร็จ",
      user: newUser,
      available: true,
    });
  } catch (error) {
    console.error("Register Error:", error);

    return res.status(500).json({
      message: "เกิดข้อผิดพลาดภายใน Server",
      available: false,
    });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "ข้อมูลไม่ครบ",
        available: false,
      });
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      return res.status(401).json({
        message: "Username หรือ Password ไม่ถูกต้อง",
        available: false,
      });
    }

    const isPassword = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPassword) {
      return res.status(401).json({
        message: "Username หรือ Password ไม่ถูกต้อง",
        available: false,
      });
    }

    const Token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET!,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      Token,
      user: {
        id: user.id,
        username: user.username,
      },
      available: true,
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      message: "เกิดข้อผิดพลาดภายใน Server",
      available: false,
    });
  }
});

// Create Task
router.post("/newtask", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;

    const {
      title,
      description,
      priority,
      status,
      dueDate,
      category,
    } = req.body;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const categoryData = await prisma.category.findFirst({
      where: { name: category },
    });

    if (!categoryData) {
      return res.status(400).json({
        message: "ไม่พบ Category ที่เลือก",
      });
    }

    const tasks = await prisma.task.create({
      data: {
        title,
        description,
        priority,
        status,
        dueDate: dueDate ? new Date(dueDate) : null,
        categoryId: categoryData.id,
        userId,
      },
    });

    return res.status(201).json({
      message: "Task created successfully",
      tasks,
    });
  } catch (error) {
    console.error("Create Task Error:", error);

    return res.status(500).json({
      message: "Failed to create task",
      error: error instanceof Error ? error.message : error,
    });
  }
});

// Get Tasks
router.get("/tasks", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const tasks = await prisma.task.findMany({
      where: {
        OR: [
          { userId }, // งานที่ตัวเองสร้าง
          {
            taskMembers: {
              some: {
                userId, // งานที่ถูกแท็ก
              },
            },
          },
        ],
      },
      include: {
        category: true,
        taskMembers: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const formattedTasks = tasks.map((task) => ({
      ...task,
      category: task.category?.name || "Other",
      members: task.taskMembers.map((item) => item.user),
    }));

    return res.status(200).json(formattedTasks);
  } catch (error) {
    console.error("Get Tasks Error:", error);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
});


// Update Task
router.put("/tasks/:id", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const taskId = Number(req.params.id);

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (!Number.isInteger(taskId) || taskId <= 0) {
      return res.status(400).json({
        message: "Invalid Task ID",
      });
    }

    // Check whether user is the owner or an assigned member
    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        OR: [
          { userId },
          {
            taskMembers: {
              some: { userId },
            },
          },
        ],
      },
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found or you do not have permission",
      });
    }

    const {
      title,
      description,
      priority,
      status,
      dueDate,
      category,
    } = req.body;

    // Update only fields that were provided
    const updateData: any = {};

    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (priority !== undefined) updateData.priority = priority;
    if (status !== undefined) updateData.status = status;

    if (dueDate !== undefined) {
      updateData.dueDate = dueDate ? new Date(dueDate) : null;
    }

    // Update category only when provided
    if (category !== undefined) {
      const categoryData = await prisma.category.findFirst({
        where: { name: category },
      });

      if (!categoryData) {
        return res.status(400).json({
          message: "ไม่พบ Category ที่เลือก",
        });
      }

      updateData.categoryId = categoryData.id;
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: updateData,
      include: {
        category: true,
        taskMembers: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
              },
            },
          },
        },
      },
    });

    return res.status(200).json({
      message: "Task updated successfully",
      task: {
        ...updatedTask,
        category: updatedTask.category?.name || "Other",
        members: updatedTask.taskMembers.map((item) => item.user),
      },
    });

  } catch (error) {
    console.error("Update Task Error:", error);

    return res.status(500).json({
      message: "Failed to update task",
      error: error instanceof Error ? error.message : error,
    });
  }
});


// Delete Task
router.delete("/tasks/:id", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const taskId = Number(req.params.id);

    if (!userId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    if (!Number.isInteger(taskId) || taskId <= 0) {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    const result = await prisma.task.deleteMany({
      where: {
        id: taskId,
        userId,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    return res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete Task Error:", error);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

// Get Users
router.get("/users", authMiddleware, async (req: AuthRequest, res) => {
  try {
    const currentUserId = req.user?.id;

    if (!currentUserId) {
      return res.status(401).json({
        message: "Unauthorized",
      });
    }

    const users = await prisma.user.findMany({
      where: {
        id: { not: currentUserId },
      },
      select: {
        id: true,
        username: true,
      },
      orderBy: {
        username: "asc",
      },
    });

    return res.status(200).json(users);
  } catch (error) {
    console.error("Get Users Error:", error);

    return res.status(500).json({
      message: "ไม่สามารถดึงรายชื่อผู้ใช้ได้",
    });
  }
});

// Get Task Members
router.get(
  "/tasks/:id/members",
  authMiddleware,
  async (req: AuthRequest, res) => {
    try {
      const taskId = Number(req.params.id);
      const currentUserId = req.user?.id;

      if (!currentUserId) {
        return res.status(401).json({
          message: "Unauthorized",
        });
      }

      if (!Number.isInteger(taskId) || taskId <= 0) {
        return res.status(400).json({
          message: "Task ID ไม่ถูกต้อง",
        });
      }

      const task = await prisma.task.findFirst({
        where: {
          id: taskId,
          userId: currentUserId,
        },
      });

      if (!task) {
        return res.status(404).json({
          message: "ไม่พบ Task นี้หรือไม่มีสิทธิ์เข้าถึง",
        });
      }

      const members = await prisma.taskMember.findMany({
        where: { taskId },
        select: {
          user: {
            select: {
              id: true,
              username: true,
            },
          },
        },
      });

      return res.status(200).json(
        members.map((item) => item.user)
      );
    } catch (error) {
      console.error("Get Task Members Error:", error);

      return res.status(500).json({
        message: "ไม่สามารถดึงสมาชิกได้",
      });
    }
  }
);

// Add Task Member
router.post(
  "/tasks/:id/members",
  authMiddleware,
  async (req: AuthRequest, res) => {
    try {
      const taskId = Number(req.params.id);
      const userId = Number(req.body.userId);
      const currentUserId = req.user?.id;

      if (!currentUserId) {
        return res.status(401).json({
          message: "Unauthorized",
        });
      }

      if (
        !Number.isInteger(taskId) || taskId <= 0 ||
        !Number.isInteger(userId) || userId <= 0
      ) {
        return res.status(400).json({
          message: "ข้อมูลไม่ถูกต้อง",
        });
      }

      const task = await prisma.task.findFirst({
        where: {
          id: taskId,
          userId: currentUserId,
        },
      });

      if (!task) {
        return res.status(404).json({
          message: "ไม่พบ Task นี้หรือไม่มีสิทธิ์เข้าถึง",
        });
      }

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          username: true,
        },
      });

      if (!user) {
        return res.status(404).json({
          message: "ไม่พบผู้ใช้",
        });
      }

      const member = await prisma.taskMember.upsert({
        where: {
          taskId_userId: {
            taskId,
            userId,
          },
        },
        update: {},
        create: {
          taskId,
          userId,
        },
        select: {
          user: {
            select: {
              id: true,
              username: true,
            },
          },
        },
      });

      return res.status(200).json(member.user);
    } catch (error) {
      console.error("Add Task Member Error:", error);

      return res.status(500).json({
        message: "ไม่สามารถเพิ่มสมาชิกได้",
      });
    }
  }
);

// Remove Task Member
router.delete(
  "/tasks/:id/members/:userId",
  authMiddleware,
  async (req: AuthRequest, res) => {
    try {
      const taskId = Number(req.params.id);
      const userId = Number(req.params.userId);
      const currentUserId = req.user?.id;

      if (!currentUserId) {
        return res.status(401).json({
          message: "Unauthorized",
        });
      }

      if (
        !Number.isInteger(taskId) || taskId <= 0 ||
        !Number.isInteger(userId) || userId <= 0
      ) {
        return res.status(400).json({
          message: "ข้อมูลไม่ถูกต้อง",
        });
      }

      const task = await prisma.task.findFirst({
        where: {
          id: taskId,
          userId: currentUserId,
        },
      });

      if (!task) {
        return res.status(404).json({
          message: "ไม่พบ Task นี้หรือไม่มีสิทธิ์เข้าถึง",
        });
      }

      await prisma.taskMember.deleteMany({
        where: {
          taskId,
          userId,
        },
      });

      return res.status(200).json({
        message: "นำสมาชิกออกแล้ว",
      });
    } catch (error) {
      console.error("Remove Task Member Error:", error);

      return res.status(500).json({
        message: "ไม่สามารถนำสมาชิกออกได้",
      });
    }
  }
);

export default router;
