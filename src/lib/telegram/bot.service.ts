import TelegramBot from 'node-telegram-bot-api';
import { TELEGRAM_BOT_TOKEN } from './config';

interface MediaGroupItem {
  type: 'photo' | 'video' | 'document';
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

  public async getChannelInfo(channelUsername: string) {
    try {
      const chat = await this.bot.getChat(`@${channelUsername.replace('@', '')}`);
      return chat;
    } catch (error) {
      console.error('Error getting channel info:', error);
      throw error;
    }
  }

  public async sendMessage(chatId: string | number, text: string) {
    return await this.bot.sendMessage(chatId, text);
  }

  public async sendPhoto(chatId: string | number, photo: string | Buffer, caption?: string) {
    return await this.bot.sendPhoto(chatId, photo, { caption });
  }

  public async sendMediaGroup(chatId: string | number, mediaGroup: any[], options?: any) {
    return await this.bot.sendMediaGroup(chatId, mediaGroup as any, options);
  }

  public async sendDocument(chatId: string | number, document: string | Buffer, caption?: string) {
    return await this.bot.sendDocument(chatId, document, { caption });
  }
}

export default TelegramBotService.getInstance();
