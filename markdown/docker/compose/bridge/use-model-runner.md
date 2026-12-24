<!-- 원문: https://docs.docker.com/compose/bridge/use-model-runner/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose Bridge에서 Docker Model Runner 사용하기

Compose Bridge는 모델을 인식하는 배포를 지원합니다. LLM을 호스팅하고 제공하는 가벼운 서비스인 Docker Model Runner를 배포하고 구성할 수 있습니다.

이렇게 하면 LLM을 사용하는 서비스의 수동 설정이 줄어들고 Docker Desktop과 Kubernetes 환경에서 배포가 일관되게 유지됩니다.

`compose.yaml` 파일에 `models` 최상위 요소가 있으면 Compose Bridge는 다음과 같이 합니다.

- 각 모델의 엔드포인트와 이름에 대한 환경 변수를 자동으로 주입합니다.
- Docker Desktop과 Kubernetes에 대해 모델 엔드포인트를 다르게 구성합니다.
- Helm 값에서 활성화하면 선택적으로 Kubernetes에 Docker Model Runner를 배포합니다.

## Model Runner 설정 구성하기

기본 Compose Bridge 변환은 Kustomize 오버레이를 생성합니다. 이 오버레이의 Model Runner 설정을 변경하려면 [Model Runner 템플릿](customize.md#model-runner-templates)을 사용자 지정하세요.

변환이 Helm 차트를 생성한다면 아래의 Helm 값을 사용하세요.

```yaml
# Model Runner settings
modelRunner:
    # Set to false for Docker Desktop (uses host instance)
    # Set to true for standalone Kubernetes clusters
    enabled: false
    # Endpoint used when enabled=false (Docker Desktop)
    hostEndpoint: "http://host.docker.internal:12434/engines/v1/"
    # Deployment settings when enabled=true
    image: "docker/model-runner:latest"
    imagePullPolicy: "IfNotPresent"
    # GPU support
    gpu:
        enabled: false
        vendor: "nvidia" # nvidia or amd
        count: 1
    # Node scheduling (uncomment and customize as needed)
    # nodeSelector:
    #   accelerator: nvidia-tesla-t4
    # tolerations: []
    # affinity: {}

    # Security context
    securityContext:
        allowPrivilegeEscalation: false
    # Environment variables (uncomment and add as needed)
    # env:
    #   DMR_ORIGINS: "http://localhost:31246"
    resources:
        limits:
            cpu: "1000m"
            memory: "2Gi"
        requests:
            cpu: "100m"
            memory: "256Mi"
    # Storage for models
    storage:
        size: "100Gi"
        storageClass: "" # Empty uses default storage class
    # Models to pre-pull
    models:
        - ai/qwen2.5:latest
        - ai/mxbai-embed-large
```

## Model Runner 배포하기

### Docker Desktop

`modelRunner.enabled`가 `false`이면 Compose Bridge는 호스트에서 실행 중인 Docker Model Runner에 연결하도록 워크로드를 구성합니다.

```text
http://host.docker.internal:12434/engines/v1/
```

엔드포인트는 서비스 컨테이너에 자동으로 주입됩니다.

### Kubernetes

`modelRunner.enabled`가 `true`이면 Compose Bridge는 생성된 매니페스트를 사용해 클러스터에 Docker Model Runner를 배포합니다. 여기에는 다음이 포함됩니다.

- Deployment: `docker-model-runner` 컨테이너를 실행합니다.
- Service: 포트 `80`을 노출합니다(컨테이너 포트 `12434`에 매핑).
- `PersistentVolumeClaim`: 모델 파일을 저장합니다.

`modelRunner.enabled` 설정은 클러스터 안의 `model-runner-deployment`에 대한 복제본 수도 결정합니다.

- `true`이면 Kubernetes 배포 복제본 수가 1로 설정되고 Docker Model Runner가 클러스터에 배포됩니다.
- `false`이면 Kubernetes 배포 복제본 수가 0입니다(클러스터 안에 Model Runner 없음). Docker Desktop에서는 위에서 설명한 대로 워크로드가 여전히 호스트 Model Runner에 연결됩니다.
