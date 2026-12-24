<!-- 원문: https://docs.langchain.com/langsmith/integrations | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 통합

[LangSmith](https://smith.langchain.com)는 계속 늘어나는 인기 [LLM 제공자](#llm-providers)와 [에이전트 프레임워크](#agent-frameworks)뿐만 아니라 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/overview), [LangChain](https://docs.langchain.com/oss/python/langchain/overview), [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview)에 대한 통합을 제공합니다. 설정과 사용법은 이 페이지에 나열된 안내를 참고하세요.

트레이스를 보내기 전에 [에이전트를 만들고](create-an-agent.md) 환경을 고르세요. 이 설정을 한 번 마친 다음 사용할 통합의 추적 안내를 따르세요.

## LLM 제공자

- [Amazon Bedrock](trace-bedrock.md)
- [Anthropic](trace-anthropic.md)
- [DeepSeek](trace-deepseek.md)
- [Google Gemini](trace-with-google-gemini.md)
- [LiteLLM](trace-litellm.md)
- [Mistral](trace-with-mistral.md)
- [OpenAI](trace-openai.md)
- [OpenAI-compatible APIs](trace-with-openai-compatible.md)

!!! info

    **LangChain을 사용하나요?** LangChain은 100개가 넘는 LLM 제공자에 대한 통합 인터페이스를 제공하므로 환경 변수를 설정해 모델을 전환할 수 있습니다. [모델을 초기화](https://docs.langchain.com/oss/python/langchain/models#initialize-a-model)하면 LangSmith가 에이전트를 자동으로 추적합니다.

## 에이전트 프레임워크

- [AutoGen](trace-with-autogen.md)
- [Claude Agent SDK](trace-claude-agent-sdk.md)
- [Claude Managed Agents](trace-with-claude-managed-agents.md)
- [CrewAI](trace-with-crewai.md)
- [Deep Agents](trace-deep-agents.md)
- [Google ADK](trace-with-google-adk.md)
- [LangChain](trace-with-langchain.md)
- [LangGraph](trace-with-langgraph.md)
- [Mastra](https://docs.langchain.com/langsmith/trace-with-mastra)
- [MCP](trace-with-mcp.md)
- [Microsoft Agent Framework](trace-with-microsoft-agent-framework.md)
- [OpenAI Agents](trace-with-openai-agents-sdk.md)
- [OpenTelemetry](trace-with-opentelemetry.md)
- [PydanticAI](trace-with-pydantic-ai.md)
- [Semantic Kernel](trace-with-semantic-kernel.md)
- [Strands Agents](trace-with-strands-agents.md)
- [Vercel AI SDK](https://docs.langchain.com/langsmith/trace-with-vercel-ai-sdk)

## 음성 AI 프레임워크

- [OpenAI Realtime](https://docs.langchain.com/langsmith/trace-openai-realtime)
- [Gemini Live](https://docs.langchain.com/langsmith/trace-gemini-live)
- [Livekit](https://docs.langchain.com/langsmith/trace-with-livekit)
- [Pipecat](https://docs.langchain.com/langsmith/trace-with-pipecat)

## 개발자 도구

- [Claude Code](trace-claude-code.md)
- [OpenAI Codex](https://docs.langchain.com/langsmith/trace-with-codex)
- [OpenCode](https://docs.langchain.com/langsmith/trace-with-opencode)
- [Cursor](https://docs.langchain.com/langsmith/trace-with-cursor)
- [Devin](https://docs.langchain.com/langsmith/trace-with-devin)
- [Instructor](https://docs.langchain.com/langsmith/trace-with-instructor)
- [n8n](https://docs.langchain.com/langsmith/trace-with-n8n)
- [Pi](https://docs.langchain.com/langsmith/trace-with-pi)
- [Temporal](https://docs.langchain.com/langsmith/trace-with-temporal)
- [VS Code Copilot](https://docs.langchain.com/langsmith/trace-with-vscode-copilot)

이 코딩 에이전트 통합들은 내보내는 트레이스 필드를 표준화하는 공통 [메타데이터 계약](coding-agent-metadata-contract.md)을 따릅니다.

## 생산성

- [Claude Cowork](https://docs.langchain.com/langsmith/trace-claude-cowork)
