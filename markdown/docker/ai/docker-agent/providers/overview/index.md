<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/overview/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 제공자

_Docker Agent는 여러 AI 모델 제공자를 지원합니다. 사용 사례에 맞는 제공자를 선택하거나, 같은 구성에서 여러 제공자를 사용하세요._

## 지원되는 공급자

- [**OpenAI**](../openai/index.md): GPT-5, GPT-5-mini, GPT-4o. 가장 널리 사용되는 AI 모델입니다.
- [**Anthropic**](../anthropic/index.md): 코딩과 분석을 위한 Claude 모델입니다. 프로토콜, 호스트, 모델별 제한은 [Claude 접근 경로](../anthropic/index.md#claude-access-paths)를 참고하세요.
- [**Google Gemini**](../google/index.md): Gemini 2.5 Flash, Gemini 3 Pro. 빠르고 비용 효율적입니다.
- [**AWS Bedrock**](../bedrock/index.md): AWS 인프라를 통해 Claude, Nova, Llama 등을 사용합니다.
- [**Docker Model Runner**](../dmr/index.md): Docker로 모델을 로컬에서 실행합니다. API 키도 비용도 필요 없습니다.
- [**로컬 모델**](../local/index.md): Ollama, vLLM 또는 LocalAI를 로컬에서 실행합니다. API 키가 필요 없습니다.
- [**Nativ**](../nativ/index.md): 사용자 지정 제공자를 통해 Apple Silicon에서 MLX 모델을 로컬로 실행합니다.
- [**제공자 정의**](../custom/index.md): 모든 제공자 타입에 대해 공유 기본값이 있는 재사용 가능한 제공자 구성을 정의합니다.

## 빠른 비교

| 제공자              | 키               | 로컬 여부 | 강점                                                  |
| ------------------- | ---------------- | ------ | ----------------------------------------------------- |
| OpenAI              | `openai`         | 아니요 | 폭넓은 모델 선택, 도구 호출, 멀티모달                 |
| Anthropic           | `anthropic`      | 아니요 | 강력한 코딩, 확장된 사고, 큰 컨텍스트                 |
| Google              | `google`         | 아니요 | 빠른 추론, 경쟁력 있는 가격, 멀티모달                 |
| AWS Bedrock         | `amazon-bedrock` | 아니요 | 엔터프라이즈 기능, 여러 모델, AWS 통합                |
| Docker Model Runner | `dmr`            | 예     | API 비용 없음, 데이터 프라이버시, 오프라인 사용 가능  |
| 로컬 모델(Ollama / vLLM) | `ollama` / 사용자 지정 | 예 | API 비용 없음, 완전한 데이터 프라이버시, 모든 OpenAI 호환 서버 |

## 제공자 자격 증명

이 표에서 내장 제공자의 구성 키와 인증 방법을 찾을 수 있습니다. YAML에 시크릿을 넣지 않고 자격 증명을 제공하는 방법은 [시크릿 관리하기](../../guides/secrets/index.md)를 참고하세요. 설정 방법과 제공자별 재정의는 각 제공자 페이지에서 다룹니다.

| 제공자       | 별칭            | API 키 / 환경 변수              |
| -------------- | ---------------- | ----------------------------------- |
| [OpenAI](../openai/index.md) | `openai` | `OPENAI_API_KEY` |
| [Anthropic](../anthropic/index.md) | `anthropic` | `ANTHROPIC_API_KEY`(`token_key`로 재정의) |
| [Google Gemini](../google/index.md) | `google` | `GOOGLE_API_KEY` 또는 `GEMINI_API_KEY`(`token_key`로 재정의) |
| [AWS Bedrock](../bedrock/index.md) | `amazon-bedrock` | `AWS_BEARER_TOKEN_BEDROCK` 또는 표준 AWS 자격 증명 체인 |
| [Docker Model Runner](../dmr/index.md) | `dmr` | 없음(로컬) |
| ChatGPT(OpenAI 계정) | [`chatgpt`](../chatgpt/index.md) | 없음(`docker agent setup`으로 로그인) |
| OpenCode Zen   | `opencode`   | `OPENCODE_API_KEY`                  |
| OpenCode Go    | `opencode-go`    | `OPENCODE_API_KEY`                  |
| Mistral        | `mistral`        | `MISTRAL_API_KEY`                   |
| xAI (Grok)     | `xai`            | `XAI_API_KEY`                       |
| Nebius         | `nebius`         | `NEBIUS_API_KEY`                    |
| NVIDIA NIM     | `nvidia`         | `NVIDIA_API_KEY`                    |
| MiniMax        | `minimax`        | `MINIMAX_API_KEY`                   |
| Baseten        | `baseten`        | `BASETEN_API_KEY`                   |
| DaoXE          | `daoxe`          | `DAOXE_API_KEY`                     |
| OVHcloud       | `ovhcloud`       | `OVH_AI_ENDPOINTS_ACCESS_TOKEN`     |
| Groq           | `groq`           | `GROQ_API_KEY`                      |
| Fireworks AI   | `fireworks-ai`      | `FIREWORKS_API_KEY`                 |
| DeepSeek       | `deepseek`       | `DEEPSEEK_API_KEY`                  |
| Cerebras       | `cerebras`       | `CEREBRAS_API_KEY`                  |
| Together AI    | `togetherai`       | `TOGETHER_API_KEY`                  |
| Hugging Face   | `huggingface`    | `HF_TOKEN`                          |
| Cloudflare Workers AI | `cloudflare-workers-ai` | `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` |
| Moonshot AI    | `moonshotai`       | `MOONSHOT_API_KEY`                  |
| Vercel AI Gateway | `vercel`      | `AI_GATEWAY_API_KEY`                |
| Cloudflare AI Gateway | `cloudflare-ai-gateway` | `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_GATEWAY_ID` |
| Requesty       | `requesty`       | `REQUESTY_API_KEY`                  |
| OpenRouter     | `openrouter`     | `OPENROUTER_API_KEY`                |
| API Route      | `api-route`      | `API_ROUTE_API_KEY`                 |
| Atlas Cloud    | [`atlascloud`](../atlascloud/index.md) | `ATLASCLOUD_API_KEY`                |
| Azure OpenAI   | `azure`          | `AZURE_API_KEY` + `base_url`(키는 `token_key`로 재정의) |
| [Ollama](../local/index.md) | `ollama` | 없음(로컬. `base_url`은 선택 사항) |
| GitHub Copilot | `github-copilot` | `GITHUB_TOKEN` 또는 `GH_TOKEN`(`copilot` 범위가 있는 PAT) |

## 추가 내장 제공자

[자격 증명 표](#provider-credentials)에는 핵심 제공자뿐 아니라 내장 별칭도 포함되어 있습니다. 아래의 인라인 형식을 사용하여 하나를 선택하세요.

```bash
# Use built-in providers inline
agents:
  root:
    model: mistral/mistral-large-latest
```

!!! tip "Tip"

    **여러 공급자를 사용하는 팀**

    복잡한 추론에는 비싼 모델을, 일상적인 작업에는 더 저렴한 모델이나 로컬 모델을 사용하세요. 아래 예제를 참고하세요.

## 여러 제공자 사용하기

같은 구성에서 에이전트마다 다른 제공자를 사용할 수 있습니다.

```yaml
models:
  claude:
    provider: anthropic
    model: claude-sonnet-5
    max_tokens: 64000
  gpt:
    provider: openai
    model: gpt-5.6-sol
  local:
    provider: dmr
    model: ai/qwen3

agents:
  root:
    model: claude # coordinator uses Claude
    sub_agents: [coder, helper]
  coder:
    model: gpt # coder uses GPT-5
  helper:
    model: local # helper runs locally for free
```

내장 제공자 ID는 models.dev 카탈로그를 따릅니다. 레거시 ID인 `fireworks`, `together`, `moonshot`, `opencode-zen`은 각각 `fireworks-ai`, `togetherai`, `moonshotai`, `opencode`로 계속 허용됩니다. 새 구성에는 정식 ID를 사용하세요. 이전 버전의 Docker Agent 바이너리는 이를 인식하지 못할 수 있습니다. API 모델 이름, URL, 환경 변수는 변경되지 않았습니다. 사용자 지정 제공자 정의가 내장 ID보다 우선합니다.
