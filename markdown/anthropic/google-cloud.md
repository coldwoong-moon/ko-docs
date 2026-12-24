<!-- 원문: https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/src/anthropic/lib/google_cloud/README.md | Anthropic SDK 2.25.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Google Cloud의 Claude 모델(Anthropic 관리형)

`AnthropicGoogleCloud`는 Google Cloud를 통해 제공되는 전체 Anthropic API(Messages, Models, Batches, Files, Admin 및 모든 베타 영역)용 클라이언트입니다. Google Cloud IAM 자격 증명으로 인증하고, 청구는 Google Cloud Marketplace를 통해 이루어지며, 모델 문자열은 `Anthropic` 클라이언트에서 사용하는 것과 같은 자사 식별자입니다.

이 클라이언트는 `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN`, `ANTHROPIC_BASE_URL`을 읽지 않으며, Google 자격 증명으로만 인증합니다.

## 설치

Google 인증 지원은 선택적 의존성입니다.

```bash
pip install "anthropic[google_cloud]"
```

## 인증

우선순위는 다음과 같습니다(`skip_auth=True`가 아니면 먼저 일치하는 것이 적용됩니다).

1. `token_provider`: GCP 액세스 토큰을 반환하는 콜러블로, 모든 요청에서 호출됩니다(따라서 내부적으로 갱신할 수 있습니다). 비동기 클라이언트에서는 비동기이거나 어웨이터블을 반환할 수 있으며, 동기 공급자는 이벤트 루프 밖에서 실행됩니다.
2. `credentials`: 필요에 따라 갱신되는 `google.auth` Credentials 객체입니다.
3. 애플리케이션 기본 자격 증명(Application Default Credentials): `google.auth.default()`로 찾으며, 첫 요청에서 지연 로드되어 클라이언트의 수명 동안 캐시됩니다. ADC는 `gcloud auth application-default login`, `GOOGLE_APPLICATION_CREDENTIALS`, GKE/Cloud Run의 워크로드 ID, GCE/Cloud Functions 메타데이터 서버를 다룹니다.

URL이 파생되는 경우 `/v1/organizations`, `/v1/user_profiles`, `/v1/compliance`를 제외한 모든 라우트에 `workspace_id`가 필요합니다. 이 조직 수준 라우트들은 프로젝트의 조직 엔드포인트로 전송되며 필요하지 않습니다. `skip_auth`는 자격 증명 인수와 함께 사용할 수 없습니다.

## 사용법

### 애플리케이션 기본 자격 증명(권장)

먼저 `gcloud auth application-default login`을 실행한 다음, 다음과 같이 합니다.

```python
from anthropic import AnthropicGoogleCloud

client = AnthropicGoogleCloud(
    project="your-gcp-project",  # or ANTHROPIC_GOOGLE_CLOUD_PROJECT
    location="us-central1",
    workspace_id="wrkspc_...",  # or ANTHROPIC_GOOGLE_CLOUD_WORKSPACE_ID
)

message = client.messages.create(
    model="claude-haiku-5-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Hello!"}],
)
for block in message.content:
    if block.type == "text":
        print(block.text)
```

`project`는 생략할 수 있습니다. 명시적인 `credentials=` 객체가 제공하는 경우(예: 서비스 계정 자격 증명의 `project_id`) 거기서 가져오거나, 첫 요청에서 ADC가 확인하는 프로젝트(서비스 계정 키 파일, `GOOGLE_CLOUD_PROJECT` 환경 변수, 인스턴스 메타데이터)로 지연해서 채웁니다. 프로젝트를 확인할 수 없으면(일반 사용자 ADC, 명시적 `token_provider`, 프로젝트가 없는 자격 증명) 첫 요청에서 `project`를 요구하는 오류가 발생합니다.

### 다른 자격 증명 모드

??? note "명시적 google.auth 자격 증명"

    ```python
    from google.oauth2 import service_account
    from anthropic import AnthropicGoogleCloud

    credentials = service_account.Credentials.from_service_account_file(
        "service-account.json",
        scopes=["https://www.googleapis.com/auth/cloud-platform"],
    )

    client = AnthropicGoogleCloud(
        location="us-central1",
        workspace_id="wrkspc_...",
        credentials=credentials,
        # project= is taken from the service account when omitted
    )
    ```


??? note "사용자 지정 토큰 공급자"

    이미 토큰을 발급하는 계층(사이드카, 프록시, 브로커)이 있고 SDK가 `google.auth`와 전혀 통신하지 않기를 원할 때 사용하세요.

    ```python
    from anthropic import AnthropicGoogleCloud

    client = AnthropicGoogleCloud(
        project="your-gcp-project",
        location="us-central1",
        workspace_id="wrkspc_...",
        token_provider=lambda: my_token_broker.fetch(),  # invoked on every request
    )
    ```

    `AsyncAnthropicGoogleCloud`에서는 공급자가 `async`일 수도 있습니다.


### 스트리밍

```python
with client.messages.stream(
    model="claude-haiku-5-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Hello!"}],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
```

### 비동기

```python
from anthropic import AsyncAnthropicGoogleCloud

client = AsyncAnthropicGoogleCloud(
    project="your-gcp-project", location="us-central1", workspace_id="wrkspc_..."
)

message = await client.messages.create(
    model="claude-haiku-5-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Hello!"}],
)

async with client.messages.stream(
    model="claude-haiku-5-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Hello!"}],
) as stream:
    async for text in stream.text_stream:
        print(text, end="", flush=True)
```

## 구성

| 인수 | 환경 변수 | 비고 |
|---|---|---|
| `project` | `ANTHROPIC_GOOGLE_CLOUD_PROJECT` | 기본 URL이 파생되는 경우에만 필요합니다. 생략하면 첫 요청에서 Google 자격 증명으로부터 채워집니다. |
| `location` | — | 기본 URL을 파생할 때만 필요합니다. |
| `workspace_id` | `ANTHROPIC_GOOGLE_CLOUD_WORKSPACE_ID` | 조직 수준 라우트를 제외하고, URL이 파생되는 경우 필요합니다. |
| `base_url` | `ANTHROPIC_GOOGLE_CLOUD_BASE_URL` | 모든 라우트에 대해 파생된 게이트웨이 URL을 재정의합니다. |
| `skip_auth` | — | 미리 인증된 프록시용으로, 토큰 첨부를 건너뜁니다. |
