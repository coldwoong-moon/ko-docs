<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/bedrock/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AWS Bedrock

_엔터프라이즈급 보안과 규정 준수를 갖춘 AWS 인프라를 통해 Claude, Nova, Llama 등을 사용합니다._

## 사전 요구 사항

- 해당 리전에서 Bedrock이 활성화된 AWS 계정
- [Bedrock Console](https://console.aws.amazon.com/bedrock/)에서 부여된 모델 접근 권한(일부 모델은 승인 필요)
- 구성된 AWS 자격 증명(아래 인증 참고)

## 구성

```yaml
models:
  bedrock-claude:
    provider: amazon-bedrock
    model: global.anthropic.claude-sonnet-5
    max_tokens: 64000
    provider_opts:
      region: us-east-1
```

## 인증

### 옵션 1: Bedrock API 키(가장 간단함)

```bash
export AWS_BEARER_TOKEN_BEDROCK="your-key"
```

```yaml
models:
  bedrock:
    provider: amazon-bedrock
    model: global.anthropic.claude-sonnet-5
    token_key: AWS_BEARER_TOKEN_BEDROCK # env var name
    provider_opts:
      region: us-east-1
```

### 옵션 2: AWS 자격 증명(기본값)

표준 AWS SDK 자격 증명 체인을 사용합니다: 환경 변수 → 공유 자격 증명 → 구성 → IAM 역할.

```yaml
models:
  bedrock:
    provider: amazon-bedrock
    model: global.anthropic.claude-sonnet-5
    provider_opts:
      profile: my-aws-profile
      region: us-east-1
```

### IAM 역할 수임 사용하기

```yaml
models:
  bedrock:
    provider: amazon-bedrock
    model: global.anthropic.claude-sonnet-5
    provider_opts:
      role_arn: "arn:aws:iam::123456789012:role/BedrockAccessRole"
      external_id: "my-external-id"
```

## 제공자 옵션

| 옵션                     | 타입   | 기본값                 | 설명                                 |
| ------------------------ | ------ | ---------------------- | ------------------------------------ |
| `region`                 | string | us-east-1              | AWS 리전                             |
| `profile`                | string | -                      | AWS 프로필 이름                      |
| `role_arn`               | string | -                      | 역할 수임에 사용할 IAM 역할 ARN      |
| `role_session_name`      | string | docker-agent-bedrock-session | 수임한 역할의 세션 이름        |
| `external_id`            | string | -                      | 역할 수임에 사용할 외부 ID           |
| `endpoint_url`           | string | -                      | 사용자 지정 엔드포인트(VPC/테스트)   |
| `interleaved_thinking`   | bool   | auto                   | 도구 호출 사이의 추론 허용(Claude). Claude 모델에 사고 예산이 설정되면 자동으로 활성화되며, 필요한 베타 헤더를 자동으로 추가 |
| `disable_prompt_caching` | bool   | false                  | 자동 프롬프트 캐싱 비활성화          |

## 추론 프로필

추론 프로필은 해당 프로필이 지원하는 리전들로 요청을 라우팅합니다.

| 접두사    | 라우팅 대상                              |
| --------- | ---------------------------------------- |
| `global.` | 지원되는 상용 AWS 리전                   |
| `us.`     | 미국 리전만                              |
| `eu.`     | 지원되는 유럽 리전                       |
| `apac.`   | 아시아 태평양 리전만                     |

!!! tip "Tip"

    **추론 프로필**

    해당 모델의 AWS 카드에 있는 집합에서 정확한 프로필을 선택하세요. 사용할 수 있는 접두사는 모델마다 다릅니다. 라우팅 접두사만으로는 GDPR 준수가 입증되지 않습니다.

## Bedrock의 Claude: 전송과 제한

Docker Agent는 Bedrock 런타임에서 **`ConverseStream`**을 호출합니다. 네이티브 Mantle, InvokeModel, Bedrock Messages, Claude Platform on AWS는 이 통합에 연결되어 있지 않습니다. 사용자 지정 엔드포인트를 사용해도 런타임 클라이언트의 API는 바뀌지 않습니다.

[Mythos 5](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-mythos-5.html)는 Mantle 전용이며 런타임/Converse에서는 명시적으로 지원되지 않습니다. [Mythos 5.1](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-anthropic-claude-mythos-5-1.html)은 Mantle이 아니라 런타임에서 접근이 제한된 상태로 제공된다고 문서화되어 있습니다. 공급업체가 지원한다고 해서 이 클라이언트의 완전한 5.x 호환성 작업이 출시되었다는 뜻은 아닙니다.

[AWS 압축](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-messages-compaction.html)은 `compact-2026-01-12`와 `compact-2026-09-04` 모두에 InvokeModel을 요구하며, 둘 다 Converse를 통해서는 작동하지 않습니다. Haiku 5.5, Opus 5/5.5, Sonnet 5/5.5 카드는 후자를 문서화하지만, Fable 5/5.1과 Mythos 5.1 카드는 압축을 문서화하지 않습니다. 현재 클라이언트에는 Claude API 캐시 진단, 서버 측 폴백, 네이티브 JSON 스키마 구조화된 출력도 연결되어 있지 않습니다. 일반적인 Bedrock 기능 설명은 특정 모델 카드보다 우선하지 않습니다.

날짜가 표시된 아홉 개 모델의 근거 표, 카드에서 가져온 정확한 ID, 구조화된 출력 제한, 계정 전제 조건은 [Claude 접근 경로](../anthropic/index.md#claude-access-paths)를 참고하세요. 일반 프로필 표의 `apac.`는 이번 감사에서 문서화된 Claude 5.x 프로필이 아닙니다. 접두사를 복사하여 ID를 생성하지 마세요.

## 사고 예산(Bedrock의 Claude)

Bedrock Claude 모델은 모델이 응답을 생성하기 전의 내부 추론 단계인 확장된 사고를 지원합니다. `thinking_budget`을 토큰 수(1024–32768) 또는 자동으로 매핑되는 effort 수준 문자열로 설정하세요.

| Effort 수준  | 토큰 예산    |
| ------------ | ------------ |
| `minimal`    | 1,024        |
| `low`        | 2,048        |
| `medium`     | 8,192        |
| `high`       | 16,384       |
| `xhigh`/`max`| 32,768       |

```yaml
models:
  bedrock-claude-thinking:
    provider: amazon-bedrock
    model: global.anthropic.claude-sonnet-5
    thinking_budget: 8192   # tokens, or use an effort string like "medium"
    max_tokens: 16384       # must be > thinking_budget
    provider_opts:
      region: us-east-1
```

`thinking_budget`은 1024 이상이고 `max_tokens`보다 작아야 합니다. 이 범위를 벗어난 값은 경고로 기록되고 무시됩니다.

### 적응형 사고(Opus 4.6+)

최신 Claude Opus 모델(4.6, 4.7, 4.8)은 **토큰 기반 사고를 거부합니다**. Bedrock은 `thinking.type=adaptive`를 요구하는 `ValidationException`을 반환합니다. 이 모델에는 적응형 사고를 사용하세요.

```yaml
models:
  bedrock-opus-adaptive:
    provider: amazon-bedrock
    model: global.anthropic.claude-opus-4-8
    thinking_budget: adaptive/high   # adaptive | adaptive/low | adaptive/medium | adaptive/high | adaptive/xhigh | adaptive/max
    provider_opts:
      region: us-east-1
```

Docker Agent는 이 모델들을(Bedrock 방식의 ID 포함) 인식하고, 구성된 토큰 예산이나 effort 수준을 적응형 사고로 투명하게 변환하면서 경고를 기록합니다. 따라서 Opus 4.8에서 `thinking_budget: 32768`을 사용해도 실패하지 않지만, 권장 구성은 `adaptive` 또는 `adaptive/<effort>`입니다. 여전히 토큰 기반 사고를 사용하는 이전 모델(예: Sonnet 4.5)에서는 `adaptive`가 그대로 전달되어 Bedrock에서 거부되므로, 대신 토큰 수나 effort 수준을 사용하세요.

!!! note "Note"

    **temperature와 top_p**

    Bedrock Claude는 확장된 사고가 활성화된 동안 `temperature`와 `top_p`를 사용하지 않습니다. Anthropic이 내부적으로 `temperature=1.0`을 요구하기 때문입니다.

### Claude 5.x 모델

[Anthropic 제공자 가이드](../anthropic/index.md#claude-5x-models)에 나열된 아홉 개의 Claude 5.x 모델은 `us.anthropic.claude-sonnet-5-5-v1:0` 같은 Bedrock 방식의 ID를 포함하여 Bedrock에서도 같은 규칙을 따릅니다.

- effort 수준과 `adaptive`는 적응형 사고로 전송됩니다. 정수 토큰 예산은 모델의 기본 effort를 사용하는 적응형 사고가 됩니다.
- `temperature`, `top_p`, `top_k`는 절대 전송되지 않습니다.
- `thinking_budget: none`은 Haiku 5.5, Opus 5, Sonnet 5에서 `thinking: {"type": "disabled"}`를 보냅니다. 나머지 여섯 모델은 `low` effort의 적응형 사고를 사용하고 시작할 때 경고가 표시됩니다.
- 추론 블록은 Bedrock이 반환한 그대로 순서대로 저장되고 재생됩니다. 여기에는 서명된 사고(이 모델들의 기본 표시인 서명 전용 사고 포함), 삭제 처리된 사고, 그 주변의 텍스트와 도구 호출이 포함됩니다. 메시지가 수신된 후 변경되었지만 추론은 변경되지 않은 경우(예: 정리된 도구 이름이나 삭제 처리된 도구 인수), 기록된 추론은 현재 텍스트와 도구 호출로 대체된 상태로 여전히 원래 위치에서 재생됩니다. 추론 자체가 변경된 경우에는 추론 없이 전송되고 로그에 경고가 남습니다. 다음 요청에서 이어지는 도구 루프 안이고 사고가 켜져 있으면 대신 요청이 거부되며, 새 사용자 턴이 새로운 루프를 시작합니다. 이전 버전에서 저장한 세션은 기존의 평탄화된 재생을 유지하며, 이전 버전은 저장된 블록을 무시합니다.
- Mythos 5는 시작 시 거부됩니다. AWS는 이 모델을 Docker Agent가 지원하지 않는 Bedrock Mantle을 통해서만 제공합니다. Converse에서 사용할 수 있는 Mythos 5.1이나 Claude API를 사용하세요.

!!! note "Note"

    **아직 실제 환경에서 검증되지 않음**

    `disabled` 값은 Claude Messages 계약을 따르며, 실제 Bedrock Converse에서는 아직 검증되지 않았습니다.

## 인터리브 사고(Bedrock의 Claude)

인터리브 사고를 사용하면 모델이 시작 시점뿐 아니라 도구 호출 사이에도 추론할 수 있습니다. 복잡한 에이전트 작업에 유용합니다. 사고 예산과 함께 활성화하세요.

```yaml
models:
  bedrock-claude-interleaved:
    provider: amazon-bedrock
    model: global.anthropic.claude-sonnet-5
    thinking_budget: high
    provider_opts:
      region: us-east-1
      # interleaved_thinking is auto-enabled when thinking_budget is set
```

Docker Agent는 Bedrock에서 호스팅되는 Claude 모델에 사고 예산이 구성될 때마다 `interleaved_thinking`을 자동으로 활성화하고 `interleaved-thinking-2025-05-14` 베타 헤더를 자동으로 추가합니다. 사고 예산이 활성화된 상태에서 `interleaved_thinking: false`를 설정하면, 베타 헤더가 없을 때 Bedrock이 예산을 무시할 수 있으므로 경고가 기록됩니다.

제공자 전반에 대한 전체 개요는 [사고 / 추론 가이드](../../guides/thinking/index.md)를 참고하세요.

## 프롬프트 캐싱

지연 시간과 비용을 줄이기 위해 지원되는 모델에서 자동으로 활성화됩니다. 시스템 프롬프트, 도구 정의, 최근 메시지가 5분 TTL로 캐시됩니다.

```bash
# Disable if needed
provider_opts:
  disable_prompt_caching: true
```
