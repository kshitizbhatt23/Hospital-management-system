import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService } from '../../core/service/ai/ai.service';

@Component({
  selector: 'app-ai-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-chat.component.html',
  styleUrls: ['./ai-chat.component.css']
})
export class AiChatComponent {

  isOpen = false;
  message = '';

  messages: any[] = [
    {
      sender: 'AI',
      text: '👋 Hello! I am your Hospital AI Assistant. How can I help you today?'
    }
  ];

  constructor(private aiService: AiService) {}

  toggleChat() {
    this.isOpen = !this.isOpen;
  }

  sendMessage() {

    if (!this.message.trim()) {
      return;
    }

    const userMessage = this.message;

    this.messages.push({
      sender: 'You',
      text: userMessage
    });

    this.message = '';

    this.aiService.chat(userMessage).subscribe({
      next: (res: any) => {

        this.messages.push({
          sender: 'AI',
          text: res.reply
        });

      },
      error: () => {

        this.messages.push({
          sender: 'AI',
          text: 'Sorry, I could not connect to the AI server.'
        });

      }
    });

  }

}
