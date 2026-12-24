<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/cloudflare-ai-gateway/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Cloudflare AI Gateway

_Docker Agent에서 Cloudflare AI Gateway 모델을 사용합니다._

## 개요

[Cloudflare AI Gateway](https://developers.cloudflare.com/ai-gateway/)는 캐싱, 속도 제한, 관측 가능성을 갖추고 OpenAI, Anthropic, Workers AI 등의 모델로 라우팅하는 단일 OpenAI 호환 엔드포인트입니다. Docker Agent는 AI Gateway를 별칭 제공자로 기본 지원합니다.

이 별칭은 표준 `Authorization: Bearer` 헤더로 토큰을 보내므로 **인증이 비활성화된**(기본값) 게이트웨이에서 바로 작동하며, 보통 소유한 게이트웨이를 통해 자신의 Workers AI 모델로 라우팅하는 데 사용합니다. 통합 결제 / 인증된 게이트웨이에 관한 주의 사항은 아래 [인증](#authentication)을 참고하세요.

## 설정

게이트웨이 엔드포인트는 계정과 게이트웨이 범위로 지정되므로 기본 URL은 계정 ID와 게이트웨이 ID로 결정됩니다. 세 가지 환경 변수가 필요합니다.

```bash
export CLOUDFLARE_ACCOUNT_ID=your-account-id
export CLOUDFLARE_GATEWAY_ID=your-gateway-id
export CLOUDFLARE_API_TOKEN=your-api-token
```

[AI Gateway 대시보드](https://dash.cloudflare.com/?to=/:account/ai/ai-gateway)에서 게이트웨이를 만들고, 적절한 권한이 있는 API 토큰을 만드세요.

## 사용법

AI Gateway 모델 ID는 게이트웨이의 `provider/model` 형식을 사용합니다(예: `workers-ai/@cf/meta/llama-3.1-8b-instruct` 또는 `openai/gpt-5.6-sol`). 게이트웨이는 각 요청을 기반 제공자로 라우팅합니다.

### 인라인 구문

```yaml
agents:
  root:
    model: cloudflare-ai-gateway/workers-ai/@cf/meta/llama-3.1-8b-instruct
    description: Assistant using Cloudflare AI Gateway
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  cloudflare_model:
    provider: cloudflare-ai-gateway
    model: "workers-ai/@cf/meta/llama-3.1-8b-instruct"
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: cloudflare_model
    description: Assistant using Cloudflare AI Gateway
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

AI Gateway는 하나의 엔드포인트 뒤에서 여러 제공자의 모델을 노출합니다. 현재 제공자 목록, 모델 ID, 결제 방식은 [AI Gateway 문서](https://developers.cloudflare.com/ai-gateway/)에서 확인하세요.

> 모델 ID는 대소문자를 구분하며 `provider/` 접두사를 포함하여 게이트웨이에 나열된 그대로 정확하게 전달해야 합니다.

## 작동 방식

Cloudflare AI Gateway는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 타입:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://gateway.ai.cloudflare.com/v1/${CLOUDFLARE_ACCOUNT_ID}/${CLOUDFLARE_GATEWAY_ID}/compat`
- **토큰 변수:** `CLOUDFLARE_API_TOKEN`

기본 URL은 템플릿입니다. `${CLOUDFLARE_ACCOUNT_ID}`와 `${CLOUDFLARE_GATEWAY_ID}`는 제공자가 생성될 때 환경의 값으로 대체되므로, `CLOUDFLARE_API_TOKEN`과 함께 둘 다 설정해야 합니다. 게이트웨이가 엄격한 채팅 템플릿을 사용하는 오픈 웨이트 모델로 라우팅할 수 있으므로, Docker Agent는 이 제공자에 대해 연속된 시스템 메시지를 맨 앞의 단일 메시지로 합칩니다.

## 인증

Docker Agent는 표준 `Authorization: Bearer` 헤더로 `CLOUDFLARE_API_TOKEN`을 보내 인증합니다. `.../compat` 엔드포인트에서 이 헤더는 **제공자** 키로 취급되므로, 이 별칭은 다음 조건에서 작동합니다.

- 게이트웨이의 **인증이 비활성화**되어 있고(기본값),
- 라우팅되는 모델이 해당 토큰을 제공자 키로 받아들이는 경우. **Workers AI** 모델(`workers-ai/@cf/...`)이 여기에 해당합니다.

**인증이 활성화된** 게이트웨이([통합 결제](https://developers.cloudflare.com/ai-gateway/features/unified-billing/)에 필요)는 대신 Cloudflare의 `cf-aig-authorization` 헤더에 토큰이 있을 것으로 기대합니다. 이 별칭은 해당 헤더를 보내지 않으며 사용자 지정 `provider_opts.http_headers` 값은 환경 변수로 확장되지 않으므로, 현재 인증된 게이트웨이는 **기본 상태로 지원되지 않습니다**. 이러한 설정에서는 인증되지 않은 게이트웨이를 사용하거나, Cloudflare AI Gateway REST API를 대상으로 [사용자 지정 제공자](../custom/index.md)를 구성하세요.
