<!-- 원문: https://deepeval.com/docs/introduction | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DeepEval 소개

**DeepEval**은 LLM 애플리케이션을 위한 오픈 소스 LLM 평가 프레임워크입니다. DeepEval을 사용하면 LLM(애플리케이션)을 매우 쉽게 만들고 반복해서 개선할 수 있으며, 다음 원칙을 염두에 두고 만들어졌습니다.

- Pytest 스타일의 어서션으로 LLM 출력을 단위 테스트합니다.
- LLM-as-a-judge, Jev-as-a-judge, AI 에이전트, 도구 사용, 음성, 멀티턴, RAG, 안전성, 멀티모달 지표를 포함해 바로 사용할 수 있는 50개 이상의 지표를 사용합니다.
- AI 에이전트, 음성 에이전트, 멀티턴 챗봇, RAG 파이프라인, MCP 시스템, 그 밖의 사용자 지정 워크플로를 평가합니다.
- 통화 오디오 자체에 점수를 매기는 음성 네이티브 평가를 실행하므로, 대화 기록에 적힌 내용뿐 아니라 음성 에이전트가 어떻게 들렸고 언제 말했는지도 테스트할 수 있습니다.
- 종단 간(end-to-end), 궤적 기반(trajectory-based), 구성 요소 수준(component-level) 평가를 실행합니다.
- 수작업으로 모으기 어려운 엣지 케이스를 위한 합성 데이터셋을 생성합니다.
- 내장 동작으로 충분하지 않을 때 지표, 프롬프트, 모델, 평가 템플릿을 사용자 지정합니다.

DeepEval은 로컬 우선입니다. 평가는 자신의 환경에서 실행됩니다. 앱이 서비스되기 시작하면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 아직 아무도 평가를 작성하지 않은 실패한 운영 추적을 드러내 주므로, 이를 다음 평가로 만들 수 있습니다.

!!! tip "바이브 코딩을 하나요? 코딩 에이전트에게 DeepEval 설정을 맡기세요."
    **Cursor, Claude Code, Codex, Windsurf** 또는 다른 AI 코딩 도구에 DeepEval Skill을 설치하고 시작 프롬프트를 붙여넣으면 코딩 에이전트가 나머지 작업을 해 줍니다. 시작하려면 [여기를 클릭하세요](vibe-coder-quickstart.md).

## DeepEval은 누구를 위한 것인가요?

DeepEval은 기술 분야의 사용자를 위해 설계되었으며, 특히 잘 맞는 주요 사용자는 다음과 같습니다.

- **AI 엔지니어**: AI 에이전트, 음성 에이전트, 멀티턴 챗봇, RAG 파이프라인, 도구 호출, 운영 LLM 워크플로를 평가하고, AI 동작에 대한 단위 테스트를 작성하고, Claude Code나 Codex 같은 에이전트형 코딩 도구에서 평가를 사용해야 하는 사람입니다.
- **데이터 과학자**: 프롬프트, 모델, 데이터셋, 지표 점수를 비교하기 위해 반복 가능한 실험을 원하는 사람입니다.
- **QA 담당자**: 변경 사항이 사용자에게 도달하기 전에 AI 동작에 대한 신뢰할 수 있는 회귀 테스트가 필요한 사람입니다.
- **기술에 밝은 PM**: 품질 기준을 정의하고, 실패를 조사하고, 제품 변경이 AI 출력을 개선하는지 추적하려는 사람입니다.

## 코딩 에이전트에 DeepEval 사용하기

DeepEval로 평가 스위트와 파이프라인을 만드는 것 외에도, DeepEval의 CLI 평가 기능은 DeepEval을 Claude Code, Codex, Cursor 같은 바이브 코딩 에이전트를 위한 최고의 평가 하니스 중 하나로 만들어 줍니다.

아래 다이어그램은 DeepEval이 단지 최종 검증 단계로서만이 아니라 반복 개선 주기에 어떻게 참여할 수 있는지 설명합니다.

