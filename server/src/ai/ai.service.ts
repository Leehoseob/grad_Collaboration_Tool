import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';

@Injectable()
export class AiService {
  private openai: OpenAI;

  constructor() {
    // OpenAI API 키가 없어도 서버는 실행되도록 처리
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
    }
  }

  async summarizeDocument(content: string) {
    if (!this.openai) {
      throw new Error('OpenAI API 키가 설정되지 않았습니다.');
    }
    
    // 간단한 요약 프롬프트
    const response = await this.openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: '다음 문서를 간결하게 요약해주세요. 핵심 내용을 3-5줄로 정리해주세요.',
        },
        {
          role: 'user',
          content: content,
        },
      ],
      max_tokens: 200,
      temperature: 0.7,
    });

    return response.choices[0].message.content || '요약을 생성할 수 없습니다.';
  }

  async summarizeTasks(tasks: Array<{ title: string; status: string }>) {
    if (!this.openai) {
      throw new Error('OpenAI API 키가 설정되지 않았습니다.');
    }
    const taskList = tasks.map((t) => `- [${t.status}] ${t.title}`).join('\n');

    const response = await this.openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: '다음 태스크 목록을 요약해주세요. 진행 상황과 우선순위를 파악할 수 있게 정리해주세요.',
        },
        {
          role: 'user',
          content: taskList,
        },
      ],
      max_tokens: 200,
    });

    return response.choices[0].message.content;
  }

  async summarizeMeetingNotes(notes: string) {
    if (!this.openai) {
      throw new Error('OpenAI API 키가 설정되지 않았습니다.');
    }
    const response = await this.openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: '다음 회의 메모를 요약해주세요. 결정사항, 액션 아이템, 다음 단계를 명확히 정리해주세요.',
        },
        {
          role: 'user',
          content: notes,
        },
      ],
      max_tokens: 300,
    });

    return response.choices[0].message.content;
  }
}

