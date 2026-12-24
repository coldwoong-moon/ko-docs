<!-- 원문: https://deepeval.com/integrations | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 통합 개요

DeepEval은 팀들이 LLM 애플리케이션을 만드는 데 이미 사용하는 프레임워크, 모델 제공자, 데이터 저장소와 통합됩니다. 이 페이지들을 사용해 추적, 평가, 합성 데이터, 모델 구성을 기존 스택에 연결하세요.

## 프레임워크

프레임워크 통합을 사용하면 모든 중간 단계를 수동으로 계측하지 않고도 DeepEval이 전체 실행 추적을 평가할 수 있습니다. [궤적 기반 평가](../docs/evaluation-trajectory-based-llm-evals.md)에 필요한 순서가 있는 에이전트 실행을 보존하면서, 이미 스택에 있는 에이전트, 체인, 도구, 워크플로 전반에서 [종단 간 평가](../docs/evaluation-end-to-end-llm-evals.md)와 [구성 요소 수준 평가](../docs/evaluation-component-level-llm-evals.md)도 지원합니다.

<!-- -->

=== "Python"

    - [**LangChain**](frameworks/langchain.md): LangChain 체인, 도구, 에이전트를 추적하고 평가합니다.

    - [**Pydantic AI**](frameworks/pydanticai.md): Pydantic AI 에이전트를 추적하고 출력을 평가합니다.

    - [**OpenAI Agents**](frameworks/openai-agents.md): OpenAI Agents SDK로 만든 워크플로를 평가합니다.

    - [**LangGraph**](frameworks/langgraph.md): 그래프 기반 에이전트 워크플로를 추적하고 평가합니다.

    - [**AgentCore**](https://deepeval.com/integrations/frameworks/agentcore): OpenTelemetry 추적으로 AWS AgentCore 에이전트를 계측합니다.

    - [**Strands**](https://deepeval.com/integrations/frameworks/strands): OpenTelemetry 추적으로 Strands Agents SDK 앱을 계측합니다.

    - [**Google ADK**](https://deepeval.com/integrations/frameworks/google-adk): OpenTelemetry와 OpenInference로 Google ADK 에이전트를 추적합니다.

    - [**LlamaIndex**](https://deepeval.com/integrations/frameworks/llamaindex): LlamaIndex 검색 및 에이전트 파이프라인을 계측합니다.

    - [**CrewAI**](https://deepeval.com/integrations/frameworks/crewai): CrewAI 크루, 에이전트, 작업, 도구 호출을 추적합니다.

    - [**OpenAI**](frameworks/openai.md): OpenAI SDK 호출을 추적하고 OpenAI 기반 앱을 평가합니다.

    - [**Anthropic**](frameworks/anthropic.md): DeepEval 워크플로 안에서 Anthropic 모델 호출을 추적합니다.

=== "TypeScript"

    - [**LangChain**](frameworks/langchain.md): LangChain 체인, 도구, 에이전트를 추적하고 평가합니다.

    - [**LangGraph**](frameworks/langgraph.md): 그래프 기반 에이전트 워크플로를 추적하고 평가합니다.

    - [**Mastra**](https://deepeval.com/integrations/frameworks/mastra): Mastra 에이전트, 도구, 워크플로를 추적하고 평가합니다.

    - [**Vercel AI SDK**](https://deepeval.com/integrations/frameworks/ai-sdk): generateText, 도구, 스트리밍, 임베딩을 추적하고 평가합니다.

    - [**OpenAI Agents**](frameworks/openai-agents.md): OpenAI Agents SDK로 만든 워크플로를 평가합니다.

    - [**OpenAI**](frameworks/openai.md): OpenAI SDK 호출을 추적하고 OpenAI 기반 앱을 평가합니다.

<!-- -->

## 평가 모델

평가 모델 통합은 DeepEval이 LLM-as-a-judge 지표, 합성 데이터 생성, 대화 시뮬레이션, 프롬프트 최적화에 사용하는 LLM 제공자를 구성합니다. 인프라, 지연 시간, 개인 정보 보호, 비용 요구에 맞는 제공자를 선택하세요.

  - [**OpenAI**](models/openai.md):

  - [**Azure OpenAI**](models/azure-openai.md):

  - [**Ollama**](https://deepeval.com/integrations/models/ollama):

  - [**OpenRouter**](https://deepeval.com/integrations/models/openrouter):

  - [**Anthropic**](models/anthropic.md):

  - [**Amazon Bedrock**](https://deepeval.com/integrations/models/amazon-bedrock):

  - [**Gemini**](https://deepeval.com/integrations/models/gemini):

  - [**DeepSeek**](https://deepeval.com/integrations/models/deepseek):

  - [**Vertex AI**](https://deepeval.com/integrations/models/vertex-ai):

  - [**Grok**](https://deepeval.com/integrations/models/grok):

  - [**Moonshot**](https://deepeval.com/integrations/models/moonshot):

  - [**Portkey**](https://deepeval.com/integrations/models/portkey):

  - [**vLLM**](https://deepeval.com/integrations/models/vllm):

  - [**LM Studio**](https://deepeval.com/integrations/models/lmstudio):

<!-- -->

=== "Python"

    - [**LiteLLM**](https://deepeval.com/integrations/models/litellm):

=== "TypeScript"

    - [**Vercel AI SDK**](https://deepeval.com/integrations/models/ai-sdk):

<!-- -->

## 결정 모델

결정 모델은 텍스트를 생성하는 대신 범위가 정해진 질문(예/아니요, 척도 평점, 집합에서 고른 옵션 하나)에 보정된 확률로 답합니다. DeepEval은 `hybrid`와 `system_one` [평가 모드](../docs/evaluation-eval-modes.md)에서 실행되는 지표 안의 결정과 [`JevEval`](../docs/metrics-jev-eval.md)에 결정 모델을 사용합니다.

  - [**TypeSafe AI (Jev)**](https://deepeval.com/integrations/decision-models/typesafe-ai):

<!-- -->

=== "Python"

    - [**OpenAI**](decision-models/openai.md):

<!-- -->

=== "Python"

    ## 오디오 결정 모델

    오디오 결정 모델은 텍스트를 읽는 대신 녹음을 듣는 결정 모델입니다. DeepEval은 음성 지표를 다시 확인하는 데 이를 사용합니다. `hybrid` 음성 평가 모드에서는 지표가 표시한 각 이벤트 주변의 클립을 듣고 실제가 아니라고 판단한 것을 버립니다.

    - [**Hume**](https://deepeval.com/integrations/audio-decision-models/hume):

    - [**OpenAI**](audio-decision-models/openai.md):

    ## 음성 모델

    음성 모델 통합은 DeepEval이 [음성 시뮬레이션](../docs/conversation-simulator-voice-mode.md)에 사용하는 텍스트 음성 변환 및 음성 텍스트 변환 제공자를 구성합니다. OpenAI를 제외한 모든 제공자는 일반 HTTP로 접근하므로, `deepeval` 외에 다른 패키지가 필요 없습니다.

    ### 음성 텍스트 변환(STT)

    STT는 에이전트의 음성 응답을 지표가 판단하는 `Turn.content`로 전사하므로, 그 정확도가 모든 멀티턴 지표가 대화를 얼마나 충실하게 보는지를 제한합니다.

    - [**OpenAI**](stt/openai.md):

    - [**Deepgram**](https://deepeval.com/integrations/stt/deepgram):

    - [**AssemblyAI**](https://deepeval.com/integrations/stt/assemblyai):

    - [**ElevenLabs**](https://deepeval.com/integrations/stt/elevenlabs):

    - [**Cartesia**](https://deepeval.com/integrations/stt/cartesia):

    ### 텍스트 음성 변환(TTS)

    TTS는 시뮬레이션된 사용자의 메시지를 에이전트에게 말하므로, 에이전트 자체의 음성 인식은 그 명료함에 의존해 작동합니다.

    - [**OpenAI**](tts/openai.md):

    - [**ElevenLabs**](https://deepeval.com/integrations/tts/elevenlabs):

    - [**Cartesia**](https://deepeval.com/integrations/tts/cartesia):

    - [**Deepgram**](https://deepeval.com/integrations/tts/deepgram):

<!-- -->

=== "Python"

    ## 음성 에이전트 커넥터

    음성 에이전트 커넥터는 [음성 시뮬레이션](../docs/conversation-simulator-voice-mode.md) 중에 DeepEval이 테스트 대상 에이전트에 접근하는 방법입니다. 실시간 세션을 열고, 시뮬레이션된 사용자의 오디오를 재생하고, 음성 응답을 캡처합니다. 에이전트가 실행되는 곳에 맞는 것을 선택하세요.

    - [**Vapi**](https://deepeval.com/integrations/voice-agent-connectors/vapi): WebSocket 전송으로 Vapi 어시스턴트를 호출합니다.

    - [**ElevenLabs**](https://deepeval.com/integrations/voice-agent-connectors/elevenlabs): ElevenLabs 대시보드의 대화형 에이전트를 상대로 시뮬레이션합니다.

    - [**LiveKit**](https://deepeval.com/integrations/voice-agent-connectors/livekit): 에이전트의 LiveKit 룸에 참여해 WebRTC로 오디오를 주고받습니다.

    - [**Pipecat**](https://deepeval.com/integrations/voice-agent-connectors/pipecat): WebSocket 전송으로 자체 호스팅 Pipecat 파이프라인에 연결합니다.

    - [**Twilio**](https://deepeval.com/integrations/voice-agent-connectors/twilio): Twilio 계정으로 아무 에이전트의 전화번호로나 전화를 겁니다.

    사용자 지정 에이전트에는 `WebSocketConnector`와 `CallbackVoiceConnector`를 사용합니다. [음성 커넥터](../docs/conversation-simulator-voice-connectors.md)를 참고하세요.

<!-- -->

=== "Python"

    ## 벡터 DB

    벡터 데이터베이스 통합은 애플리케이션이 실제로 검색하는 컨텍스트를 RAG 지표가 평가할 수 있도록 검색 시스템을 DeepEval에 연결하는 방법을 보여 줍니다. 이 예제들을 사용해 검색 품질과 종단 간 RAG 동작을 벤치마크하세요.

    - [**Cognee**](https://deepeval.com/integrations/vector-databases/cognee):

    - [**Elasticsearch**](https://deepeval.com/integrations/vector-databases/elasticsearch):

    - [**Chroma**](https://deepeval.com/integrations/vector-databases/chroma):

    - [**Weaviate**](https://deepeval.com/integrations/vector-databases/weaviate):

    - [**Qdrant**](https://deepeval.com/integrations/vector-databases/qdrant):

    - [**PGVector**](https://deepeval.com/integrations/vector-databases/pgvector):

<!-- -->

=== "Python"

    ## 기타

    위 범주에 깔끔하게 들어맞지 않는 통합이며, 일반적으로 런타임 추적이 아니라 학습/평가 시점의 훅입니다.

    - [**Hugging Face**](https://deepeval.com/integrations/frameworks/huggingface): Hugging Face 학습/평가 중에 DeepEval 콜백을 실행합니다.

<!-- -->
