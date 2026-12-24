<!-- 원문: https://docs.langchain.com/langsmith/agent-access-tokens | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 에이전트 액세스 토큰 검증하기

LangSmith 에이전트 액세스 토큰의 서명과 클레임을 검사하고, 앱 전용 토큰과 위임 토큰을 구별합니다.

에이전트 액세스 토큰은 LangSmith에서 실행되는 에이전트에 LangSmith가 발급하는 수명이 짧은 JSON Web Token(JWT)입니다. 모든 토큰은 에이전트를 나타내며, 위임 토큰은 에이전트가 대신해 동작하는 사용자도 나타냅니다. 토큰은 LangSmith가 발급한 뒤 최대 5분 후에 만료됩니다.

!!! note

    LangSmith는 아직 위임 토큰을 발급하지 않습니다. 발급이 시작되기 전까지 모든 토큰은 [앱 전용](#tell-app-only-and-delegated-tokens-apart)입니다. 위임 토큰이 시작되어도 검사가 계속 동작하도록 지금부터 두 형태를 모두 허용하세요.

에이전트 액세스 토큰을 검사하거나 [감사 로그 이벤트](audit-logs-siem.md#find-agent-access-token-requests)에서 클레임을 읽을 때 이 페이지를 사용하세요.

## 서명 키 가져오기

LangSmith는 `<LANGSMITH_ENDPOINT>/v1/agent-auth/.well-known/openid-configuration`에 디스커버리 문서를 게시합니다. `<LANGSMITH_ENDPOINT>`를 해당 [리전](cloud-regions.md#region-urls)의 API URL로 바꾸세요. 이 문서는 GCP US, EU, APAC 리전에서 사용할 수 있습니다.

문서에서 두 값을 읽으세요.

- `issuer`: 모든 토큰의 `iss` 값.
- `jwks_uri`: JSON Web Key Set(JWKS) 형식의 공개 서명 키 URL.

키 집합의 사본을 보관하세요. 토큰에 사본에 없는 키 ID(`kid`)가 있으면 키 집합을 다시 가져오세요.

## 각 토큰 검사하기

모든 검사를 통과한 토큰만 허용하세요.

1. 헤더 `alg`가 `RS256`이고 헤더 `typ`가 `at+jwt`입니다.
2. 헤더에 `jku`, `jwk`, `x5u` 매개변수가 없습니다. 키는 `kid`를 기준으로 보관 중인 키 집합 사본에서 가져옵니다.
3. 서명이 해당 키에 대해 유효합니다.
4. `iss`가 디스커버리 문서의 `issuer`와 같습니다.
5. `aud`에 정확히 하나의 값이 있고, 그 값이 해당 서비스의 대상(audience)입니다.
6. `iat`와 `exp`가 있습니다. `exp`는 미래이며 `iat`로부터 최대 5분 뒤입니다. `iat`는 미래가 아니며, 토큰에 `nbf`가 있으면 이 값도 미래가 아닙니다. 시계 오차는 최대 1분까지 허용합니다.
7. `jti`와 `ls_proof`가 있습니다.
8. `ls_ver`가 `"1"`입니다.
9. 클레임이 [앱 전용 토큰과 위임 토큰 구별하기](#tell-app-only-and-delegated-tokens-apart)의 두 형태 중 하나와 일치합니다.
10. [파싱한 값 비교하기](#compare-parsed-values)에 설명된 대로 토큰의 ID가 서로 일치합니다.

LangSmith는 AWS, Azure, Google Cloud용 에이전트 토큰 같은 다른 토큰에도 같은 키로 서명합니다. 그러한 토큰의 `typ` 값은 절대 `at+jwt`가 아니므로 `typ` 검사에서 거부됩니다.

## 앱 전용 토큰과 위임 토큰 구별하기

`client_id`는 항상 [에이전트 환경](agent-environments.md)을 `agent:<agent_uuid>:env:<environment>` 형식으로 나타내며, 환경은 소문자입니다. 다른 신원 클레임은 `ls_mode`가 나타내는 토큰의 형태에 따라 달라집니다.

| 클레임 | 앱 전용 토큰 | 위임 토큰 |
| --- | --- | --- |
| `ls_mode` | `fixed_agent_identity` | `delegated` |
| `sub` | `client_id`와 같음 | `user:<ls_user_id>` |
| `act` | 없음 | `sub`가 `client_id`와 같은 객체 |
| `ls_user_id` | 선택 사항. 실행이 속한 사용자. | 필수. 에이전트가 대신해 동작하는 사용자. |
| `ls_user_proof` | 없음 | 필수. LangSmith가 사용자를 확인한 방법. |

`ls_mode`가 다른 값이거나 클레임이 해당 열과 일치하지 않는 토큰은 거부하세요.

토큰을 읽을 때는 다음을 따르세요.

- **에이전트**: 에이전트는 `client_id`에서, 워크스페이스는 `ls_workspace_id`에서 읽으세요. 위임 토큰에서는 사용자가 들어 있는 `sub`에서 에이전트를 읽지 마세요.
- **사용자**: `ls_mode`가 `delegated`이고 `act`가 있는 위임 토큰에서만 에이전트가 사용자를 대신해 동작하는 것으로 취급하세요. 사용자는 `sub`에서 `user:` 뒤의 ID이며, `ls_user_id`와 일치합니다.
- **앱 전용 토큰의 사용자**: `ls_user_id`는 실행이 속한 사용자를 나타냅니다. 이 토큰에는 `ls_user_proof`가 없으므로 이 사용자가 에이전트에게 자신을 대신해 동작하도록 허용했음을 증명하지 않습니다.

AWS, Azure, Google Cloud용 에이전트 토큰은 절대 사용자를 대신해 동작하지 않습니다. `sub`가 항상 에이전트 환경을 나타내므로 `sub`를 기준으로 하는 신뢰 정책은 계속 동작합니다.

## 파싱한 값 비교하기

LangSmith와 같은 방식으로 ID를 비교하세요. UUID 클레임을 파싱한 다음, 파싱한 값으로 예상 텍스트를 만듭니다.

- **사용자**: `ls_user_id`를 UUID로 파싱합니다. 위임 토큰에서 `sub`는 `user:` 뒤에 그 UUID를 하이픈이 있는 소문자인 표준 형식으로 붙인 값과 같습니다.
- **에이전트**: `ls_agent_uuid`를 UUID로 파싱합니다. `client_id`는 `agent:<uuid>:env:<env>`와 같으며, UUID는 표준 형식이고 `ls_env` 값은 소문자입니다.
