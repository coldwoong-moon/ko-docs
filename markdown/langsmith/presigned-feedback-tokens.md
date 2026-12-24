<!-- 원문: https://docs.langchain.com/langsmith/presigned-feedback-tokens | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 사전 서명된 URL로 피드백 수집하기

사전 서명된 피드백 토큰을 사용해 LangSmith API 키를 노출하지 않고 클라이언트 측 애플리케이션에서 사용자 피드백을 수집합니다.

사전 서명된 피드백 토큰을 사용하면 [LangSmith API 키](create-account-api-key.md)를 노출하지 않고 클라이언트 측 애플리케이션(브라우저, 모바일 앱 등)에서 [피드백](observability-concepts.md#feedback)을 수집할 수 있습니다. 각 토큰은 특정 [실행](observability-concepts.md#runs)과 피드백 키로 범위가 지정된 URL을 생성합니다. 클라이언트는 인증 없이 이 URL을 직접 호출해 피드백을 제출합니다.

다음과 같은 경우에 유용합니다.

- 프런트엔드에서 최종 사용자의 좋아요/싫어요나 별점을 수집합니다.
- 이메일, Slack 메시지, 기타 외부 채널에 피드백 링크를 넣으려고 합니다.
- 피드백 수집을 백엔드에서 분리해야 합니다.

!!! note

    [Agent Server](agent-server.md)를 사용한다면 실행 요청에 `feedback_keys`를 포함할 때 사전 서명된 피드백 URL이 자동으로 생성됩니다. 이 워크플로는 [Agent Server 실행의 사용자 피드백 수집하기](agent-server-feedback.md)를 참고하세요.

## 사전 서명된 피드백 토큰 만들기

[`create_presigned_feedback_token()`](https://reference.langchain.com/python/langsmith/client/Client/create_presigned_feedback_token) / [`createPresignedFeedbackToken`](https://reference.langchain.com/javascript/classes/langsmith.client.Client.html#createpresignedfeedbacktoken)을 사용해 특정 실행과 피드백 키의 토큰을 생성합니다. 반환되는 객체에는 클라이언트가 호출해 피드백을 제출할 수 있는 `url`이 있습니다.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()

    run_id = "<run_id>"

    token = client.create_presigned_feedback_token(
        run_id,
        feedback_key="user_score",
    )

    print(token.url)
    # https://api.smith.langchain.com/api/v1/feedback/tokens/<token_id>
    ```

### 토큰 만료 설정하기

토큰은 기본적으로 3시간 뒤에 만료됩니다. `expiration`에 `timedelta`(상대)나 `datetime`(절대)을 전달해 이를 사용자 지정합니다.

=== "Python"

    ```python
    import datetime
    from langsmith import Client

    client = Client()

    run_id = "<run_id>"

    token = client.create_presigned_feedback_token(
        run_id,
        feedback_key="user_score",
        expiration=datetime.timedelta(hours=24),
    )
    ```

### 피드백 값 제한하기

`feedback_config`를 전달해 클라이언트가 제출할 수 있는 값을 제한합니다. 특정 피드백 스키마(예: 좋아요/싫어요, 별 1~5개, 범주형 레이블)를 강제할 때 유용합니다.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()

    run_id = "<run_id>"

    token = client.create_presigned_feedback_token(
        run_id,
        feedback_key="user_score",
        feedback_config={
            "type": "continuous",
            "min": 0,
            "max": 1,
        },
    )
    ```

### 토큰을 일괄로 만들기(Python 전용)

`create_presigned_feedback_tokens`(복수형)를 사용해 한 번의 호출로 여러 피드백 키의 토큰을 생성합니다.

```python title="Python"
from langsmith import Client

client = Client()

run_id = "<run_id>"

tokens = client.create_presigned_feedback_tokens(
    run_id,
    feedback_keys=["thumbs_up", "thumbs_down"],
)

for token in tokens:
    print(f"{token.id}: {token.url}")
```

## 사전 서명된 URL로 피드백 제출하기

사전 서명된 URL이 있으면 프런트엔드 코드나 이메일 클라이언트가 그 URL로 `POST` 또는 `GET` 요청을 보내 피드백을 제출합니다. 토큰이 권한을 부여하므로 URL에는 API 키나 인증이 필요하지 않습니다.

사전 서명된 URL의 피드백은 기본적으로 기본 보존 트레이스를 확장 보존으로 연장합니다. 사전 서명된 URL에는 요청별로 이를 끄는 매개변수가 없습니다. [조직이나 워크스페이스에서 확장 보존이 비활성화](https://docs.langchain.com/langsmith/data-purging-compliance#disable-extended-trace-retention)되어 있어도 피드백은 보존을 연장하지 않고 동작합니다. 전체 보존 모델은 [데이터 보존 자동 업그레이드](usage-and-billing.md#data-retention-auto-upgrades)를 참고하세요.

### POST 요청

사용자가 피드백 컨트롤과 상호작용할 때(예: 좋아요 버튼 클릭) 프런트엔드에서 `POST`를 사용합니다. `POST`는 `score`, `value`, `comment`, `correction`, `metadata` 필드를 지원합니다.

```bash
curl --request POST \
  --url "https://api.smith.langchain.com/api/v1/feedback/tokens/<token_id>" \
  --header "Content-Type: application/json" \
  --data '{
    "score": 1,
    "comment": "This response was helpful!"
  }'
```

### GET 요청

이메일이나 Slack 메시지에 피드백 링크를 넣을 때는 `GET`을 사용합니다. 사용자의 클릭이 요청을 보냅니다. `GET`은 `score`, `value`, `comment`, `correction`을 쿼리 매개변수로 지원합니다. `GET`에서는 `metadata`를 지원하지 않습니다.

```bash
curl --request GET \
  --url "https://api.smith.langchain.com/api/v1/feedback/tokens/<token_id>?score=1&comment=This%20response%20was%20helpful!"
```

### SDK로 피드백 제출하기

SDK를 사용해 사전 서명된 토큰으로 피드백을 제출할 수도 있습니다. 다른 서비스에서 토큰 URL을 받은 서버 측 워크플로에 유용합니다.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()

    client.create_feedback_from_token(
        "<token_or_url>",
        score=1,
        comment="This response was helpful!",
    )
    ```

## 기존 토큰 나열하기

`list_presigned_feedback_tokens` / `listPresignedFeedbackTokens`를 사용해 실행의 모든 사전 서명된 피드백 토큰을 조회합니다.

=== "Python"

    ```python
    from langsmith import Client

    client = Client()

    run_id = "<run_id>"

    for token in client.list_presigned_feedback_tokens(run_id):
        print(f"ID: {token.id}, URL: {token.url}, Expires: {token.expires_at}")
    ```

## 관련 문서

- [피드백 데이터 형식 레퍼런스 안내](feedback-data-format.md)
- [SDK로 피드백 기록하기](attach-user-feedback.md)
