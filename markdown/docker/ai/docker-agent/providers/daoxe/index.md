<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/daoxe/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DaoXE

_Docker Agent에서 DaoXE 모델을 사용합니다._

## 개요

[DaoXE](https://daoxe.com)는 여러 공급업체의 모델을 하나의 OpenAI 호환 엔드포인트로 제공하는 멀티 모델 LLM 게이트웨이입니다. Docker Agent는 DaoXE를 별칭 제공자로 기본 지원합니다.

## 설정

1. DaoXE 계정 대시보드에서 API 키를 만듭니다.
2. 환경 변수를 설정합니다.

    ```bash
    export DAOXE_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

```yaml
agents:
  root:
    model: daoxe/<model-id>
    description: Assistant using DaoXE
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

```yaml
models:
  daoxe_model:
    provider: daoxe
    model: <model-id>
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: daoxe_model
    description: Assistant using DaoXE
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

DaoXE의 카탈로그는 계정마다 다르며 시간이 지나면서 바뀝니다. 업스트림 공급업체가 새 모델을 출시하면 카탈로그에도 나타납니다. 계정에서 호출할 수 있는 모델 ID는 다음과 같이 나열합니다.

```bash
curl https://api.daoxe.com/v1/models \
  -H "Authorization: Bearer $DAOXE_API_KEY"
```

해당 응답에 있는 ID라면 무엇이든 `model` 값으로 사용할 수 있습니다. DaoXE에 대한 Docker Agent의 기본값은 `claude-sonnet-4-6`입니다.
