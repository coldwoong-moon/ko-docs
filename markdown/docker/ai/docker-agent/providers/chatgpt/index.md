<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/chatgpt/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# ChatGPT(OpenAI 계정)

_OpenAI 계정으로 로그인하여 Docker Agent에서 ChatGPT 구독을 사용합니다. API 키가 필요 없습니다._

## 개요

`chatgpt` 제공자는 `OPENAI_API_KEY` 대신 ChatGPT 계정으로 인증합니다(OpenAI의 Codex CLI에서 사용하는 것과 같은 "Sign in with ChatGPT" 흐름). 사용량은 토큰당 지불하는 API 크레딧이 아니라 ChatGPT Plus, Pro 또는 Business 요금제에서 차감됩니다.

내부적으로 Docker Agent는 OpenAI Responses API를 통해 `gpt-5` 모델 제품군을 서빙하는 ChatGPT Codex 백엔드(`https://chatgpt.com/backend-api/codex`)와 통신합니다. GPT-5.6(Sol/Terra/Luna)도 여기서 서빙됩니다. GPT-5.2와 GPT-5.3-Codex는 ChatGPT 로그인에서 사용 중단되었습니다.

## 사전 요구 사항

- 유료 **ChatGPT** 구독(Plus, Pro 또는 Business)
- 로그인을 실행하는 컴퓨터의 브라우저(OAuth 흐름은 고정된 `localhost:1455` 콜백을 사용함)

## 로그인

```bash
docker agent setup
```

제공자 목록에서 **chatgpt**를 선택하세요. 마법사는 API 키를 묻는 대신 브라우저에서 ChatGPT 로그인 페이지를 열고, 결과로 받은 OAuth 자격 증명을 Docker Agent 구성 디렉터리에 저장합니다(`~/.config/cagent/chatgpt-auth.json`, 소유자 전용 권한). 액세스 토큰은 자동으로 갱신되며, 갱신 토큰이 취소된 경우에만 다시 로그인하면 됩니다.

관련 명령은 다음과 같습니다.

```bash
docker agent doctor                        # the chatgpt row shows the credential state
rm ~/.config/cagent/chatgpt-auth.json      # sign out (remove the stored sign-in)
```

## 구성

### 인라인

```yaml
agents:
  root:
    model: chatgpt/gpt-5.6
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

```yaml
models:
  gpt:
    provider: chatgpt
    model: gpt-5.6
    thinking_budget: medium

agents:
  root:
    model: gpt
```

## 사용 가능한 모델

Codex 백엔드는 ChatGPT 요금제에서 사용할 수 있는 모델을 서빙하며, 일반적으로 다음과 같습니다.

| 모델                 | 적합한 용도                           |
| -------------------- | -------------------------------------- |
| `gpt-5.6`            | `gpt-5.6-sol`의 별칭. 범용, 강력한 추론 |
| `gpt-5.6-sol`        | 프런티어 모델, 가장 유능함            |
| `gpt-5.6-terra`      | 일상적인 작업용                       |
| `gpt-5.6-luna`       | 대량 처리, 비용 효율적                |
| `gpt-5.2`            | ChatGPT 로그인에서 사용 중단됨        |
| `gpt-5.2-codex`      | ChatGPT 로그인에서 사용 중단됨        |

effort 선택기는 GPT-5.6 제품군에서 Low/Medium/High/XHigh/Max를 표시합니다(Minimal 없음).

## 작동 방식

- **인증:** `docker agent setup` 로그인은 `auth.openai.com`을 대상으로 OAuth 2.0 인증 코드 + PKCE 흐름을 실행합니다. 저장된 로그인은 자격 증명 검사(doctor, `first_available`, 자동 모델 선택)에 가상 변수 `CHATGPT_OAUTH_TOKEN`으로 노출됩니다.
- **API:** 요청은 Responses API로만 전송됩니다. 백엔드에 Chat Completions 엔드포인트가 없으므로 `api_type`이 자동으로 고정됩니다.
- **요청 형태:** 백엔드는 상태 비저장 요청(`store: false`)과 최상위 `instructions` 필드를 요구하므로, Docker Agent는 시스템 메시지를 그곳으로 옮깁니다. 클라이언트 측 샘플링 매개변수(`temperature`, `top_p`, `max_tokens`)는 백엔드에서 지원하지 않으므로 제외됩니다.

## 이미지 입력

`gpt-6.1-sol`처럼 이미지를 지원하는 모델에는 이미지를 첨부할 수 있습니다.

```bash
docker agent run examples/chatgpt-images.yaml --exec \
  --attach examples/chatgpt-images.png "Describe the shapes and colors."
