<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/minimax/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MiniMax

_Docker Agent에서 MiniMax AI 모델을 사용합니다._

## 개요

MiniMax는 OpenAI 호환 API를 통해 AI 모델을 제공합니다. Docker Agent는 MiniMax를 별칭 제공자로 기본 지원합니다.

## 설정

1. [MiniMax](https://www.minimaxi.com/)에서 API 키를 받습니다.
2. 환경 변수를 설정합니다.

    ```bash
    export MINIMAX_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

MiniMax를 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: minimax/MiniMax-M2.5
    description: Assistant using MiniMax
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  minimax_model:
    provider: minimax
    model: MiniMax-M2.5
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: minimax_model
    description: Assistant using MiniMax
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

현재 모델 카탈로그는 [MiniMax 문서](https://www.minimaxi.com/document/introduction)를 확인하세요.

| 모델                    | 설명                                     |
| ------------------------ | ----------------------------------------------- |
| `MiniMax-M2.5`           | 최고 성능, 204K 컨텍스트                  |
| `MiniMax-M2.5-highspeed` | M2.5와 같지만 더 빠름(약 100 tps)              |
| `MiniMax-M2.1`           | 다국어 프로그래밍 기능         |
| `MiniMax-M2.1-highspeed` | M2.1의 더 빠른 변형(약 100 tps)               |
| `MiniMax-M2`             | 에이전트 기능, 고급 추론        |

## 작동 방식

MiniMax는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 유형:** OpenAI 호환(`openai`)
- **기본 URL:** `https://api.minimax.io/v1`
- **토큰 변수:** `MINIMAX_API_KEY`

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: minimax/MiniMax-M2.5
    description: Code assistant using MiniMax
    instruction: |
      You are an expert programmer using MiniMax M2.5.
      Write clean, well-documented code.
      Follow best practices for the language being used.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
