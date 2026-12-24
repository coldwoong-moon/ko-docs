<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/lens/quickstart/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Lens 빠른 시작

Redis Iris SDK로 에이전트 턴 하나를 추적한 다음, Lens에서 찾고 읽기 API로 다시 읽습니다.

Redis Iris 소프트웨어 개발 키트(SDK)로 에이전트 턴 하나를 추적한 다음, Lens에서 찾고 Lens 읽기 애플리케이션 프로그래밍 인터페이스(API)로 다시 읽습니다.

## 시작하기 전에

다음 값을 준비합니다. Redis Cloud에서는 [Lens와 키를 만드세요](https://redis.io/docs/latest/operate/iris/lens/create-lens/). 자체 관리형에서는 Lens를 배포한 뒤 값을 [전달하는](https://redis.io/docs/latest/operate/iris/lens/self-managed/deploy/#hand-off-to-developers) 관리자에게서 받으세요.

- `https://iris.example.com`과 같은 Iris 호스트. SDK가 턴을 이곳으로 보내고, 읽기 클라이언트가 이곳에서 턴을 다시 읽습니다.
- 턴을 보내기 위한 수집 키.
- 턴을 다시 읽기 위한 인스턴스 ID와 읽기 키.

Python 3.11 이상도 필요합니다. cURL 예제는 Bash와 jq를 사용합니다. 예제는 OpenAI를 호출하므로 `openai` 패키지와 `OPENAI_API_KEY`도 필요합니다. `llm-tracing` extra가 지원하는 모든 모델 클라이언트는 같은 방식으로 동작합니다. `redis-iris`가 여러 서비스에 걸쳐 읽는 구성은 [SDK와 CLI 설정](../sdk-and-cli.md)을 참고하세요.

## SDK 설치하기

Lens 계측이 포함된 Redis Iris SDK와 Lens 읽기 클라이언트를 설치합니다.

```bash
python -m venv .venv
source .venv/bin/activate
python -m pip install 'redis-iris[llm-tracing]>=1.0.0'
python -m pip install 'redis-agent-lens>=1.0.0'
```

`llm-tracing` extra는 OpenAI, Anthropic, Amazon Bedrock, LangChain 모델 호출을 자동으로 추적합니다. `redis-agent-lens`는 마지막 단계에서 사용하는 읽기 클라이언트입니다.

## SDK 구성하기

예제를 실행할 셸에서 다음 값을 내보냅니다.

```bash
export IRIS_LENS_ENDPOINT='<iris-host>'
export IRIS_LENS_API_KEY='<lens-ingest-key>'
export IRIS_LENS_AGENT_ID='lens-quickstart'

export LENS_URL='<iris-host>'
export LENS_INSTANCE_ID='<lens-instance-id>'
export LENS_API_KEY='<lens-read-key>'
```

`IRIS_LENS_ENDPOINT`를 설정하면 Lens가 켜집니다. `https://`를 포함한 호스트만 사용하세요. Lens 경로는 SDK가 추가합니다. SDK는 내보낼 때마다 `IRIS_LENS_API_KEY`를 보내고, 읽기 클라이언트는 읽을 때마다 `LENS_API_KEY`를 보냅니다.

키를 소스 관리와 모델 프롬프트에 넣지 마세요.

## 턴 하나 추적하기

예제를 펼쳐 전체 프로그램을 복사하세요. `quickstart.py`로 저장한 다음 `python quickstart.py`를 실행합니다.

이 턴은 OpenAI 호출 하나를 감쌉니다. `llm-tracing` extra가 호출을 턴의 단계로 기록합니다.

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

예제는 세션 ID와 턴 ID를 출력합니다. 턴을 찾을 수 있도록 둘 다 보관하세요.

## 턴 찾기

턴은 내보낸 후 몇 초가 지나면 읽을 수 있습니다.

Lens에서 보려면 다음과 같이 합니다.

1. Lens를 엽니다. Redis Cloud에서는 콘솔 메뉴의 **Iris** 아래에서 **Lens**를 선택합니다. Lens는 콘솔 로그인을 사용합니다. 자체 관리형에서는 Lens가 자격 증명을 요청합니다. 읽기 키를 붙여 넣고 **Connect**를 선택하세요. 관리자가 [Lens를 콘솔에 연결합니다](https://redis.io/docs/latest/operate/iris/lens/self-managed/operations/#connect-the-console).
1. `lens-quickstart` 에이전트를 선택합니다.
1. 출력된 세션 ID와 일치하는 세션을 선택합니다.
1. 턴을 펼칩니다.

턴에는 모델 호출이 프롬프트, 완성, 토큰 수와 함께 단계로 표시됩니다.

같은 턴을 읽기 API로 읽으려면 먼저 cURL 예제를 위한 `TURN_ID`를 설정합니다.

```bash
export TURN_ID='<printed-turn-id>'
```

=== "Python"

    ```python
    import os
    import time

    from redis_agent_lens import Lens, errors

    with Lens(
        server_url=os.environ["LENS_URL"],
        instance_id=os.environ["LENS_INSTANCE_ID"],
    ) as reader:
        for _ in range(30):
            try:
                detail = reader.get_turn(turn_id=turn_id)
                break
            except errors.NotFoundErrorResponseContent:
                time.sleep(2)
        else:
            raise RuntimeError("The turn isn't readable. Check the iris.lens warnings for an export error.")

    print(f"Outcome: {detail.outcome.value}")
    print(f"Tokens: {detail.tokens.total}")
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      "${LENS_URL%/}/iris/data/v1beta1/lens/instances/$LENS_INSTANCE_ID/turns/$TURN_ID" \
      -H "Authorization: Bearer $LENS_API_KEY" \
      | jq '{outcome, tokens: .tokens.total}'
    ```

Python 예제는 턴을 읽을 수 있을 때까지 재시도한 다음 결과와 토큰 수를 출력합니다.

```
Outcome: COMPLETED
Tokens: <total-tokens>
```

## 다음 단계

- 세션, 턴, 단계의 바탕이 되는 [개념을 알아봅니다](concepts.md).
- [에이전트를 계측하여](instrument.md) 검색, 모델 호출, 사용자 지정 단계를 기록합니다.
- LangGraph, OpenAI Agents SDK, Google Agent Development Kit(ADK)와 같은 [에이전트 프레임워크와 통합합니다](agent-integration.md).
