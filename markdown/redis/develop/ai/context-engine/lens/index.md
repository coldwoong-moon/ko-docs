<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/lens/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Lens

검색부터 프롬프트까지 각 턴의 배경이 되는 컨텍스트를 추적하여 AI 에이전트의 답변을 디버깅합니다.

!!! note "참고"

    Lens는 현재 베타 상태입니다. 기능과 동작은 변경될 수 있습니다.

## Lens란 무엇인가요?

Lens는 AI 에이전트의 턴을 추적하는 Redis Iris 관찰 가능성 도구입니다. 턴은 하나의 메시지에 답하는 것과 같은 한 번의 에이전트 교환입니다. 각 턴에 대해 Lens는 메모리 회상이나 검색과 같은 각 소스가 반환한 내용과 프롬프트에 들어간 내용을 기록합니다. 또한 어떤 모델 호출과 도구 호출이 실행되었는지, 각 단계에 얼마나 걸렸는지, 턴이 어떻게 끝났는지도 기록합니다.

에이전트가 잘못된 답변을 하면 Lens는 어디에서 잘못되었는지 보여 줍니다. 예를 들어 올바른 메모리를 회상했지만 프롬프트에서 누락되었거나, 검색 결과가 비어 있었다는 것을 확인할 수 있습니다.

- **[개념](https://redis.io/docs/latest/develop/ai/context-engine/lens/concepts/)**: 세션, 턴, 단계의 동작 방식 알아보기

- **[빠른 시작](https://redis.io/docs/latest/develop/ai/context-engine/lens/quickstart/)**: 첫 턴을 추적하고 다시 읽기

- **[에이전트 통합](https://redis.io/docs/latest/develop/ai/context-engine/lens/agent-integration/)**: LangGraph, OpenAI Agents SDK 등으로 만든 에이전트 추적하기

## Lens를 사용하는 이유

- **에이전트가 그렇게 답변한 이유 확인:** 각 소스가 반환한 내용과 프롬프트에 들어간 내용을 턴별로 비교합니다.
- **스스로 추적하는 Iris 서비스:** Agent Memory, Agent Playbooks, Context Gateway 호출이 추가 코드 없이 턴에 나타납니다.
- **모델 호출 자동 추적:** OpenAI, Anthropic, Amazon Bedrock, LangChain 클라이언트를 통한 호출이 프롬프트, 완성, 토큰 수와 함께 나타납니다.
- **OpenTelemetry 기반:** Lens는 애플리케이션이 이미 사용하는 트레이서에 합류하며, Iris 서비스 단계는 기존 관찰 가능성 도구에도 전달됩니다.
- **콘텐츠 캡처를 직접 제어:** 디버깅을 위해 프롬프트와 검색된 텍스트를 캡처하거나, ID, 해시, 개수만 보관합니다.
- **백그라운드 내보내기:** Lens는 백그라운드에서 내보내므로 에이전트가 이를 기다리지 않습니다. 내보내기가 실패하더라도 오류는 에이전트의 코드로 전달되지 않습니다.

## 개념

Lens는 턴을 에이전트별 세션으로 묶고 각 턴의 단계를 기록합니다. [Lens 개념](https://redis.io/docs/latest/develop/ai/context-engine/lens/concepts/)을 참고하세요.

1. 에이전트가 Redis Iris 소프트웨어 개발 키트(SDK)로 각 메시지에 대한 턴을 엽니다.
1. SDK가 턴의 각 단계(검색, 메모리 회상, 프롬프트 조립, 모델 호출, 도구 호출, Iris 서비스 호출)를 기록합니다.
1. Lens가 턴을 조립하고 에이전트별 세션으로 묶습니다.
1. Lens 사용자 인터페이스(UI)에서 턴을 검사하거나 읽기 애플리케이션 프로그래밍 인터페이스(API)로 쿼리합니다.

![에이전트가 Redis Iris SDK를 통해 턴을 Lens로 보내고, 에이전트가 호출하는 Iris 서비스가 같은 턴에 자체 단계를 기록합니다. Lens UI에서 세션을 검사하거나 읽기 API로 턴을 쿼리합니다.](../../../../../../redis/img/ai_context-engine_lens-how-it-works.svg){width="750"}

## 간단한 예제

1. Lens 인스턴스를 설정하고 엔드포인트와 키를 가져옵니다.

    - **Redis Cloud:** [Lens를 만듭니다](https://redis.io/docs/latest/operate/iris/lens/create-lens/).
    - **자체 관리형:** [Kubernetes에 Lens를 배포합니다](https://redis.io/docs/latest/operate/iris/lens/self-managed/).

1. Redis Iris Python 패키지를 설치합니다.

    ```bash
    pip install 'redis-iris[llm-tracing]>=1.0.0'
    ```

1. 환경에 `IRIS_LENS_ENDPOINT`, `IRIS_LENS_API_KEY`, `IRIS_LENS_AGENT_ID`를 설정한 상태에서 턴을 추적합니다. 이 예제는 OpenAI를 호출하지만, 지원되는 모든 클라이언트를 사용할 수 있습니다.

=== "Python"

    ```python
    import uuid

    from openai import OpenAI
    from redis_iris import lens

    lens.init()
    client = OpenAI()

    session_id = f"quickstart-{uuid.uuid4().hex[:8]}"

    with lens.turn(session_id, user_id="user-1042") as turn:
        response = client.responses.create(
            model="gpt-4.1-mini",
            input="Where can I see my refund status?",
        )
        print(response.output_text)
        turn.set_outcome("completed")

    turn_id = turn.trace_id
    print(f"Session: {session_id}")
    print(f"Turn: {turn_id}")
    ```

[빠른 시작](https://redis.io/docs/latest/develop/ai/context-engine/lens/quickstart/)을 따라 턴을 다시 읽어 보세요.

## Lens 사용하기

- [에이전트 계측하기](https://redis.io/docs/latest/develop/ai/context-engine/lens/instrument/): 턴, 검색, 프롬프트 조립, 사용자 지정 단계를 기록합니다.
- [에이전트 프레임워크와 통합하기](https://redis.io/docs/latest/develop/ai/context-engine/lens/agent-integration/): LangGraph, OpenAI Agents SDK, Google Agent Development Kit(ADK), 자체 루프를 추적합니다.
- [세션 검사하기](https://redis.io/docs/latest/develop/ai/context-engine/lens/inspect-sessions/): Lens UI에서 세션을 찾고 턴을 읽습니다.
- [Lens 구성하기](https://redis.io/docs/latest/develop/ai/context-engine/lens/configure/): 설정, 키, 콘텐츠 캡처, OpenTelemetry를 다룹니다.
- [세션과 턴 쿼리하기](https://redis.io/docs/latest/develop/ai/context-engine/lens/read-api/): 코드에서 턴을 읽습니다.
- [제한과 오류](https://redis.io/docs/latest/develop/ai/context-engine/lens/limits/): 요청 제한, 내보내기 동작, 문제 해결을 다룹니다.
- [API 레퍼런스](https://redis.io/docs/latest/develop/ai/context-engine/lens/api-reference/): 읽기 API의 작업과 데이터 모델을 다룹니다.
