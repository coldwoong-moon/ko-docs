<!-- 원문: https://github.com/openai/openai-python/blob/v3.76.1/bedrock.md | OpenAI SDK 3.76.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Amazon Bedrock

Bedrock 공급자는 표준 동기 및 비동기 OpenAI 클라이언트를 Amazon Bedrock의 OpenAI 호환 엔드포인트에 연결합니다. 이 공급자는 추가 의존성 없이 bearer 토큰을 지원합니다. AWS Signature Version 4(SigV4)에는 선택적 Bedrock 의존성이 필요합니다.

```sh
pip install 'openai[bedrock]'
```

Runtime 엔드포인트를 선택하려면 SDK-290이 포함된 Python SDK 릴리스가 필요합니다. SDK는 Python 3.10 이상을 지원합니다.

## 엔드포인트 선택

| `endpoint` | 기본 API 루트 | SigV4 서명 서비스 |
| --- | --- | --- |
| `"mantle"` (기본값) | `https://bedrock-mantle.<region>.api.aws/openai/v1` | `bedrock-mantle` |
| `"runtime"` | `https://bedrock-runtime.<region>.amazonaws.com/openai/v1` | `bedrock` |

Runtime 호스트 이름은 선택한 AWS 파티션의 DNS 접미사를 사용합니다. 예를 들어 유럽 소버린 리전 `eusc-de-east-1`은 `amazonaws.eu`를 사용합니다. 표준 Runtime FIPS 및 듀얼 스택 호스트 이름도 인식됩니다.

리전은 `region`, `AWS_REGION`, `AWS_DEFAULT_REGION`에서 가져오며, AWS 인증의 경우 선택한 AWS 프로필에서도 가져옵니다. 파생된 API 루트를 재정의하려면 `base_url`을 전달하거나 `AWS_BEDROCK_BASE_URL`을 설정하세요. `endpoint`를 생략하면 표준 Mantle 및 Runtime URL이 해당하는 엔드포인트와 서명 서비스를 자동으로 선택하고, 그 밖의 경우에는 Mantle이 기본값으로 유지됩니다. 사용자 지정 URL이나 프록시 URL도 기본적으로 Mantle 서명을 사용합니다. 사용자 지정 호스트에 Runtime 서명이 필요하면 `endpoint="runtime"`을 전달하세요.

## Runtime Chat Completions

`us.openai.gpt-5.6-sol`, `us.openai.gpt-5.6-terra`, `us.openai.gpt-5.6-luna` 같은 추론 프로필 ID를 사용하세요. 이 배포들은 접두사 없는 해당 모델 ID를 받지 않습니다. `global.openai.gpt-5.6-sol` 같은 글로벌 추론 프로필에는 해당 프로필을 허용하는 AWS 계정과 권한이 필요합니다.

```python
from openai import OpenAI
from openai.providers import bedrock

client = OpenAI(
    provider=bedrock(
        endpoint="runtime",
        region="us-west-2",
        api_key=None,
    )
)

completion = client.chat.completions.create(
    model="us.openai.gpt-5.6-sol",
    messages=[{"role": "user", "content": "Say hello!"}],
)
print(completion.choices[0].message.content)
```

`api_key=None`은 `AWS_BEARER_TOKEN_BEDROCK`이 AWS 자격 증명을 가리는 것을 막고 SigV4 인증을 강제합니다. 일반적인 환경 또는 AWS 프로필 리전 체인을 사용하려면 `region`을 생략하세요.

스트리밍하려면 `stream=True`를 설정하세요.

```python
stream = client.chat.completions.create(
    model="us.openai.gpt-5.6-sol",
    messages=[{"role": "user", "content": "Say hello!"}],
    stream=True,
)
for chunk in stream:
    print(chunk.choices[0].delta.content or "", end="", flush=True)
```

비동기 클라이언트도 같은 공급자 구성을 사용합니다.

```python
from openai import AsyncOpenAI

client = AsyncOpenAI(provider=bedrock(endpoint="runtime", region="us-west-2", api_key=None))
completion = await client.chat.completions.create(
    model="us.openai.gpt-5.6-sol",
    messages=[{"role": "user", "content": "Say hello!"}],
)
```

