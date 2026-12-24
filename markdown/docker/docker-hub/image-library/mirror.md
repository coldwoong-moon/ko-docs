<!-- 원문: https://docs.docker.com/docker-hub/image-library/mirror/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Hub 라이브러리 미러링하기

## 사용 사례

환경에서 여러 Docker 인스턴스를 실행하는 경우(예: 모두 Docker를 실행하는 여러 물리 머신이나 가상 머신) 각 데몬은 인터넷으로 나가 로컬에 없는 이미지를 Docker 저장소에서 가져옵니다. 로컬 레지스트리 미러를 실행하고 모든 데몬이 그것을 가리키게 하면 이런 추가 인터넷 트래픽을 피할 수 있습니다.

!!! note "Note"

    Docker Official Images는 Docker의 지적 재산입니다.

### 대안

또는 사용하는 이미지 집합이 명확하게 한정되어 있다면 수동으로 가져와 간단한 로컬 비공개 레지스트리에 푸시할 수 있습니다.

더 나아가 이미지를 모두 사내에서 빌드한다면 Hub를 전혀 사용하지 않고 로컬 레지스트리에만 전적으로 의존하는 것이 가장 단순한 시나리오입니다.

### 주의할 점

현재 다른 비공개 레지스트리는 미러링할 수 없습니다. 중앙 Hub만 미러링할 수 있습니다.

!!! note "Note"

    Docker Hub의 미러에도 Docker의 [공정 사용 정책](../usage/index.md#fair-use)이 적용됩니다.

### 해결 방법

Registry는 풀스루 캐시로 구성할 수 있습니다. 이 모드에서 Registry는 모든 일반 docker pull 요청에 응답하지만 모든 콘텐츠를 로컬에 저장합니다.

### 레지스트리 미러와 함께 Registry Access Management(RAM) 사용하기

Registry Access Management(RAM) 구성으로 Docker Hub 접근이 제한되어 있으면, 레지스트리 미러에 이미지가 있더라도 Docker Hub에서 온 이미지를 가져올 수 없습니다.

다음 오류가 발생합니다.

```console
Error response from daemon: Access to docker.io has been restricted by your administrators.
```

Docker Hub 접근을 허용할 수 없다면 레지스트리 미러에서 수동으로 이미지를 가져오고 선택적으로 이미지에 태그를 다시 지정할 수 있습니다. 예를 들면 다음과 같습니다.

```console
docker pull <your-registry-mirror>[:<port>]/library/busybox
docker tag <your-registry-mirror>[:<port>]/library/busybox:latest busybox:latest
```

## 어떻게 동작하나요?

로컬 레지스트리 미러에서 처음 이미지를 요청하면 공용 Docker 레지스트리에서 이미지를 가져와 로컬에 저장한 다음 전달합니다. 이후 요청에서는 로컬 레지스트리 미러가 자체 스토리지에서 이미지를 제공할 수 있습니다.

### Hub의 콘텐츠가 바뀌면 어떻게 되나요?

태그로 이미지를 가져오려고 하면 Registry는 원격을 확인해 요청한 콘텐츠의 최신 버전이 있는지 확인합니다. 그렇지 않으면 최신 콘텐츠를 가져와 캐시합니다.

### 디스크는 어떻게 되나요?

변경이 잦은 환경에서는 오래된 데이터가 캐시에 쌓일 수 있습니다. 풀스루 캐시로 실행할 때 Registry는 디스크 공간을 절약하기 위해 주기적으로 오래된 콘텐츠를 제거합니다. 제거된 콘텐츠를 이후에 요청하면 원격에서 가져와 로컬에 다시 캐시합니다.

최상의 성능과 정확성을 보장하려면 Registry 캐시가 스토리지에 `filesystem` 드라이버를 사용하도록 구성해야 합니다.

## Registry를 풀스루 캐시로 실행하기

레지스트리를 풀스루 캐시로 실행하는 가장 쉬운 방법은 공식 [Registry](https://hub.docker.com/_/registry) 이미지를 실행하는 것입니다. 최소한 다음 하위 절에서 설명하는 대로 `/etc/docker/registry/config.yml` 안에 `proxy.remoteurl`을 지정해야 합니다.

같은 백엔드 위에 여러 레지스트리 캐시를 배포할 수 있습니다. 단일 레지스트리 캐시는 동시 요청이 중복된 데이터를 가져오지 않도록 보장하지만, 이 속성은 레지스트리 캐시 클러스터에는 적용되지 않습니다.

### 캐시 구성하기

Registry가 풀스루 캐시로 실행되도록 구성하려면 구성 파일에 `proxy` 섹션을 추가해야 합니다.

Docker Hub의 비공개 이미지에 접근하기 위해 사용자 이름과 비밀번호를 제공할 수 있습니다.

```yaml
proxy:
  remoteurl: https://registry-1.docker.io
  username: [username]
  password: [password]
```

!!! warning "Warning"

    사용자 이름과 비밀번호를 지정하면 이 사용자가 Docker Hub에서 접근할 수 있는 비공개 자원을 미러에서 사용할 수 있게 된다는 점을 이해하는 것이 매우 중요합니다. 이런 자원을 비공개로 유지하려면 인증을 구현해 미러를 보호해야 합니다!

!!! warning "Warning"

    스케줄러가 오래된 항목을 정리하려면 레지스트리 구성에서 `delete`를 활성화해야 합니다.

### Docker 데몬 구성하기

`dockerd`를 수동으로 시작할 때 `--registry-mirror` 옵션을 전달하거나, [`/etc/docker/daemon.json`](https://docs.docker.com/reference/cli/dockerd/#daemon-configuration-file)을 편집해 `registry-mirrors` 키와 값을 추가하여 변경 사항을 영구적으로 만듭니다.

```json
{
  "registry-mirrors": ["https://<my-docker-mirror-host>"]
}
```

파일을 저장하고 Docker를 다시 로드해 변경 사항을 적용합니다.

!!! note "Note"

    오류처럼 보이는 일부 로그 메시지는 실제로는 정보 메시지입니다.

    `level` 필드를 확인해 메시지가 오류를 경고하는지 정보를 제공하는지 판단하세요. 예를 들어 이 로그 메시지는 정보 메시지입니다.

    ```text
    time="2017-06-02T15:47:37Z" level=info msg="error statting local store, serving from upstream: unknown blob" go.version=go1.7.4
    ```

    파일이 아직 로컬 캐시에 없어 업스트림에서 가져오고 있음을 알려 줍니다.
