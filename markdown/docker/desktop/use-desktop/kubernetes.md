<!-- 원문: https://docs.docker.com/desktop/use-desktop/kubernetes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Kubernetes 뷰 살펴보기

Docker Desktop에는 독립 실행형 Kubernetes 서버와 클라이언트, 그리고 Docker CLI 통합이 포함되어 있어 로컬 머신에서 직접 Kubernetes 개발과 테스트를 할 수 있습니다.

Kubernetes 서버는 Docker 컨테이너 안에서 단일 노드 또는 멀티 노드 클러스터로 실행됩니다. 이 가벼운 구성을 통해 다른 Docker 기능과 병행하여 Kubernetes 기능을 살펴보고, 워크로드를 테스트하고, 컨테이너 오케스트레이션을 다룰 수 있습니다.

## Kubernetes 활성화

1. **Settings** > **Kubernetes**에서 **Enable Kubernetes**를 선택합니다.
2. 클러스터 프로비저닝 방법을 선택합니다.

    - **Kubeadm**은 단일 노드 클러스터를 생성하며, 버전은 Docker Desktop이 설정합니다.
    - **kind**는 멀티 노드 클러스터를 생성하며, 버전과 노드 수를 설정할 수 있습니다.
        각 클러스터 유형에 대한 자세한 내용은 [클러스터 프로비저닝 방법](#cluster-provisioning-method)을 참고하세요.

3. 선택 사항: Docker 명령을 사용할 때 내부 컨테이너를 보려면 **Show system containers (advanced)**를 선택합니다.
4. **Apply**를 선택합니다.

Docker Desktop은 Kubernetes 서버를 실행하는 데 필요한 이미지를 컨테이너로 설정합니다. `kubectl` 명령줄 도구는 다음과 같이 사용할 수 있습니다.

- Mac: Docker Desktop은 `kubectl`을 `/usr/local/bin/kubectl`에 설치합니다. Homebrew 또는 다른 방법으로 `kubectl`을 설치하여 충돌이 발생하면 `/usr/local/bin/kubectl`을 제거하세요.
- Windows: Docker Desktop은 모든 사용자용 설치의 경우 `C:\Program Files\Docker\Docker\resources\bin`에, 사용자별 설치의 경우 `%LOCALAPPDATA%\Programs\DockerDesktop\resources\bin`에 `kubectl.exe`를 설치합니다.
- Linux: [Kubernetes 설치 가이드](https://kubernetes.io/docs/tasks/tools/install-kubectl-linux/)에 따라 `kubectl`을 별도로 설치합니다. 바이너리가 `/usr/local/bin/kubectl`에 설치되어 있는지 확인하세요.

Docker Desktop 백엔드와 VM에서는 다음 작업도 실행됩니다.

- 인증서 및 클러스터 구성 생성
- Kubernetes 내부 구성 요소 다운로드 및 설치
- 클러스터 부팅
- 네트워킹 및 스토리지를 위한 추가 컨트롤러 설치

Kubernetes가 활성화되면 Docker Desktop Dashboard 바닥글과 Docker 메뉴에 상태가 표시됩니다.

사용 중인 Kubernetes 버전은 다음과 같이 확인할 수 있습니다.

```console
$ kubectl version
```

### 클러스터 프로비저닝 방법

Docker Desktop Kubernetes는 `kubeadm` 또는 `kind` 프로비저너로 프로비저닝할 수 있습니다.

`kubeadm`은 이전 프로비저너입니다. 단일 노드 클러스터를 지원하고, Kubernetes 버전을 선택할 수 없으며, `kind`보다 프로비저닝 속도가 느리고, [Enhanced Container Isolation](../enterprise/hardened-desktop/enhanced-container-isolation/index.md)(ECI)에서 지원되지 않습니다. 즉, ECI가 활성화되어 있으면 클러스터는 작동하지만 ECI의 보호를 받지 못합니다.

`kind`는 새로운 프로비저너입니다. 더 현실적인 Kubernetes 구성을 위해 멀티 노드 클러스터를 지원하고, Kubernetes 버전을 선택할 수 있으며, `kubeadm`보다 프로비저닝 속도가 빠르고, ECI에서 지원됩니다. ECI가 활성화되면 Kubernetes 클러스터가 권한 없는(unprivileged) Docker 컨테이너에서 실행되므로 더 안전합니다.

| 기능 | `kubeadm` | `kind` |
| :------ | :-----: | :--: |
| 멀티 노드 클러스터 지원 | 아니요 | 예 |
| Kubernetes 버전 선택 | 아니요 | 예 |
| 프로비저닝 속도 | 약 1분 | 약 30초 |
| ECI 지원 | 아니요 | 예 |
| containerd 이미지 저장소와 함께 작동 | 예 | 예 |
| Docker 이미지 저장소와 함께 작동 | 예 | 아니요 |

## 대시보드 뷰

Kubernetes 클러스터가 활성화되면 **Kubernetes** 뷰에 다음을 보여 주는 실시간 대시보드 뷰가 표시됩니다.

- 위쪽의 네임스페이스 선택기
- 선택한 네임스페이스에 있는 리소스(노드, 파드, 서비스, 디플로이먼트)의 실시간 목록
- 리소스가 생성, 삭제 또는 수정될 때의 자동 업데이트

## 설치 확인

클러스터가 실행 중인지 확인합니다.

```console
$ kubectl get nodes
NAME                 STATUS    ROLES            AGE       VERSION
docker-desktop       Ready     control-plane    3h        v1.29.1
```

kubectl이 다른 환경을 가리키고 있다면 Docker Desktop 컨텍스트로 전환합니다.

```console
$ kubectl config use-context docker-desktop
```

!!! tip "Tip"

    컨텍스트가 나타나지 않으면 다음을 시도해 보세요.

    - 명령 프롬프트 또는 PowerShell에서 명령을 실행합니다.
    - `KUBECONFIG` 환경 변수가 `.kube/config` 파일을 가리키도록 설정합니다.

`kubectl`에 대한 자세한 내용은 [`kubectl` 문서](https://kubernetes.io/docs/reference/kubectl/overview/)를 참고하세요.

## 클러스터 편집 또는 중지

Kubernetes가 활성화되어 있을 때 다음 작업을 할 수 있습니다.

- 구성을 수정하려면 **Edit cluster**를 선택합니다. 예를 들어 **kubeadm**과 **kind** 사이를 전환하거나 노드 수를 변경할 수 있습니다.
- 클러스터를 비활성화하려면 **Stop**을 선택합니다. 진행 상황이 표시되고 **Kubernetes** 뷰는 **Create cluster** 화면으로 돌아갑니다. 이 작업은 Kubernetes 컨테이너를 중지하고 제거하며, `/usr/local/bin/kubectl` 명령도 제거합니다.

## 클러스터 업그레이드

Kubernetes 클러스터는 Docker Desktop을 업데이트해도 자동으로 업그레이드되지 않습니다. 클러스터를 업그레이드하려면 **Kubernetes** 설정에서 **Reset cluster**를 수동으로 선택해야 합니다.

## Kubernetes 컨트롤 플레인 이미지용 사용자 지정 이미지 레지스트리 구성

Docker Desktop은 컨테이너를 사용하여 Kubernetes 컨트롤 플레인을 실행합니다. 기본적으로 Docker Desktop은 관련 컨테이너 이미지를 Docker Hub에서 풀합니다. 풀하는 이미지는 [클러스터 프로비저닝 모드](#cluster-provisioning-method)에 따라 다릅니다.

예를 들어 `kind` 모드에서는 다음 이미지가 필요합니다.

```console
docker.io/kindest/node:<tag>
docker.io/envoyproxy/envoy:<tag>
docker.io/docker/desktop-cloud-provider-kind:<tag>
docker.io/docker/desktop-containerd-registry-mirror:<tag>
```

`kubeadm` 모드에서는 다음 이미지가 필요합니다.

```console
docker.io/docker/desktop-kubernetes:<tag>
docker.io/docker/desktop-storage-provisioner:<tag>
docker.io/docker/desktop-vpnkit-controller:<tag>
docker.io/docker/desktop-kubernetes-etcd:<tag>
docker.io/docker/desktop-kubernetes-coredns:<tag>
docker.io/docker/desktop-kubernetes-pause:<tag>
docker.io/docker/desktop-kubernetes-apiserver:<tag>
docker.io/docker/desktop-kubernetes-controller-manager:<tag>
docker.io/docker/desktop-kubernetes-scheduler:<tag>
docker.io/docker/desktop-kubernetes-proxy:<tag>
```

이미지 태그는 사용 중인 Kubernetes 버전을 비롯한 여러 요인에 따라 Docker Desktop이 자동으로 선택합니다. 태그는 이미지마다 다르며 Docker Desktop 릴리스 간에 변경될 수 있습니다. 최신 정보를 파악하려면 Docker Desktop 릴리스 노트를 확인하세요.

!!! note "Note"

    `docker desktop kubernetes images list`를 실행하면 현재 설치된 Docker Desktop 버전에서 사용하는 Kubernetes 이미지를 나열할 수 있습니다. 자세한 내용은 [Docker Desktop CLI](../../reference/cli/docker/desktop/kubernetes/images.md)를 참고하세요.

Docker Hub에 대한 접근이 허용되지 않는 상황에 대응하기 위해, 관리자는 다음과 같이 [KubernetesImagesRepository](../enterprise/hardened-desktop/settings-management/configure-json-file.md#kubernetes) 설정을 사용하여 Docker Desktop이 위에 나열된 이미지를 다른 레지스트리(예: 미러)에서 풀하도록 구성할 수 있습니다.

이미지 이름은 `[registry[:port]/][namespace/]repository[:tag]` 구성 요소로 나눌 수 있습니다. `KubernetesImagesRepository` 설정을 사용하면 이미지 이름의 `[registry[:port]/](../../../python/library/argparse.md#namespace)` 부분을 재정의할 수 있습니다.

예를 들어 Docker Desktop Kubernetes가 `kind` 모드로 구성되어 있고 `KubernetesImagesRepository`가 `my-registry:5000/kind-images`로 설정되어 있으면, Docker Desktop은 다음 위치에서 이미지를 풀합니다.

```console
my-registry:5000/kind-images/node:<tag>
my-registry:5000/kind-images/envoy:<tag>
my-registry:5000/kind-images/desktop-cloud-provider-kind:<tag>
my-registry:5000/kind-images/desktop-containerd-registry-mirror:<tag>
```

이 이미지들은 Docker Hub에 있는 해당 이미지에서 복제/미러링해야 합니다. 태그도 Docker Desktop이 예상하는 것과 일치해야 합니다.

권장하는 설정 방법은 다음과 같습니다.

1. 원하는 클러스터 프로비저닝 방법(`kubeadm` 또는 `kind`)을 사용하여 Kubernetes를 시작합니다.
2. Kubernetes가 시작된 후 다음 중 하나를 사용합니다.

    - `docker desktop kubernetes images list`를 사용하여 현재 설치된 Docker Desktop이 풀할 이미지 태그를 나열합니다.
    - `docker ps`를 사용하여 Docker Desktop이 Kubernetes 컨트롤 플레인에 사용하는 컨테이너 이미지를 확인합니다.

3. 해당 이미지를 (일치하는 태그와 함께) 사용자 지정 레지스트리로 복제하거나 미러링합니다.
4. Kubernetes 클러스터를 중지합니다.
5. `KubernetesImagesRepository` 설정이 사용자 지정 레지스트리를 가리키도록 구성합니다.
6. Docker Desktop을 재시작합니다.
7. `docker ps` 명령을 사용하여 Kubernetes 클러스터가 사용자 지정 레지스트리 이미지를 사용하는지 확인합니다.

## 문제 해결

- Kubernetes가 시작되지 않으면 Docker Desktop이 충분한 리소스를 할당받아 실행 중인지 확인하세요. **Settings** > **Resources**를 확인합니다.
- `kubectl` 명령이 오류를 반환하면 컨텍스트가 `docker-desktop`으로 설정되어 있는지 확인하세요.

    ```console
    $ kubectl config use-context docker-desktop
    ```

    해당 설정을 활성화했다면 Kubernetes 시스템 컨테이너의 로그도 확인해 볼 수 있습니다.

- 업데이트 후 클러스터에 문제가 발생하면 Kubernetes 클러스터를 초기화하세요. Kubernetes 클러스터를 초기화하면 클러스터가 사실상 깨끗한 상태로 되돌아가고, 문제를 일으킬 수 있는 잘못된 구성, 손상된 데이터 또는 멈춘 리소스가 제거되므로 문제를 해결하는 데 도움이 될 수 있습니다. 문제가 계속되면 데이터를 정리하고 삭제한 다음 Docker Desktop을 재시작해야 할 수 있습니다.
