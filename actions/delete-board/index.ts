"use server";

import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";

import { createSafeAction } from "@/lib/create-safe-action";
import { InputType, ReturnType } from "./types"
import { DeleteBoard } from "./schema";
import { createAuditLog } from "@/lib/create-audit-log";
import { ACTION, ENTITY_TYPE } from "@prisma/client";
import { decreaseAvailableCount } from "@/lib/org-limit";
import { checkSubscription } from "@/lib/subscription";

const handler = async (data: InputType): Promise<ReturnType> => {
    const {userId, orgId} = await auth();

    if(!userId || !orgId) {
        return {
            error: 'Unauthorised'
        }
    }

    const isPro = await checkSubscription();
    
    const { id } = data;
    let board;

    try {
        board = await db.board.delete({
            where: {
                id,
                orgId
            }
        });
        
        if(!isPro) {
            await decreaseAvailableCount();
        }

        await createAuditLog({
            entityId: board.id,
            entityType: ENTITY_TYPE.BOARD,
            entityTitle: board.title,
            action: ACTION.DELETE,
        });

    } catch (error) {
        return {
            error: 'Failed to delete'
        }
    }

    revalidatePath(`/organization/${orgId}`);
    redirect(`/organization/${orgId}`);
}

export const deleteBoard = createSafeAction(DeleteBoard, handler);