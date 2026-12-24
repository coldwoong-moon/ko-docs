<!-- 원문: https://docs.langchain.com/langsmith/users | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 추적하기

user_id 메타데이터 키로 각 트레이스의 최종 사용자를 기록한 다음, LangSmith에서 사용자를 보고, 필터링하고, 차트로 만들고, 사용자에게 특성을 추가합니다.

LangSmith에서 사용자는 트레이스에서 애플리케이션이 서비스를 제공한 사람입니다. LangSmith는 `thread_id`로 트레이스를 [스레드](threads.md)로 그룹화하는 것과 같은 방식으로, 트레이스 루트 실행의 [메타데이터](observability-concepts.md#metadata)에 있는 `user_id` 키에서 사용자를 읽습니다. 사용자를 기록하면 문제를 신고한 사람의 모든 트레이스를 찾고 각 사용자의 활동, 비용, 오류를 검토할 수 있습니다.

!!! note

    이 페이지의 사용자 기능은 [베타](https://docs.langchain.com/langsmith/release-stages)이며 [LangSmith Cloud](https://docs.langchain.com/langsmith/cloud)에서 사용할 수 있습니다. [셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted) LangSmith나 [BYOC](https://docs.langchain.com/langsmith/byoc) 배포에서는 사용할 수 없으며, 이 경우 `user_id`는 일반 메타데이터로 저장됩니다.

!!! note

    `user_id`는 애플리케이션의 최종 사용자를 식별합니다. 실행이 귀속되는 LangSmith 사용자를 식별하는 `ls_user_id`와는 다릅니다.

## 트레이스에 사용자 기록하기

사용자를 기록하려면 각 트레이스의 루트 실행 메타데이터에 `user_id` 키를 추가합니다. 값은 애플리케이션에서 사용자를 식별하는 임의의 문자열일 수 있습니다. 사용자로 필터링할 때 그 사용자의 모든 트레이스가 반환되도록 여러 트레이스에서 같은 사용자에게 같은 값을 사용하세요.

[LangSmith SDK](reference.md)는 실행의 메타데이터를 그 실행이 만드는 자식 실행에 복사합니다. 루트 실행에 `user_id`를 설정하면 SDK가 트레이스의 모든 실행에 이를 기록합니다. 자식 실행에 설정한 `user_id`는 그 실행에 복사된 값을 재정의합니다. 자식 실행에만 `user_id`를 설정하면 트레이스 위쪽 막대에 사용자가 표시되지 않으며 검색 표시줄에서도 그 사용자 ID를 제안하지 않습니다.

!!! note

    트레이스를 보내기 전에 [에이전트를 만드세요](create-an-agent.md). 이 작업은 한 번만 하면 됩니다. [에이전트 주소 지정](log-traces-to-agent.md)을 사용해 식별자와 환경을 선택하세요. 통합에 `project_name`이 필요하면 선택한 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)을 사용하세요.

=== "Python"

    ```python
    from langsmith import traceable

    @traceable
    def retrieve_docs(question: str) -> list[str]:
        return ["Traces record each step of a request."]

    @traceable
    def answer_question(question: str) -> str:
        docs = retrieve_docs(question)
        return " ".join(docs)

    # Pass the user at invocation time so each request records its own user.
    answer_question(
        "What is a trace?",
        langsmith_extra={"metadata": {"user_id": "user_123"}},
    )
    ```

`tracing_context`나 감싼 클라이언트 등 메타데이터를 설정하는 다른 방법은 [트레이스에 메타데이터와 태그 추가하기](add-metadata-tags.md)를 참고하세요. LangChain이나 LangGraph에서는 에이전트를 호출할 때 실행 설정의 `metadata` 필드에 `user_id`를 전달합니다. [LangChain 에이전트 추적하기](trace-with-langchain.md#add-metadata-and-tags-to-traces)를 참고하세요.

## 트레이스에서 사용자 보기

LangSmith는 네 곳에 사용자 ID를 표시합니다.

- **Tracing 테이블**: **Columns**에서 **User** 열을 켜면 각 실행의 사용자 ID가 표시됩니다. **LangSmith User** 열은 다릅니다. 실행이 귀속되는 LangSmith 사용자를 표시합니다.
- **트레이스 위쪽 막대**: 스레드에 속하지 않은 트레이스를 열면 위쪽 막대에 사용자 ID가 있는 **User** 칩이 표시됩니다.
- **실행 헤더**: 트레이스가 스레드에 속하면 선택한 실행의 헤더에 그 실행에 기록된 사용자 ID가 표시됩니다. 스레드의 **Details** 보기와 추적 테이블에서 트레이스를 열 때 적용됩니다.
- **Trajectory 보기**: 스레드의 **Trajectory** 보기에서 사용자 메시지 위에 마우스를 올리면 그 아래에 사용자 ID가 표시됩니다. AI 메시지와 도구 응답에는 사용자가 표시되지 않습니다.

사용자 ID를 클릭하면 전체 값이 복사됩니다. 이러한 보기에 대한 자세한 내용은 [트레이스 보기](view-traces.md)를 참고하세요.

## 사용자로 트레이스 필터링하기

!!! note

    LangSmith에는 두 가지 필터링 환경이 있으며, 페이지마다 다르게 보일 수 있습니다. 사용 중인 페이지의 필터 컨트롤을 확인해 어느 쪽이 적용되는지 알아보세요.

    - **쿼리를 입력하는 검색 표시줄(보통 왼쪽에 범위 선택기가 있음)**: [트레이스 필터링하기](filter-traces.md)를 참고하세요.
    - **필터 칩을 만드는 Add filter 버튼**: [트레이스 필터링하기(ClickHouse)](filter-traces-in-application.md)를 참고하세요.

`user_id` 축약 표현은 검색 표시줄 환경에서 동작합니다. **Add filter** 환경에서는 `user_id` 메타데이터 키로 필터링하세요.

한 사용자의 실행, 트레이스, 스레드를 찾으려면 추적 검색 표시줄에 `user_id` 절을 입력합니다.

```text
user_id:user_123
```

**Traces** 테이블은 기본적으로 **Root run** 범위를 사용하며, 루트 실행의 사용자로 각 트레이스를 대조합니다. [필터의 일치 대상 선택하기](filter-traces.md#choose-what-a-filter-matches)를 참고하세요.

입력하는 동안 검색 표시줄은 선택한 시간 범위에서 가장 흔한 사용자 ID를 제안합니다. 목록에 없는 사용자 ID를 입력할 수도 있습니다.

`user_id`는 `metadata.user_id`의 축약 표현이며 같은 연산자를 지원합니다.

- `-user_id:user_123`은 `user_id`가 없는 실행을 포함해 다른 모든 사용자의 실행과 일치합니다.
- `user_id:*`는 `user_id` 키가 있는 실행과 일치합니다.
- `-user_id:*`는 아직 계측하지 않은 트레이스처럼 `user_id` 키가 없는 실행과 일치합니다.
- `metadata.user_id:user_123`은 `user_id:user_123`과 같은 실행과 일치합니다.

전체 쿼리 구문은 [트레이스 필터링하기](filter-traces.md)를 참고하세요.

## 사용자 활동 검토하기

에이전트 **Monitoring** 페이지의 **Users** 탭에는 한 환경의 사용자가 최근 활동 순으로 나열됩니다. 누가 에이전트를 사용하고 있는지, 어떤 사용자의 비용이나 오류율이 높은지 확인할 때 사용하세요.

사용자를 검토하려면 다음과 같이 합니다.

1. 에이전트를 선택한 다음 사이드바에서 **Monitoring**을 선택합니다.
2. **Users** 탭을 선택합니다.
3. 환경과 시간 범위를 선택합니다.

각 행에는 선택한 시간 범위의 사용자 ID, 마지막 활동, 트레이스, 토큰, 총비용, 오류율, P50 지연 시간이 표시됩니다. 이 탭은 최대 31일까지 포괄하므로, 더 긴 시간 범위는 LangSmith가 마지막 31일로 줄입니다.

이 탭에는 루트 실행에 기록된 사용자만 나열됩니다. 탭이 비어 있으면 트레이스가 루트 실행에 `user_id`를 설정하는지 확인하세요. [트레이스에 사용자 기록하기](#record-the-user-on-a-trace)를 참고하세요.

한 사용자를 찾으려면 검색 상자에 정확한 사용자 ID를 입력합니다. 행을 클릭하면 그 사용자의 트레이스로 필터링된 **Tracing** 페이지가 열립니다.

## 사용자별로 차트 그룹화하기

사용자별로 그룹화하면 각 대시보드 차트가 사용자마다 하나의 계열로 나뉩니다. LangSmith는 `user_id` 메타데이터 값으로 실행을 그룹화하므로 메타데이터 경로를 입력할 필요가 없습니다.

- **사전 구성된 대시보드**: 대시보드의 [그룹화 기준](dashboards.md#group-by) 설정에서 **User**를 선택합니다.
- **사용자 지정 차트**: [차트를 설정](dashboards.md#filter-and-group)할 때 그룹화 어트리뷰트로 **User**를 선택합니다. 이미 사용자별로 그룹화된 차트에서 시작하려면 **Traces by user** 또는 **Cost by user** 템플릿을 사용하세요.

다른 그룹화 어트리뷰트와 마찬가지로 차트에는 가장 빈번한 사용자가 표시됩니다. `user_id`가 없는 실행과 가장 빈번한 사용자에 들지 않는 사용자는, 차트에 **Other** 그룹이 표시되는 경우 그 그룹에 집계됩니다. **User**가 이를 대신하므로 **Metadata** 키 목록에는 `user_id`가 제공되지 않습니다.

## 사용자에게 특성 추가하기

특성(trait)은 이름이나 이메일 주소처럼 [LangSmith REST API](smith-api-ref.md)를 통해 사용자에 대해 저장하는 키-값 어트리뷰트입니다. 특성을 사용하면 사용자가 누구인지, 어떻게 연락하는지 등 팀에 필요한 각 사용자의 세부 정보를 트레이스에 기록되는 것과 같은 `user_id` 아래에 보관할 수 있습니다. LangSmith는 특성을 트레이스와 별도로 저장하므로 [트레이스 보존](observability-concepts.md#data-retention)이 적용되지 않습니다. 특성은 업데이트로 제거하거나 [에이전트 환경](agent-environments.md) 또는 워크스페이스가 삭제될 때까지 유지됩니다.

특성은 하나의 에이전트 환경에 속합니다. 두 환경의 같은 `user_id`는 서로 다른 두 개의 특성 집합을 가집니다. `{session_id}` 경로 매개변수는 에이전트 환경의 ID입니다. 이를 얻으려면 [에이전트 환경을 확인](resolve-an-agent.md)하세요. ID가 `session_id`로 반환됩니다.

### 권한 설정하기

각 작업에는 권한이 필요합니다. 각 권한이 포함된 역할은 [조직 및 워크스페이스 작업](https://docs.langchain.com/langsmith/organization-workspace-operations#runs)을 참고하세요.

- **사용자 생성**: `runs:create`. 트레이스를 보낼 때 필요한 것과 같은 권한입니다.
- **특성 업데이트**: `runs:create`와 `runs:read`.
- **사용자 가져오기 또는 나열**: `runs:read`.

[접근 정책](https://docs.langchain.com/langsmith/abac#control-trace-access-with-root-run-metadata)이 루트 실행 메타데이터를 기준으로 읽을 수 있는 트레이스를 제한하는 환경에서는 특성 API를 사용할 수 없습니다. 이러한 요청에 대해 LangSmith는 `403`을 반환합니다.

### 사용자 생성 및 업데이트하기

API는 다음 작업을 제공합니다.

- **[사용자 생성](https://docs.langchain.com/langsmith/smith-api/users/create-a-user)**: `user_id`와 선택적 `traits`를 사용한 `POST /api/v1/platform/sessions/{session_id}/users`. 새 사용자와 함께 `201`을 반환하거나, 사용자가 이미 있으면 `409`를 반환합니다. 사용자를 생성하거나 기존 사용자를 업데이트하려면 생성 요청을 보낸 다음, 생성 요청이 `409`를 반환하면 업데이트 요청을 보내세요.
- **[특성 업데이트](https://docs.langchain.com/langsmith/smith-api/users/update-a-users-traits)**: `traits` 객체를 사용한 `PATCH /api/v1/platform/sessions/{session_id}/users/{user_id}`. LangSmith는 `traits` 객체를 저장된 특성에 병합합니다. 보낸 키는 기존 값을 덮어쓰고, 생략한 키는 유지되며, `null` 값은 키를 제거합니다. 저장된 사용자와 함께 `200`을 반환하거나, 사용자가 없으면 `404`를 반환합니다.
- **[사용자 가져오기](https://docs.langchain.com/langsmith/smith-api/users/get-a-user)**: `GET /api/v1/platform/sessions/{session_id}/users/{user_id}`. 사용자가 없으면 `404`를 반환합니다.
- **[사용자 나열](https://docs.langchain.com/langsmith/smith-api/users/list-users)**: `GET /api/v1/platform/sessions/{session_id}/users`. 가장 최근에 업데이트된 순으로 정렬됩니다. 선택적 `page_size` 매개변수의 기본값은 20이고 최댓값은 100입니다. 다음 페이지를 가져오려면 응답의 `next_cursor` 값을 `cursor`로 전달하세요. 마지막 페이지에서는 `next_cursor`가 `null`입니다. 사용자 ID의 접두사를 대소문자를 구분해 일치시키려면 `user_id_prefix`를 사용합니다.

예를 들어 다음 요청 본문은 이름과 이메일이 있는 사용자를 생성합니다.

```json
{"user_id": "user_123", "traits": {"name": "Alex Rivera", "email": "alex@example.com"}}
```

응답에는 `user_id`, `traits`, `created_at`, `updated_at`이 들어 있습니다.

다음 업데이트 요청 본문은 이름을 바꾸고 이메일을 제거하며 다른 특성은 유지합니다.

```json
{"traits": {"name": "Alex R.", "email": null}}
```

### 요청 한도 지키기

각 요청은 다음 한도를 지켜야 합니다.

- **사용자 ID**: 사용자 ID는 1~512자입니다. 경로에서는 사용자 ID를 URL 인코딩하되, LangSmith가 경로의 `%2F`를 거부하므로 각 `/`는 그대로 두세요. ID에 `.` 또는 `..` 세그먼트, `//`, 맨 앞의 `/`가 있는 사용자는 ID를 경로에 사용할 수 없으므로 가져오거나 업데이트할 수 없습니다.
- **특성 값**: `traits`는 키가 최대 50개인 JSON 객체여야 합니다. `name`과 `email` 키는 문자열이어야 하며, 업데이트에서는 `null`도 가능합니다. 생성 요청에는 `null` 값을 넣을 수 없습니다.
- **크기**: 사용자의 저장된 특성은 16,384바이트, 요청 본문은 65,536바이트로 제한됩니다. 저장 한도를 초과하게 되는 업데이트는 실패하며 저장된 특성은 바뀌지 않습니다.
- **속도 제한**: LangSmith는 워크스페이스가 분당 생성할 수 있는 사용자 수를 제한합니다. 한도를 넘은 요청은 `Retry-After` 헤더와 함께 `429`를 반환합니다.

LangSmith는 다음 오류도 반환합니다.

- **`400`**: 유효하지 않은 JSON, 알 수 없는 필드, 크기 한도를 넘은 본문 등으로 LangSmith가 요청을 읽을 수 없습니다.
- **`422`**: 사용자 ID나 특성 값이 요청 한도를 어깁니다. 응답에 해당 필드 이름이 표시됩니다.
- **`501`**: 워크스페이스에 사용자 기능이 활성화되어 있지 않습니다.

## 함께 보기

- [스레드 설정하기](threads.md): `thread_id`로 사용자의 트레이스를 대화로 그룹화합니다.
- [트레이스 보기](view-traces.md): 사용자 ID를 표시하는 Trajectory 보기와 Details 보기입니다.
- [트레이스에 메타데이터와 태그 추가하기](add-metadata-tags.md): `user_id`와 기타 메타데이터 키를 설정합니다.
- [트레이스 필터링하기](filter-traces.md): 쿼리에서 `user_id`를 다른 필드와 결합합니다.
- [대시보드](dashboards.md): 사용자별로 그룹화한 차트를 포함해 사전 구성된 차트와 사용자 지정 차트를 만듭니다.
- [SDK로 사용자 피드백 기록하기](attach-user-feedback.md): 사용자의 피드백을 해당 실행에 첨부합니다.
