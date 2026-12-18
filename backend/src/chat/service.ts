import type { PrismaClient } from "@prisma/client/extension";


export class ChatService {
  private db: () => PrismaClient;

  constructor(db: () => PrismaClient) {
    this.db = db;
  }

  // Create a new conversation
  async createConversation(userId: string, title?: string) {
    const db = this.db();

    return db.conversation.create({
      data: {
        userId,
        title: title || "New conversation",
      },
    });
  }

  // Get all conversations belonging to a user
  async getConversations(userId: string) {
    const db = this.db();

    return db.conversation.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
    });
  }

  // Save AI assistant response
    async saveAssistantMessage(
    userId: string,
    conversationId: string,
    content: string
    ) {
    const db = this.db();

    const conversation = await db.conversation.findFirst({
        where: {
        id: conversationId,
        userId,
        },
    });

    if (!conversation) {
        throw new Error("Conversation not found");
    }

    return db.$transaction(async (tx) => {
        const message = await tx.message.create({
        data: {
            conversationId,
            content,
            role: "ASSISTANT",
        },
        });

        await tx.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
        });

        return message;
    });
    }

  // Send a message inside a conversation
  async sendMessage(
    userId: string,
    conversationId: string,
    message: string
  ) {
    const db = this.db();

    // Verify that the conversation belongs to this user
    const conversation = await db.conversation.findFirst({
      where: {
        id: conversationId,
        userId,
      },
    });

    if (!conversation) {
      throw new Error("Conversation not found");
    }

    return db.$transaction(async (tx) => {
      const newMessage = await tx.message.create({
        data: {
          conversationId,
          content: message,
          role: "USER",
        },
      });

      // Update conversation's last activity
      await tx.conversation.update({
        where: { id: conversationId },
        data: { updatedAt: new Date() },
      });

      return newMessage;
    });
  }

  // Get messages belonging to a particular conversation
  async getMessages(userId: string, conversationId: string) {
    const db = this.db();

    const conversation = await db.conversation.findFirst({
      where: {
        id: conversationId,
        userId,
      },
    });

    if (!conversation) {
      throw new Error("Conversation not found");
    }

    return db.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
    });
  }

  // Delete a particular message
  async deleteMessage(userId: string, messageId: string) {
    const db = this.db();

    const result = await db.message.deleteMany({
      where: {
        id: messageId,
        conversation: {
          userId,
        },
      },
    });

    if (result.count === 0) {
      throw new Error("Message not found");
    }

    return { success: true };
  }

  // Delete all messages in a particular conversation
  async deleteMessages(userId: string, conversationId: string) {
    const db = this.db();

    const result = await db.message.deleteMany({
      where: {
        conversationId,
        conversation: {
          userId,
        },
      },
    });

    return { deletedCount: result.count };
  }

  // Delete all messages belonging to a user
  async deleteAllMessages(userId: string) {
    const db = this.db();

    const result = await db.message.deleteMany({
      where: {
        conversation: {
          userId,
        },
      },
    });

    return { deletedCount: result.count };
  }

  // Delete a conversation and its messages
  async deleteConversation(userId: string, conversationId: string) {
    const db = this.db();

    const result = await db.conversation.deleteMany({
      where: {
        id: conversationId,
        userId,
      },
    });

    if (result.count === 0) {
      throw new Error("Conversation not found");
    }

    return { success: true };
  }
}
