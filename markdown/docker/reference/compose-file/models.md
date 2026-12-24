<!-- 원문: https://docs.docker.com/reference/compose-file/models/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델

최상위 `models` 섹션은 Compose 애플리케이션이 사용하는 AI 모델을 선언합니다. 이런 모델은 일반적으로 OCI 아티팩트로 가져와 모델 러너가 실행하며, 서비스 컨테이너가 사용할 수 있는 API로 노출됩니다.

서비스는 `services` 최상위 요소 안의 [`models` 속성](container-spec.md#models)으로 명시적으로 권한을 부여받은 경우에만 모델에 접근할 수 있습니다.

## 예제

### 예 1

```yaml
services:
  app:
    image: app
    models:
      - ai_model


models:
  ai_model:
    model: ai/model
```

이 기본적인 예에서는 다음과 같습니다.

- app 서비스는 `ai_model`을 사용합니다.
- `ai_model`은 모델 러너가 가져와 제공하는 OCI 아티팩트(`ai/model`)로 정의됩니다.
- Docker Compose는 `AI_MODEL_URL` 같은 연결 정보를 컨테이너에 주입합니다.

### 예 2

```yaml
services:
  app:
    image: app
    models:
      my_model:
        endpoint_var: MODEL_URL

models:
  my_model:
    model: ai/model
    context_size: 1024
    runtime_flags: 
      - "--a-flag"
      - "--another-flag=42"
```

이 고급 설정에서는 다음과 같습니다.

- app 서비스는 긴 문법으로 `my_model`을 참조합니다.
- Compose는 모델 러너의 URL을 환경 변수 `MODEL_URL`로 주입합니다.

## 속성

- `model`(필수): 모델의 OCI 아티팩트 식별자입니다. Compose가 모델 러너를 통해 가져와 실행하는 대상입니다.
- `context_size`: 모델의 최대 토큰 컨텍스트 크기를 정의합니다.
- `runtime_flags`: 모델을 시작할 때 추론 엔진에 전달하는 원시 명령줄 플래그의 목록입니다.

## 추가 자료

`model` 사용에 대한 더 많은 예와 정보는 [Compose에서 AI 모델 사용하기](../../compose/how-tos/models-and-compose.md)를 참고하세요.
