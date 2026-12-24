<!-- 원문: https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Agent Playbooks

에이전트가 작업을 위해 발견하고 로드할 수 있는 재사용 가능한 스킬과 답변의 플레이북을 만듭니다.

## Redis Agent Playbooks란 무엇인가요?

Redis Agent Playbooks를 사용하면 AI 에이전트를 위해 선별된 답변과 절차의 플레이북을 만들고 관리할 수 있습니다. 각 플레이북은 자체 접근 권한과 검색 설정이 있는 항목 레지스트리입니다.

항목 버전을 게시하고, 작업을 위해 이를 검색하고, 에이전트가 현재 게시본을 사용하는 동안 수정본을 준비하세요.

FAQ는 고객이 환불 상태를 어디에서 확인할 수 있는지와 같은 검증된 답변을 에이전트에 제공합니다. 스킬([Agent Skill](https://agentskills.io/home))은 에이전트가 템플릿을 사용하여 해당 상태로부터 답장 초안을 작성하도록 안내합니다.

- **[개념](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/concepts/)**: 플레이북, 항목, 버전, 게시, 제안의 동작 방식 알아보기

- **[빠른 시작](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/quickstart/)**: 첫 FAQ를 게시하고 검색하기

- **[에이전트 통합](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/agent-integration/)**: Redis Agent Playbooks를 OpenAI Agents SDK 또는 LangGraph에 연결하기

## Redis Agent Playbooks를 사용하는 이유

- **재사용 가능한 에이전트 지식:** 승인된 FAQ와 스킬을 한 번 관리하고 여러 에이전트와 애플리케이션에서 사용합니다.
- **통제된 업데이트:** 작성자가 다음 수정본을 준비하고 검토하는 동안 특정 항목 버전을 게시합니다.
- **관련성 높은 검색:** 시맨틱 발견을 사용하여 에이전트의 작업을 FAQ 답변 및 스킬 미리 보기와 일치시킵니다.
- **점진적 스킬 로드:** 전체 지침과 지원 파일을 로드하기 전에 에이전트가 스킬 미리 보기를 검사하게 합니다.
- **통제된 협업:** 플레이북 접근 권한으로 읽기, 쓰기, 게시, 제안을 분리합니다.
- **유연한 통합:** Python, HTTP 또는 MCP(Model Context Protocol)를 통해 항목을 검색합니다.

## 개념

플레이북에는 두 종류의 항목이 있습니다.

| 항목 | 용도                                                                         | 에이전트가 받는 내용                                              |
| ----- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 스킬 | 선택적 스크립트, 참조 자료 또는 템플릿이 포함된, 작업을 완료하기 위한 절차입니다. | 먼저 이름과 설명을 받고, 전체 지침과 파일은 필요할 때 받습니다. |
| FAQ   | 반복되는 질문에 대한 검증된 답변입니다.                                       | 검색 결과에 포함된 질문과 답변입니다.                     |

게시자는 에이전트가 받는 각 **항목**의 버전을 선택합니다. 검색된 콘텐츠가 모델의 컨텍스트에 들어가는 방식과 에이전트가 수행할 수 있는 행동은 애플리케이션이 제어합니다.

버전, 게시, 검토에 대해서는 [Redis Agent Playbooks 개념](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/concepts/)을 참고하세요.

## 간단한 예제

1. 플레이북을 설정합니다.

    - **Redis Cloud:** [플레이북을 만듭니다](https://redis.io/docs/latest/operate/iris/agent-playbook/create-playbook/).
    - **자체 관리형:** [Kubernetes에 Agent Playbooks를 배포합니다](https://redis.io/docs/latest/operate/iris/agent-playbook/self-managed/).

1. `iris` CLI가 포함된 Redis Iris Python 패키지를 설치합니다.

    ```bash
    pip install 'redis-iris>=1.0.0'
    ```

1. 환경에 `IRIS_AGENT_PLAYBOOKS_URL`, `IRIS_AGENT_PLAYBOOKS_PLAYBOOK_ID`, `IRIS_AGENT_PLAYBOOKS_API_KEY`를 설정한 상태에서 에이전트의 작업과 일치하는 게시된 항목을 찾습니다.

=== "Python"

    ```python
    from redis_iris.agent_playbooks import AgentPlaybooks

    playbook = AgentPlaybooks.from_env()
    print(playbook.client.get_playbook_health())
    ```

=== "CLI"

    ```shell
    set -euo pipefail

    iris agent-playbooks health
    ```

=== "cURL"

    ```shell
    set -euo pipefail
    PLAYBOOK_API="${IRIS_AGENT_PLAYBOOKS_URL%/}/iris/data/v1/agent-playbooks/playbooks/$IRIS_AGENT_PLAYBOOKS_PLAYBOOK_ID"
    curl --fail-with-body --silent --show-error \
      "$PLAYBOOK_API/health" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" | jq .
    ```

=== "Python"

    ```python
    discovery = playbook.discover(
        "Help a customer find their refund status",
        filter_={"eq": {"name": "topic", "value": "refund"}},
    )
    print(discovery.as_prompt())
    ```

=== "CLI"

    ```shell
    cat > discover.json <<'JSON'
    {
      "query": "Help a customer find their refund status",
      "filter": {"eq": {"name": "topic", "value": "refund"}},
      "limit": 5
    }
    JSON
    iris --json agent-playbooks discover --input discover.json | jq .
    ```

=== "cURL"

    ```shell
    curl --fail-with-body --silent --show-error \
      -X POST "$PLAYBOOK_API/entries/discover" \
      -H "Authorization: Bearer $IRIS_AGENT_PLAYBOOKS_API_KEY" \
      -H 'Content-Type: application/json' \
      --data '{"query":"Help a customer find their refund status","filter":{"eq":{"name":"topic","value":"refund"}},"limit":5}' | jq .
    ```

[빠른 시작](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/quickstart/)을 따라 첫 FAQ를 게시하고 검색해 보세요.

## 플레이북 항목 관리하기

- [FAQ 관리하기](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/manage-faqs/): FAQ를 작성하고 게시하고 업데이트합니다.
- [스킬 관리하기](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/manage-skills/): Agent Skill을 패키징하고 필요할 때 지침과 파일을 로드합니다.
- [제안 검토하기](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/proposals/): 수락하기 전에 제안된 항목과 누적된 근거를 확인합니다.

## 런타임에 플레이북 항목 제공하기

- 필요할 때 [관련 FAQ 또는 Agent Skill을 검색합니다](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/retrieval/).
- OpenAI Agents SDK 또는 LangGraph를 사용하여 [에이전트와 통합합니다](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/agent-integration/).
- [MCP로 연결합니다](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/mcp/).

작업과 스키마는 [API 레퍼런스](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/api-reference/)를, 제약 조건과 복구 지침은 [서비스 제한과 오류](https://redis.io/docs/latest/develop/ai/context-engine/agent-playbooks/limits/)를 참고하세요.
