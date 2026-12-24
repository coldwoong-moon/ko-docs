<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/webhook/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Webhook 도구

_Slack, Discord, Telegram, IFTTT 등으로 안정적으로 알림을 보냅니다._

## 개요

webhook 도구 세트는 **사용자가 구성한** 대상으로 알림을 전달합니다. 에이전트는 메시지 텍스트만 제공하며 URL을 보거나 선택하지 못합니다. 웹훅 URL은 그 자체가 자격 증명이기 때문입니다(Slack과 Mattermost는 비밀 경로를, Discord는 토큰을, IFTTT는 키를, Telegram은 봇 토큰을 포함합니다).

이 도구는 범용 HTTP 클라이언트가 아닙니다. 그 역할은 [`api`](../api/index.md) 도구 세트가 맡습니다. webhook 도구 세트는 *전달*을 책임집니다.

- **최소 한 번 전달.** 일시적 실패(`429`, `5xx`, 네트워크 오류)는 서버의 `Retry-After`를 준수하면서 지수 백오프로 재시도합니다. `4xx`는 영구적 실패이므로 재시도를 낭비하지 않고 즉시 실패합니다.
- **논블로킹.** 알림이 대기열에 들어가는 즉시 호출이 반환되므로, 느리거나 재시도 중인 엔드포인트가 에이전트의 턴을 지연시키지 않습니다. **최종적으로 전달에 실패한 경우에만** 에이전트에 메시지가 돌아옵니다.
- **폭주 방지.** 짧은 시간 안에 같은 대상으로 보내는 동일한 메시지는 억제되고 알림 속도가 제한되므로, 루프에 빠진 에이전트가 채널을 메시지로 뒤덮을 수 없습니다.
- **공급자별 페이로드.** 각 서비스의 전송 형식이 자동으로 적용됩니다.

## 구성

대상은 `webhook_config`에 지정합니다. 비밀 정보에는 `${env.VAR}`을 사용하세요. 값은 호출 시점에 확장되며 구성 파일에 저장되지 않습니다.

```yaml
toolsets:
  - type: webhook
    webhook_config:
      provider: slack
      url: ${env.SLACK_WEBHOOK_URL}
```

| 필드 | 필수 | 설명 |
| --- | --- | --- |
| `url` | 예 | 웹훅 엔드포인트입니다. 보통 비밀 정보를 포함하므로 `${env.VAR}`을 권장합니다. |
| `provider` | 아니요 | 페이로드 형태입니다(기본값 `generic`). |
| `headers` | 아니요 | 토큰으로 인증하는 엔드포인트를 위한 추가 헤더입니다. |
| `chat_id` | 아니요 | 대상 채팅입니다. `provider: telegram`에는 필수입니다. |

도구 세트의 `timeout`(초)은 요청별 HTTP 타임아웃을 재정의합니다.

## 공급자

| 공급자 | 전송되는 페이로드 | 비밀 정보의 위치 |
| --- | --- | --- |
| `slack`, `mattermost`, `rocketchat`, `googlechat`, `teams`, `generic` | `{"text": message}` | 비밀 웹훅 URL |
| `discord` | `{"content": message}` | 웹훅 URL에 있는 토큰 |
| `ifttt` | `{"value1": message, "value2": …, "value3": …}` | 웹훅 URL에 있는 키 |
| `telegram` | `{"chat_id": …, "text": message}` | URL에 있는 봇 토큰과 `chat_id` |

별칭도 사용할 수 있습니다. `msteams`/`microsoft_teams` → `teams`, `google_chat`/`gchat` → `googlechat`, `rocket.chat` → `rocketchat`.

### 서비스별 예시

```yaml
# Slack / Mattermost / Rocket.Chat — the URL is the credential
toolsets:
  - type: webhook
    webhook_config:
      provider: slack
      url: ${env.SLACK_WEBHOOK_URL}
```

```yaml
# Discord — the token is part of the webhook URL
toolsets:
  - type: webhook
    webhook_config:
      provider: discord
      url: ${env.DISCORD_WEBHOOK_URL}
```

```yaml
# Telegram — bot token in the URL, chat_id selects the destination chat
toolsets:
  - type: webhook
    webhook_config:
      provider: telegram
      url: https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage
      chat_id: "123456789"
```

```yaml
# IFTTT — the key is part of the trigger URL
toolsets:
  - type: webhook
    webhook_config:
      provider: ifttt
      url: https://maker.ifttt.com/trigger/build_failed/with/key/${env.IFTTT_KEY}
```

```yaml
# Generic endpoint authenticating with a bearer token
toolsets:
  - type: webhook
    webhook_config:
      provider: generic
      url: https://alerts.example.com/notify
      headers:
        Authorization: Bearer ${env.ALERTS_TOKEN}
```

## `send_webhook`

| 매개변수 | 필수 | 설명 |
| --- | --- | --- |
| `message` | 예 | 전달할 메시지 텍스트입니다. |
| `value2`, `value3` | 아니요 | 추가 IFTTT 데이터 필드입니다(`provider: ifttt`). |

대기열에 들어가면 즉시 반환합니다. 성공하면 더 이상 아무 일도 일어나지 않으며, 최종적으로 전달에 실패하면 에이전트가 이를 알리는 메시지를 받습니다.

## 예

```yaml
agents:
  root:
    model: openai/gpt-5-mini
    instruction: If a check fails, notify the team with send_webhook.
    toolsets:
      - type: webhook
        webhook_config:
          provider: slack
          url: ${env.SLACK_WEBHOOK_URL}
```

!!! note "Note"

    공개되지 않은 주소로 보내는 요청은 거부되며(SSRF에 안전한 HTTP 클라이언트), 구성된 URL은 모델이나 오류 메시지에 절대 다시 표시되지 않습니다.