SigV4, bearer 인증, 모델 선택, AWS 프로필, 선택적 스트리밍을 지원하는 실행 가능한 예제는 [`examples/bedrock_runtime.py`](https://github.com/openai/openai-python/blob/v3.76.1/examples/bedrock_runtime.py)를 참고하세요.

## 인증

인증은 다음 순서로 선택됩니다.

1. 명시적 bearer 자격 증명, 정적 AWS 자격 증명, 이름이 지정된 프로필, 또는 AWS 자격 증명 공급자.
2. `AWS_BEARER_TOKEN_BEDROCK`의 bearer 토큰. 단, `api_key=None`으로 이 대체 수단을 비활성화한 경우는 제외합니다.
3. 기본 AWS 자격 증명 체인.

명시적 bearer 모드와 AWS 자격 증명 모드는 함께 사용할 수 없습니다. 오래된 환경 변수 bearer 토큰은 암시적 AWS 자격 증명 체인보다 우선하므로, SigV4가 필요하면 이를 해제하거나 `api_key=None`을 전달하세요.

### Bearer 자격 증명

```python
client = OpenAI(
    provider=bedrock(
        endpoint="runtime",
        region="us-west-2",
        api_key="your-bedrock-api-key",
    )
)
```

호출 가능한 토큰 공급자는 재시도를 포함한 모든 요청 시도 전에 호출됩니다. `AsyncOpenAI`는 비동기 콜러블도 받습니다.

```python
client = AsyncOpenAI(
    provider=bedrock(
        endpoint="runtime",
        region="us-west-2",
        token_provider=refresh_bedrock_token,
    )
)
```

### AWS 자격 증명과 프로필

기본 AWS 자격 증명 체인을 사용하거나 공유 구성에 있는 이름이 지정된 프로필을 선택하세요.

```python
client = OpenAI(
    provider=bedrock(
        endpoint="runtime",
        profile="my-aws-profile",
        api_key=None,
    )
)
```

임시 정적 자격 증명에는 세션 토큰을 포함할 수 있습니다.

```python
client = OpenAI(
    provider=bedrock(
        endpoint="runtime",
        region="us-west-2",
        access_key_id="your-access-key",
        secret_access_key="your-secret-key",
        session_token="your-session-token",
    )
)
```

AWS 자격 증명을 갱신하려면 `credential_provider`를 전달하세요. 이 공급자는 서명된 요청을 시도할 때마다 호출됩니다. 서명된 요청에는 다시 보낼 수 있는 요청 본문이 필요하며, 리디렉션을 자동으로 따라가지 않습니다.

## API 라우트와 지원 제한

SDK의 기본값은 [AWS의 OpenAI 모델 문서](https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-openai.html)와 일치하는 `/openai/v1`입니다. [AWS의 Chat Completions 문서](https://docs.aws.amazon.com/bedrock/latest/userguide/inference-chat-completions-mantle.html)는 `/v1` Runtime 라우트도 설명합니다. 배포에 이 라우트가 필요하면 `base_url`을 재정의하세요.

```python
client = OpenAI(
    provider=bedrock(
        endpoint="runtime",
        region="us-west-2",
        base_url="https://bedrock-runtime.us-west-2.amazonaws.com/v1",
        api_key=None,
    )
)
```

이 공급자는 일반적인 Chat Completions 및 Responses 리소스를 제공하지만, 각 배포가 어떤 라우트, 모델, 추론 프로필, 인증 방법, 스트리밍 기능을 받는지는 AWS가 결정합니다. Runtime Responses와 스트리밍은 선택한 모델, 프로필, 라우트, 인증 모드, AWS 계정에 대해 실제 환경에서 검증해야 합니다.

표준 AWS 엔드포인트는 HTTPS를 사용해야 하며 구성된 엔드포인트 계열 및 리전과 일치해야 합니다. 구성된 API 루트와 오리진이 다른 요청에는 Bedrock 자격 증명이 절대 첨부되지 않습니다. 명시적으로 구성한 사용자 지정 또는 로컬 HTTP 프록시는 필요할 때 계속 사용할 수 있지만, 신뢰할 수 있는 환경 안에서만 사용하세요.

## 선택적 실환경 검증

기존의 실환경 검증 도구를 사용하려면 명시적으로 활성화해야 하며 유효한 AWS 자격 증명이 필요합니다.

```sh
BEDROCK_LIVE_TEST=1 BEDROCK_LIVE_ENDPOINT=runtime AWS_REGION=us-west-2 \
  uv run --locked --all-extras pytest -q -s tests/lib/bedrock_live.py
```

Runtime 검증은 기본적으로 세 가지 미국 GPT-5.6 추론 프로필을 모두 대상으로 합니다. 인증 모드는 `BEDROCK_LIVE_AUTHS=bearer,environment-bearer,token-provider,default-chain,profile,static`으로 선택하고, 특정 모델은 `BEDROCK_LIVE_MODELS`로 선택하세요. 스트리밍을 포함하려면 `BEDROCK_LIVE_STREAM=1`을, Runtime Responses를 포함하려면 `BEDROCK_LIVE_RESPONSES=1`을 설정하세요. 이름이 지정된 프로필을 검증하려면 `AWS_PROFILE` 또는 `BEDROCK_LIVE_PROFILE`을 제공하세요.
