<!-- 원문: https://docs.docker.com/build/builders/drivers/remote/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Remote 드라이버

Buildx remote 드라이버를 사용하면 외부에서 관리하는 BuildKit 인스턴스에 연결해 더 복잡한 사용자 지정 빌드 워크로드를 실행할 수 있습니다. BuildKit 데몬을 수동으로 관리해야 하거나 BuildKit 데몬이 다른 소스에서 노출되는 시나리오에 유용합니다.

## 개요

```console
$ docker buildx create \
  --name remote \
  --driver remote \
  tcp://localhost:1234
```

다음 표는 `--driver-opt`에 전달할 수 있는 드라이버별 옵션을 설명합니다.

| 매개변수       | 유형    | 기본값             | 설명 |
| -------------- | ------- | ------------------ | ---- |
| `key`          | String  |                    | TLS 클라이언트 키를 설정합니다. |
| `cert`         | String  |                    | `buildkitd`에 제시할 TLS 클라이언트 인증서의 절대 경로입니다. |
| `cacert`       | String  |                    | 검증에 사용하는 TLS 인증 기관의 절대 경로입니다. |
| `servername`   | String  | 엔드포인트 호스트 이름 | 요청에 사용하는 TLS 서버 이름입니다. |
| `default-load` | Boolean | `false`            | 이미지를 Docker Engine 이미지 저장소에 자동으로 로드합니다. |

## 예: Unix 소켓을 통한 원격 BuildKit

이 가이드에서는 Unix 소켓에서 수신 대기하는 BuildKit 데몬을 설정하고 Buildx가 이를 통해 연결하게 하는 방법을 보여 줍니다.

