<!-- 원문: https://docs.docker.com/build/builders/drivers/kubernetes/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Kubernetes 드라이버

Kubernetes 드라이버를 사용하면 로컬 개발 환경이나 CI 환경을 Kubernetes 클러스터의 빌더에 연결해, 선택적으로 여러 네이티브 아키텍처에서 더 강력한 컴퓨팅 자원에 접근할 수 있습니다.

## 개요

Kubernetes 드라이버를 사용하는 `kube`라는 새 빌더를 만들려면 다음 명령을 실행합니다.

```console
$ docker buildx create \
  --bootstrap \
  --name=kube \
  --driver=kubernetes \
  --driver-opt=[key=value,...]
```

다음 표는 `--driver-opt`에 전달할 수 있는 드라이버별 옵션을 설명합니다.

| 매개변수                                   | 유형         | 기본값                                  | 설명 |
| ------------------------------------------ | ------------ | --------------------------------------- | ---- |
| `image`                                    | String       |                                         | BuildKit을 실행하는 데 사용할 이미지를 설정합니다. |
| `namespace`                                | String       | 현재 Kubernetes 컨텍스트의 네임스페이스 | Kubernetes 네임스페이스를 설정합니다. |
| `default-load`                             | Boolean      | `false`                                 | 이미지를 Docker Engine 이미지 저장소에 자동으로 로드합니다. |
| `replicas`                                 | Integer      | 1                                       | 만들 파드 복제본 수를 설정합니다. [BuildKit 확장하기][1]를 참고하세요. |
| `requests.cpu`                             | CPU 단위     |                                         | Kubernetes CPU 단위로 지정한 CPU 요청 값을 설정합니다. 예를 들면 `requests.cpu=100m`이나 `requests.cpu=2`입니다. |
| `requests.memory`                          | 메모리 크기  |                                         | 바이트나 유효한 접미사로 지정한 메모리 요청 값을 설정합니다. 예를 들면 `requests.memory=500Mi`나 `requests.memory=4G`입니다. |
| `requests.ephemeral-storage`               | 스토리지 크기 |                                        | 바이트나 유효한 접미사로 지정한 임시 스토리지 요청 값을 설정합니다. 예를 들면 `requests.ephemeral-storage=2Gi`입니다. |
| `persistent-volume-claim.requests.storage` | 스토리지 크기 |                                        | 퍼시스턴트 볼륨 클레임의 요청 크기를 설정합니다. 설정하면 Buildx가 `StatefulSet`을 만들고 BuildKit 빌드 캐시를 클레임에 저장합니다. 예를 들면 `persistent-volume-claim.requests.storage=20Gi`입니다. |
| `limits.cpu`                               | CPU 단위     |                                         | Kubernetes CPU 단위로 지정한 CPU 제한 값을 설정합니다. 예를 들면 `requests.cpu=100m`이나 `requests.cpu=2`입니다. |
| `limits.memory`                            | 메모리 크기  |                                         | 바이트나 유효한 접미사로 지정한 메모리 제한 값을 설정합니다. 예를 들면 `requests.memory=500Mi`나 `requests.memory=4G`입니다. |
| `limits.ephemeral-storage`                 | 스토리지 크기 |                                        | 바이트나 유효한 접미사로 지정한 임시 스토리지 제한 값을 설정합니다. 예를 들면 `requests.ephemeral-storage=100M`입니다. |
| `buildkit-root-volume-memory`              | 메모리 크기  | 일반 파일 시스템 사용                   | `/var/lib/buildkit`을 메모리 기반 `emptyDir` 볼륨에 마운트하며, 값은 `SizeLimit`입니다. 예를 들면 `buildkit-root-folder-memory=6G`입니다. |
| `nodeselector`                             | CSV 문자열   |                                         | 파드의 `nodeSelector` 레이블을 설정합니다. [노드 할당][2]을 참고하세요. |
| `annotations`                              | CSV 문자열   |                                         | `Deployment`나 `StatefulSet`과 파드에 추가 애너테이션을 설정합니다. |
| `labels`                                   | CSV 문자열   |                                         | `Deployment`나 `StatefulSet`과 파드에 추가 레이블을 설정합니다. |
| `tolerations`                              | CSV 문자열   |                                         | 파드의 테인트 톨러레이션을 구성합니다. [노드 할당][2]을 참고하세요. |
| `serviceaccount`                           | String       |                                         | 파드의 `serviceAccountName`을 설정합니다. |
| `schedulername`                            | String       |                                         | 파드 스케줄링을 담당하는 스케줄러를 설정합니다. |
| `timeout`                                  | Time         | `120s`                                  | 빌드 전에 파드가 프로비저닝되기를 Buildx가 얼마나 기다릴지 결정하는 타임아웃 제한을 설정합니다. |
| `rootless`                                 | Boolean      | `false`                                 | 컨테이너를 루트가 아닌 사용자로 실행합니다. [루트리스 모드][3]를 참고하세요. |
| `loadbalance`                              | String       | `sticky`                                | 부하 분산 전략입니다(`sticky` 또는 `random`). `sticky`로 설정하면 컨텍스트 경로의 해시를 사용해 파드를 선택합니다. |
| `qemu.install`                             | Boolean      | `false`                                 | 다중 플랫폼 지원을 위해 QEMU 에뮬레이션을 설치합니다. [QEMU][4]를 참고하세요. |
| `qemu.image`                               | String       | `tonistiigi/binfmt:latest`              | QEMU 에뮬레이션 이미지를 설정합니다. [QEMU][4]를 참고하세요. |

