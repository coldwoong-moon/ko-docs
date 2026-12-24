<!-- 원문: https://docs.langchain.com/langsmith/self-host-environment-variables | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Helm 차트에서 환경 변수 구성하기

commonEnv와 extraEnv를 사용해 Helm 차트에서 LangSmith 서비스 전반의 환경 변수를 구성하는 방법입니다.

LangSmith Helm 차트는 서비스에 환경 변수를 주입하는 두 가지 방법인 `commonEnv`와 `extraEnv`를 제공합니다. 둘의 차이를 이해하면 배포를 올바르게 구성하고 런타임 오류를 피하는 데 도움이 됩니다.

## commonEnv

`commonEnv`는 `values.yaml`의 최상위 필드로, **`playground`와 `aceBackend` 서비스를 제외한 모든 디플로이먼트와 스테이트풀셋**에 적용됩니다. 이 두 서비스는 샌드박스 처리되어 `commonEnv` 값을 받지 않습니다.

사용자 지정 CA 인증서 경로, 프록시 설정, 플랫폼 전체에 영향을 주는 기능 플래그처럼 변수를 대부분의 서비스에서 동시에 사용할 수 있어야 할 때 `commonEnv`를 사용하세요.

```yaml
commonEnv:
  - name: MY_ENV_VAR
    value: "my-value"
```

### commonEnv를 받는 서비스

다음 서비스는 `commonEnv`를 받습니다.

- `backend`
- `platformBackend`
- `queue`
- `ingestQueue`
- `frontend`
- `hostBackend`

### commonEnv를 받지 않는 서비스

다음 서비스는 샌드박스 처리되어 `commonEnv`를 받지 **않습니다**.

- `playground`
- `aceBackend`

이러한 서비스에 환경 변수를 설정하려면 해당 서비스의 `extraEnv`를 직접 사용하세요.

```yaml
playground:
  deployment:
    extraEnv:
      - name: MY_ENV_VAR
        value: "my-value"

aceBackend:
  deployment:
    extraEnv:
      - name: MY_ENV_VAR
        value: "my-value"
```

## extraEnv

`extraEnv`는 특정 서비스에만 환경 변수를 추가하는 서비스별 필드입니다. `extraEnv`를 지원하는 각 서비스는 `<service>.deployment.extraEnv` 아래에 이를 제공합니다.

변수가 한 서비스에만 적용되거나, `commonEnv`가 미치지 않는 `playground`나 `aceBackend`에 변수를 설정해야 할 때 `extraEnv`를 사용하세요.

```yaml
backend:
  deployment:
    extraEnv:
      - name: MY_BACKEND_VAR
        value: "backend-value"
```

## 중복 변수 이름 금지

차트는 `detectDuplicates` 헬퍼를 사용해 각 서비스의 환경 변수 이름을 검증합니다. 한 서비스의 합쳐진 변수 목록(`commonEnv`, `extraEnv`, 차트가 관리하는 변수에서 추가된 것 포함)에 같은 변수 이름이 두 번 이상 나타나면 Helm이 템플릿 렌더링 중에 다음과 같은 오류로 실패합니다.

```
Duplicate keys detected: [MY_ENV_VAR]
```

이를 해결하려면 각 변수 이름이 서비스마다 정확히 한 번만 나타나도록 `commonEnv`나 서비스의 `extraEnv` 중 한쪽에서 중복을 제거하세요.

!!! warning

    차트가 관리하는 변수(Helm 차트가 내부적으로 설정)도 중복 감지에 포함됩니다. 차트가 이미 관리하는 변수라면 `commonEnv`나 `extraEnv`에 그 이름을 추가하지 마세요. 차트가 기본으로 설정하는 변수를 확인하려면 [차트 값 파일](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/values.yaml)을 검토하세요.

## 예제: 대부분의 서비스에 변수를 설정하고 하나에서만 재정의하기

대부분의 서비스에 공통 값을 사용하면서 특정 서비스에서 재정의하려면, `commonEnv`에 값을 설정하고 해당 서비스의 `extraEnv`에 재정의를 추가하세요. `playground`와 `aceBackend`는 `commonEnv`를 받지 않으므로 이 서비스의 변수는 항상 자체 `extraEnv`로 설정해야 합니다.

```yaml
# Apply to all services that receive commonEnv
commonEnv:
  - name: SSRF_ALLOW_K8S_INTERNAL
    value: "true"

# playground does not receive commonEnv — set it directly
playground:
  deployment:
    extraEnv:
      - name: SSRF_ALLOW_K8S_INTERNAL
        value: "true"
      - name: SSRF_ALLOW_PRIVATE_IPS_PLAYGROUND
        value: "true"
```

## 자주 쓰는 기능 플래그

### 배치 실행 저장 로깅 줄이기

기본적으로 LangSmith는 Go 기반 수집 큐로 저장하는 실행 배치마다 성공 메시지를 기록합니다. 대량의 트레이스를 처리하는 배포에서는 로그가 지나치게 많아질 수 있습니다.

`FF_PERSIST_BATCHED_RUNS_SUCCESS_LOGGING`의 기본값은 `true`이며, `ingestQueue.enabled`가 `true`(기본값)이면 `commonEnv`를 통해 모든 서비스에 주입됩니다. 이 성공 로그 메시지를 비활성화하려면 `commonEnv`에서 재정의하세요.

```yaml
commonEnv:
  - name: FF_PERSIST_BATCHED_RUNS_SUCCESS_LOGGING
    value: "false"
```

!!! note

    이 플래그를 `false`로 설정하면 배치별 성공 메시지만 표시되지 않습니다. 오류는 계속 기록됩니다.

## 관련 페이지

- [확장을 위한 LangSmith 구성하기](https://docs.langchain.com/langsmith/self-host-scale)
- [플레이그라운드 환경 설정](self-host-playground-environment-settings.md)
- [LangSmith Helm 차트 values.yaml](https://github.com/langchain-ai/helm/blob/main/charts/langsmith/values.yaml)
