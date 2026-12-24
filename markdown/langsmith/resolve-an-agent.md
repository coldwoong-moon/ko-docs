<!-- 원문: https://docs.langchain.com/langsmith/resolve-an-agent | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트 환경 확인하기

에이전트 환경, 실험, 워크스페이스 평가자 트레이스를 쿼리 및 피드백 API에 필요한 세션 ID로 확인(resolve)합니다.

일부 API는 [에이전트 환경](agent-environments.md)을 그 기반이 되는 트레이스 저장소 UUID로 식별하며, 이 값은 `session_id`로 반환됩니다. 이 UUID를 얻으려면 에이전트 식별자와 환경을 확인하세요. 이름이 `session_id`, `project_id`, `project_ids`인 API 필드에 이 값을 사용합니다. 이들은 같은 식별자를 가리키는 기존 API 이름입니다. [실험](evaluation-concepts.md)과 워크스페이스 [평가자](evaluators.md) 트레이스도 확인할 수 있습니다. 반환된 ID는 다음과 같은 작업에 사용합니다.

- `project_ids`로 실행, 스레드, 트레이스 쿼리하기
- 환경의 트레이스 저장소 설정, 저장된 보기, 인사이트, 알림을 읽거나 업데이트하기

!!! note

    에이전트를 확인하려면 LangSmith 0.18.7rc1 이상이 필요합니다. 예제에는 다음 SDK 버전이 필요합니다.

    - **Python**: `langsmith>=0.14.9`
    - **TypeScript**: `langsmith@>=0.11.0`
    - **Java**: `com.langchain.smith:langsmith-java` 0.1.0-beta.26 이상
    - **Go**: `github.com/langchain-ai/langsmith-go` v0.28.0 이상

    BYOC 데이터 플레인에서는 확인 기능이 지원되지 않습니다. BYOC에서는 대신 UI에서 에이전트 환경의 ID를 가져오세요. 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. 환경 이름 옆의 **ID** 배지를 클릭하고 **Tracing Project ID**를 복사합니다.

`project_name`이 필요한 통합에서는 [에이전트 환경을 가져와](create-an-agent.md#use-an-environment-project) 그 `tracer_session_name`을 사용하세요.

## 확인할 수 있는 대상

다음 중 어느 것이든 확인해 `session_id`를 얻을 수 있습니다.

=== "Python"

    ```python
    import langsmith as ls

    agent = ls.agent_address("checkout", "production")  # An agent's environment
    experiment = ls.experiment_address("<experiment-id>")  # An experiment
    evaluators = ls.evaluator_address()  # The workspace's evaluators
    ```

## 에이전트를 확인하고 그 실행 쿼리하기

=== "Python"

    ```python
    import asyncio

    import langsmith as ls

    client = ls.Client()
    agent = ls.agent_address("checkout", "production")

    async def main() -> None:
        project = await client.sessions.resolve(**agent)

        async for run in client.runs.query(project_ids=[project.session_id]):
            print(run.id)

    asyncio.run(main())
    ```

## 실험을 확인하고 그 실행 쿼리하기

실험 ID를 전달합니다. 엔드포인트는 같은 ID를 `session_id`로 반환합니다.

=== "Python"

    ```python
    import asyncio

    import langsmith as ls

    client = ls.Client()
    experiment_id = "<experiment-id>"
    experiment = ls.experiment_address(experiment_id)

    async def main() -> None:
        project = await client.sessions.resolve(**experiment)

        async for run in client.runs.query(project_ids=[project.session_id]):
            print(run.id)

    asyncio.run(main())
    ```

## 평가자를 확인하고 그 실행 쿼리하기

평가자 트레이스는 워크스페이스마다 하나의 저장 대상을 공유하므로 평가자 주소에는 ID가 없습니다.

=== "Python"

    ```python
    import asyncio

    import langsmith as ls

    client = ls.Client()
    evaluators = ls.evaluator_address()

    async def main() -> None:
        project = await client.sessions.resolve(**evaluators)

        async for run in client.runs.query(project_ids=[project.session_id]):
            print(run.id)

    asyncio.run(main())
    ```

## 오류

- 워크스페이스에 일치하는 것이 없거나, 에이전트가 보관되었거나, 선택한 환경의 트레이스를 읽을 수 없으면 LangSmith가 `404`를 반환합니다. 에이전트의 환경은 에이전트가 존재하면 함께 존재합니다.
- BYOC 데이터 플레인에서는 아직 확인 기능이 지원되지 않으므로 엔드포인트가 `501`을 반환합니다.

## 함께 보기

- [에이전트에 트레이스 기록하기](log-traces-to-agent.md)
- [Agent Registry](agent-registry.md)
- [에이전트 환경](agent-environments.md)
