
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { updateContentSchema } from "@/schemas/content.schema";

type RouteContext = {
    params: Promise<{ id: string }>;
};

export async function GET(
    _request: NextRequest,
    { params }: RouteContext
) {
    try {
        const { id } = await params;

        const content = await prisma.content.findUnique({
            where: { id },
            include: {
                media: {
                    orderBy: {
                        position: "asc",
                    },
                },
            },
        });

        if (!content) {
            return NextResponse.json(
                { message: "Content not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            {
                message: "Content retrieved successfully",
                data: content,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Get content by ID error:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function PATCH(
    request: NextRequest,
    { params }: RouteContext
) {
    try {
        const { id } = await params;
        const body = await request.json();

        // Validate incoming data
        const validation = updateContentSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json(
                {
                    message: "Validation failed",
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        // Prevent empty updates
        if (Object.keys(validation.data).length === 0) {
            return NextResponse.json(
                { message: "At least one field must be provided" },
                { status: 400 }
            );
        }

        // Check if content exists
        const existingContent = await prisma.content.findUnique({
            where: { id },
        });

        if (!existingContent) {
            return NextResponse.json(
                { message: "Content not found" },
                { status: 404 }
            );
        }

        // Update content
        const updatedContent = await prisma.content.update({
            where: { id },
            data: validation.data,
        });

        return NextResponse.json(
            {
                message: "Content updated successfully",
                data: updatedContent,
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Update content error:", error);

        return NextResponse.json(
            { message: "Internal server error" },
            { status: 500 }
        );
    }
}