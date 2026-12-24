<!-- 원문: https://docs.langchain.com/langsmith/use-webhooks | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 웹훅 사용하기

!!! note

    이 페이지는 특정 실행이 완료될 때 POST 콜백을 받는 방법인 **LangGraph API 웹훅**을 다룹니다. (자동화 규칙이 실행이나 스레드와 일치할 때 트리거되는) **LangSmith 자동화 웹훅**을 찾고 있다면 [규칙의 웹훅 알림 설정하기](webhooks.md)를 참고하세요.

웹훅은 LangSmith 애플리케이션에서 외부 서비스로 이벤트 기반 통신을 할 수 있게 합니다. 예를 들어 LangSmith에 대한 API 호출이 끝나면 별도의 서비스에 업데이트를 보내고 싶을 수 있습니다.

많은 LangSmith 엔드포인트가 `webhook` 매개변수를 받습니다. 이 매개변수에 POST 요청을 받을 수 있는 엔드포인트를 지정하면 LangSmith가 실행이 완료될 때 요청을 보냅니다.

LangSmith를 사용할 때 API 호출이 완료된 뒤 업데이트를 받기 위해 웹훅을 사용할 수 있습니다. 웹훅은 실행 처리가 끝났을 때 서비스에서 작업을 트리거하는 데 유용합니다. 이를 구현하려면 `POST` 요청을 받을 수 있는 엔드포인트를 노출하고 API 요청의 `webhook` 매개변수로 이 엔드포인트를 전달해야 합니다.

현재 SDK는 웹훅 엔드포인트를 정의하는 기능을 기본으로 지원하지 않지만, API 요청을 사용해 직접 지정할 수 있습니다.

## 지원되는 엔드포인트

다음 API 엔드포인트가 `webhook` 매개변수를 받습니다.

| 작업 | HTTP 메서드 | 엔드포인트 |
|----------------------|-------------|-----------------------------------|
| 실행 만들기 | `POST` | `/thread/{thread_id}/runs` |
| 스레드 Cron 만들기 | `POST` | `/thread/{thread_id}/runs/crons` |
| 실행 스트리밍 | `POST` | `/thread/{thread_id}/runs/stream` |
| 실행 대기 | `POST` | `/thread/{thread_id}/runs/wait` |
| Cron 만들기 | `POST` | `/runs/crons` |
| 상태 비저장 실행 스트리밍 | `POST` | `/runs/stream` |
| 상태 비저장 실행 대기 | `POST` | `/runs/wait` |

이 안내에서는 실행을 스트리밍한 뒤 웹훅을 트리거하는 방법을 보여 줍니다.

## 어시스턴트와 스레드 설정하기

API를 호출하기 전에 어시스턴트와 스레드를 설정합니다.

=== "Python"

    ```python
    from langgraph_sdk import get_client

    client = get_client(url=<DEPLOYMENT_URL>)
    assistant_id = "agent"
    thread = await client.threads.create()
    print(thread)
    ```

=== "cURL"

    ```bash
    curl --request POST \
        --url <DEPLOYMENT_URL>/assistants/search \
        --header 'Content-Type: application/json' \
        --data '{ "limit": 10, "offset": 0 }' | jq -c 'map(select(.config == null or .config == {})) | .[0]' && \
    curl --request POST \
        --url <DEPLOYMENT_URL>/threads \
        --header 'Content-Type: application/json' \
        --data '{}'
    ```

응답 예:

```json
{
    "thread_id": "9dde5490-2b67-47c8-aa14-4bfec88af217",
    "created_at": "2024-08-30T23:07:38.242730+00:00",
    "updated_at": "2024-08-30T23:07:38.242730+00:00",
    "metadata": {},
    "status": "idle",
    "config": {},
    "values": null
}
```

## 그래프 실행에 웹훅 사용하기

웹훅을 사용하려면 API 요청에 `webhook` 매개변수를 지정합니다. 실행이 완료되면 LangSmith가 지정된 웹훅 URL로 `POST` 요청을 보냅니다.

