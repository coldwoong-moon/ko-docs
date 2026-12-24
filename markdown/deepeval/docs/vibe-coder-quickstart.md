<!-- 원문: https://deepeval.com/docs/vibe-coder-quickstart | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 바이브 코더를 위한 5분 빠른 시작

이 페이지에서는 코딩 에이전트(Cursor, Claude Code, Codex, Windsurf, OpenCode 등)가 저장소에서 실제 DeepEval 루프를 진행하도록 설정합니다. 첫 평가를 위해 설정 마법사를 실행하고, 스킬을 설치하고, LLM 친화적인 문서를 알려 주고, 시작 프롬프트를 붙여넣으면 바로 시작할 수 있습니다.

루프를 연결하기 *전에* 먼저 이해하고 싶다면 [DeepEval로 바이브 코딩하기](vibe-coding.md)를 먼저 읽으세요.

## 설정 마법사 실행하기

첫 평가로 가는 가장 빠른 방법은 설정 마법사입니다. 저장소 루트의 대화형 터미널에서 실행하세요.

<!-- -->

=== "Python"

    ```bash
    pip install -U deepeval
    deepeval setup
    ```

=== "TypeScript"

    ```bash
    npx deepeval setup
    ```

<!-- -->

마법사는 저장소와 DeepEval 설치를 확인하고, LLM 지표를 구동하는 심사 모델을 설정한 다음, 평가를 코딩 에이전트에 넘깁니다. Claude Code, Codex, Cursor CLI 중 하나가 설치되어 있으면 그 에이전트에, 그렇지 않으면 다른 에이전트에 붙여넣을 프롬프트로 넘깁니다. 마지막에는 평가를 한 번 실행하고 발견한 내용을 보고합니다. Confident AI에 로그인하게 해 줄 수도 있고, 이를 건너뛰고 모든 것을 로컬에 둘 수도 있습니다. 키는 git이 무시하는 `.env.local`에 기록되고 에이전트의 프롬프트에는 절대 전달되지 않으며, 마법사는 커밋하거나 푸시하지 않습니다. 현재는 macOS와 Linux를 지원합니다. 플래그는 [`setup` 명령](command-line-interface.md#setup)을 참고하세요.

## 에이전트 스킬 설치하기

[`deepeval` Agent Skill](https://github.com/confident-ai/deepeval/tree/main/skills/deepeval)은 코딩 어시스턴트에게 올바른 테스트 형태(단일 턴 / 멀티턴 / 구성 요소 수준)를 고르고, 골든을 재사용하거나 생성하고, `pytest`로 커밋되는 `tests/evals/` 스위트를 작성하고, `deepeval test run`을 실행하고, 실패를 읽고, 반복 개선하는 방법을 가르칩니다.

<!-- -->

=== "skills CLI"

    [Skills](https://github.com/anthropics/skills) 호환 설치 프로그램으로 설치합니다.

    ```bash
    npx skills add confident-ai/deepeval --skill "deepeval"
    ```

    Claude Code, Codex, Cursor, Windsurf, OpenCode, 그리고 Skills 표준을 지원하는 다른 모든 어시스턴트에서 동작합니다.

=== "Manual"

    [`skills/deepeval`](https://github.com/confident-ai/deepeval/tree/main/skills/deepeval)을 에이전트의 스킬 디렉터리에 복사하거나 심볼릭 링크로 연결합니다.

<!-- -->

!!! note "Note"
    DeepEval용 정식 **Cursor 플러그인**이 곧 나옵니다. 이 플러그인을 사용하면 Cursor가 skills CLI를 거치지 않고 `deepeval` 스킬(및 향후 스킬)을 자동으로 발견할 수 있습니다. 그때까지는 위의 skills CLI 설치를 사용하세요.

스킬은 *"eval the refund agent and fix any regressions"*, *"add evals to this repo"*, *"why is faithfulness dropping?"* 같은 프롬프트에서 자동으로 실행되므로 명시적으로 호출할 필요가 없습니다.

## LLM 친화적인 문서

이 문서의 모든 페이지는 코딩 에이전트가 직접 수집할 수 있는 형태로 접근할 수 있습니다.

- [llms.txt](https://deepeval.com/llms.txt): 모든 페이지의 색인([llms.txt 표준](https://llmstxt.org/)에 따름)
- [llms-full.txt](https://deepeval.com/llms-full.txt): 모든 페이지를 하나의 문서로 이어 붙인 것
- 문서 URL 뒤에 `.md`(또는 `/content.md`)를 붙이면 해당 페이지만의 원시 마크다운을 볼 수 있습니다. 전체 사이트 대신 특정 개념 하나(예: [충실성](https://deepeval.com/docs/metrics-faithfulness.md))를 어시스턴트에게 제공하고 싶을 때 유용합니다

## 범용 시작 프롬프트

이 내용을 Cursor, Claude Code, Codex 또는 다른 AI 도구에 붙여넣어 루프를 시작하세요.

```text
I want to use DeepEval as my build-loop ground truth, not just a validation
step at the end. You — the coding agent — will run evals, read the failures
and traces, and use them as the source of truth for what to change next in
my AI app. Then re-run to confirm.

## DeepEval Resources

**Documentation:**
- Main docs: https://www.deepeval.com/docs
- 5-min Quickstart: https://www.deepeval.com/docs/getting-started
- Vibe Coding (the loop): https://www.deepeval.com/docs/vibe-coding
- Agents Quickstart: https://www.deepeval.com/docs/getting-started-agents
- Voice Agents: https://www.deepeval.com/docs/evaluation-voice
- Chatbot Quickstart: https://www.deepeval.com/docs/getting-started-chatbots
- RAG Quickstart: https://www.deepeval.com/docs/getting-started-rag
- Metrics catalog: https://www.deepeval.com/docs/metrics-introduction
- CLI reference: https://www.deepeval.com/docs/command-line-interface
- LLM-friendly docs: https://www.deepeval.com/llms.txt

**Integrations (use these when applicable — see "Framework Integrations First" below):**
- Integrations index: https://www.deepeval.com/integrations
- OpenAI Agents SDK: https://www.deepeval.com/integrations/frameworks/openai-agents
- OpenAI SDK: https://www.deepeval.com/integrations/frameworks/openai
- Anthropic SDK: https://www.deepeval.com/integrations/frameworks/anthropic
- LangChain: https://www.deepeval.com/integrations/frameworks/langchain
- LangGraph: https://www.deepeval.com/integrations/frameworks/langgraph
- LlamaIndex: https://www.deepeval.com/integrations/frameworks/llamaindex
- CrewAI: https://www.deepeval.com/integrations/frameworks/crewai
- PydanticAI: https://www.deepeval.com/integrations/frameworks/pydanticai
- Voice agent connectors (Vapi, ElevenLabs, LiveKit, Pipecat): https://www.deepeval.com/integrations#voice-agent-connectors
- Google ADK: https://www.deepeval.com/integrations/frameworks/google-adk
- AWS AgentCore: https://www.deepeval.com/integrations/frameworks/agentcore
- HuggingFace: https://www.deepeval.com/integrations/frameworks/huggingface

**Code & Skill:**
- Core repo: https://github.com/confident-ai/deepeval
- Python SDK: pip install -U deepeval
- Agent Skill (carries the iteration loop): npx skills add confident-ai/deepeval --skill deepeval

## Framework Integrations First (IMPORTANT)

Before adding ANY tracing code, detect whether my app already uses one of the
supported frameworks above. If it does, **use the DeepEval integration for that
framework instead of manually instrumenting with `@observe`**. Integrations
auto-instrument every agent/chain run, every LLM call, and every tool call —
producing the same trace + span structure DeepEval evaluates against, with
zero hand-written decorators.

Detection cheat sheet (check `pyproject.toml`, `requirements.txt`, and imports):
- `openai-agents` / `from agents import Agent` → OpenAI Agents SDK integration
- `openai` (without `agents`) → OpenAI SDK integration
- `anthropic` → Anthropic SDK integration
- `langchain` / `langchain-*` → LangChain integration
- `langgraph` → LangGraph integration
- `llama-index` → LlamaIndex integration
- `crewai` → CrewAI integration
- `pydantic-ai` → PydanticAI integration
- `google-adk` → Google ADK integration
- AWS AgentCore agents → AgentCore integration
- HuggingFace `transformers` / `smolagents` → HuggingFace integration

If a matching integration exists, fetch its docs page (URL above) and follow
its instrumentation pattern verbatim — typically a single `instrument=...`
argument, a `Settings(...)` object, or one wrapper call at app construction
time. Do not also add `@observe` over the same code paths; the integration
already produces those spans.

Only fall back to manual `@observe` instrumentation when:
- The app uses a framework with no DeepEval integration, OR
- The app is plain Python with no framework, OR
- The user explicitly asks for hand-rolled tracing.

## How DeepEval Plugs Into Your Loop

- Test cases (LLMTestCase / ConversationalTestCase) describe one behavior.
- Goldens are dataset entries the agent app is invoked on.
- Metrics score test cases and return: score (0–1), pass/fail vs threshold,
  and a natural-language `reason` you can read.
- Framework integrations (preferred) auto-instrument the app so every
  agent run, LLM call, and tool call becomes an evaluable span.
- `@observe` (fallback) traces the app manually when no integration applies.
- `deepeval test run` runs the suite and prints per-metric, per-span results
  you can parse without an explicit "summarize this" step.
- `deepeval generate` synthesizes goldens from docs, contexts, or scratch
  when no dataset exists yet.

## Your Job (the Build Loop)

For each iteration round:
  1. Run `deepeval test run tests/evals/test_<app>.py`.
  2. Read the per-metric scores and `reason` strings. Identify the
     lowest-scoring metric and the spans/test cases that caused it.
  3. Pick the smallest likely app change — prompt, retrieval scoping,
     tool wiring, parser, instructions. Do NOT edit the metric, lower
     the threshold, or delete failing goldens.
  4. Edit the app code. Keep the change scoped.
  5. Re-run the eval suite. Confirm the failing metric improved
     without regressing other metrics.
  6. Summarize: what failed, what you changed, what moved.
Repeat for the requested number of rounds (default 5).

## Start Here

1. Detect the framework (see "Framework Integrations First" above) and tell
   me which integration you'll use, OR confirm there's no match and you'll
   fall back to manual `@observe`.
2. Ask me what I'm building (agent / voice agent / chatbot / RAG / plain LLM), what
   dataset I have (or whether to generate one with `deepeval generate`),
   and whether I want results pushed to Confident AI.
3. Set up a committed pytest eval suite under `tests/evals/`, do one round
   of the loop end-to-end, and only then ask me what to focus on next.
```

!!! tip "Tip"
    [에이전트 스킬](#install-the-agent-skill)을 설치했다면 프롬프트를 "*Use DeepEval to fix the refund agent — run 5 rounds of the iteration loop*"로 줄일 수 있습니다. 워크플로, 템플릿, 가드레일은 스킬이 담고 있습니다.

## Confident AI에 연결하기(선택 사항)

DeepEval은 로컬 우선이므로 위의 루프는 완전히 오프라인으로 동작합니다. 이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 실패한 운영 추적을 잡아내고, 실패 유형으로 묶고, 루프의 다음 라운드를 위한 골든으로 바꿉니다. 연결하려면 로그인하세요.

<!-- -->

=== "Python"

    ```bash
    deepeval login
    ```

=== "TypeScript"

    ```bash
    npx deepeval login
    ```

<!-- -->

그 뒤에는 에이전트가 `deepeval test run`으로 시작한 테스트 실행이 Confident AI에도 나타나며, `deepeval view`는 가장 최근 실행을 엽니다.

## 다음 단계

설치를 마쳤습니다. 코딩 에이전트가 `deepeval test run`을 호출할 때 실제로 무엇이 실행되는지 이해하고 싶다면, 루프 안내가 단계별로 나누어 설명합니다.

  - [**DeepEval로 바이브 코딩하기**](vibe-coding.md): 루프 다이어그램, 내부에서 실행되는 것, 코딩 에이전트가 루프를 진행하도록 프롬프트를 작성하는 방법을 다룹니다.

  - [**CLI 레퍼런스**](command-line-interface.md): 코딩 에이전트가 사용하는 모든 플래그인 `deepeval generate`, `deepeval test run`, `deepeval view`를 다룹니다.
