import TelegramBot from "node-telegram-bot-api";
import { TELEGRAM_BOT_TOKEN } from "./config";

// Extend the Message type to include missing properties
declare module "node-telegram-bot-api" {
  interface Message {
    views?: number;
    forwards?: number;
    reactions?: any[];
  }

  interface Chat {
    last_message_id?: number;
  }
}

export interface ChannelStats {
  membersCount: number;
  onlineCount?: number;
  messagesCount: number;
  viewsPerPost: number[];
  growthData: {
    dates: string[];
    members: number[];
  };
}

export interface PostAnalytics {
  postId: number;
  views: number;
  forwards: number;
  reactions: number;
  date: Date;
}

interface MediaGroupItem {
  type: "photo" | "video" | "document";
  media: string; // can be file_id, URL, or file path
  caption?: string;
  parse_mode?: string;
}

class TelegramBotService {
  private static instance: TelegramBotService;
  public bot: TelegramBot;

  private constructor() {
    this.bot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: false });
  }

  public static getInstance(): TelegramBotService {
    if (!TelegramBotService.instance) {
      TelegramBotService.instance = new TelegramBotService();
    }
    return TelegramBotService.instance;
  }

  public async getBotInfo() {
    return await this.bot.getMe();
  }

  public async getChannelStats(
    channelId: string | number
  ): Promise<ChannelStats> {
    try {
      // Get basic channel info
      const chat = await this.bot.getChat(channelId);

      // Get members count - using type assertion since the method exists at runtime
      const membersCount = (await (this.bot as any).getChatMemberCount(
        chat.id
      )) as number;

      // Generate dummy data for views per post
      const viewsPerPost = Array.from(
        { length: 5 },
        () => Math.floor(Math.random() * 1000) + 100
      );

      // Generate growth data (last 6 months)
      const growthData = {
        dates: Array.from({ length: 6 }, (_, i) => {
          const date = new Date();
          date.setMonth(date.getMonth() - (5 - i));
          return date.toLocaleString("fa-IR", { month: "long" });
        }),
        members: Array.from({ length: 6 }, (_, i) => {
          // Simulate growth based on current members count
          const growthFactor = (i / 5) * (membersCount * 0.8);
          return Math.floor(membersCount - growthFactor);
        }),
      };

      return {
        membersCount: Number(membersCount) || 0,
        messagesCount: 5, // Dummy value
        viewsPerPost,
        growthData,
      };
    } catch (error) {
      console.error("Error fetching channel stats:", error);
      throw error;
    }
  }

  public async getPostAnalytics(
    channelId: string | number,
    limit = 5
  ): Promise<PostAnalytics[]> {
    try {
      // Get the chat to verify it exists and get basic info
      const chat = await this.bot.getChat(channelId);

      // Generate sample data since we can't get real message history easily
      // In a real app, you would use the Telegram API to get actual message stats
      return Array.from({ length: limit }, (_, i) => ({
        postId: Date.now() - i,
        views: Math.floor(Math.random() * 1000) + 100,
        forwards: Math.floor(Math.random() * 50),
        reactions: Math.floor(Math.random() * 30),
        date: new Date(Date.now() - i * 24 * 60 * 60 * 1000), // One day apart
      }));
    } catch (error) {
      console.error("Error fetching post analytics:", error);
      throw error;
    }
  }

  public async getChannelInfo(channelId: string | number): Promise<{
    id: number;
    title: string;
    username?: string;
    type: string;
    membersCount: number;
    adminsCount: number;
    inviteLink: string | null;
    photo: {
      smallFileId: string;
      smallFileUniqueId: string;
      bigFileId: string;
      bigFileUniqueId: string;
      photoUrl: string;
    } | null;
    description: string;
    isBotAdmin: boolean;
  }> {
    try {
      const chat = await this.bot.getChat(channelId);
      const bot = this.bot as any; // Type assertion to access methods not in types

      // Get members count
      const membersCount = (await bot.getChatMemberCount(chat.id)) as number;

      // Get bot user info
      const botUser = await this.bot.getMe();

      // Get administrators (only works if bot is admin)
      let adminsCount = 0;
      let isBotAdmin = false;

      try {
        const admins = (await bot.getChatAdministrators(chat.id)) as any[];
        adminsCount = admins.length;
        isBotAdmin = admins.some(
          (admin: any) => admin.user && admin.user.id === botUser.id
        );
      } catch (e) {
        console.warn(
          "Could not fetch chat administrators. The bot might not be an admin."
        );
      }

      // Get invite link
      let inviteLink: string | null = null;
      try {
        inviteLink = await bot.exportChatInviteLink(chat.id);
      } catch (error) {
        console.warn(
          "Could not get invite link. The bot might not have sufficient permissions."
        );
      }

      // Get chat photo if available
      let photo = null;
      if (chat.photo) {
        const chatPhoto = chat.photo as any;
        let photoUrl = null;
        try {
          const file = await this.bot.getFile(chatPhoto.big_file_id);
          photoUrl = `https://api.telegram.org/file/bot${TELEGRAM_BOT_TOKEN}/${file.file_path}`;
        } catch (e) {
          console.warn("Could not fetch photo URL:", e);
        }
        photo = {
          smallFileId: chatPhoto.small_file_id,
          smallFileUniqueId: chatPhoto.small_file_unique_id,
          bigFileId: chatPhoto.big_file_id,
          bigFileUniqueId: chatPhoto.big_file_unique_id,
          photoUrl: photoUrl ?? "",
        };
      }

      return {
        id: chat.id,
        title: chat.title || "",
        username: "username" in chat ? (chat as any).username : undefined,
        type: chat.type,
        membersCount,
        adminsCount,
        inviteLink,
        photo,
        description: "description" in chat ? (chat as any).description : "",
        isBotAdmin,
      };
    } catch (error) {
      console.error("Error getting channel info:", error);
      throw error;
    }
  }

  public async sendMessage(chatId: string | number, text: string) {
    return await this.bot.sendMessage(chatId, text);
  }

  public async sendPhoto(
    chatId: string | number,
    photo: string | Buffer,
    caption?: string
  ) {
    return await this.bot.sendPhoto(chatId, photo, { caption });
  }

  public async sendMediaGroup(
    chatId: string | number,
    mediaGroup: any[],
    options?: any
  ) {
    return await this.bot.sendMediaGroup(chatId, mediaGroup as any, options);
  }

  public async sendDocument(
    chatId: string | number,
    document: string | Buffer,
    caption?: string
  ) {
    return await this.bot.sendDocument(chatId, document, { caption });
  }
}

export default TelegramBotService.getInstance();
