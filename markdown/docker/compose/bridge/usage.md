<!-- 원문: https://docs.docker.com/compose/bridge/usage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 기본 Compose Bridge 변환 사용하기

**요구 사항:** Docker Desktop 4.43.0 이상

Compose Bridge에는 Compose 구성을 Kubernetes 매니페스트 집합으로 자동 변환하는 내장 변환이 포함되어 있습니다.

`compose.yaml` 파일을 바탕으로 다음을 만듭니다.

- 모든 자원을 격리하고 다른 배포의 자원과 충돌하지 않게 하는 [Namespace](https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/)
- Compose 애플리케이션의 모든 [config](../../reference/compose-file/configs.md) 자원에 대한 항목이 있는 [ConfigMap](https://kubernetes.io/docs/concepts/configuration/configmap/)
- 애플리케이션 서비스를 위한 [Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/). Kubernetes 클러스터에서 지정한 수의 애플리케이션 인스턴스가 유지되게 합니다.
- 서비스 간 통신에 사용하는, 서비스가 노출한 포트를 위한 [Service](https://kubernetes.io/docs/concepts/services-networking/service/)
- 서비스가 게시한 포트를 위한 [Service](https://kubernetes.io/docs/concepts/services-networking/service/). Docker Desktop이 호스트에서도 같은 포트를 노출하도록 유형은 `LoadBalancer`입니다.
- `compose.yaml` 파일에 정의된 네트워킹 토폴로지를 복제하는 [네트워크 정책](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
- Docker Desktop이 볼륨 생성을 관리하도록 `hostpath` 스토리지 클래스를 사용하는, 볼륨을 위한 [PersistentVolumeClaim](https://kubernetes.io/docs/concepts/storage/persistent-volumes/)
- 인코딩된 시크릿이 있는 [Secret](https://kubernetes.io/docs/concepts/configuration/secret/). 테스트 환경에서 로컬로 사용하도록 설계되었습니다.

Docker Desktop 전용 Kustomize 오버레이도 제공합니다.

- 호스트에 포트를 노출해야 하는 서비스를 위한 `Loadbalancer`
- 볼륨 프로비저닝을 더 효과적으로 처리하기 위해 Docker Desktop 스토리지 프로비저너 `desktop-storage-provisioner`를 사용하는 `PersistentVolumeClaim`
- 모든 자원을 연결하는 `Kustomization.yaml` 파일

Compose 파일이 서비스에 `models` 섹션을 정의하면 Compose Bridge는 서비스가 Docker Model Runner를 통해 모델을 찾아 사용할 수 있도록 배포를 자동으로 구성합니다.

선언된 각 모델에 대해 변환은 두 개의 환경 변수를 주입합니다.

- `<MODELNAME>_URL`: 해당 모델을 제공하는 Docker Model Runner의 엔드포인트
- `<MODELNAME>_MODEL`: 모델의 이름 또는 식별자

`endpoint_var`와 `model_var`를 사용해 이 변수 이름을 선택적으로 사용자 지정할 수 있습니다.

기본 변환은 두 가지 오버레이를 생성합니다. 하나는 Docker Model Runner의 로컬 인스턴스를 사용하는 Docker Desktop용이고, 다른 하나는 파드에 Docker Model Runner를 배포하는 데 관련된 모든 Kubernetes 자원이 있는 `model-runner` 오버레이입니다.

| 환경    | 엔드포인트                                        |
| -------------- | ----------------------------------------------- |
| Docker Desktop | `http://host.docker.internal:12434/engines/v1/` |
| Kubernetes     | `http://model-runner/engines/v1/`               |

자세한 내용은 [Model Runner 사용하기](use-model-runner.md)를 참고하세요.

## 기본 Compose Bridge 변환 사용하기

기본 변환으로 Compose 파일을 변환하려면 다음과 같이 합니다.

```console
$ docker compose bridge convert
```

Compose는 현재 디렉터리에서 `compose.yaml` 파일을 찾아 Kubernetes 매니페스트를 생성합니다.

출력 예는 다음과 같습니다.

```console
$ docker compose -f compose.yaml bridge convert
Kubernetes resource backend-deployment.yaml created
Kubernetes resource frontend-deployment.yaml created
Kubernetes resource backend-expose.yaml created
Kubernetes resource frontend-expose.yaml created
Kubernetes resource 0-my-project-namespace.yaml created
Kubernetes resource default-network-policy.yaml created
Kubernetes resource backend-service.yaml created
Kubernetes resource frontend-service.yaml created
Kubernetes resource kustomization.yaml created
Kubernetes resource backend-deployment.yaml created
Kubernetes resource frontend-deployment.yaml created
Kubernetes resource backend-service.yaml created
Kubernetes resource frontend-service.yaml created
Kubernetes resource kustomization.yaml created
Kubernetes resource model-runner-configmap.yaml created
Kubernetes resource model-runner-deployment.yaml created
Kubernetes resource model-runner-service.yaml created
Kubernetes resource model-runner-volume-claim.yaml created
Kubernetes resource kustomization.yaml created
```

생성된 모든 파일은 프로젝트의 `/out` 디렉터리에 저장됩니다.

## 생성된 매니페스트 배포하기

!!! important "Important"

    Compose Bridge 변환을 배포하기 전에 Docker Desktop에서 [Kubernetes를 활성화](https://docs.docker.com/desktop/settings-and-maintenance/settings/#kubernetes)했는지 확인하세요.

매니페스트가 생성되면 로컬 Kubernetes 클러스터에 배포합니다.

```console
$ kubectl apply -k out/overlays/desktop/
```

!!! tip "Tip"

    Compose 파일 뷰어에서 Compose 프로젝트를 변환해 Kubernetes 클러스터에 배포할 수 있습니다.

    Docker 계정에 로그인했는지 확인하고, **Containers** 뷰에서 컨테이너로 이동한 다음, 오른쪽 위 모서리에서 **View configurations**를 선택하고 이어서 **Convert and Deploy to Kubernetes**를 선택합니다.

## 추가 명령

다른 디렉터리에 있는 `compose.yaml` 파일을 변환하려면 다음과 같이 합니다.

```console
$ docker compose -f <path-to-file>/compose.yaml bridge convert
```

사용할 수 있는 모든 플래그를 보려면 다음을 실행합니다.

```console
$ docker compose bridge convert --help
```

## 다음 단계

- [Compose Bridge를 사용자 지정하는 방법 살펴보기](customize.md)
- [Model Runner 사용하기](use-model-runner.md)