[1]: #scaling-buildkit
[2]: #node-assignment
[3]: #rootless-mode
[4]: #qemu

## BuildKit 확장하기

Kubernetes 드라이버의 주요 장점 가운데 하나는 늘어난 빌드 부하를 처리하기 위해 빌더 복제본 수를 늘리고 줄일 수 있다는 것입니다. 확장은 다음 드라이버 옵션으로 구성할 수 있습니다.

- `replicas=N`

    BuildKit 파드 수를 원하는 크기로 확장합니다. 기본적으로 단일 파드만 만듭니다. 복제본 수를 늘리면 클러스터의 여러 노드를 활용할 수 있습니다.

- `requests.cpu`, `requests.memory`, `requests.ephemeral-storage`, `limits.cpu`, `limits.memory`, `limits.ephemeral-storage`

    이 옵션을 사용하면 [공식 Kubernetes 문서에 따라](https://kubernetes.io/docs/concepts/configuration/manage-resources-containers/) 각 BuildKit 파드가 사용할 수 있는 자원을 요청하고 제한할 수 있습니다.

예를 들어 복제본 BuildKit 파드 4개를 만들려면 다음과 같이 합니다.

```console
$ docker buildx create \
  --bootstrap \
  --name=kube \
  --driver=kubernetes \
  --driver-opt=namespace=buildkit,replicas=4
```

파드를 나열하면 다음과 같습니다.

```console
$ kubectl -n buildkit get deployments
NAME    READY   UP-TO-DATE   AVAILABLE   AGE
kube0   4/4     4            4           8s

$ kubectl -n buildkit get pods
NAME                     READY   STATUS    RESTARTS   AGE
kube0-6977cdcb75-48ld2   1/1     Running   0          8s
kube0-6977cdcb75-rkc6b   1/1     Running   0          8s
kube0-6977cdcb75-vb4ks   1/1     Running   0          8s
kube0-6977cdcb75-z4fzs   1/1     Running   0          8s
```

또한 복제본이 여러 개일 때 `loadbalance=(sticky|random)` 옵션을 사용해 부하 분산 동작을 제어할 수 있습니다. `random`은 노드 풀에서 무작위로 노드를 선택해 복제본 전체에 워크로드를 고르게 분산합니다. `sticky`(기본값)는 여러 번 수행되는 같은 빌드를 매번 같은 노드에 연결하려고 시도해 로컬 캐시를 더 잘 활용합니다.

확장성에 대한 자세한 내용은 [`docker buildx create`](https://docs.docker.com/reference/cli/docker/buildx/create/#driver-opt)의 옵션을 참고하세요.

## 영속 스토리지

BuildKit 빌드 캐시를 파드 파일 시스템 대신 퍼시스턴트 볼륨 클레임에 저장하려면 `persistent-volume-claim.requests.storage` 드라이버 옵션을 설정합니다. 이 옵션을 설정하면 Buildx는 `Deployment` 대신 `StatefulSet`을 만듭니다.

`replicas`도 설정하면 각 복제본이 자체 퍼시스턴트 볼륨 클레임을 갖습니다. 그러면 재시작한 뒤에도 빌드 캐시가 각 파드의 로컬에 유지됩니다.

예를 들어 복제본마다 20 GiB의 영속 스토리지가 있는 빌더를 만들려면 다음과 같이 합니다.

```console
$ docker buildx create \
  --bootstrap \
  --name=kube \
  --driver=kubernetes \
  --driver-opt=namespace=buildkit,replicas=4,persistent-volume-claim.requests.storage=20Gi
```

## 노드 할당

Kubernetes 드라이버를 사용하면 `nodeSelector`와 `tolerations` 드라이버 옵션으로 BuildKit 파드의 스케줄링을 제어할 수 있습니다. 완전히 다른 사용자 지정 스케줄러를 사용하려면 `schedulername` 옵션을 설정할 수도 있습니다.

`annotations`와 `labels` 드라이버 옵션을 사용해 `Deployment`나 `StatefulSet`과 빌더를 호스팅하는 파드에 추가 메타데이터를 적용할 수 있습니다.

`nodeSelector` 매개변수의 값은 쉼표로 구분된 키-값 쌍의 문자열이며, 키는 노드 레이블이고 값은 레이블 텍스트입니다. 예를 들면 `"nodeselector=kubernetes.io/arch=arm64"`입니다.

`tolerations` 매개변수는 세미콜론으로 구분된 테인트 목록입니다. Kubernetes 매니페스트와 같은 값을 받습니다. 각 `tolerations` 항목은 테인트 키와 값, 연산자 또는 효과를 지정합니다. 예를 들면 `"tolerations=key=foo,value=bar;key=foo2,operator=exists;key=foo3,effect=NoSchedule"`입니다.

이 옵션은 CSV로 구분된 문자열을 값으로 받습니다. 셸 명령의 따옴표 규칙 때문에 값을 작은따옴표로 감싸야 합니다. 다음 예와 같이 `--driver-opt` 전체를 작은따옴표로 감쌀 수도 있습니다.

```console
$ docker buildx create \
  --bootstrap \
  --name=kube \
  --driver=kubernetes \
  '--driver-opt="nodeselector=label1=value1,label2=value2","tolerations=key=key1,value=value1"'
```

## 다중 플랫폼 빌드

Kubernetes 드라이버는 QEMU를 사용하거나 노드의 네이티브 아키텍처를 활용해 [다중 플랫폼 이미지](../../building/multi-platform.md)를 만드는 것을 지원합니다.

### QEMU

`docker-container` 드라이버와 마찬가지로 Kubernetes 드라이버도 [QEMU](https://www.qemu.org/)(사용자 모드)를 사용해 네이티브가 아닌 플랫폼용 이미지를 빌드하는 것을 지원합니다. `--platform` 플래그를 포함하고 출력할 플랫폼을 지정합니다.

예를 들어 `amd64`와 `arm64`용 Linux 이미지를 빌드하려면 다음과 같이 합니다.

```console
$ docker buildx build \
  --builder=kube \
  --platform=linux/amd64,linux/arm64 \
  -t <user>/<image> \
  --push .
```

!!! warning "Warning"

    QEMU는 네이티브가 아닌 플랫폼의 전체 CPU 에뮬레이션을 수행하며, 이는 네이티브 빌드보다 훨씬 느립니다. 컴파일과 압축/압축 해제처럼 컴퓨팅이 많이 필요한 작업은 성능이 크게 저하될 가능성이 높습니다.

사용자 지정 BuildKit 이미지를 사용하거나 빌드에서 네이티브가 아닌 바이너리를 호출하면, 빌더를 만들 때 `qemu.install` 옵션을 사용해 QEMU를 명시적으로 켜야 할 수 있습니다.

```console
$ docker buildx create \
  --bootstrap \
  --name=kube \
  --driver=kubernetes \
  --driver-opt=namespace=buildkit,qemu.install=true
```

### 네이티브

서로 다른 아키텍처의 클러스터 노드에 접근할 수 있으면 Kubernetes 드라이버는 이를 네이티브 빌드에 활용할 수 있습니다. 이렇게 하려면 `docker buildx create`의 `--append` 플래그를 사용합니다.

먼저 `amd64` 같은 단일 아키텍처를 명시적으로 지원하는 빌더를 만듭니다.

```console
$ docker buildx create \
  --bootstrap \
  --name=kube \
  --driver=kubernetes \
  --platform=linux/amd64 \
  --node=builder-amd64 \
  --driver-opt=namespace=buildkit,nodeselector="kubernetes.io/arch=amd64"
```

이렇게 하면 `builder-amd64`라는 단일 빌더 노드가 들어 있는 `kube`라는 Buildx 빌더가 만들어집니다. `--node`를 사용해 노드 이름을 할당하는 것은 선택 사항입니다. 제공하지 않으면 Buildx가 임의의 노드 이름을 생성합니다.

Buildx의 노드 개념은 Kubernetes의 노드 개념과 같지 않다는 점에 유의하세요. 이 경우 Buildx 노드 하나가 같은 아키텍처의 여러 Kubernetes 노드를 함께 연결할 수 있습니다.

`kube` 빌더를 만들었으니 이제 `--append`를 사용해 다른 아키텍처를 추가할 수 있습니다. 예를 들어 `arm64`를 추가하려면 다음과 같이 합니다.

```console
$ docker buildx create \
  --append \
  --bootstrap \
  --name=kube \
  --driver=kubernetes \
  --platform=linux/arm64 \
  --node=builder-arm64 \
  --driver-opt=namespace=buildkit,nodeselector="kubernetes.io/arch=arm64"
```

빌더를 나열하면 `kube` 빌더의 두 노드가 모두 표시됩니다.

```console
$ docker buildx ls
NAME/NODE       DRIVER/ENDPOINT                                         STATUS   PLATFORMS
kube            kubernetes
  builder-amd64 kubernetes:///kube?deployment=builder-amd64&kubeconfig= running  linux/amd64*, linux/amd64/v2, linux/amd64/v3, linux/386
  builder-arm64 kubernetes:///kube?deployment=builder-arm64&kubeconfig= running  linux/arm64*
```

이제 빌드 명령에 플랫폼을 함께 지정해 다중 아키텍처 `amd64`와 `arm64` 이미지를 빌드할 수 있습니다.

```console
$ docker buildx build --builder=kube --platform=linux/amd64,linux/arm64 -t <user>/<image> --push .
```

지원하려는 아키텍처 수만큼 `buildx create --append` 명령을 반복할 수 있습니다.

## 루트리스 모드

Kubernetes 드라이버는 루트리스 모드를 지원합니다. 루트리스 모드의 동작 방식과 요구 사항에 대한 자세한 내용은 [루트리스 Buildkit 문서](https://github.com/moby/buildkit/blob/master/docs/rootless.md)를 참고하세요.

클러스터에서 켜려면 `rootless=true` 드라이버 옵션을 사용할 수 있습니다.

```console
$ docker buildx create \
  --name=kube \
  --driver=kubernetes \
  --driver-opt=namespace=buildkit,rootless=true
```

그러면 `securityContext.privileged` 없이 파드가 만들어집니다.

Kubernetes 버전 1.19 이상이 필요합니다. 호스트 커널로 Ubuntu를 사용하는 것을 권장합니다.

## 예: Kubernetes에 Buildx 빌더 만들기

이 가이드에서는 다음 방법을 보여 줍니다.

- Buildx 자원을 위한 네임스페이스 만들기
- Kubernetes 빌더 만들기
- 사용할 수 있는 빌더 나열하기
- Kubernetes 빌더를 사용해 이미지 빌드하기

전제 조건은 다음과 같습니다.

- 기존 Kubernetes 클러스터가 있어야 합니다. 아직 없다면 [minikube](https://minikube.sigs.k8s.io/docs/)를 설치해 따라 할 수 있습니다.
- 연결하려는 클러스터에 `kubectl` 명령으로 접근할 수 있어야 하며, 필요하면 `KUBECONFIG` 환경 변수가 [적절하게 설정](https://kubernetes.io/docs/tasks/access-application-cluster/configure-access-multiple-clusters/#set-the-kubeconfig-environment-variable)되어 있어야 합니다.

1. `buildkit` 네임스페이스를 만듭니다.

    별도의 네임스페이스를 만들면 Buildx 자원을 클러스터의 다른 자원과 분리하는 데 도움이 됩니다.

    ```console
    $ kubectl create namespace buildkit
    namespace/buildkit created
    ```

2. Kubernetes 드라이버로 새 빌더를 만듭니다.

    ```console
    $ docker buildx create \
      --bootstrap \
      --name=kube \
      --driver=kubernetes \
      --driver-opt=namespace=buildkit
    ```

    !!! note "Note"

        드라이버 옵션에 네임스페이스를 지정해야 한다는 점을 기억하세요.

3. `docker buildx ls`를 사용해 사용할 수 있는 빌더를 나열합니다.

    ```console
    $ docker buildx ls
    NAME/NODE                DRIVER/ENDPOINT STATUS  PLATFORMS
    kube                     kubernetes
      kube0-6977cdcb75-k9h9m                 running linux/amd64, linux/amd64/v2, linux/amd64/v3, linux/386
    default *                docker
      default                default         running linux/amd64, linux/386
    ```

4. `kubectl`로 빌드 드라이버가 만든 실행 중인 파드를 검사합니다.

    ```console
    $ kubectl -n buildkit get deployments
    NAME    READY   UP-TO-DATE   AVAILABLE   AGE
    kube0   1/1     1            1           32s

    $ kubectl -n buildkit get pods
    NAME                     READY   STATUS    RESTARTS   AGE
    kube0-6977cdcb75-k9h9m   1/1     Running   0          32s
    ```

    빌드 드라이버는 드라이버 구성을 로컬에 유지하면서 지정한 네임스페이스(이 경우 `buildkit`)에 필요한 자원을 클러스터에 만듭니다.

5. Buildx 명령을 실행할 때 `--builder` 플래그를 포함해 새 빌더를 사용합니다. 예를 들면 다음과 같습니다.

    ```console
    # Replace <registry> with your Docker username
    # and <image> with the name of the image you want to build
    docker buildx build \
      --builder=kube \
      -t <registry>/<image> \
      --push .
    ```

이것으로 끝입니다. 이제 Buildx를 사용해 Kubernetes 파드에서 이미지를 빌드했습니다.

## 더 읽을거리

Kubernetes 드라이버에 대한 자세한 내용은 [buildx 레퍼런스](https://docs.docker.com/reference/cli/docker/buildx/create/#driver)를 참고하세요.
