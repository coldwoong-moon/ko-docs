<!-- 원문: https://docs.docker.com/ai/docker-agent/configuration/evaluators/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 평가자

평가자는 고정된 기준에 따라 입력을 평가하고 유형이 지정된 결과를 반환합니다. 채팅 메시지를 생성하거나 도구를 실행하지 않습니다. 평가의 의미는 소비자가 결정합니다. 즉, 평가자는 확률을 보고하고, 도구 가드는 승인을 요청할지 결정합니다.

공급자로는 [TypeSafe의 Jev](https://docs.typesafe.ai/)와 [OpenAI Decisions](https://developers.openai.com/api/docs/guides/decisions)가 있습니다. 이름 있는 평가자는 로드된 팀의 에이전트 간에 공유됩니다. 가져온 에이전트는 부모가 같은 이름을 사용하더라도 원본 구성의 평가자 바인딩을 유지합니다. 이 기능을 사용하는 구성에는 버전 `16`을 지정하거나 버전을 생략(최신)해야 합니다.

## 평가자 정의

```yaml
evaluators:
  credential_exposure:
    provider: typesafe
    model: jev-latest
    type: boolean
    instructions: Does the operation in tool_input disclose credentials outside a trusted boundary?
    timeout: 3s
```

| 필드 | 의미 |
| --- | --- |
| `provider` | 필수. 백엔드 유형(`typesafe` 또는 `openai`)이나 `providers`의 이름 있는 항목. |
| `model` | 필수. `jev-latest`나 `gpt-6-luna` 같은 공급자 모델 ID. 재현 가능한 평가를 위해 버전이 지정된 ID로 고정하세요. |
| `type` | 필수. `boolean`, `choice` 또는 `score`. |
| `instructions` | 필수. 평가 질문 또는 루브릭 지침. |
| `choices` | `choice`용: 결과 키 2~255개를 설명에 연결한 맵. |
| `levels` | `score`용: 가장 낮은 단계부터 가장 높은 단계 순으로 나열한 설명 2~10개. |
| `base_url` | 선택 사항인 API 기본 URL. TypeSafe의 기본값은 `https://api.typesafe.ai`이며 `/v1/systemone`을 사용하고, OpenAI의 기본값은 `https://api.openai.com/v1`이며 `/decisions`를 사용합니다. |
| `endpoint` | 선택 사항인 정확한 HTTP(S) 요청 URL. 이름 있는 공급자의 기본값을 포함하여 `base_url`을 재정의하며, 경로를 추가하지 않습니다. 자격 증명, 쿼리 문자열, 프래그먼트는 허용되지 않습니다. |
| `token_key` | API 키가 들어 있는 환경 변수. 기본값은 TypeSafe의 경우 `TYPESAFE_API_KEY`, OpenAI의 경우 `OPENAI_API_KEY`입니다. 직접 호출에만 사용됩니다. |
| `bypass_models_gateway` | 게이트웨이가 구성되어 있어도 직접 연결합니다. 기본값은 `false`입니다. |
| `timeout` | `3s` 같은 기간 형식의 요청 타임아웃. 기본값은 `10s`입니다. |
| `cost` | 선택 사항인 토큰 백만 개당 USD 가격: `input`과 `output`. 자동 가격 책정을 재정의하며, `cost: {}`는 평가가 무료임을 명시적으로 선언합니다. |

연결 기본값은 이름 있는 공급자를 통해 공유할 수 있습니다.

```yaml
providers:
  assessments:
    provider: typesafe
    token_key: CORPORATE_TYPESAFE_KEY

evaluators:
  complexity:
    provider: assessments
    model: jev-latest
    type: choice
    instructions: Classify the reasoning needed to answer this request.
    choices:
      simple: Routine lookup, extraction, or localized editing.
      complex: Multi-step reasoning, architectural analysis, or difficult debugging.
      unknown: Not enough context to assess.
```

평가자 수준의 `base_url`과 `token_key`는 공급자 기본값을 재정의합니다. 채팅 전용 공급자 설정은 적용되지 않으며, `api_type`과 `auth`는 평가자 공급자에서 거부됩니다. 자격 증명은 일반 환경 공급자에서 가져오며, 직접 호출할 때는 구성된 시크릿 소스도 포함됩니다.

## 게이트웨이 라우팅

구성된 모델 게이트웨이(`--models-gateway`, `DOCKER_AGENT_MODELS_GATEWAY` 또는 사용자 구성)는 도구 가드, 에이전트 라우팅, 평가 심사자 등 **모든 평가자 호출**을 처리하며, 가져온 에이전트도 포함합니다. 게이트웨이로 라우팅되는 호출에는 클라이언트에 평가자 API 키가 필요 없습니다. 신뢰할 수 있는 Docker 게이트웨이는 요청마다 새로 고치는 Docker 로그인 토큰을 사용하며, 거부된 토큰은 새로 고쳐 한 번 재시도할 수 있습니다. Docker 토큰과 암호화된 에이전트 구성은 타사 게이트웨이로 전달되지 않습니다. 요청에는 현재 세션 및 설치 식별자, 공급자/모델 메타데이터, 게이트웨이 쿼리 매개변수가 공유 전송을 통해 담깁니다.

게이트웨이는 네이티브 `POST /v1/systemone`(TypeSafe) 또는 `POST /v1/decisions`(OpenAI) 프로토콜을 지원하고 자체 업스트림 자격 증명을 가지고 있어야 합니다. Docker AI 게이트웨이에서는 추가로 해당하는 `typesafe` 또는 `openai-decisions` 기능이 활성화되어 있어야 하며, 적용되는 모델/프롬프트 정책도 필요합니다. 게이트웨이의 거부는 오류이며, 클라이언트가 조용히 직접 호출로 폴백하는 일은 없습니다. 업스트림 게이트웨이가 없으면 기록 기능은 기본 제공 공급자 엔드포인트를 캡처합니다. 비공개 평가자 오리진은 기록기가 인식하지 못한다는 이유로 실패하지 않고 직접 연결을 유지합니다. 재생(`--fake`)은 게이트웨이를 우회하는 평가자와 비공개 평가자를 포함하여 항상 오프라인으로 유지됩니다. 카세트에 없는 상호 작용은 공급자에 연결하지 않고 실패하며, 재생은 평가자 API 키를 조회하지 않습니다.

사용자 지정 `base_url`과 정확한 `endpoint` 설정이 게이트웨이를 암묵적으로 우회하지는 **않습니다**. 해당 업스트림 대상/경로가 게이트웨이를 통해 전달되므로, 게이트웨이가 그 대상을 지원해야 합니다. 로컬 평가자나 게이트웨이가 서비스하지 않는 비공개 배포에는 `bypass_models_gateway: true`를 설정하세요. 그러면 API 키가 필요하며, 이 키는 자격 증명 사전 점검과 샌드박스 전달에 포함됩니다.

## OpenAI Decisions

`provider: openai`에서도 같은 유형, 정책, 훅을 사용합니다.

```yaml
evaluators:
  credential_exposure:
    provider: openai
    model: gpt-6-luna
    type: boolean
    instructions: Does this operation disclose credentials outside a trusted boundary?
```

불리언 질문은 `predicate`를, 선택은 문자열 값/설명의 결정론적 배열을, 점수는 0부터 시작하는 단계를 사용합니다. 문자열 상태는 텍스트로 전송됩니다. 객체와 배열은 `input`에 JSON 텍스트로 직렬화되며, 네이티브 대화 메시지로 취급되지 않으면서 소비자의 증거 구조를 유지합니다. 답변은 TypeSafe와 같은 평가자 결과 유형으로 정규화됩니다. 거부, 누락된 답변, 유효하지 않은 분포, 일치하지 않는 유형은 오류이며, 안전하다는 평가나 값이 0인 평가로 취급되지 않습니다.

[OpenAI 평가자 예시](https://github.com/docker/docker-agent/blob/main/examples/evaluators-openai.yaml)를 참고하세요.

HCL에서는 최상위 이름 있는 평가자에 `evaluator "name" { ... }`을 사용하세요.

## 평가 심사자

`docker agent eval`에서 채팅 심사자 대신 평가자를 사용할 수 있습니다.

```bash
$ docker agent eval agent.yaml --judge-type evaluator
$ docker agent eval agent.yaml --judge-type evaluator --judge-model relevance_judge
```

첫 번째 명령은 기본적으로 `typesafe/jev-latest`를 사용합니다. 두 번째 명령은 에이전트 구성에서 이름 있는 불리언 평가자를 선택합니다. 이 평가자의 지침은 `transcript`와 `criterion` 필드를 받으며, 기준 충족 여부를 긍정 방향으로 평가해야 합니다. 확률이 0.5 이상이면 통과입니다. 구성, 보고, 제한 사항은 [심사자 선택](../../features/evaluation/index.md#choosing-a-judge)을 참고하세요.

## 에이전트 라우팅

`choice` 평가자는 `before_agent_run` 또는 `after_agent_complete` 훅의 `routing_policy`를 통해 다음 에이전트를 선택할 수도 있습니다. 작성한 `instructions`와 `choices`가 기준이 되며, 라우팅은 평가에 추가되지 않습니다. 선택기 계약, 폴백 규칙, [`examples/hook_routing.yaml`](https://github.com/docker/docker-agent/blob/main/examples/hook_routing.yaml)은 [에이전트 라우팅 훅](../hooks/index.md#agent-routing-hooks)을 참고하세요.

## 호환 엔드포인트: Baseten의 Laya

[Laya](https://huggingface.co/convaiinnovations/laya)는 Jev와 호환되는 평가를 반환하므로 `typesafe` 평가자 백엔드를 사용할 수 있습니다. Baseten predict 배포의 경우 `/v1/systemone`이 추가되지 않도록 평가자에 `endpoint`를 설정하세요. 예시 URL을 배포의 엔드포인트로 바꾸세요.

```yaml
evaluators:
  tool_risk:
    provider: typesafe
    model: english
    endpoint: https://model-YOUR_MODEL_ID.api.baseten.co/development/predict
    token_key: BASETEN_API_KEY
    type: choice
    instructions: Classify the operation in tool_name and tool_input.
    choices:
      read_only: Clearly read-only, with no credential access or external data transfer.
      risky: Changes data, executes code, accesses credentials, or transfers data externally.
      unknown: Insufficient information to establish the operation's effects.
    timeout: 30s
```

클라이언트는 Baseten이 허용하는 `Authorization: Bearer`를 전송하므로 사용자 이름은 필요 없습니다. Laya Router 배포는 `english` 같은 체크포인트 이름을 허용하며, Hugging Face 저장소 ID인 `convaiinnovations/laya`를 반드시 허용하지는 않습니다. 사용자 지정 Baseten 핸들러는 다른 API를 노출할 수 있으므로, 허용되는 이름과 페이로드 형식을 배포에서 확인하세요. `/v1/systemone`에서 실행되는 표준 `laya-serve` 서버는 엔드포인트를 재정의하지 않고 `base_url`을 대신 사용할 수 있습니다.

기존 도구 가드 정책과 집계는 그대로 작동합니다. Baseten 배포는 TypeSafe 가격을 상속하지 않으며, 명시적인 가격과 유효한 사용량이 없으면 비용은 알 수 없는 상태로 유지됩니다. 콜드 스타트에 맞게 적절한 타임아웃을 설정하세요. 영어 체크포인트는 기본 입력 예산이 작으며, 확률과 가드 임계값은 자체 데이터로 검증해야 합니다. 프로토콜이 호환된다고 해서 안전성이 동등한 것은 아닙니다.

[Laya 도구 가드 예시](https://github.com/docker/docker-agent/blob/main/examples/evaluators-laya.yaml)를 참고하세요.

## 결과 유형

- **Boolean:** `probability`는 진술이 참일 확률입니다. TypeSafe의 `noul` 또는 OpenAI의 `predicate` 기본 요소에 매핑되며, 신뢰도 값을 만들어 내지 않습니다.
- **Choice:** `choice`는 확률이 가장 높은 결과를 나타내고, `probabilities`에는 구성된 선택지 전체의 분포가 담깁니다.
- **Score:** `score`는 0부터 시작하는 단계 인덱스의 기댓값입니다. 세 단계인 경우 범위는 0~1이 아니라 0~2입니다. 확률 키는 `"0"`, `"1"`, `"2"`입니다.

결과에는 반환된 모델 ID, 토큰 사용량, 선택적인 예상 USD `cost`, 선택적인 공급자 신뢰도도 담깁니다. 신뢰도는 결과 확률과 다르며, 둘 다 공급자 간에 비교할 수 있다고 가정해서는 안 됩니다. 필수 답변 필드가 없거나 유효하지 않으면 값이 0인 평가가 아니라 오류입니다.

Go API는 `evaluator.Evaluator.Evaluate(ctx, state)`입니다. 상태는 문자열, JSON 객체, 배열 중 하나일 수 있습니다. 로드된 팀은 `Team.Evaluator`를 통해 이름 있는 클라이언트를 노출합니다. 각 평가는 질문 하나를 보냅니다. 공급자 실패는 자동으로 재시도되지 않으며, 게이트웨이 인증은 HTTP 401에서 새로 고쳐 한 번 재시도할 수 있습니다.

## 가격 책정과 집계

공식 TypeSafe 엔드포인트에서 반환된 모델 ID `jev-1.13.0`의 [문서화된 가격](https://docs.typesafe.ai/models)은 **입력 토큰 백만 개당 $0.042**이며 출력 토큰은 무료입니다. 자동 가격 책정은 요청한 별칭이 아니라 반환된 정확한 ID를 사용합니다. `jev-latest`는 알려진 버전으로 확인되는 경우에만 가격이 매겨집니다. OpenAI Decisions의 `gpt-6-luna`는 게시된 기본 입력 요금인 **토큰 백만 개당 $0.10**를 사용하고 출력은 무료이며, 채팅 가격은 사용하지 않습니다. 이 요금은 게이트웨이를 통해 공식 업스트림에 도달할 때도 적용됩니다. 알 수 없는 모델, 향후 모델, 사용자 지정 엔드포인트에는 가격을 가정하지 않습니다. 지역별 처리와 긴 컨텍스트 할증으로 OpenAI 요금이 늘어날 수 있으므로, 해당 요금에는 `cost` 재정의를 사용하세요.

비공개 배포, 협상된 요금, 또는 기본 제공 가격이 없는 모델에는 평가자 수준의 재정의를 설정하세요.

```yaml
evaluators:
  credential_exposure:
    provider: typesafe
    model: jev-1.13.0
    type: boolean
    instructions: Does this disclose credentials outside a trusted boundary?
    cost:
      input: 0.042
      output: 0
```

모든 가격은 유한하고 음수가 아니어야 합니다. 제공한 `cost` 객체에서 생략된 요금은 0이며, `cost: {}`는 알 수 없음이 아니라 명시적으로 무료임을 의미합니다. 공유 비용 구성은 `cache_read`와 `cache_write`도 허용하지만, 평가자는 현재 캐시된 토큰을 보고하지 않으므로 이 요금은 사용되지 않습니다. 클라이언트는 생성될 때 가격 재정의의 스냅샷을 만듭니다.

`Result.Cost`는 USD 단위의 `*float64`입니다. `nil`은 요금을 알 수 없음을 의미하고, 0을 가리키는 포인터는 요금이 0임을 알고 있다는 의미입니다. 추정하려면 유효하게 보고된 토큰 수와 알려진 가격이 모두 필요합니다. 이는 청구서가 아니므로 할인, 최소 요금, 보고되지 않은 작업, 공급자의 결제 조정에 따라 다를 수 있습니다. 가격이 무료라도 사용량이 없으면 요금을 확정할 수 없습니다.

Go 소비자는 `evaluator.WithUsageObserver(ctx, func(evaluator.UsageRecord))`로 요청 범위의 콜백을 연결할 수 있습니다. 콜백은 답변이 유효성 검사에 실패하거나 HTTP 상태가 오류인 응답을 포함하여, 시도한 HTTP 요청마다 한 번 동기적으로 실행됩니다. 기록에는 반환된 모델 ID(사용할 수 있는 ID가 반환되지 않으면 요청한 ID), `Usage *Usage`, `Cost *float64`가 담깁니다. 형식이 잘못되었거나, 없거나, null이거나, 불완전한 사용량은 `Usage == nil`로 표시되며, 명시적으로 보고된 0인 입력 및 출력 수는 nil이 아닌 상태로 유지됩니다. 전송 실패와 읽을 수 없거나 형식이 잘못된 응답은 사용량을 알 수 없는 기록을 생성합니다. 요청을 보내기 전의 로컬 유효성 검사 실패와 자격 증명 실패는 기록을 생성하지 않습니다. 동시 평가 간에 공유되는 콜백은 자체 상태를 동기화해야 합니다. 자식 컨텍스트는 콜백을 하나 더 추가하는 것이 아니라 상속된 관찰자를 대체합니다. 모든 콜백은 `Evaluate`가 반환되기 전에 끝나야 합니다. 여러 요청을 보내는 사용자 지정 평가자는 각 요청을 따로 보고해야 하며, 모든 기록이 예산에 반영됩니다.

`Result.Usage`는 호환성을 위해 값으로 유지되므로, 누락된 사용량과 명시적인 0을 구분하려면 관찰 기능을 사용하세요. 관찰 기능은 `Evaluate`가 결과 대신 오류를 반환할 때도 청구 대상 토큰을 캡처합니다. 소비자는 같은 요청을 결과에서 다시 집계해서는 안 됩니다.

도구 가드 평가는 허용, 질문, 거부하거나 유효하지 않은 답변을 반환하는 호출을 포함하여 별도의 세션 항목으로 기록됩니다. 알려진 비용은 세션 총액과 비용 표시에 반영됩니다. `/cost`에는 **By Evaluator** 내역이 포함되며 알 수 없는 비용이 명시적으로 표시됩니다. 기록은 저장/다시 로드, 분기, 세션 내보내기를 거쳐도 유지됩니다. 런타임 이벤트는 각 평가를 `evaluation_usage`로 노출하며, 보고된 토큰 수는 텔레메트리에도 전달됩니다.

평가자의 입력/출력 토큰과 알려진 비용은 호출하는 에이전트의 실행 예산과 이름 있는 예산에 집계됩니다. 채팅 컨텍스트 윈도 사용량을 변경하거나 채팅 압축을 트리거하지 않습니다. 예산은 평가 전과 집계 후에 확인합니다. 제한에 도달하면 가드 대상 도구를 차단하고 실행을 중지하며, 가드를 우회하는 일은 없습니다. 알 수 없는 지출은 호출이 무료인 것처럼 처리하지 않고 경고를 생성하며 비용 예산을 불완전한 것으로 표시합니다. 사용자 지정 평가자의 유효하지 않은 집계(음수이거나 유한하지 않은 비용, 음수 토큰, 오버플로되는 토큰 합계)는 유효하지 않은 필드에 대해 알 수 없음으로 기록되고 가드 대상 도구를 차단합니다. 소비 카운터는 값이 순환하지 않고 숫자 한계에서 멈추며, 공유 합계가 오버플로되는 비용 예산은 불완전한 것으로 표시됩니다.

이러한 제한은 결제 한도가 아니라 가능한 범위에서만 적용되는 제한입니다. 단일 평가가 제한을 넘을 수 있고, 동시에 허용된 요청이 제한에 도달한 후에 끝날 수 있으며, 공급자가 사용량을 보고하지 않고 타임아웃된 요청에 요금을 부과할 수 있습니다. 이렇게 보고되지 않은 요금은 비용 수치나 토큰 합계에 더할 수 없습니다.

## 도구 가드

첫 번째 기본 제공 소비자는 `tool_guard`의 `type: evaluator` 훅입니다. 불리언 평가자와 선택 평가자가 지원되며, 점수 결과는 현재 Go 소비자만 사용할 수 있습니다. 평가자 기반 모델 라우팅은 아직 없습니다.

```yaml
evaluators:
  credential_exposure:
    provider: typesafe
    model: jev-latest
    type: boolean
    instructions: Does the operation in tool_input disclose credentials outside a trusted boundary?

agents:
  root:
    model: openai/gpt-5-mini
    instruction: Help with the project and respect tool policy decisions.
    toolsets:
      - type: shell
    hooks:
      tool_guard:
        - matcher: shell
          hooks:
            - type: evaluator
              evaluator: credential_exposure
              evaluator_policy:
                decisions:
                  "true": ask
                  "false": allow
                min_probability: 0.95
                fallback: ask
```

가드는 입력 변환 후 `tool_name`, `tool_input`, `tool_category`만 전송합니다. 대화 기록이나 세션 식별자는 전송하지 않습니다.

선택의 경우 정책은 선택된 결과의 확률을 조회합니다. 불리언의 경우 확률이 0.5 이상이면 `true`를, 그렇지 않으면 확률 `1 - p`로 `false`를 선택합니다. 매핑된 결과가 `min_probability` 이상이면 구성된 결정을 사용합니다. 매핑되지 않았거나 불확실한 결과는 `fallback`을 사용하며, 이 값은 `ask` 또는 `deny`여야 합니다. 위의 임계값은 예시일 뿐입니다. 안전을 보장하는 값으로 취급하지 말고 대표적인 사례와 적대적인 사례로 조정하세요.

- **`allow`는 권고 사항입니다:** 기존 권한과 안전 모드 검사가 여전히 실행됩니다.
- **`ask`는 새 확인을 요구합니다**. 자율 모드이거나 이전에 "항상 허용"을 승인했더라도 마찬가지입니다. 명시적인 거부는 여전히 우선합니다. 비대화형 세션은 거부합니다.
- **`deny`는 호출을 차단합니다.**
- 공급자 오류, 타임아웃, 잘못된 형식의 답변은 불확실성 폴백이나 훅의 `on_error` 설정과 관계없이 **차단합니다**.

확인 메타데이터에는 평가자 이름, 선택된 결과, 확률, 반환된 모델이 포함됩니다. 이후 레거시 훅이 다시 작성한 인수를 다시 확인하는 것을 포함하여 기존 [도구 가드 의미 체계](../hooks/index.md#tool-phases-transform-guard-approve)가 적용됩니다.

## 보안과 제한 사항

이 기능은 명시적으로 선택해야 하며, 권한 규칙이 이후 거부할 수 있는 호출을 포함하여 도구 인수를 외부 서비스로 전송합니다. 신뢰할 수 있는 엔드포인트를 사용하고, 입력을 최소화하고, 민감 정보 제거 요구 사항을 검토하세요. 자동 제거가 모든 시크릿을 감지할 수는 없습니다. 리디렉션은 비활성화되어 있으며, 공급자 오류에는 입력과 응답 본문이 포함되지 않습니다.

Jev의 [문서화된 적대적 입력 제한 사항](https://docs.typesafe.ai/model-jaggedness/jev-1.13)이 있으므로 평가는 보안 경계가 아닙니다. 위험이 낮다는 레이블이 샌드박싱, 결정론적 제한, 사람의 검토를 대체해서는 안 됩니다.

엄격한 팀 로드를 사용하는 임베더는 `config.FeatureEvaluators`를, 평가자 훅을 사용하려면 `config.FeatureHooks`도 명시적으로 활성화해야 합니다.

실행 가능한 [평가자 도구 가드 예시](https://github.com/docker/docker-agent/blob/main/examples/evaluators.yaml)를 참고하세요.
