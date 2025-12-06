import OpenAI from 'openai';

// ============================================
// AI Provider Abstraction
// ============================================

export interface AIResponse {
    answer: string;
}

export interface AIProvider {
    generateAnswer(
        websiteContent: string,
        websiteTitle: string,
        websiteUrl: string,
        question: string
    ): Promise<AIResponse>;
}

// ============================================
// OpenAI Provider Implementation
// ============================================

class OpenAIProvider implements AIProvider {
    private client: OpenAI;

    constructor() {
        this.client = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY,
        });
    }

    async generateAnswer(
        websiteContent: string,
        websiteTitle: string,
        websiteUrl: string,
        question: string
    ): Promise<AIResponse> {
        const systemPrompt = `You are a helpful assistant that answers questions about websites based on their content. 
You will be provided with the scraped content from a website and a question about that website.
Answer the question based solely on the provided content. If the answer cannot be found in the content, say so clearly.
Be concise but thorough in your response.`;

        const userPrompt = this.buildUserPrompt(websiteContent, websiteTitle, websiteUrl, question);

        const completion = await this.client.chat.completions.create({
            model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ],
            max_tokens: 1000,
            temperature: 0.7,
        });

        const answer = completion.choices[0]?.message?.content || 'Unable to generate an answer.';
        return { answer };
    }

    private buildUserPrompt(
        websiteContent: string,
        websiteTitle: string,
        websiteUrl: string,
        question: string
    ): string {
        return `Website: ${websiteTitle}
URL: ${websiteUrl}

Website Content:
${websiteContent}

---

Question: ${question}

Please answer the question based on the website content above.`;
    }
}

// ============================================
// Hugging Face Provider Implementation
// ============================================

class HuggingFaceProvider implements AIProvider {
    private client: OpenAI;
    private model: string;

    constructor() {
        this.client = new OpenAI({
            baseURL: 'https://router.huggingface.co/v1',
            apiKey: process.env.HUGGINGFACE_API_KEY || process.env.HF_TOKEN,
        });
        this.model = process.env.HUGGINGFACE_MODEL || 'meta-llama/Llama-3.1-8B-Instruct';
    }

    async generateAnswer(
        websiteContent: string,
        websiteTitle: string,
        websiteUrl: string,
        question: string
    ): Promise<AIResponse> {
        const systemPrompt = `You are a helpful assistant that answers questions about websites based on their content. 
You will be provided with the scraped content from a website and a question about that website.
Answer the question based solely on the provided content. If the answer cannot be found in the content, say so clearly.
Be concise but thorough in your response.`;

        // Truncate content for smaller context windows
        const truncatedContent = websiteContent.slice(0, 8000);

        const userPrompt = `Website: ${websiteTitle}
URL: ${websiteUrl}

Website Content:
${truncatedContent}

---

Question: ${question}

Please answer the question based on the website content above.`;

        const completion = await this.client.chat.completions.create({
            model: this.model,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ],
            max_tokens: 1000,
            temperature: 0.7,
        });

        const answer = completion.choices[0]?.message?.content || 'Unable to generate an answer.';
        return { answer };
    }
}

// ============================================
// Provider Factory
// ============================================

export type AIProviderType = 'openai' | 'huggingface';

let cachedProvider: AIProvider | null = null;
let cachedProviderType: AIProviderType | null = null;

export function getAIProvider(providerType?: AIProviderType): AIProvider {
    const type = providerType || (process.env.AI_PROVIDER as AIProviderType);

    // Return cached provider if type matches
    if (cachedProvider && cachedProviderType === type) {
        return cachedProvider;
    }

    console.log('type', type);
    console.log('cachedProvider', cachedProvider);
    console.log('cachedProviderType', cachedProviderType);

    switch (type) {
        case 'openai':
            cachedProvider = new OpenAIProvider();
            break;
        case 'huggingface':
        default:
            cachedProvider = new HuggingFaceProvider();
            break;

    }

    cachedProviderType = type;
    return cachedProvider;
}

// ============================================
// Convenience Export Function
// ============================================

export async function generateAnswer(
    websiteContent: string,
    websiteTitle: string,
    websiteUrl: string,
    question: string
): Promise<AIResponse> {
    const provider = getAIProvider();
    return provider.generateAnswer(websiteContent, websiteTitle, websiteUrl, question);
}
