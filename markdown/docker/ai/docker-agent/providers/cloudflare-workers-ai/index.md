<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/cloudflare-workers-ai/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Cloudflare Workers AI

_Docker Agent에서 Cloudflare Workers AI 모델을 사용합니다._

## 개요

[Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/)는 OpenAI 호환 엔드포인트를 통해 Cloudflare의 글로벌 엣지 네트워크에서 오픈 웨이트 모델(Llama, Mistral, Qwen, Gemma 등)을 실행합니다. 지원되는 모델에는 별도의 제공자 계정이 필요하지 않습니다. Docker Agent는 Workers AI를 별칭 제공자로 기본 지원합니다.

## 설정

Workers AI는 계정 범위로 지정되므로 기본 URL은 계정 ID로 결정됩니다. 두 가지 환경 변수가 필요합니다.

```bash
export CLOUDFLARE_ACCOUNT_ID=your-account-id
export CLOUDFLARE_API_TOKEN=your-api-token
```

[Cloudflare 대시보드](https://dash.cloudflare.com/profile/api-tokens)에서 `Workers AI` 권한이 있는 API 토큰을 만드세요. 계정 ID는 Workers AI 페이지에 표시됩니다.

## 사용법

Workers AI 모델 ID는 `@cf/...` 형식을 사용합니다(예: `@cf/meta/llama-3.1-8b-instruct`).

### 인라인 구문

```yaml
agents:
  root:
    model: cloudflare-workers-ai/@cf/meta/llama-3.1-8b-instruct
    description: Assistant using Cloudflare Workers AI
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  cloudflare_model:
    provider: cloudflare-workers-ai
    model: "@cf/meta/llama-3.1-8b-instruct"
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: cloudflare_model
    description: Assistant using Cloudflare Workers AI
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

현재 목록, ID, 가격은 [Workers AI 모델 카탈로그](https://developers.cloudflare.com/workers-ai/models/)에서 확인하세요.

| 모델 | 설명 |
| --- | --- |
| `@cf/meta/llama-3.1-8b-instruct` | Meta Llama 3.1 8B Instruct |
| `@cf/mistralai/mistral-small-3.1-24b-instruct` | Mistral Small 3.1 24B Instruct |
| `@cf/qwen/qwen2.5-coder-32b-instruct` | Qwen 2.5 Coder 32B Instruct |

## 작동 방식

Cloudflare Workers AI는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 타입:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/ai/v1`
- **토큰 변수:** `CLOUDFLARE_API_TOKEN`

기본 URL은 템플릿입니다. `${CLOUDFLARE_ACCOUNT_ID}`는 제공자가 생성될 때 환경의 값으로 대체되므로, `CLOUDFLARE_API_TOKEN`과 함께 `CLOUDFLARE_ACCOUNT_ID`를 설정해야 합니다. Workers AI는 엄격한 채팅 템플릿을 사용하는 오픈 웨이트 모델을 서빙하므로, Docker Agent는 이 제공자에 대해 연속된 시스템 메시지를 맨 앞의 단일 메시지로 합칩니다.
