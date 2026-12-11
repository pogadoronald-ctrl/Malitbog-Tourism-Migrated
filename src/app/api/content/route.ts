
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { contentSchema } from "@/schemas/content.schema";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        const validation = contentSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    message: "Validation failed",
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const content = await prisma.content.create({
            data: validation.data,
        });

        return NextResponse.json(
            {
                message: "Content created successfully",
                data: content,
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Create content error:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}


export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const typeParam = searchParams.get("type");

        // Validate category filter if provided
        let typeFilter;

        if (typeParam) {
            const validation = contentSchema.shape.type.safeParse(typeParam);

            if (!validation.success) {
                return NextResponse.json(
                    { message: "Invalid content type" },
                    { status: 400 }
                );
            }

            typeFilter = validation.data;
        }

        // Retrieve content from PostgreSQL
        const contents = await prisma.content.findMany({
            where: typeFilter ? { type: typeFilter } : undefined,
            include: {
                media: {
                    orderBy: {
                        position: "asc",
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json(
            {
                message: "Content retrieved successfully",
                data: contents,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Get content error:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}