예를 들어 서버가 `https://my-server.app/my-webhook-endpoint`에서 웹훅 이벤트를 수신한다면 요청에 다음을 포함합니다.

=== "Python"

    ```python
    input = { "messages": [{ "role": "user", "content": "Hello!" }] }

    async for chunk in client.runs.stream(
        thread_id=thread["thread_id"],
        assistant_id=assistant_id,
        input=input,
        stream_mode="events",
        webhook="https://my-server.app/my-webhook-endpoint"
    ):
        pass
    ```

=== "cURL"

    ```bash
    curl --request POST \
        --url <DEPLOYMENT_URL>/threads/<THREAD_ID>/runs/stream \
        --header 'Content-Type: application/json' \
        --data '{
            "assistant_id": <ASSISTANT_ID>,
            "input": {"messages": [{"role": "user", "content": "Hello!"}]},
            "webhook": "https://my-server.app/my-webhook-endpoint"
        }'
    ```

## 웹훅 페이로드

LangSmith는 [실행](runs.md)의 형식으로 웹훅 알림을 보냅니다. 요청 페이로드에는 실행 입력, 설정, 기타 메타데이터가 `kwargs` 필드에 포함됩니다. 웹훅 페이로드에는 표준 실행 필드 외에 `values`, `webhook_sent_at`, `error` 필드도 포함됩니다.

전체 웹훅 페이로드에는 다음 필드가 있습니다.

