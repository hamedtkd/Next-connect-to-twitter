// Replace with your actual bot token from @BotFather
// For security, use environment variables in production
export const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || 'YOUR_BOT_TOKEN';

export interface ChannelInfo {
  id: string;
  title: string;
  username?: string;
  description?: string;
  memberCount?: number;
}
