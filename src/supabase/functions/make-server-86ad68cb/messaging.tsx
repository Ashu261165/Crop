import { Hono } from "npm:hono";
import * as kv from "./kv_store.tsx";

// Utility function to generate unique ID
function generateId() {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Middleware to verify authentication
export function createMessagingRoutes(
  authMiddleware: any,
  adminMiddleware: any,
) {
  const app = new Hono();

  // Send message
  app.post("/send", authMiddleware, async (c: any) => {
    try {
      const senderId = c.get("userId");
      const sender = c.get("user");
      const body = await c.req.json();

      const { recipientId, subject, message } = body;

      if (!recipientId || !subject || !message) {
        return c.json(
          {
            error:
              "Missing required fields: recipientId, subject, message",
          },
          400,
        );
      }

      // Verify recipient exists
      const recipient = await kv.get(`user:${recipientId}`);
      if (!recipient) {
        return c.json({ error: "Recipient not found" }, 404);
      }

      const messageId = generateId();
      const timestamp = new Date().toISOString();

      const messageData = {
        id: messageId,
        senderId,
        senderName: sender.fullName,
        senderEmail: sender.email,
        senderRole: sender.role,
        recipientId,
        recipientName: recipient.fullName,
        recipientEmail: recipient.email,
        recipientRole: recipient.role,
        subject: subject.trim(),
        message: message.trim(),
        read: false,
        createdAt: timestamp,
      };

      // Store message
      await kv.set(`message:${messageId}`, messageData);

      // Add to sender's sent messages index
      await kv.set(
        `message_sent:${senderId}:${messageId}`,
        messageId,
      );

      // Add to recipient's inbox index
      await kv.set(
        `message_inbox:${recipientId}:${messageId}`,
        messageId,
      );

      console.log(
        `Message ${messageId} sent from ${sender.email} to ${recipient.email}`,
      );

      return c.json({
        success: true,
        message: "Message sent successfully",
        messageId,
      });
    } catch (error) {
      console.error("Error sending message:", error);
      return c.json(
        { error: "Internal server error sending message" },
        500,
      );
    }
  });

  // Get inbox messages
  app.get("/inbox", authMiddleware, async (c: any) => {
    try {
      const userId = c.get("userId");

      // Get message IDs from inbox index
      const inboxKeys = await kv.getByPrefix(
        `message_inbox:${userId}:`,
      );
      const messageIds = inboxKeys.map((key: any) => key);

      // Fetch all messages
      const messages = [];
      for (const messageId of messageIds) {
        const message = await kv.get(`message:${messageId}`);
        if (message) {
          messages.push(message);
        }
      }

      // Sort by date (newest first)
      messages.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime(),
      );

      return c.json({ messages });
    } catch (error) {
      console.error("Error fetching inbox:", error);
      return c.json(
        { error: "Internal server error fetching inbox" },
        500,
      );
    }
  });

  // Get sent messages
  app.get("/sent", authMiddleware, async (c: any) => {
    try {
      const userId = c.get("userId");

      // Get message IDs from sent index
      const sentKeys = await kv.getByPrefix(
        `message_sent:${userId}:`,
      );
      const messageIds = sentKeys.map((key: any) => key);

      // Fetch all messages
      const messages = [];
      for (const messageId of messageIds) {
        const message = await kv.get(`message:${messageId}`);
        if (message) {
          messages.push(message);
        }
      }

      // Sort by date (newest first)
      messages.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime(),
      );

      return c.json({ messages });
    } catch (error) {
      console.error("Error fetching sent messages:", error);
      return c.json(
        {
          error: "Internal server error fetching sent messages",
        },
        500,
      );
    }
  });

  // Mark message as read
  app.post(
    "/:messageId/read",
    authMiddleware,
    async (c: any) => {
      try {
        const userId = c.get("userId");
        const messageId = c.req.param("messageId");

        const message = await kv.get(`message:${messageId}`);

        if (!message) {
          return c.json({ error: "Message not found" }, 404);
        }

        // Only recipient can mark as read
        if (message.recipientId !== userId) {
          return c.json(
            { error: "Unauthorized - not your message" },
            403,
          );
        }

        message.read = true;
        message.readAt = new Date().toISOString();

        await kv.set(`message:${messageId}`, message);

        return c.json({
          success: true,
          message: "Message marked as read",
        });
      } catch (error) {
        console.error("Error marking message as read:", error);
        return c.json(
          {
            error:
              "Internal server error marking message as read",
          },
          500,
        );
      }
    },
  );

  // Get unread count
  app.get("/unread-count", authMiddleware, async (c: any) => {
    try {
      const userId = c.get("userId");

      // Get message IDs from inbox index
      const inboxKeys = await kv.getByPrefix(
        `message_inbox:${userId}:`,
      );
      const messageIds = inboxKeys.map((key: any) => key);

      // Count unread messages
      let unreadCount = 0;
      for (const messageId of messageIds) {
        const message = await kv.get(`message:${messageId}`);
        if (message && !message.read) {
          unreadCount++;
        }
      }

      return c.json({ unreadCount });
    } catch (error) {
      console.error("Error fetching unread count:", error);
      return c.json(
        {
          error: "Internal server error fetching unread count",
        },
        500,
      );
    }
  });

  // Delete message (admin only or own messages)
  app.delete("/:messageId", authMiddleware, async (c: any) => {
    try {
      const userId = c.get("userId");
      const user = c.get("user");
      const messageId = c.req.param("messageId");

      const message = await kv.get(`message:${messageId}`);

      if (!message) {
        return c.json({ error: "Message not found" }, 404);
      }

      // Only admin or sender/recipient can delete
      if (
        user.role !== "admin" &&
        message.senderId !== userId &&
        message.recipientId !== userId
      ) {
        return c.json({ error: "Unauthorized" }, 403);
      }

      // Delete message and indexes
      await kv.del(`message:${messageId}`);
      await kv.del(
        `message_sent:${message.senderId}:${messageId}`,
      );
      await kv.del(
        `message_inbox:${message.recipientId}:${messageId}`,
      );

      return c.json({
        success: true,
        message: "Message deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting message:", error);
      return c.json(
        { error: "Internal server error deleting message" },
        500,
      );
    }
  });

  // Get all messages (admin only)
  app.get(
    "/admin/all",
    authMiddleware,
    adminMiddleware,
    async (c: any) => {
      try {
        const allMessages = await kv.getByPrefix("message:");

        // Filter to only actual message objects (not indexes)
        const messages = allMessages.filter(
          (msg: any) =>
            msg && msg.id && msg.senderId && msg.recipientId,
        );

        // Sort by date (newest first)
        messages.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime(),
        );

        return c.json({ messages });
      } catch (error) {
        console.error("Error fetching all messages:", error);
        return c.json(
          { error: "Internal server error fetching messages" },
          500,
        );
      }
    },
  );

  // Get list of users to message (all active users)
  app.get("/users", authMiddleware, async (c: any) => {
    try {
      const currentUserId = c.get("userId");

      const allUsers = await kv.getByPrefix("user:");
      const activeUsers = allUsers
        .filter(
          (user: any) =>
            user &&
            user.id &&
            user.email &&
            user.status === "active" &&
            user.id !== currentUserId,
        )
        .map((user: any) => ({
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
        }))
        .sort((a: any, b: any) =>
          a.fullName.localeCompare(b.fullName),
        );

      return c.json({ users: activeUsers });
    } catch (error) {
      console.error("Error fetching users list:", error);
      return c.json(
        { error: "Internal server error fetching users list" },
        500,
      );
    }
  });

  return app;
}
