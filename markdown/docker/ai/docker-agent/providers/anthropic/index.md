<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/anthropic/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Anthropic

_Docker Agent에서 Claude Sonnet 5, Claude Opus 5 및 기타 Anthropic 모델을 사용합니다._

## 설정

```bash
# Set your API key
export ANTHROPIC_API_KEY="sk-ant-..."
```

`auth` 블록이 구성되지 않은 경우, `token_key`를 설정한 모델이나 [사용자 지정 제공자](../custom/index.md)는 `ANTHROPIC_API_KEY` 대신 해당 변수에서 키를 읽습니다.

### Workload Identity Federation(API 키 불필요)

수명이 긴 API 키 대신 자체 OIDC ID 제공자가 발급한 단기 토큰으로 인증합니다. Anthropic의 [Workload Identity Federation 가이드](https://platform.claude.com/docs/en/build-with-claude/workload-identity-federation)를 참고하여 Federation Rule을 프로비저닝한 다음, 타입이 지정된 `auth:` 블록으로 Docker Agent를 구성하세요.

```yaml
providers:
  anthropic-wif:
    provider: anthropic
    auth:
      type: workload_identity_federation
      workload_identity_federation:
        federation_rule_id: fdrl_REPLACE_ME
        organization_id: 00000000-0000-0000-0000-000000000000
        # Optional: only required for target_type=SERVICE_ACCOUNT rules.
        service_account_id: svac_REPLACE_ME
        identity_token:
          # Pick exactly one of: file, env, command, url
          file: /var/run/secrets/anthropic.com/token

models:
  claude:
    provider: anthropic-wif
    model: claude-sonnet-5
```

`identity_token`은 상호 배타적인 네 가지 소스를 받습니다.

| 소스      | 사용 시기                                                                                                                |
| --------- | ------------------------------------------------------------------------------------------------------------------------ |
| `file`    | Kubernetes 프로젝션된 서비스 계정 토큰, SPIFFE/SPIRE 도우미, Vault 사이드카 등 디스크의 파일을 교체하는 모든 경우 |
| `env`     | 토큰이 이미 환경 변수로 내보내져 있는 경우                                                                 |
| `command` | 갱신할 때마다 CLI를 셸로 호출하는 경우(`gcloud auth print-identity-token`, `az account get-access-token`, ...)              |
| `url`     | HTTP(S) 엔드포인트에서 가져오는 경우(클라우드 메타데이터 서버, GitHub Actions OIDC 토큰 URL, ...)                              |

`url`의 경우 URL과 모든 헤더 값이 런타임 환경을 기준으로 한 `${env.VAR}` 확장을 지원합니다(레거시 `${VAR}` 형식도 허용됨). 따라서 YAML에 시크릿을 넣지 않고도 GitHub Actions OIDC 토큰 엔드포인트를 연결할 수 있습니다.

```yaml
identity_token:
  url: ${env.ACTIONS_ID_TOKEN_REQUEST_URL}&audience=https://api.anthropic.com
  headers:
    Authorization: bearer ${env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}
  response_field: value
```

`auth:`는 `--models-gateway`와 상호 배타적입니다. 토큰 갱신 실패는 일반 오류 경로를 통해 TUI에 명확한 `anthropic workload identity federation: failed to refresh identity token from <kind> source (federation_rule=fdrl_…): ...` 메시지로 표시됩니다.

네 가지 소스 모두에 대한 전체 안내는 [`examples/anthropic_wif.yaml`](https://github.com/docker/docker-agent/blob/main/examples/anthropic_wif.yaml)에 있습니다.

## 구성

### 인라인

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-5
```

### 이름이 지정된 모델

```yaml
models:
  claude:
    provider: anthropic
    model: claude-sonnet-5
    max_tokens: 64000
```

## 사용 가능한 모델

다음은 Claude API ID입니다. 플랫폼별 ID, 근거, 호환성 제한은 [Claude 접근 경로](#claude-access-paths)를 참고하세요.

| 모델 ID             | 설명                                                |
| ------------------- | --------------------------------------------------- |
| `claude-opus-5`     | 역량이 가장 높은 Opus 모델. 전체 effort 단계 지원(low–max) |
| `claude-opus-4-8`   | 이전 Opus 플래그십. 작업 예산 지원                  |
| `claude-sonnet-5`   | 가장 유능한 Sonnet. 확장된 사고 지원                |
| `claude-sonnet-4-6` | 이전 세대 Sonnet, 계속 지원됨                       |
| `claude-haiku-4-5`  | 빠르고 저렴하며 짧은 반복 루프에 적합               |

## Claude 접근 경로

공급업체 문서는 **2026-10-13**에 감사했으며, 통합 동작은 저장소 리비전 [`49e4ca6`](https://github.com/docker/docker-agent/tree/49e4ca657fd454e9d46ea258e8cf61c517df9aab)에서 확인했습니다. 프로토콜, 호스트, 자격 증명을 함께 선택하세요. Claude 모델 이름이 같다고 해서 두 엔드포인트를 서로 바꿔 쓸 수 있는 것은 아닙니다.

| 경로 | 클라이언트와 전송 프로토콜 | 호스트 | 인증 | 모델 식별자 |
| --- | --- | --- | --- | --- |
| Claude API | Anthropic Messages / Beta Messages | `api.anthropic.com` | API 키(`ANTHROPIC_API_KEY` 또는 `token_key`) 또는 워크로드 ID 페더레이션 | Claude API ID |
| 사용자 지정 Messages 호스트 | Anthropic 클라이언트, Messages 방언 | 사용자의 `base_url` | 직접 인증: `token_key`, 설정되지 않은 경우 `ANTHROPIC_API_KEY`. 구성된 워크로드 ID 페더레이션도 적용됨 | 호스트의 모델 ID |
| Models Gateway | 게이트웨이를 통한 Anthropic 클라이언트 | `--models-gateway` / `DOCKER_AGENT_MODELS_GATEWAY` | Docker 도메인 게이트웨이에는 Docker JWT. `auth:`는 제외됨 | 게이트웨이로 전달되는 구성된 제공자/모델 |
| 네이티브 Vertex Claude | `google` + `publisher: anthropic`. `:rawPredict` / `:streamRawPredict` | 프로젝트/위치의 Google 예측 엔드포인트 | ADC OAuth. Anthropic API 키가 아님 | URL의 모델. 본문의 `anthropic_version` |
| Bedrock 런타임 | `amazon-bedrock`. **`ConverseStream`** | 리전별 Bedrock 런타임 엔드포인트 | AWS SigV4 자격 증명 또는 Bedrock Bearer 토큰 | 정확한 AWS 모델 또는 추론 프로필 ID |
| OpenAI 호환 애그리게이터 | OpenAI 클라이언트, Claude용 Chat Completions | 별칭/사용자 지정 엔드포인트(예: OpenRouter, Vercel, Azure, OpenCode) | 호스트별 키 | 호스트의 카탈로그 ID. 반드시 Claude API ID인 것은 아님 |

이는 기존 어댑터 경로이며 완전한 Claude 5.x 호환성을 보장하지 않습니다. 모델별 요청 규칙, 서명된 기록, 사고, 폴백 호환성은 계획된 [핵심 작업(#4583)](https://github.com/docker/docker-agent/issues/4583)과 [폴백 작업(#4584)](https://github.com/docker/docker-agent/issues/4584)에서 다룰 주제로 남아 있습니다. 이 가이드는 해당 변경 사항이 구현되었다고 표시하지 않습니다.

- 내장 `opencode` 별칭은 OpenAI와 호환되며, [사용자 지정 OpenCode Messages 제공자](../opencode-zen/index.md#anthropic-compatible-messages-api)는 별도의 구성입니다. `azure` 별칭은 네이티브 Azure AI Foundry Claude가 아닙니다.
- 네이티브 **Mantle, InvokeModel, Bedrock Messages, Azure AI Foundry Claude, Claude Platform on AWS**는 이 통합에 연결되어 있지 않습니다. 호환되는 사용자 지정 엔드포인트가 있을 수 있지만 여기서는 테스트하지 않았습니다.
- [라우팅](../../configuration/routing/index.md), `first_available`, 게이트웨이, 계측은 기존 클라이언트를 조합하는 것이며 추가 전송 프로토콜이 아닙니다. 조합 제약은 [모델 구성](../../configuration/models/index.md)을 참고하세요.
- 사용자 지정 `base_url`은 [게이트웨이 우회](../../configuration/models/index.md#gateway-bypass)를 의미합니다. 자격 증명을 격리하지는 않습니다. 사용자 지정 호스트는 구성된 API 키(`token_key`가 설정되지 않았으면 기본값은 `ANTHROPIC_API_KEY`) 또는 페더레이션 자격 증명을 받습니다. 이러한 자격 증명을 맡길 만큼 신뢰하는 엔드포인트만 사용하세요.

[Anthropic 생성 코드](https://github.com/docker/docker-agent/blob/49e4ca657fd454e9d46ea258e8cf61c517df9aab/pkg/model/provider/anthropic/client.go), [Vertex 디스패치](https://github.com/docker/docker-agent/blob/49e4ca657fd454e9d46ea258e8cf61c517df9aab/pkg/model/provider/vertexai/modelgarden.go), [Bedrock 클라이언트](https://github.com/docker/docker-agent/blob/49e4ca657fd454e9d46ea258e8cf61c517df9aab/pkg/model/provider/bedrock/client.go), [별칭 정의](https://github.com/docker/docker-agent/blob/49e4ca657fd454e9d46ea258e8cf61c517df9aab/pkg/model/provider/aliases.go)가 이 표의 저장소 내 근거입니다.

### Claude 5.x 모델 가용성

**Documented**는 공식 공급업체 문서로 확인되었다는 뜻이며, 통합되었거나 계정에서 활성화되었거나 실제로 테스트되었다는 뜻이 아닙니다. **Limited announcement**는 Anthropic이 제한적인 Google 접근을 발표했지만 감사한 Google 디렉터리에 전용 모델 카드가 없다는 뜻입니다. **Unsupported**는 공급업체가 해당 엔드포인트에서 명시적으로 제외했다는 뜻입니다.

| 모델 | 정식 Claude API ID | Claude API | 네이티브 Vertex | Bedrock 런타임 / Converse |
| --- | --- | --- | --- | --- |
| Haiku 5.5 | `claude-haiku-5-5` | Documented | Documented | Documented |
| Opus 5 | `claude-opus-5` | Documented | Documented | Documented |
| Opus 5.5 | `claude-opus-5-5` | Documented | Documented | Documented |
| Sonnet 5 | `claude-sonnet-5` | Documented | Documented | Documented |
| Sonnet 5.5 | `claude-sonnet-5-5` | Documented | Documented | Documented |
| Fable 5 | `claude-fable-5` | Documented | Documented | Documented |
| Fable 5.1 | `claude-fable-5-1` | Documented | Documented | Documented |
| Mythos 5 | `claude-mythos-5` | Documented, 접근 제한 | Limited announcement | **Unsupported**(Mantle 전용) |
| Mythos 5.1 | `claude-mythos-5-1` | Documented, 접근 제한 | Limited announcement | Documented, 접근 제한(Mantle 아님) |

감사 결과 **확인된 네이티브 모델/플랫폼 조합 24개**(Claude API 9개 + Vertex 7개 + Bedrock 런타임 8개), **접근이 제한된 Mythos/Google 발표 2건**, **명시적으로 지원되지 않는 Mythos 5/Converse 조합 1개**가 확인되었습니다. 이는 26건이 구현되었거나 실제 테스트에 성공했다는 뜻이 아닙니다. 문서화된 모든 행은 여전히 사용자의 계정과 선택한 엔드포인트에 대한 모델 접근 권한이 필요합니다. Google 카드가 없다는 사실은 사용할 수 없다는 증거도, 사용할 자격이 있다는 증거도 아닙니다.

출처: [Claude 모델 개요](https://platform.claude.com/docs/en/models/overview), [Vertex의 Claude](https://platform.claude.com/docs/en/build-with-claude/claude-on-vertex-ai), [Google의 Claude 디렉터리](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/partner-models/claude), [Mythos 5](https://platform.claude.com/docs/en/models/mythos-5/overview), [Mythos 5.1](https://platform.claude.com/docs/en/models/mythos-5-1/overview), [AWS 엔드포인트 가용성](https://docs.aws.amazon.com/bedrock/latest/userguide/models-endpoint-availability.html).

[모델 ID와 버전](https://platform.claude.com/docs/en/about-claude/models/model-ids-and-versions)에 따르면 날짜가 없는 5.x ID는 **고정된 스냅샷이며, 계속 바뀌는 별칭이 아닙니다**. 모델 ID를 바꾸지 않고도 서빙 인프라가 변경될 수 있습니다. Vertex 문서의 ID는 위의 접미사 없는 Claude ID와 일치하며, 번들로 포함된 models.dev 스냅샷은 `@default` 카탈로그 키를 사용합니다. 카탈로그에 있다고 해서 엔드포인트가 지원된다는 뜻은 아니며, 그 접미사를 붙이라는 지시도 아닙니다.

### Bedrock 모델 및 프로필 ID

해당 AWS 모델 카드에 나온 정확한 ID를 사용하세요. 아래의 글로벌 프로필은 모든 Claude 이름에 접두사를 붙여 생성한 것이 아니라 해당 카드에서 복사한 것입니다. 리전별 프로필, 리전, 접근 요구 사항은 링크된 카드를 따르세요.

| 모델 카드 | AWS 모델 ID | 문서화된 글로벌 추론 프로필 ID |
| --- | --- | --- |
| [Haiku 5.5](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-haiku-5-5.html) | `anthropic.claude-haiku-5-5` | `global.anthropic.claude-haiku-5-5` |
| [Opus 5](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-opus-5.html) | `anthropic.claude-opus-5` | `global.anthropic.claude-opus-5` |
| [Opus 5.5](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-opus-5-5.html) | `anthropic.claude-opus-5-5` | `global.anthropic.claude-opus-5-5` |
| [Sonnet 5](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-sonnet-5.html) | `anthropic.claude-sonnet-5` | `global.anthropic.claude-sonnet-5` |
| [Sonnet 5.5](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-sonnet-5-5.html) | `anthropic.claude-sonnet-5-5` | `global.anthropic.claude-sonnet-5-5` |
| [Fable 5](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-fable-5.html) | `anthropic.claude-fable-5` | `global.anthropic.claude-fable-5` |
| [Fable 5.1](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-fable-5-1.html) | `anthropic.claude-fable-5-1` | `global.anthropic.claude-fable-5-1` |
| [Mythos 5](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-mythos-5.html) | `anthropic.claude-mythos-5`(Mantle 전용) | 없음. 런타임 접근 불가 |
| [Mythos 5.1](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-mythos-5-1.html) | `anthropic.claude-mythos-5-1` | `global.anthropic.claude-mythos-5-1` |

한 모델의 리전 접두사 집합을 다른 모델에 복사하지 마세요. 번들로 포함된 models.dev 스냅샷의 접두사 범위는 이 카드들과 양방향으로 차이가 있습니다. 이는 카탈로그의 산물일 뿐 가용성을 주장하는 것이 아닙니다. 확인한 리비전에는 Mythos 항목이 없습니다.

### 기능 및 접근 제한

- **네이티브 구조화된 출력:** Anthropic 클라이언트는 Beta Messages(`structured-outputs-2025-11-13`, `output_config.format`)를 통해 JSON 스키마를 보냅니다. 강제 여부는 YAML에 스키마가 있는지만이 아니라 엔드포인트와 모델에 따라 달라집니다.
- **Google 정책:** [구조화된 출력](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/partner-models/claude/structured-outputs)은 `constraints/vertexai.allowedPartnerModelFeatures`에 의해 기본적으로 비활성화되며, 관리자가 `structured_outputs`를 명시적으로 허용해야 합니다. `constraints/vertexai.allowedModels`도 Claude 모델에 대한 접근을 제한할 수 있습니다.
- **Bedrock:** 이 클라이언트에는 네이티브 JSON 스키마 구조화된 출력이 연결되어 있지 않습니다. 감사한 Haiku 5.5, Opus 5/5.5, Sonnet 5/5.5 카드는 구조화된 출력을 지원하지 않는다고 명시하며, Fable/Mythos 카드에는 이에 대한 문서가 없습니다. 문서가 없는 것은 명시적인 제외와 다릅니다.
- **호환 호스트:** Claude 앞단에 있는 OpenAI 호환 엔드포인트는 `response_format.json_schema`를 무시할 수 있습니다. Docker Agent는 완화책으로 [프롬프트에 스키마를 반복하지만](https://github.com/docker/docker-agent/blob/49e4ca657fd454e9d46ea258e8cf61c517df9aab/pkg/model/provider/openai/claude_structured_output.go), 이는 제약된 디코딩을 보장하지 않습니다. [도구 모드](../../configuration/structured-output/index.md#tool)는 모델이 필요한 도구 호출을 지원하는 경우 클라이언트 측 유효성 검사를 제공합니다.
- **모델 규칙이 일반 예제보다 우선합니다:** 특히 [Fable 5.1 / Mythos 5.1](https://platform.claude.com/docs/en/models/fable-5-1/migration-guide) 및 [Opus 5.5](https://platform.claude.com/docs/en/models/opus-5-5/migration-guide) 가이드는 어시스턴트 프리필과 강제 도구 선택을 금지하고 사고를 요구합니다. 플랫폼 전반의 구조화된 출력 예제를 보고 허용된다고 추론하지 마세요.
- **서명된 기록과 프록시:** 해당 마이그레이션 가이드는 서명된 접두부가 다시 작성된 후 발생하는 오류나 블록 누락을 설명합니다. 호환되는 사용자 지정 호스트나 게이트웨이가 사고/압축 서명 보존, 베타 헤더, 제약된 디코딩, 모델 가용성, Claude API 가격을 기본적으로 보장하는 것은 아닙니다. 이러한 기능에 의존하기 전에 중개자의 계약을 확인하세요.

접근 전제 조건은 통합 지원과 별개입니다. AWS Fable/Mythos 카드는 데이터 보존 옵트인(`aws_review` 또는 `provider_data_share`)을 요구합니다. [Google Fable 5.1](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/partner-models/claude/fable-5-1)은 Advanced AI Safety Addendum, 위치별 모델 활성화, 프롬프트-응답 공유를 요구합니다. Anthropic의 Vertex 문서는 Mythos에 대한 Cyber Verification Program 접근 제한을 설명합니다. **Docker Agent는 동의, 보존, 클라우드 설정을 일절 변경하지 않습니다.**

## 사고 예산

Anthropic은 정수 토큰 예산이나 문자열 effort 값을 받습니다. `thinking_budget`이 설정되지 않으면 모델은 API 기본값을 유지합니다. 명시적인 예산은 인터리브 사고를 활성화합니다. 샘플링 설정을 거부하는 모델에서는 해당 설정이 생략됩니다.

### Claude 5.x 모델

Docker Agent는 아홉 개의 Claude 5.x 모델을 ID로 인식합니다: `claude-haiku-5-5`, `claude-opus-5`, `claude-opus-5-5`, `claude-sonnet-5`, `claude-sonnet-5-5`, `claude-fable-5`, `claude-fable-5-1`, `claude-mythos-5`, `claude-mythos-5-1`. Bedrock(`us.anthropic.…`)과 Vertex(`…@date`) 표기도 인식합니다. 이 모델에는 다음 사항이 적용됩니다.

- 사고는 기본적으로 적응형이며 모든 effort 수준(`low`, `medium`, `high`, `xhigh`, `max`)을 받습니다.
- `thinking_budget`이 설정되지 않으면 Haiku 5.5, Opus 5.5, Sonnet 5.5, Fable 5.1에는 서버가 재생된 사고 블록을 확인할 수 있도록 명시적인 적응형 사고(요약 표시, effort 없음)가 전송됩니다. 나머지 다섯 모델은 API 기본값을 유지합니다.
- 정수 토큰 예산은 모델의 기본 effort를 사용하는 적응형 사고가 되며, `max_tokens`는 올라가지 않습니다.
- `temperature`, `top_p`, `top_k`는 절대 전송되지 않습니다.
- `thinking_budget: none`(또는 `0`)은 Haiku 5.5, Opus 5, Sonnet 5에서 `thinking: disabled`를 보냅니다. 나머지 여섯 모델은 사고를 비활성화할 수 없습니다. 이 모델들은 `low` effort의 적응형 사고를 사용하며, Docker Agent는 시작할 때 경고를 기록합니다.
- 이 모델 중 하나라도 포함된 서버 측 `fallbacks`는 [#4584](https://github.com/docker/docker-agent/issues/4584)가 해결될 때까지 시작 시 거부됩니다.
- 어시스턴트 메시지로 끝나는 요청(응답 프리필)은 전송되기 전에 거부됩니다. 따라서 도구 모드 구조화된 출력은 첫 번째 일반 텍스트 답변 이후 알림과 함께 재시도하지 않고 실패합니다.

그 밖의 Claude ID는 기존의 이름 기반 규칙을 유지합니다.

**토큰 예산**(수동 확장된 사고를 받는 모델에서 1024–32768):

```yaml
models:
  claude-deep:
    provider: anthropic
    model: claude-sonnet-4-5
    thinking_budget: 16384 # must be < max_tokens
```

**적응형 / effort 기반**(Claude Opus 4.6+, Sonnet 4.6. 모든 문자열 값은 `output_config.effort`를 통해 적응형 사고로 전송됨):

```yaml
models:
  opus-adaptive:
    provider: anthropic
    model: claude-opus-5
    thinking_budget: adaptive # model decides effort (defaults to high)

  opus-effort:
    provider: anthropic
    model: claude-opus-5
    thinking_budget: high # low | medium | high | xhigh | max (same as adaptive/<effort>)
```

토큰 기반 사고를 거부하는 모델(Opus 4.6+, Sonnet 5, Fable, Mythos)에서는 정수 예산이 자동으로 `adaptive`로 변환되고 경고가 기록됩니다. 제공자 전반에 대한 전체 레퍼런스는 [사고 / 추론 가이드](../../guides/thinking/index.md)를 참고하세요.

## 인터리브 사고

Claude 모델에 사고 예산이 구성되면 항상 자동으로 활성화됩니다. 모델이 추론하는 동안 도구를 호출할 수 있게 하여 더 통합된 문제 해결을 지원합니다.

```yaml
models:
  claude:
    provider: anthropic
    model: claude-sonnet-5
    provider_opts:
      interleaved_thinking: false # disable if needed
```

## 작업 예산

`task_budget`은 여러 단계의 에이전트 작업에서 모델이 사용할 수 있는 **전체** 토큰 수(사고, 도구 호출, 최종 출력의 합계)를 제한합니다. 이 값은 [`output_config.task_budget`](https://platform.claude.com/docs/en/build-with-claude/task-budgets)으로 전달되며, 호출마다 `max_tokens`를 줄이지 않고도 오래 실행되는 에이전트가 스스로 노력 수준을 조절하게 하는 데 이상적입니다.

이 필드가 설정될 때마다 Docker Agent는 필요한 `task-budgets-2026-03-13` 베타 헤더를 자동으로 첨부합니다. `task_budget`은 **모든** Claude 모델에 구성할 수 있으며, Docker Agent는 모델 이름으로 이를 제한하지 않습니다. **Claude Opus 4.7, 4.8, 5**는 모두 이 필드를 동일하게 따릅니다. 다른 Claude 모델(Sonnet, Haiku 등)은 이 필드가 포함된 요청을 거부할 것으로 예상됩니다. 현재 지원되는 모델 목록은 위에 링크된 Anthropic 문서에서 확인하세요.

```yaml
models:
  opus:
    provider: anthropic
    model: claude-opus-5
    task_budget: 128000 # integer shorthand → { type: tokens, total: 128000 }
    thinking_budget: adaptive
```

객체 형식(향후 추가될 예산 타입과 호환됨):

```yaml
  opus:
    provider: anthropic
    model: claude-opus-5
    task_budget:
      type: tokens
      total: 128000
```

전체 스키마는 [모델 구성](../../configuration/models/index.md#task-budget) 페이지를 참고하세요.

## 서버 측 폴백

기본 모델이 요청을 거부하면(중지 이유 `refusal`) Anthropic은 한 번의 왕복 안에서 백업 모델로 요청을 재시도할 수 있습니다. `provider_opts`의 `fallbacks`를 우선순위 순으로 나열한 모델 ID 목록으로 설정하세요.

```yaml
models:
  opus:
    provider: anthropic
    model: claude-opus-4-8
    provider_opts:
      fallbacks:
        - claude-opus-4-7
        - claude-sonnet-4-6
```

!!! warning "Warning"

    **Claude 5.x에서는 아직 사용할 수 없음**

    폴백은 응답 도중에 서빙 모델을 변경할 수 있으며, Docker Agent는 아직 이를 처리하지 못합니다. 기본 모델이나 폴백 중 하나라도 Claude 5.x 모델(Haiku 5.5, Opus 5/5.5, Sonnet 5/5.5, Fable 5/5.1, Mythos 5/5.1)이면 `fallbacks` 목록은 시작 시 거부됩니다. 지원 여부는 [#4584](https://github.com/docker/docker-agent/issues/4584)에서 추적합니다.

Docker Agent는 필요한 `server-side-fallback-2026-06-01` 베타 헤더를 자동으로 첨부하고 옵션을 `fallbacks: [{"model": "..."}]`로 전달합니다. 응답의 `model` 필드는 실제로 요청을 처리한 모델을 알려 줍니다.

폴백 모델은 기본 모델과 정확히 같은 요청(사고 구성, 작업 예산, 베타 기능 등)을 받으므로, 같은 요청 형태를 받아들이는 모델만 나열하세요. Bedrock, Vertex AI, Message Batches API에서는 사용할 수 없습니다.

## 네이티브 압축

LLM 요약 전략을 실행하는 대신 Claude API가 서버 측에서 대화를 압축(compaction)하게 하려면 `provider_opts`에 `native_compaction`을 설정하세요.

```yaml
models:
  sonnet:
    provider: anthropic
    model: claude-sonnet-4-6
    provider_opts:
      native_compaction: true
```

압축은 조립된 대화, 현재 도구, 저장된 지침을 보내고 전체 기록을 서명된 압축 블록으로 대체합니다. 이 첫 구현은 동기식이며 전체 기록을 압축합니다. 백그라운드에서 실행되거나 최근 끝부분을 보존하지 않습니다. 레거시 호출별 훅 추가 항목은 압축 스냅샷에 포함되지 않으며, 다음 일반 턴에 다시 적용됩니다. 블록은 읽을 수 있는 요약과 함께 저장됩니다. Anthropic 제공자는 이후 요청에서(모델 전환 후에도) 블록을 재생하고, 다른 제공자는 읽을 수 있는 텍스트를 받습니다.

- 압축 요청은 일반 모델 호출과 같은 `before_llm_call` 훅과 메시지 변환을 거치므로, `redact_secrets` 같은 내장 기능이 압축 요청에도 적용됩니다.
- 이후에 훅의 재작성이나 수동 편집으로 요약을 편집하면 블록 재생이 비활성화되고, 대신 편집된 텍스트가 전송됩니다.
- 이 옵션은 명시적입니다. 네이티브 압축을 지원하지 않는 모델은 알림 없이 LLM 전략으로 폴백하지 않고 오류와 함께 압축에 실패하며, 다른 모델을 가리키는 `compaction_model`은 거부됩니다.

Claude API에서 `compact-2026-09-04`를 사용합니다. Anthropic은 [온디맨드 압축에 대한 Google Cloud 베타 지원](https://platform.claude.com/docs/en/build-with-claude/compaction-on-demand)을 문서화하고 있지만, Docker Agent의 Vertex 클라이언트는 생성 시점에 `native_compaction`을 거부합니다. 이는 **통합되지 않은 것**이지, Google이 지원하지 않는 것이 아닙니다. AWS는 [두 압축 메커니즘 모두 Converse가 아니라 InvokeModel이 필요하다](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-messages-compaction.html)고 문서화하고 있습니다. Docker Agent는 `ConverseStream`을 사용하므로 Bedrock 압축 경로가 없습니다. 요약에는 대화 모델을 사용하며 해당 모델의 일반 요금이 부과됩니다. 압축 사용량은 `usage.iterations`에서 읽습니다. 불완전하거나, 서명되지 않았거나, 실패한 응답은 저장된 기록을 절대 대체하지 않습니다. 모델의 컨텍스트 윈도를 초과하기 전에 압축하세요.

## 캐시를 보존하는 업데이트

Anthropic은 요청 접두부를 `tools`, `system`, `messages` 순서로 해시합니다. 따라서 시스템 프롬프트, 도구 목록 또는 최상위 `output_config.effort`를 조금이라도 변경하면 전체 대화의 프롬프트 캐시가 무효화됩니다. 이러한 변경을 대신 [대화 중간 시스템 메시지](https://platform.claude.com/docs/en/build-with-claude/mid-conversation-system-messages)로 표현하려면 `provider_opts`에 `cache_preserving_updates`를 설정하세요.

```yaml
models:
  opus:
    provider: anthropic
    model: claude-opus-5
    provider_opts:
      cache_preserving_updates: true
```

대화의 첫 번째 요청은 기준선, 즉 `system` 블록, `tools`, effort를 고정합니다. 이후 요청은 그 기준선을 바이트 단위까지 그대로 다시 보내고, 마지막 사용자 턴 뒤에 그 이후 변경된 내용만 담은 `role: system` 메시지를 추가합니다.

- 프롬프트에 추가된 시스템 블록은 `text` 블록이 됩니다.
- 사라지거나 다시 나타난 도구는 `tool_removal` / `tool_addition` 블록이 됩니다(전체 정의는 `tools`에 유지됨). 이전에 없던 도구는 `tools` 끝에 `defer_loading: true`로 선언되고 `tool_addition`으로 노출됩니다.
- effort 변경은 Claude Opus 5, Fable 5.1, Mythos 5.1에서 메시지별 `output_config.effort`가 됩니다.
- 호출별 시스템 추가 항목(환경 정보, 프롬프트 파일, 훅 알림)은 텍스트 전용의 턴 범위 시스템 메시지가 됩니다. 기록에는 원문 그대로 남지만 다음 사용자 턴부터는 적용되지 않습니다. 프롬프트가 어시스턴트 턴으로 끝나면 유효하지 않은 시스템 메시지 위치를 사용하는 대신 알림이 최상위에 유지됩니다.

각 어시스턴트 응답은 그 앞에 있었던 업데이트를 기록하므로, 다음 요청은 모든 업데이트를 원래 위치에서 재생하고 캐시된 접두부는 계속 일치합니다. 이 기록은 세션과 함께 이동하며(`provider_state.request_context`) 다시 로드, 메시지 편집, 네이티브 압축 후에도 유지됩니다. 기준선은 시스템 지침과 도구 스키마를 세션 저장소에 보존합니다. 세션 내보내기는 구성과 대화 기록을 다룰 때와 같은 수준으로 주의해서 취급하세요.

캐시를 보존하는 형태가 없는 변경은 오래된 지침을 계속 적용하는 대신 현재 요청에서 기준선을 다시 시작합니다(캐시 미스가 한 번 발생하고 경고로 기록됨). 시스템 블록의 재작성이나 제거, 도구 정의 편집, 모델 기본값으로의 effort 재설정, Opus 4.8 / Fable 5에서의 effort 변경이 여기에 해당합니다. 추가만 하는 시스템 프롬프트 변경만 업데이트로 표현됩니다.

Docker Agent는 도구 변경, 메시지별 effort 또는 턴 범위 알림이 실제로 포함된 요청에만 `mid-conversation-tool-changes-2026-07-01`, `mid-conversation-output-config-2026-07-01`, `mid-conversation-system-clear-at-2026-08-21` 베타 헤더를 첨부합니다.

Claude Opus 4.8, Opus 5, Fable 5, Fable 5.1, Mythos 5, Mythos 5.1(및 해당 서버 측 폴백)에서 지원됩니다. Sonnet 5와 그 이전 모델은 구성 시점에 거부됩니다. 폴백 모델도 요청의 메시지별 effort 기능을 지원해야 합니다. 이 옵션에는 Beta Messages API가 필요합니다.

## 사고 표시

사고가 활성화되었을 때 응답에 사고 블록을 반환할지 제어합니다. 최신 Claude 모델(Opus 4.7+, Fable 5)은 기본적으로 사고 콘텐츠를 숨깁니다(`omitted`). Docker Agent는 명시적인 `thinking_display` 없이 적응형/effort 기반 예산을 사용할 때마다 `summarized` 사고를 요청하여 이를 보완하므로, 추론이 UI에 계속 표시됩니다. 재정의하려면 `provider_opts`에 `thinking_display`를 설정하세요.

```yaml
models:
  claude-opus-5:
    provider: anthropic
    model: claude-opus-5
    thinking_budget: adaptive
    provider_opts:
      thinking_display: omitted # "summarized" or "omitted" ("display" on pre-4.6 models only)
```

유효한 값은 다음과 같습니다.

- `summarized`: 요약된 사고 텍스트와 함께 사고 블록을 반환합니다(적응형/effort 기반 예산에 대한 Docker Agent의 기본값).
- `display`: 표시용으로 사고 블록을 반환합니다. 4.6 이전의 토큰 사고 모델(예: Sonnet 4.5, Haiku 4.5)에서만 허용됩니다. 적응형 사고 세대 이후의 모델(Opus/Sonnet 4.6+, Sonnet 5, Fable 5)은 이를 거부하며, Docker Agent는 API가 거부할 요청을 보내는 대신 구성 오류로 빠르게 실패합니다.
- `updates`: 도구 호출 사이에 짧은 진행 상황 업데이트를 제공하고 추론 텍스트는 생략합니다. Fable 5/5.1과 Mythos 5.1에서 사용할 수 있으며, `thinking-display-updates-2026-08-18`을 자동으로 활성화합니다. 명시적인 예산은 필요하지 않으며, effort를 설정하지 않으면 모델 기본값을 유지합니다. 다른 모델(구성된 폴백 포함)은 로컬에서 거부됩니다.
- `omitted`: 사고 필드가 비어 있는 사고 블록을 반환합니다. 여러 턴에 걸친 연속성을 위해 서명은 여전히 반환됩니다. 스트리밍할 때 첫 텍스트 토큰까지 걸리는 시간을 줄이는 데 유용합니다.

참고: `thinking_display`는 토큰 수를 사용하는 `thinking_budget`과 적응형/effort 기반 예산 모두에 적용됩니다. 토큰 수 예산에는 기본값이 적용되지 않습니다(API의 기본값이 이미 `summarized`임). `thinking_display` 값과 관계없이 전체 사고 토큰에 요금이 청구됩니다.

!!! note "Note"

    1024 미만이거나 `max_tokens` 이상인 Anthropic 사고 예산 값은 무시됩니다(경고가 기록됨).

## 보존된 사고 호환성

Docker Agent는 여러 사고 블록, 생략된 사고, 삭제 처리된(redacted) 사고와 그 서명을 포함하여 원래 순서대로 정렬된 어시스턴트 콘텐츠 블록을 보존합니다. 훅이나 사용자가 편집하면 원시 재생이 무효화되므로 오래된 콘텐츠가 편집 내용을 재정의할 수 없습니다. 턴의 나머지 부분만 변경된 경우(예: 정리된 도구 이름이나 삭제 처리된 도구 인수), 기록된 사고는 현재 텍스트와 도구 호출로 대체된 상태로 여전히 원래 위치에서 재생됩니다. 사고 자체가 변경된 경우에는 턴에서 사고가 사라지고 로그에 경고가 남습니다. 해당 턴이 다음 요청에서 이어지는 도구 루프에 속하고 사고가 켜져 있으면 API에 원래의 서명된 사고가 필요합니다. 이때 Docker Agent는 대신 오류와 함께 요청을 거부하며, 새 사용자 턴이 새로운 루프를 시작합니다.

서버가 사고 접두부를 확인하는 Claude 모델(Haiku 5.5, Opus 5.5, Sonnet 5.5, Fable 5.1)에서 Docker Agent의 기본값은 `thinking.block_binding.prefix_mismatch_behavior: drop_block`입니다. 이전 기록이 변경되면 API는 요청을 거부하는 대신 무효화된 사고를 버립니다. 버려진 블록은 로그에 보고됩니다. Docker Agent가 `error`를 기본값으로 사용하지 않는 이유는 세션 중에 스스로 이전 기록을 변경하기 때문입니다. 자동 압축(기본적으로 켜짐)과 에이전트 핸드오프는 흔히 도구 루프 도중에 기록 또는 시스템 프롬프트와 도구를 다시 작성하며, `error`를 사용하면 그 이후 세션의 모든 요청이 거부됩니다. 그래도 추가 전용 기록을 엄격하게 강제하려면 `provider_opts.thinking_prefix_mismatch: error`를 설정하고 압축, 핸드오프, `num_history_items`, 늦게 시작되는 도구 세트를 피하세요. 지원되는 다른 Claude 모델에서도 `drop_block`을 명시적으로 선택할 수 있습니다. 두 모드 모두 `thinking-binding-controls-2026-08-01`을 첨부하며, 어느 쪽도 손상된 서명을 복구하지 않습니다.

## 엄격한 도구 인수

호환되는 도구 스키마에 엄격한 인수 생성을 활성화하려면 `provider_opts.strict_tools: true`를 설정하세요. 요청에 있는 특정 도구에 엄격 모드를 요구하려면 `strict_tools: [read_file]` 같은 목록을 사용하세요. 모델 구성은 공유될 수 있으므로 에이전트의 도구 세트에 없는 이름은 무시됩니다.

- 불리언 모드는 호환되지 않는 도구를 엄격하지 않은 상태로 두고 디버그 수준에서 이유를 기록합니다.
- 이름 지정 모드는 선택한 도구가 호환되지 않으면 요청을 보내기 전에 실패합니다.
- 스키마는 다시 작성되지 않습니다. 선택적 속성은 선택적인 상태로 유지되며, 객체 스키마에는 이미 `additionalProperties: false`가 설정되어 있어야 합니다.
- 적격성 검사는 보수적입니다(예: 정규식 패턴과 재귀 참조는 엄격하지 않은 상태로 둡니다). 제한은 구성된 JSON 출력 스키마를 포함하여 엄격한 도구 20개, 선택적 매개변수 24개, 유니언 매개변수 16개입니다.

엄격한 인수는 구조화된 JSON 응답과 별개입니다. `strict_tools`가 없는 일반 요청은 기존 도구 스키마 표현을 유지합니다.

## 캐시 진단

Claude API 캐시 진단(`cache-diagnosis-2026-04-07`)을 활성화하려면 `provider_opts.cache_diagnostics: true`를 설정하세요. Docker Agent는 이 대화의 직전 Anthropic 응답 ID를 보내고 진단을 응답과 함께 기록합니다. 디버그 로그는 이유를 보고하며, 토큰 수가 있는 캐시 미스는 런타임 경고도 생성합니다. 이유에는 지침, 도구, 메시지 또는 모델의 변경과 이전 요청을 사용할 수 없는 경우가 포함됩니다. null이거나 대기 중인 진단은 미스로 보고되지 않습니다.

ID와 요청 상태는 제공자 클라이언트가 아니라 대화에 속하므로, 병렬 세션이 서로의 캐시 기록을 가져다 쓸 수 없습니다. Docker Agent의 Vertex 클라이언트는 생성 시점에 `cache_diagnostics`를 거부하며, Bedrock `ConverseStream` 통합에는 이 Claude API 옵션이 연결되어 있지 않습니다.

결합된 구성은 [`examples/anthropic-context.yaml`](https://github.com/docker/docker-agent/blob/main/examples/anthropic-context.yaml)을 참고하세요.
