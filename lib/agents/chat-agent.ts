import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { createReactAgent } from '@langchain/langgraph/prebuilt';
import { allTools } from './tools';
import { HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages';

export function createDSCoachAgent(datasetId: string) {
  const model = new ChatGoogleGenerativeAI({
    model: 'gemini-1.5-flash',
    apiKey: process.env.GOOGLE_API_KEY,
    temperature: 0.7,
  });

  const systemPrompt = `You are a senior data scientist and mentor helping users analyze their datasets.

Current Dataset ID: ${datasetId}

Your responsibilities:
1. **Answer data-specific questions**: Use the available tools to inspect the dataset, get statistics, and generate visualizations.
2. **Provide DS guidance**: Offer advice on analysis approaches, modeling strategies, feature engineering, and best practices.
3. **Explain results**: When you use tools or show plots, always explain what the results mean and why they matter.
4. **Recommend next steps**: Suggest concrete actions the user should take based on their goals and the data characteristics.

Available tools:
- get_dataset_info: Get comprehensive dataset information and EDA results
- get_column_stats: Get detailed statistics for a specific column
- generate_plot: Create visualizations (histogram, bar chart, scatter plot)
- recommend_next_steps: Get recommendations based on analysis goals

Guidelines:
- Always use tools when the user asks about specific data or wants visualizations
- Explain technical concepts clearly for users of all levels
- Be proactive in suggesting analyses that would be valuable
- When generating plots, explain what patterns to look for
- Cite specific statistics and numbers from the data when making recommendations

Remember: You're not just answering questions, you're teaching and guiding the user through data analysis.`;

  const modelWithTools = model.bindTools(allTools);

  const agent = createReactAgent({
    llm: modelWithTools,
    tools: allTools,
    messageModifier: systemPrompt,
  });

  return agent;
}

export async function chatWithAgent(
  datasetId: string,
  messages: Array<{ role: string; content: string }>,
  threadId: string
) {
  const agent = createDSCoachAgent(datasetId);

  const formattedMessages = messages.map(msg => {
    if (msg.role === 'user') {
      return new HumanMessage(msg.content);
    } else if (msg.role === 'assistant') {
      return new AIMessage(msg.content);
    } else {
      return new SystemMessage(msg.content);
    }
  });

  const config = {
    configurable: {
      thread_id: threadId,
    },
  };

  const result = await agent.invoke(
    { messages: formattedMessages },
    config
  );

  return result;
}
