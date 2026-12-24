<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/overview | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# REST API 개요

Phoenix REST API를 호출하려면 여기에서 시작하세요. 엔드포인트 설정, 인증, 첫 요청을 다룹니다.

데이터셋 만들기, 실험 실행하기, 스팬 쿼리하기, 프롬프트와 프로젝트 관리하기 같은 Phoenix 워크플로를 스크립트로 작성하려면 REST API를 사용하세요.
전체 엔드포인트 목록은 API 레퍼런스 페이지를 사용하세요.

- **[전체 대화형 엔드포인트 목록](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference)**

    리소스별로 묶인 모든 엔드포인트를 둘러봅니다.

## API를 호출하기 전에

1. **기본 URL 선택**

    - 원격 배포: `https://your-phoenix.example.com`
    - 셀프 호스팅 Phoenix: 배포 URL(예: `http://localhost:6006`)

2. **인증 설정(켜져 있는 경우)**

    베어러 토큰 헤더에 API 키나 관리자 비밀을 사용하세요.

    `Authorization: Bearer <your-token>`

3. **v1 엔드포인트 호출**

    모든 REST 엔드포인트는 `/v1/...` 아래에 있습니다.

!!! note

    셀프 호스팅 배포에서 인증이 꺼져 있다면 `Authorization` 헤더를 생략할 수 있습니다.

## 첫 요청

아래 예제는 프로젝트를 나열하며 일반적인 페이지네이션 쿼리 매개변수를 포함합니다.

=== "cURL"

    ```bash
    curl --request GET \
      --url "$PHOENIX_ENDPOINT/v1/projects?limit=10" \
      --header "Authorization: Bearer $PHOENIX_API_KEY"
    ```

=== "Python"

    ```python
    import os
    import requests

    base_url = os.environ["PHOENIX_ENDPOINT"]
    api_key = os.environ.get("PHOENIX_API_KEY")
    headers = {"Authorization": f"Bearer {api_key}"} if api_key else {}

    response = requests.get(
        f"{base_url}/v1/projects",
        params={"limit": 10},
        headers=headers,
        timeout=30,
    )
    response.raise_for_status()

    body = response.json()
    print(body["data"])
    ```

## 응답 패턴

대부분의 목록 엔드포인트는 다음과 같은 형태를 반환합니다.

```json
{
  "data": [],
  "next_cursor": null
}
```

`next_cursor`가 `null`이 아니면 다음 페이지를 가져오기 위해 이를 `cursor` 쿼리 매개변수로 다시 전달하세요.

## 채팅 완성 프록시

`POST /v1/chat/completions`는 OpenAI 와이어 형식을 받아 지정한 제공자로 호출을 프록시합니다. 제공자 자격 증명은 서버에서 확인하므로(비밀 저장소 먼저, 환경 다음) 호출자가 제공자 API 키를 다룰 일이 없습니다.

!!! warning

    Phoenix는 AI 게이트웨이가 아닙니다. 같은 서버가 트레이스 수집 트래픽도 처리하므로, 프로덕션 LLM 호출을 이 서버로 라우팅하면 수집과 경쟁하게 됩니다. 이 엔드포인트는 프로덕션이 아닌 환경에서 다양한 모델을 빠르게 시험해 볼 때만 사용하세요.

내장 제공자라면 `model`을 `{provider}:{model_name}`으로, 저장해 둔 사용자 지정 제공자라면 `custom:{provider_id}:{model_name}`으로 설정하세요. `data: [DONE]`으로 끝나는 서버 전송 `chat.completion.chunk` 이벤트를 받으려면 `stream: true`를 전달하세요. 도구 호출은 지원되지 않습니다.

```bash
curl --request POST \
  --url "$PHOENIX_BASE_URL/v1/chat/completions" \
  --header "Authorization: Bearer $PHOENIX_API_KEY" \
  --header "Content-Type: application/json" \
  --data '{
    "model": "openai:gpt-4o",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

## 다음으로 볼 문서

- **[프로젝트](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/projects/list-all-projects)**

    프로젝트를 나열하고 프로젝트 식별자를 찾는 것부터 시작하세요.

- **[스팬](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/spans/list-spans-with-simple-filters-no-dsl)**

    프로젝트의 스팬을 쿼리합니다.

- **[데이터셋](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/datasets/list-datasets)**

    평가 데이터셋을 만들고 관리합니다.

- **[프롬프트](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/prompts/list-all-prompts)**

    프롬프트 버전과 태그를 관리합니다.
