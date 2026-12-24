<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/github-copilot/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# GitHub Copilot

_기존 GitHub 구독을 통해 Docker Agent에서 GitHub Copilot이 호스팅하는 모델을 사용합니다._

## 개요

GitHub Copilot은 `https://api.githubcopilot.com`에서 OpenAI 호환 Chat Completions API를 노출합니다. Docker Agent는 이를 `github-copilot` 제공자로 기본 지원하므로, 유료 GitHub Copilot 구독이 있는 사용자는 누구나 Docker Agent에서 자신의 사용 권한을 재사용할 수 있습니다.

## 사전 요구 사항

- 활성 상태의 **GitHub Copilot** 구독(Individual, Business 또는 Enterprise)
- `copilot` 범위가 있고 `GITHUB_TOKEN` 또는 `GH_TOKEN`으로 내보낸 **개인용 액세스 토큰**. 둘 다 설정되어 있으면 `GITHUB_TOKEN`이 우선합니다.

```bash
export GITHUB_TOKEN="ghp_..."
```

## 평가 실행하기

평가 사례(`docker agent eval`)는 격리된 컨테이너에서 실행됩니다. 제공자 전용 API 키와 달리 `GITHUB_TOKEN`과 `GH_TOKEN`은 평가 컨테이너에 자동으로 전달되지 **않습니다**. GitHub 토큰은 모델 API 키보다 훨씬 넓은 접근 권한을 부여하기 때문입니다. 토큰을 명시적으로 전달하세요.

```bash
docker agent eval agent.yaml ./evals -e GITHUB_TOKEN
```

`--env-from-file`을 사용할 때의 동작을 포함한 자세한 내용은 [평가](../../features/evaluation/index.md#provider-credentials)를 참고하세요.

## 구성

### 인라인

```yaml
agents:
  root:
    model: github-copilot/gpt-5.6-sol
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

```yaml
models:
  copilot:
    provider: github-copilot
    model: gpt-5.6-sol
    temperature: 0.7
    max_tokens: 4000

agents:
  root:
    model: copilot
```

## 사용 가능한 모델

호출할 수 있는 정확한 모델 집합은 Copilot 요금제에 따라 다릅니다. 현재 가장 일반적으로 사용할 수 있는 모델은 다음과 같습니다.

| 모델                | 적합한 용도                           |
| -------------------- | -------------------------------------- |
| `gpt-5.6-sol`       | 멀티모달, 균형 잡힌 성능            |
| `gpt-5.6-terra`     | 빠르고 저렴함                       |
| `claude-sonnet-5`   | 강력한 코딩 및 분석                 |
| `gemini-3.5-flash`  | Google의 모델, 큰 컨텍스트          |
| `grok-4.5`          | xAI의 추론 중심 모델                |

현재 모델 목록은 [GitHub Copilot 문서](https://docs.github.com/en/copilot)에서 확인하세요.

## `Copilot-Integration-Id` 헤더

GitHub의 Copilot API는 `Copilot-Integration-Id` 헤더가 없는 요청을 `Bad Request` 오류로 거부합니다. Docker Agent는 `github-copilot` 제공자에 대해 `copilot-developer-cli`를 자동으로 보내므로, PAT 기반 사용이 별도 설정 없이 작동합니다.

`vscode-chat` 등이 아니라 `copilot-developer-cli`를 선택한 이유는 이것이 OAuth 토큰과 개인용 액세스 토큰 **모두에** 대해 Copilot API가 받아들이는 통합 ID이기 때문입니다. 대부분의 Docker Agent 사용자는 `GITHUB_TOKEN`으로 내보낸 PAT로 인증하며, 이러한 토큰에서는 `vscode-chat`이 거부됩니다.

다른 통합 ID를 보내야 한다면(예: 조직이 특정 값을 허용 목록에 올린 경우) `provider_opts.http_headers`로 재정의할 수 있습니다.

```yaml
models:
  copilot:
    provider: github-copilot
    model: gpt-5.6-sol
    provider_opts:
      http_headers:
        Copilot-Integration-Id: my-custom-integration
```

헤더 이름은 대소문자를 구분하지 않고 일치시키므로 `copilot-integration-id`도 작동합니다.

## Chat Completions와 Responses API 비교

GitHub Copilot은 두 엔드포인트, 즉 레거시 `/chat/completions`와 최신 `/responses` 뒤에서 OpenAI 모델을 프록시합니다. 최신 모델(`gpt-5` 제품군, Codex 변형 등)은 `/responses`로만 서빙되며 `/chat/completions`를 `400 Bad Request`로 거부합니다. Docker Agent는 모델별로 올바른 엔드포인트를 자동으로 선택하므로 일반적인 경우에는 구성이 필요하지 않습니다.

둘 중 하나를 강제해야 한다면 `api_type`을 명시적으로 설정하세요.

```yaml
models:
  copilot:
    provider: github-copilot
    model: gpt-5.6-sol
    provider_opts:
      api_type: openai_responses # or openai_chatcompletions
```

## 사용자 지정 HTTP 헤더

`provider_opts.http_headers`는 GitHub Copilot뿐 아니라 모든 OpenAI 호환 제공자에서 작동하는 범용 우회 수단입니다. 모든 키/값 쌍이 나가는 모든 요청에 추가됩니다.

```yaml
models:
  my_model:
    provider: openai
    model: gpt-5.6-sol
    provider_opts:
      http_headers:
        X-Request-Source: docker-agent
        X-Tenant-Id: my-team
```

## 작동 방식

GitHub Copilot은 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 타입:** OpenAI 호환. 모델에 따라 Chat Completions 또는 Responses를 자동으로 선택
- **기본 URL:** `https://api.githubcopilot.com`
- **토큰 변수:** `GITHUB_TOKEN`, 없으면 `GH_TOKEN`으로 폴백
- **기본 헤더:** `Copilot-Integration-Id: copilot-developer-cli`

이는 OpenAI와 같은 클라이언트가 사용된다는 뜻이므로, 기반 모델이 지원하는 경우 Docker Agent가 지원하는 모든 OpenAI 기능(도구 호출, 구조화된 출력, 멀티모달 입력 등)을 사용할 수 있습니다.