1. [BuildKit](https://github.com/moby/buildkit)이 설치되어 있는지 확인합니다.

    예를 들어 다음과 같이 buildkitd 인스턴스를 시작할 수 있습니다.

    ```console
    $ sudo ./buildkitd --group $(id -gn) --addr unix://$HOME/buildkitd.sock
    ```

    또는 루트리스 모드로 buildkitd를 실행하는 방법은 [루트리스 Buildkit 문서](https://github.com/moby/buildkit/blob/master/docs/rootless.md)를, systemd 서비스로 실행하는 방법은 [BuildKit systemd 예](https://github.com/moby/buildkit/tree/master/examples/systemd)를 참고하세요.

2. 연결할 수 있는 Unix 소켓이 있는지 확인합니다.

    ```console
    $ ls -lh /home/user/buildkitd.sock
    srw-rw---- 1 root user 0 May  5 11:04 /home/user/buildkitd.sock
    ```

3. remote 드라이버를 사용해 Buildx를 연결합니다.

    ```console
    $ docker buildx create \
      --name remote-unix \
      --driver remote \
      unix://$HOME/buildkitd.sock
    ```

4. `docker buildx ls`로 사용할 수 있는 빌더를 나열합니다. 그중에 `remote-unix`가 표시되어야 합니다.

    ```console
    $ docker buildx ls
    NAME/NODE           DRIVER/ENDPOINT                        STATUS  PLATFORMS
    remote-unix         remote
      remote-unix0      unix:///home/.../buildkitd.sock        running linux/amd64, linux/amd64/v2, linux/amd64/v3, linux/386
    default *           docker
      default           default                                running linux/amd64, linux/386
    ```

`docker buildx use remote-unix`를 사용해 이 새 빌더를 기본값으로 전환하거나 `--builder`를 사용해 빌드별로 지정할 수 있습니다.

```console
$ docker buildx build --builder=remote-unix -t test --load .
```

빌드 결과를 Docker 데몬에 로드하려면 `--load` 플래그를 사용해야 한다는 점을 기억하세요.

## 예: Docker 컨테이너의 원격 BuildKit

이 가이드에서는 BuildKit Docker 컨테이너를 수동으로 부팅하고 Buildx remote 드라이버로 연결해 `docker-container` 드라이버와 비슷한 설정을 만드는 방법을 보여 줍니다. 이 절차에서는 컨테이너를 수동으로 만들고 노출된 포트를 통해 접근합니다. (Docker 데몬을 통해 BuildKit에 연결하는 `docker-container` 드라이버를 그냥 사용하는 편이 아마 더 낫겠지만, 여기서는 설명을 위한 것입니다.)

1. BuildKit용 인증서를 생성합니다.

    이 [bake 정의](https://github.com/moby/buildkit/blob/master/examples/create-certs)를 출발점으로 사용할 수 있습니다.

    ```console
    SAN="localhost 127.0.0.1" docker buildx bake "https://github.com/moby/buildkit.git#master:examples/create-certs"
    ```

    TLS를 사용하지 않고 TCP로 BuildKit을 노출할 수 있지만 권장하지 않습니다. 그렇게 하면 자격 증명 없이 BuildKit에 임의로 접근할 수 있습니다.

2. `.certs/`에 인증서가 생성되었으면 컨테이너를 시작합니다.

    ```console
    $ docker run -d --rm \
      --name=remote-buildkitd \
      --privileged \
      -p 1234:1234 \
      -v $PWD/.certs:/etc/buildkit/certs \
      moby/buildkit:latest \
      --addr tcp://0.0.0.0:1234 \
      --tlscacert /etc/buildkit/certs/daemon/ca.pem \
      --tlscert /etc/buildkit/certs/daemon/cert.pem \
      --tlskey /etc/buildkit/certs/daemon/key.pem
    ```

    이 명령은 BuildKit 컨테이너를 시작하고 데몬의 1234 포트를 localhost에 노출합니다.

3. Buildx를 사용해 실행 중인 이 컨테이너에 연결합니다.

    ```console
    $ docker buildx create \
      --name remote-container \
      --driver remote \
      --driver-opt cacert=${PWD}/.certs/client/ca.pem,cert=${PWD}/.certs/client/cert.pem,key=${PWD}/.certs/client/key.pem,servername=<TLS_SERVER_NAME> \
      tcp://localhost:1234
    ```

    또는 `docker-container://` URL 스킴을 사용해 포트를 지정하지 않고 BuildKit 컨테이너에 연결할 수 있습니다.

    ```console
    $ docker buildx create \
      --name remote-container \
      --driver remote \
      docker-container://remote-container
    ```

## 예: Kubernetes의 원격 BuildKit

이 가이드에서는 BuildKit `Deployment`를 수동으로 만들어 `kubernetes` 드라이버와 비슷한 설정을 만드는 방법을 보여 줍니다. `kubernetes` 드라이버가 내부적으로 이 작업을 하지만, 때로는 BuildKit을 수동으로 확장하는 것이 바람직할 수 있습니다. 또한 Kubernetes 파드 안에서 빌드를 실행할 때는 각 파드 안에서 Buildx 빌더를 다시 만들거나 파드 간에 복사해야 합니다.

1. [BuildKit 문서](https://github.com/moby/buildkit/tree/master/examples/kubernetes)의 안내에 따라 `buildkitd`의 Kubernetes 디플로이먼트를 만듭니다.

    [create-certs.sh](https://github.com/moby/buildkit/blob/master/examples/kubernetes/create-certs.sh) 스크립트를 사용해 BuildKit 데몬과 클라이언트용 인증서를 만들고, BuildKit 파드의 디플로이먼트와 여기에 연결하는 서비스를 만듭니다.

2. 서비스 이름이 `buildkitd`라고 가정하고, 나열된 인증서 파일이 있는지 확인하면서 Buildx에 원격 빌더를 만듭니다.

    ```console
    $ docker buildx create \
      --name remote-kubernetes \
      --driver remote \
      --driver-opt cacert=${PWD}/.certs/client/ca.pem,cert=${PWD}/.certs/client/cert.pem,key=${PWD}/.certs/client/key.pem \
      tcp://buildkitd.default.svc:1234
    ```

BuildKit 설정 가이드는 `ClusterIP` 서비스만 만들므로 클러스터 내부에서만 동작한다는 점에 유의하세요. 빌더에 원격으로 접근하려면 인그레스를 설정해 사용할 수 있지만, 이는 이 가이드의 범위를 벗어납니다.

### Kubernetes의 원격 빌더 디버깅하기

Kubernetes에 배포된 원격 빌더에 접근하는 데 문제가 있으면 `kube-pod://` URL 스킴을 사용해 Kubernetes API를 통해 BuildKit 파드에 직접 연결할 수 있습니다. 이 방법은 디플로이먼트의 단일 파드에만 연결한다는 점에 유의하세요.

```console
$ kubectl get pods --selector=app=buildkitd -o json | jq -r '.items[].metadata.name'
buildkitd-XXXXXXXXXX-xxxxx
$ docker buildx create \
  --name remote-container \
  --driver remote \
  kube-pod://buildkitd-XXXXXXXXXX-xxxxx
```

또는 `kubectl`의 포트 포워딩 메커니즘을 사용합니다.

```console
$ kubectl port-forward svc/buildkitd 1234:1234
```

그런 다음 remote 드라이버가 `tcp://localhost:1234`를 가리키게 할 수 있습니다.