```

샘플에는 파란색 배경 중앙에 빨간색 정사각형이 있습니다. 실행하려면 ChatGPT 로그인과 선택한 모델에 대한 접근 권한이 필요합니다. `gpt-6.1-sol`의 이미지 입력은 일치하는 OpenAI 카탈로그 항목에서 추론되므로 `capabilities` 재정의가 필요하지 않습니다.

models.dev에 직접적인 `chatgpt/<model>` 항목이 없으면 Docker Agent는 **이미지 입력에 한해** 일치하는 `openai/<model>` 항목을 사용합니다. 이는 `--attach` 이미지와 MCP 도구가 반환하는 이미지 콘텐츠(예: 스크린샷) 모두에 적용됩니다. 도구 이미지는 텍스트 함수 호출 출력과 함께 후속 사용자 메시지로 전송됩니다. PDF, 오디오, 비디오 지원, 가격, 컨텍스트 제한, 도구 지원, 출력 기능, `max_tokens`는 상속되지 않습니다. 직접적인 ChatGPT 카탈로그 항목이 있으면 그 항목이 우선하며, 알 수 없는 모델은 텍스트 전용으로 유지됩니다.

카탈로그 기능을 의도적으로 재정의하거나 알 수 없는 모델의 지원을 선언하려면 [첨부 파일 기능 재정의](../../configuration/models/index.md#attachment-capability-overrides)를 참고하세요. 이미지 입력 지원이 이미지 생성이나 편집을 활성화하지는 않습니다.

## 토큰을 명시적으로 설정하기

`CHATGPT_OAUTH_TOKEN`은 다른 자격 증명처럼 설정할 수도 있습니다(셸 환경, `--env-from-file` 등). 명시적으로 설정한 값은 저장된 로그인보다 우선합니다. 이는 미리 발급한 액세스 토큰을 사용하는 짧은 CI 실행에 유용하지만, 이러한 토큰은 만료되며 갱신되지 않는다는 점에 유의하세요.

## ChatGPT 구독과 OpenAI API 키 비교

| | `chatgpt` | `openai` |
| --- | --- | --- |
| 자격 증명 | ChatGPT 계정 로그인 | `OPENAI_API_KEY` |
| 결제 | ChatGPT 요금제에 포함(속도 제한 있음) | 토큰당 지불 |
| 모델 | Codex 백엔드가 서빙하는 `gpt-5` 제품군 | 전체 OpenAI API 카탈로그 |
| 샘플링 제어(`temperature`, ...) | 지원되지 않음 | 지원됨 |
| 임베딩 / 재순위화 | 지원되지 않음 | 지원됨 |

두 자격 증명이 모두 구성된 경우 자동 모델 선택은 `openai`를 우선합니다. 구독을 사용하려면 `--model chatgpt/gpt-5.6`을 고정하거나 이름이 지정된 모델을 사용하세요.

!!! note "Note"

    Codex 백엔드 사용에는 ChatGPT와 Codex에 대한 OpenAI 약관이 적용됩니다. 로그인은 사용자별로 이루어지므로 저장된 자격 증명을 공유하지 마세요.
