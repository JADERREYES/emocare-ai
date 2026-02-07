import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) { }

  @Post('message')
  async sendMessage(
    @Request() req,
    @Body() body: { message: string }
  ) {
    const userId = req.user.sub; // El JWT token contiene el ID en 'sub'
    return this.chatService.processMessage(userId, body.message);
  }

  @Get('history')
  async getHistory(@Request() req) {
    const userId = req.user.sub;
    return this.chatService.getUserChatHistory(userId);
  }
}