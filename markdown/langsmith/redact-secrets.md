<!-- 원문: https://docs.langchain.com/langsmith/redact-secrets | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스에서 비밀 값 가리기

표시된 비밀 값과 SDK 익명화기를 사용해 API 키, 토큰 및 기타 비밀 값이 LangSmith 트레이스에 나타나지 않게 합니다.

애플리케이션이 API 키, 토큰 또는 기타 자격 증명을 다룰 때 이 값이 입력이나 출력의 일부로 전달되면 LangSmith 트레이스에 나타날 수 있습니다. `LangSmithSecret`(Python 전용)으로 개별 자격 증명을 표시하거나, SDK의 내장 익명화기로 업로드 전에 일반적인 비밀 값 형식을 탐지하세요.

!!! note

    이 페이지에서는 SDK로 트레이스 데이터에서 비밀 값(API 키, 토큰, 자격 증명)을 가리는 방법을 다룹니다. 이메일, 이름, SSN 같은 개인 식별 정보(PII)를 가리려면 [트레이스에 민감한 데이터가 기록되지 않게 하기](mask-inputs-outputs.md)를 참고하세요. LLM Gateway 계층에서 비밀 값을 가리려면 [데이터 정책](https://docs.langchain.com/langsmith/llm-gateway-data-policy)을 참고하세요.

    [Claude Code](trace-claude-code.md#secret-redaction), [OpenAI Codex](https://docs.langchain.com/langsmith/trace-with-codex#secret-redaction), [Cursor](https://docs.langchain.com/langsmith/trace-with-cursor#secret-redaction)용 코딩 에이전트 추적 플러그인은 아래 프리셋을 기본으로 적용합니다. 이 도구에는 SDK 코드가 필요하지 않습니다.

## 개별 비밀 값 표시하기(Python 전용)

`LangSmithSecret`은 애플리케이션에서의 값은 바꾸지 않고 문자열을 가림 대상으로 표시합니다. 내장 비밀 값 프리셋이 인식하지 못하는 형식을 포함해, 불러올 때 식별할 수 있는 자격 증명에 사용하세요. 익명화기 설정은 필요하지 않습니다.

!!! note

    `LangSmithSecret`에는 `langsmith>=0.12.3`이 필요합니다.

```python
import os

from langsmith import LangSmithSecret, traceable

api_key = LangSmithSecret(os.environ["VENDOR_API_KEY"])

@traceable
def call_vendor(api_key: str, prompt: str) -> str:
    return f"Response to: {prompt}"

call_vendor(api_key=api_key, prompt="hi")
```

함수는 실제 자격 증명을 받습니다. LangSmith SDK는 업로드하기 전에 표시된 값을 `[LANGSMITH SECRET]`으로 바꿉니다.

```json
{"api_key": "[LANGSMITH SECRET]", "prompt": "hi"}
```

마스킹은 중첩된 컨테이너를 포함해 입력, 출력, 메타데이터, 오류 안의 표시된 값에 적용됩니다. `.strip()`, 슬라이싱, 이어 붙이기 같은 연산은 표시를 유지합니다. 같은 자격 증명이라도 표시되지 않은 사본은 자동으로 가려지지 않습니다.

### 표시된 비밀 값의 한계

- **마스킹은 LangSmith 업로드에만 적용됩니다**: 로깅, `json.dumps()`, 서드파티 클라이언트는 실제 값을 읽을 수 있습니다. `repr()`은 마스킹되지만 `.encode()`는 실제 바이트를 반환합니다.
- **문자열 생성 과정에서 표시가 제거될 수 있습니다**: `f"Bearer {api_key}"`, `"Bearer {}".format(api_key)`, `"".join([api_key])` 같은 표현식은 일반 문자열을 만듭니다. 대신 완성된 값을 감싸세요. `LangSmithSecret(f"Bearer {api_key}")`.
- **Pydantic 모델은 마스킹을 우회합니다**: LangSmith는 추적되는 Pydantic 모델 안의 어떤 것도 마스킹하지 않습니다. Pydantic은 자체적으로 필드를 직렬화하며, `str` 필드로 검증하면 표시가 사라집니다.
- **사용자 지정 문자열 표현이 비밀 값을 노출할 수 있습니다**: 비밀 값을 끼워 넣는 사용자 지정 객체의 `__str__` 메서드는 LangSmith가 객체를 문자열로 변환할 때 평문을 노출할 수 있습니다.
- **비밀 값을 딕셔너리 키로 사용하면 항목을 잃을 수 있습니다**: 표시된 키가 하나면 마스킹되지만, 한 딕셔너리에 표시된 키가 여러 개 있으면 하나의 `[LANGSMITH SECRET]` 키로 합쳐집니다. dataclass 안의 표시된 키는 마스킹되지 않습니다.

표시되지 않은 문자열에서 지원되는 자격 증명 형식을 탐지하려면 `LangSmithSecret`과 함께 내장 비밀 값 프리셋을 사용하세요.

## 내장 비밀 값 프리셋 사용하기

SDK에는 일반적인 자격 증명 형식을 위해 선별된 규칙 집합이 포함되어 있습니다. [Client](https://reference.langchain.com/python/langsmith/client/Client) 생성자에 `create_secret_anonymizer`를 전달하면 업로드하기 전에 실행의 입력, 출력, 오류, 메타데이터에서 탐지된 비밀 값을 가립니다. 패턴을 직접 작성하지 않고 잘 알려진 키 형식을 처리하고 싶을 때 사용하세요.

!!! info

    `create_secret_anonymizer` / `createSecretAnonymizer` 함수에는 다음이 필요합니다.

    - Python SDK: 0.9.0 이상
    - TypeScript SDK: 0.7.11 이상

=== "Python"

    ```python
    from langsmith import Client
    from langsmith.anonymizer import create_secret_anonymizer

    client = Client(anonymizer=create_secret_anonymizer())
    ```

각 일치 항목은 `[SECRET_DETECTED]`로 바뀝니다. 추적된 페이로드는 깊게 중첩되므로 이 프리셋은 `create_anonymizer`가 사용하는 10단계 대신 최대 24단계의 중첩을 순회합니다. `max_depth`로 재정의할 수 있습니다.

Python 프리셋과 TypeScript 프리셋은 같은 규칙을 가지고 있으므로, 한쪽에서 가린 트레이스는 다른 쪽에서 가린 트레이스와 일치합니다.

!!! note

    Python SDK 0.18.1 이상에서 `create_secret_anonymizer()`는 기본적으로 가림 결과를 캐시합니다. 이를 통해 에이전트가 메시지 기록을 다시 보낼 때 같은 문자열을 다시 확인하지 않습니다. 각 익명화기는 원본 문자열이 아니라 문자열 다이제스트와 가림 결과로 이루어진 크기가 제한된 메모리 캐시를 유지합니다. 가림 규칙을 바꾸지 않고 캐시를 끄려면 `cache=False`를 전달하세요.

    캐시 항목 한도를 바꾸려면 `create_secret_anonymizer()`를 호출하기 전에 `LANGSMITH_SECRET_ANONYMIZER_CACHE_MAX_ENTRIES`를 양의 정수로 설정하세요. 변수가 설정되지 않았거나 유효하지 않으면 한도는 익명화기당 50,000개 항목입니다. 이 설정은 가려진 텍스트에 대한 별도의 한도에는 영향을 주지 않습니다.

### 프리셋의 규칙

제공자 규칙은 알려진 키 접두사를 기준으로 합니다. 컨텍스트 규칙은 민감한 이름이 할당과 짝을 이룰 때만 적용되므로 일반 코드, UUID, 콘텐츠 해시는 그대로 유지됩니다.

| 카테고리 | 탐지되는 형식 |
| --- | --- |
| Anthropic | `sk-ant-` |
| OpenAI | `sk-proj-`, `sk-svcacct-`, `sk-admin-`, 레거시 `sk-` 키 |
| LangSmith | `lsv2_pt_`, `lsv2_sk_`, `ls__` |
| GitHub | `ghp_`, `gho_`, `ghu_`, `ghs_`, `ghr_`, `github_pat_` |
| GitLab | `glpat-` |
| AWS | `AKIA`, `ASIA`, `ABIA`, `ACCA` 또는 `A3T` 접두사가 붙은 액세스 키 ID |
| Google | `AIza` API 키와 `ya29.` OAuth 액세스 토큰 |
| Slack | `xoxb-`, `xoxa-`, `xoxp-`, `xoxr-`, `xoxs-`, `xapp-`, `hooks.slack.com` 웹훅 URL |
| Stripe | `sk_live_`, `sk_test_`, `rk_live_`, `rk_test_` |
| npm | `npm_` |
| PyPI | `pypi-AgEIcHlwaS` 업로드 토큰 |
| SendGrid | `SG.` |
| JSON Web Token | `eyJ`로 시작하는 `header.payload.signature` 세 부분 |
| 개인 키 | RSA, EC, OpenSSH, DSA, PGP 키의 PEM 블록 |
| 이름이 있는 할당 | `API_KEY`, `SECRET`, `TOKEN`, `PASSWORD`, `PASSWD`, `PRIVATE_KEY`, `ACCESS_KEY`, `AUTH_TOKEN` 또는 `CLIENT_SECRET` 뒤에 `=`나 `:`와 6자 이상의 값이 오는 경우 |
| 자격 증명 헤더 | `Authorization`, `X-Api-Key`, `X-Auth-Token`, 그리고 단독 `Bearer <token>` |
| URL 자격 증명 | `scheme://user:password@host`의 비밀번호 |

이름 규칙에는 구성 요소 경계가 필요하므로 `TOKEN`은 `api_token`과 `mytoken`에는 일치하지만 `tokenizer`나 `tokens`에는 일치하지 않습니다. 헤더 규칙과 `Bearer` 규칙은 헤더 이름과 스킴 단어를 유지하고 뒤따르는 자격 증명만 가립니다.

### 프리셋에 직접 만든 규칙 추가하기

내부 키 형식처럼 프리셋이 모르는 자격 증명의 패턴을 추가하려면 `extra_rules`를 전달합니다. 추가 규칙은 내장 규칙 다음에 실행됩니다.

=== "Python"

    ```python
    import re

    from langsmith import Client
    from langsmith.anonymizer import create_secret_anonymizer

    anonymizer = create_secret_anonymizer(
        extra_rules=[
            {"pattern": re.compile(r"ACME-[A-Z0-9]{16}"), "replace": "[REDACTED_ACME_KEY]"},
        ]
    )

    client = Client(anonymizer=anonymizer)
    ```

`replace` 값이 없는 규칙은 `[SECRET_DETECTED]`가 아니라 `[redacted]`로 대체됩니다. 트레이스에서 둘을 구분하고 싶으면 `replace`를 설정하세요.

### 프리셋의 한계

이 프리셋은 빈틈없는 탐지보다 정밀도를 우선하므로, 다음과 같은 결과를 고려해 계획해야 합니다.

- **인식되지 않는 형식은 LangSmith에 전달됩니다**: 주변 컨텍스트가 없는 무작위 고엔트로피 문자열을 포함해, 어떤 규칙과도 일치하지 않는 자격 증명은 그대로 업로드됩니다.
- **네 개 필드만 가려집니다**: 익명화기는 `inputs`, `outputs`, `error`, `extra.metadata`를 처리합니다. 실행 이름, 태그, 첨부 파일은 수정되지 않고 업로드됩니다.
- **가림은 접근 제어가 아닙니다**: 가려진 트레이스에도 이를 만든 프롬프트, 파일 내용, 도구 결과가 여전히 들어 있습니다. 에이전트 환경을 읽을 수 있는 사람을 제한하세요. 내용을 정제하는 대신 생략하려면 [트레이스에 민감한 데이터가 기록되지 않게 하기](mask-inputs-outputs.md)를 참고하세요.

## 사용자 지정 패턴 작성하기

!!! info

    `create_anonymizer` / `createAnonymizer` 함수에는 다음이 필요합니다.

    - Python SDK: 0.1.81 이상
    - TypeScript SDK: 0.1.33 이상

프리셋이 맞지 않을 때 `create_anonymizer`는 정규식 패턴과 대체 문자열의 리스트를 받아 그것만 적용합니다. 만들어진 익명화기를 [Client](https://reference.langchain.com/python/langsmith/client/Client) 생성자에 전달하면 모든 실행의 입력과 출력이 LangSmith에 도달하기 전에 자동으로 적용됩니다.

다음 예제는 OpenAI API 키, 일반 bearer 토큰, `sk-` 접두사 키를 포함한 일반적인 비밀 값 형식을 가립니다.

=== "Python"

    ```python
    from langsmith.anonymizer import create_anonymizer
    from langsmith import Client, traceable

    # Redact common secret patterns
    anonymizer = create_anonymizer([
        # OpenAI-style keys: sk-... or sk-proj-...
        {"pattern": r"sk-[A-Za-z0-9\-_]{20,}", "replace": "<REDACTED_API_KEY>"},
        # Generic bearer tokens
        {"pattern": r"Bearer\s+[A-Za-z0-9\-_\.]{20,}", "replace": "Bearer <REDACTED_TOKEN>"},
        # Anthropic keys
        {"pattern": r"sk-ant-[A-Za-z0-9\-_]{20,}", "replace": "<REDACTED_API_KEY>"},
        # Generic high-entropy strings that look like secrets (40+ hex chars)
        {"pattern": r"\b[0-9a-fA-F]{40,}\b", "replace": "<REDACTED_TOKEN>"},
    ])

    client = Client(anonymizer=anonymizer)

    @traceable(client=client)
    def call_external_api(api_key: str, prompt: str) -> str:
        # The api_key value will be redacted in the trace
        return f"Response to: {prompt}"

    call_external_api(
        api_key="sk-proj-AbCdEfGhIjKlMnOpQrStUvWxYz1234567890",
        prompt="What is LangSmith?",
    )
    ```

익명화기는 입력과 출력을 JSON으로 직렬화하고 각 정규식 패턴을 적용한 다음, 결과를 역직렬화해 LangSmith로 보냅니다. 기본적으로 최대 10단계의 중첩까지 순회합니다. 이를 바꾸려면 `max_depth` 매개변수를 전달하세요.

```python
anonymizer = create_anonymizer(
    [{"pattern": r"sk-[A-Za-z0-9\-_]{20,}", "replace": "<REDACTED_API_KEY>"}],
    max_depth=5,
)
```

## 사용자 지정 함수 사용하기

가림 로직이 더 복잡하면 패턴 리스트 대신 함수를 전달하세요. 이 함수는 문자열을 받아 가려진 문자열을 반환합니다.

=== "Python"

    ```python
    import re
    from langsmith.anonymizer import create_anonymizer
    from langsmith import Client

    # Example: redact any value that follows a known key name in JSON-like payloads
    SECRET_KEYS = {"api_key", "apiKey", "token", "secret", "password", "credential"}

    def redact_secret_values(text: str) -> str:
        for key in SECRET_KEYS:
            # Match patterns like: "api_key": "some-value"
            pattern = rf'("{key}"\s*:\s*)"[^"]*"'
            text = re.sub(pattern, r'\1"<REDACTED>"', text)
        return text

    anonymizer = create_anonymizer(redact_secret_values)
    client = Client(anonymizer=anonymizer)
    ```

## LANGSMITH_HIDE_INPUTS와 결합하기

모든 입력을 완전히 숨겨야 하는 경우(예: 데이터를 보존하지 않는 규정 준수)에는 대신 `LANGSMITH_HIDE_INPUTS=true`를 사용하세요. `LANGSMITH_HIDE_INPUTS`나 `LANGSMITH_HIDE_OUTPUTS`가 `true`로 설정되면 익명화기를 건너뜁니다.

모든 입력과 출력 숨기기, 메타데이터 숨기기, 함수 수준 처리기, 서드파티 PII 라이브러리 등 더 많은 옵션은 [트레이스에 민감한 데이터가 기록되지 않게 하기](mask-inputs-outputs.md)를 참고하세요.