[바이브 코딩 루프 다이어그램(deepeval.com)](https://deepeval.com/docs/introduction)

!!! info "Info"
    DeepEval을 평가 하니스로 사용하는 방법을 더 알아보려면 [여기](vibe-coding.md)를 클릭하세요.

## 경로 선택하기

다음 두 빠른 시작 중 하나로 시작하는 것을 강력히 권장합니다.

  - [**사람을 위한 5분 빠른 시작**](getting-started.md): DeepEval을 설치하고, 첫 테스트 케이스를 만들고, `deepeval test run`으로 실행하고, 결과를 확인하는 일을 직접 합니다.

  - [**바이브 코더를 위한 5분 빠른 시작**](vibe-coder-quickstart.md): Cursor / Claude Code / Codex에 Skill을 설치하고, 코딩 에이전트가 테스트 스위트를 만들고, 평가를 실행하고, 반복 개선하도록 합니다.

## 사용 사례를 염두에 두고 시작하기

이미 구체적인 사용 사례가 있다면 사용 사례별 빠른 시작 중 하나를 시도해 보세요.

  - [**AI 에이전트**](getting-started-agents.md): 추적을 설정하고, 종단 간 작업 완료를 평가하고, 개별 에이전트 구성 요소에 점수를 매깁니다.

  - [**음성 에이전트**](evaluation-voice.md): 지연 시간과 발화 교대를 포함해 통화 오디오와 대화 기록에 음성 네이티브 평가를 실행합니다.

  - [**챗봇**](getting-started-chatbots.md): 멀티턴 대화, 턴, 시뮬레이션된 사용자 상호 작용을 평가합니다.

  - [**RAG**](getting-started-rag.md): RAG 품질을 종단 간으로 평가한 다음 검색과 생성을 따로 테스트합니다.

  - [**MCP**](getting-started-mcp.md): 단일 턴 및 멀티턴 상호 작용에 걸쳐 MCP 클라이언트를 평가합니다.

!!! tip "Tip"
    모든 빠른 시작은 끝부분에 평가를 운영 환경에 적용하는 방법에 대한 안내를 포함합니다.

## 추가 자료

### 핵심 구성 요소

다음 개념은 DeepEval 전반에 등장하며, 이 기본기를 익히는 것이 꼭 필요합니다.

  - [**테스트 케이스**](evaluation-test-cases.md): 평가하려는 하나의 동작으로, 작업 입력, 에이전트 출력, 기대 동작, 도구, 컨텍스트, 메타데이터로 이루어집니다.

  - [**데이터셋**](evaluation-datasets.md): 프롬프트, 모델, 릴리스에 걸쳐 평가를 반복할 수 있게 해 주는 골든(golden)의 모음입니다.

  - [**지표**](metrics-introduction.md): 에이전트 응답, 추적, 스팬, 출력이 기준을 충족하는지 판단하는 채점 로직입니다.

  - [**추적**](evaluation-llm-tracing.md): 에이전트의 단계, 스팬, 입력, 출력, 도구 호출, 구성 요소 동작에 대한 런타임 기록입니다.

### 평가의 세 가지 방식

DeepEval은 애플리케이션을 평가하는 서로 보완적인 세 가지 방법을 지원합니다. 측정해야 하는 것에 맞는 범위를 선택하세요.

  - [**종단 간 LLM 평가**](evaluation-end-to-end-llm-evals.md): 원시 LLM API, 단순한 앱, 챗봇, 블랙박스 품질 검사에 가장 적합합니다. LLM 앱을 블랙박스로 취급합니다. 입력, 출력, 기대 동작, 지표를 제공한 다음 DeepEval로 품질 회귀를 감지합니다.

  - [**구성 요소 수준 LLM 평가**](evaluation-component-level-llm-evals.md): 에이전트, 도구를 사용하는 워크플로, MCP 시스템, 복잡한 다단계 애플리케이션에 가장 적합합니다. 앱을 추적하고 개별 스팬, 도구, 플래너, 검색기, 생성기 또는 다른 내부 구성 요소를 평가합니다.

  - [**궤적 기반 평가**](evaluation-trajectory-based-llm-evals.md): 실행 경로가 품질에 영향을 주는 AI 에이전트와 장기 작업 에이전트에 가장 적합합니다. 에이전트를 추적하고 계획, 모델 호출, 도구, 핸드오프, 중간 단계로 이어지는 전체 사슬을 하나의 궤적으로 평가합니다.

어느 방식이든 독립적으로 사용하거나 셋을 모두 결합할 수 있습니다. 블랙박스 결과에 점수를 매기고, 전체 에이전트 궤적을 평가한 다음, 개별 스팬을 조사해 실패 위치를 찾으세요.

### DeepEval 생태계

DeepEval은 단독으로 실행할 수 있지만, 워크플로에 협업이나 모니터링이 필요할 때는 인접한 도구와도 연결됩니다. 보안 테스트는 [레드 티밍](https://deepeval.com/docs/red-teaming-introduction)을 통해 내장되어 있습니다.

  - [**Confident AI**](https://www.confident-ai.com/docs?utm_source=deepeval&utm_medium=docs&utm_content=introduction_ecosystem_card&ref_page=/docs/introduction): 운영 추적에 평가를 실행하고, 실패한 추적을 실패 유형으로 묶고, 이를 다음 평가로 바꿔 주는 AI 모니터링입니다.

## 커뮤니티에 전하는 짧은 감사

DeepEval은 저희와 함께 버그를 보고하고, 아이디어를 제안하고, 변경을 리뷰하고, 문서를 개선하고, 코드를 출시하는 사람들이 만들어 갑니다. 이 프로젝트를 함께 만들어 주셔서 감사합니다.

[기여자(deepeval.com)](https://deepeval.com/docs/introduction)

## 자주 묻는 질문

??? question "DeepEval이란 무엇인가요?"
    DeepEval은 오픈 소스 LLM 평가 프레임워크입니다. LLM 출력을 단위 테스트하고, 종단 간 및 구성 요소 수준 평가를 실행하고, 합성 데이터셋을 생성하고, Python에서 CI/CD에 평가를 도입할 수 있게 해 줍니다.

??? question "DeepEval을 사용하려면 계정이 필요한가요?"
    아니요. DeepEval은 로컬에서 실행됩니다. LLM 심사자를 사용하는 지표에는 `OPENAI_API_KEY` 같은 LLM 공급자 키만 있으면 됩니다. 계정은 추적이나 결과를 Confident AI로 보낼 때만 필요합니다.

??? question "DeepEval로 무엇을 평가할 수 있나요?"
    AI 에이전트, 음성 에이전트, 멀티턴 챗봇, RAG 파이프라인, MCP 시스템, 도구를 사용하는 워크플로, LLM 아레나, 요약기, 구조화된 출력, 멀티모달 앱, 사용자 지정 LLM 워크플로를 평가할 수 있습니다.

??? question "DeepEval은 관측 가능성 도구와 어떻게 다른가요?"
    관측 가능성 도구는 무슨 일이 일어났는지 조사하도록 도와줍니다. DeepEval은 테스트 케이스, 추적, 스팬, 데이터셋에 지표를 실행해 동작이 충분히 좋은지에 초점을 맞춥니다. 둘을 함께 사용할 수 있습니다.

??? question "CI/CD에서 DeepEval을 사용할 수 있나요?"
    네. DeepEval은 `pytest` 및 CI 공급자와 함께 실행되도록 만들어졌으므로, LLM 회귀 테스트를 통과해야 변경이 반영되도록 할 수 있습니다.