| 필드 | 타입 | 설명 |
|-------|------|-------------|
| `run_id` | `string` (UUID) | 실행의 고유 식별자. |
| `thread_id` | `string` (UUID) | 실행이 속한 스레드의 식별자. |
| `assistant_id` | `string` | 실행을 수행한 어시스턴트의 식별자. |
| `status` | `string` | 실행의 최종 상태: `"success"`, `"error"`, `"timeout"`, `"interrupted"`, `"rollback"`. 아래의 [상태 값](#status-values)을 참고하세요. |
| `created_at` | `string` (datetime) | 실행이 만들어진 타임스탬프. |
| `updated_at` | `string` (datetime) | 실행이 마지막으로 업데이트된 타임스탬프. |
| `run_started_at` | `string` (datetime) | 실행이 수행을 시작한 타임스탬프. |
| `run_ended_at` | `string` (datetime) | 실행이 끝난 타임스탬프. 실행이 끝나지 않았으면 생략됩니다. |
| `webhook_sent_at` | `string` (datetime) | 웹훅 요청이 전송된 타임스탬프. |
| `metadata` | `JSON object` | 실행과 연결된 사용자 지정 메타데이터. |
| `kwargs` | `JSON object` | 실행 입력, 설정, 기타 호출 매개변수. |
| `values` | `JSON object` | 스레드의 최신 체크포인트에 있는 상태 값. 상태 저장 실행에만 있습니다. |
| `multitask_strategy` | `string` | 실행에 사용된 멀티태스크 전략. |
| `error` | `JSON object \| null` | 실행이 예외로 끝난 경우에만 있습니다(`"success"` 이외의 모든 상태). `error`(오류 유형)와 `message`(세부 정보) 필드를 포함합니다. |

페이로드 예:

```json
{
  "run_id": "1ef6a5b8-4457-6db0-8b15-cffd3797fa04",
  "thread_id": "9dde5490-2b67-47c8-aa14-4bfec88af217",
  "assistant_id": "agent",
  "status": "success",
  "created_at": "2024-08-30T23:07:38.242730+00:00",
  "updated_at": "2024-08-30T23:07:40.120000+00:00",
  "run_started_at": "2024-08-30T23:07:38.300000+00:00",
  "run_ended_at": "2024-08-30T23:07:40.100000+00:00",
  "webhook_sent_at": "2024-08-30T23:07:40.150000+00:00",
  "metadata": {},
  "kwargs": {
    "input": {
      "messages": [{"role": "user", "content": "Hello!"}]
    }
  },
  "values": {
    "messages": [
      {"role": "user", "content": "Hello!"},
      {"role": "assistant", "content": "Hi there! How can I help you today?"}
    ]
  },
  "multitask_strategy": "reject",
  "error": null
}
```

실행이 타임아웃되면 `status` 필드는 `"timeout"`이고 `error` 필드에 실패에 대한 세부 정보가 들어 있습니다.

```json
{
  "error": {
    "error": "TimeoutError",
    "message": "Run exceeded maximum execution time"
  }
}
```

## 상태 값

`status` 필드는 다섯 가지 값 중 하나를 갖습니다.

| 값 | 전송되는 경우 |
|-------|----------------|
| `"success"` | 실행이 정상적으로 완료되었습니다. 실행이 사람의 입력을 기다리며 [`interrupt()`](https://reference.langchain.com/python/langgraph/types/interrupt) 호출에서 일시 중지될 때도 전송됩니다. 대기 중인 인터럽트는 페이로드에 표시되지 않으므로 감지하려면 스레드 상태를 읽으세요. |
| `"error"` | 실행에서 처리되지 않은 예외가 발생했습니다. 페이로드의 `error` 필드에 오류 유형과 메시지가 들어 있습니다. |
| `"timeout"` | 실행이 `BG_JOB_TIMEOUT_SECS` 환경 변수(기본값 86400초)로 설정된 백그라운드 작업 타임아웃을 초과했습니다. |
| `"interrupted"` | 실행이 수행 중에 취소되었습니다. 더 새로운 실행을 위해 선점한 `multitask_strategy: "interrupt"` 정책 또는 기본 `interrupt` 동작을 사용한 `runs.cancel` 호출이 원인입니다. |
| `"rollback"` | 실행이 수행 중에 취소되고 체크포인트가 삭제되었습니다. `multitask_strategy: "rollback"` 정책 또는 `action="rollback"`을 사용한 `runs.cancel` 호출이 원인입니다. `values` 필드는 `null`입니다. |

아직 대기 중일 때 취소된 실행은 수행을 시작하지 않으므로 서버가 웹훅을 보내지 않습니다.

단일 스레드가 웹훅 호출을 두 번 이상 받을 수 있습니다. 예를 들어 새 실행이 진행 중인 실행을 선점하면, 서버는 선점된 실행에 대해 `"interrupted"` 웹훅을 보내고 새 실행이 끝나면 별도의 웹훅을 보냅니다.

## 웹훅 보호하기

승인된 요청만 웹훅 엔드포인트에 도달하도록 하려면 보안 토큰을 쿼리 매개변수로 추가하는 것을 고려하세요.

```
https://my-server.app/my-webhook-endpoint?token=YOUR_SECRET_TOKEN
```

서버는 요청을 처리하기 전에 이 토큰을 추출해 검증해야 합니다.

## 웹훅 요청에 헤더 추가하기

!!! note

    `langgraph-api>=0.5.36`에서 사용할 수 있습니다.

모든 발신 웹훅 요청에 포함할 정적 헤더를 설정할 수 있습니다. 인증, 라우팅, 웹훅 엔드포인트로 메타데이터를 전달하는 데 유용합니다.

`langgraph.json` 파일에 `webhooks.headers` 설정을 추가합니다.

```json
{
  "webhooks": {
    "headers": {
      "X-Custom-Header": "my-value",
      "X-Environment": "production"
    }
  }
}
```

### 헤더에서 환경 변수 사용하기

비밀이나 환경별 값을 설정 파일에 커밋하지 않고 포함하려면 `${{ env.VAR }}` 템플릿 구문을 사용합니다.

```json
{
  "webhooks": {
    "headers": {
      "Authorization": "Bearer ${{ env.LG_WEBHOOK_TOKEN }}"
    }
  }
}
```

보안을 위해 기본적으로 `LG_WEBHOOK_`으로 시작하는 환경 변수만 참조할 수 있습니다. 이는 관련 없는 환경 변수가 실수로 유출되는 것을 막습니다. `env_prefix`를 사용해 이 접두사를 사용자 지정할 수 있습니다.

```json
{
  "webhooks": {
    "env_prefix": "MY_APP_",
    "headers": {
      "Authorization": "Bearer ${{ env.MY_APP_SECRET }}"
    }
  }
}
```

!!! note

    필수 환경 변수가 없으면 서버 시작이 차단되므로 불완전한 설정으로 배포하지 않게 됩니다.

## 웹훅 대상 제한하기

!!! note

    `langgraph-api>=0.5.36`에서 사용할 수 있습니다.

보안이나 규정 준수를 위해 `webhooks.url` 설정을 사용해 유효한 웹훅 대상 URL을 제한할 수 있습니다.

```json
{
  "webhooks": {
    "url": {
      "allowed_domains": ["*.mycompany.com", "api.trusted-service.com"],
      "require_https": true
    }
  }
}
```

사용할 수 있는 옵션은 다음과 같습니다.

| 옵션 | 설명 |
|--------|-------------|
| `allowed_domains` | 호스트 이름 허용 목록. 서브도메인에 와일드카드를 지원합니다(예: `*.mycompany.com`). |
| `require_https` | `true`이면 `http://` URL을 거부합니다. |
| `allowed_ports` | 명시적 포트 허용 목록. 기본값은 443(https)과 80(http)입니다. |
| `disable_loopback` | `true`이면 루프백 주소와 상대 URL을 허용하지 않습니다. `langgraph-api` 0.10.0 이상에서는 기본값이 `true`입니다. |
| `max_url_length` | 허용되는 최대 URL 길이(문자 수). |

`disable_loopback`의 기본값이 `true`이므로 `localhost`, `127.0.0.1`, `host.docker.internal` 또는 상대 URL로 보내는 웹훅은 거부됩니다. `langgraph dev`와 함께 사용하는 로컬 수신기가 흔히 이 영향을 받습니다. 허용하려면 `disable_loopback`을 `false`로 설정하세요.

```json
{
  "webhooks": {
    "url": {
      "disable_loopback": false
    }
  }
}
```

!!! note

    서버는 또한 기본적으로 클라우드 메타데이터 엔드포인트(`169.254.169.254` 등)와 클러스터 내부 호스트로의 요청을 차단하는 SSRF 정책을 적용합니다. `disable_loopback` 옵션은 이 기본 정책 위에 루프백과 상대 URL에 대한 제어를 추가합니다. `allowed_domains` 항목과 일치하는 호스트는 이 SSRF 검사를 건너뜁니다.

## 웹훅 비활성화하기

`langgraph-api>=0.2.78`부터 개발자는 `langgraph.json` 파일에서 웹훅을 비활성화할 수 있습니다.

```json
{
  "http": {
    "disable_webhooks": true
  }
}
```

이 기능은 주로 셀프 호스팅 배포를 위한 것입니다. 특히 방화벽 규칙이나 기타 네트워크 제어를 설정하지 않는 경우, 플랫폼 관리자나 개발자가 보안 태세를 단순화하기 위해 웹훅을 비활성화하려 할 수 있습니다. 웹훅을 비활성화하면 신뢰할 수 없는 페이로드가 내부 엔드포인트로 전송되는 것을 막는 데 도움이 됩니다.

전체 설정 세부 정보는 [설정 파일 레퍼런스](https://docs.langchain.com/langsmith/cli?h=disable_webhooks#configuration-file)를 참고하세요.

## 웹훅 테스트하기

다음과 같은 온라인 서비스를 사용해 웹훅을 테스트할 수 있습니다.

* **[Beeceptor](https://beeceptor.com/)**: 테스트 엔드포인트를 빠르게 만들고 들어오는 웹훅 페이로드를 살펴봅니다.
* **[Hookdeck Inspect](https://inspect.hookdeck.com/)**: 가입하지 않고 무료 테스트 URL을 만들어 들어오는 웹훅 요청을 살펴봅니다.
* **[Webhook.site](https://webhook.site/)**: 들어오는 웹훅 요청을 실시간으로 보고, 디버깅하고, 기록합니다.

이 도구는 LangSmith가 웹훅을 올바르게 트리거하고 서비스로 보내는지 확인하는 데 도움이 됩니다.
