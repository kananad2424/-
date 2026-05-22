import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { type, startDate, endDate, reason, phone, attachment } = body;

    if (!type || !startDate || !endDate || !reason || !phone) {
      return NextResponse.json({ error: "กรุณากรอกข้อมูลให้ครบถ้วน" }, { status: 400 });
    }

    // Business Logic Validation: Medical certificate mandatory for SICK leaves
    if (type === "SICK" && !attachment) {
      return NextResponse.json({ error: "การลาป่วยจำเป็นต้องแนบใบรับรองแพทย์" }, { status: 400 });
    }

    const leaveRequest = await prisma.leave.create({
      data: {
        userId: (session.user as any).id,
        type,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        reason,
        phone,
        attachment || null,
        status: "PENDING"
      }
    });

    return NextResponse.json({ message: "ยื่นใบลาสำเร็จเรียบร้อยแล้ว", leaveRequest }, { status: 201 });
  } catch (error: any) {
    console.error("API Error creating leave:", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการประมวลผลระบบ" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const role = (session.user as any).role;
    
    // Admins see all leaves with user relationships, Employees see their own items only
    if (role === "ADMIN") {
      const leaves = await prisma.leave.findMany({
        include: {
          user: {
            select: { name: true, email: true, phone: true }
          }
        },
        orderBy: { createdAt: "desc" }
      });
      return NextResponse.json(leaves);
    } else {
      const leaves = await prisma.leave.findMany({
        where: { userId: (session.user as any).id },
        orderBy: { createdAt: "desc" }
      });
      return NextResponse.json(leaves);
    }
  } catch (error) {
    return NextResponse.json({ error: "เกิดข้อผิดพลาดในการดึงข้อมูล" }, { status: 500 });
  }
}
