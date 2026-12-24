<!-- 원문: https://docs.docker.com/engine/storage/containerd/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Engine의 containerd 이미지 저장소

containerd 이미지 저장소는 Docker Engine 29.0 이상을 새로 설치한 경우의 기본 스토리지 백엔드입니다. 이전 버전에서 업그레이드했다면 containerd 이미지 저장소를 활성화할 때까지 데몬은 레거시 그래프 드라이버(overlay2)를 계속 사용합니다.

업계 표준 컨테이너 런타임인 containerd는 이미지와 컨테이너 데이터를 저장하는 데 클래식 스토리지 드라이버 대신 스냅숏터를 사용합니다.

!!! note "Note"

    사용자 네임스페이스 재매핑(`userns-remap`)을 사용할 때는 containerd 이미지 저장소를 사용할 수 없습니다. 자세한 내용은 [moby#47377](https://github.com/moby/moby/issues/47377)을 참고하세요.

## containerd 이미지 저장소를 사용하는 이유

containerd 이미지 저장소는 스냅숏터를 사용해 이미지 레이어가 파일 시스템에 저장되고 접근되는 방식을 관리합니다. 이는 overlay2 같은 클래식 그래프 드라이버와 다릅니다.

containerd 이미지 저장소를 사용하면 다음과 같은 일을 할 수 있습니다.

- 로컬에서 다중 플랫폼 이미지 빌드하고 저장하기. 클래식 스토리지 드라이버를 사용하면 다중 플랫폼 이미지에 외부 빌더가 필요합니다.
- 증명(출처, SBOM)이 포함된 이미지 다루기. 이런 이미지는 클래식 저장소가 지원하지 않는 이미지 인덱스를 사용합니다.
- Wasm 컨테이너 실행하기. containerd 이미지 저장소는 WebAssembly 워크로드를 지원합니다.
- 고급 스냅숏터 사용하기. containerd는 이미지 지연 풀링(stargz)이나 피어 투 피어 이미지 배포(nydus, dragonfly) 같은 기능을 제공하는 플러그형 스냅숏터를 지원합니다.

대부분의 사용자에게 containerd 이미지 저장소로의 전환은 투명합니다. 스토리지 백엔드는 바뀌지만 워크플로는 그대로 유지됩니다.

## 디스크 공간 사용량

containerd 이미지 저장소는 같은 이미지에 대해 레거시 스토리지 드라이버보다 더 많은 디스크 공간을 사용합니다. containerd는 이미지를 압축된 형식과 압축되지 않은 형식 모두로 저장하는 반면, 레거시 드라이버는 압축되지 않은 레이어만 저장했기 때문입니다.

이미지를 가져오면 containerd는 (레지스트리에서 받은 그대로의) 압축된 레이어를 유지하고 디스크에 추출하기도 합니다. 이런 이중 저장 때문에 각 레이어가 더 많은 공간을 차지합니다. 압축된 형식은 더 빠른 풀과 푸시를 가능하게 하지만 추가 디스크 용량이 필요합니다.

!!! important "Important"

    containerd는 Docker 데이터 디렉터리와 별도의 스토리지 경로를 사용합니다. 이전에 Docker의 사용자 지정 데이터 디렉터리를 구성했다면(예: 다른 파티션을 사용하기 위해) containerd의 스토리지는 그 위치로 자동으로 옮겨지지 않습니다. 루트 파티션이 가득 차지 않도록 containerd의 데이터 디렉터리를 별도로 구성해야 합니다.

    containerd의 데이터 디렉터리를 구성하려면 [데이터 디렉터리 위치 구성하기](../daemon/index.md#configure-the-data-directory-location)를 참고하세요.

디스크 공간이 제한되어 있다면 다음을 고려하세요.

- `docker image prune`으로 사용하지 않는 이미지를 정기적으로 정리합니다.
- `docker system df`를 사용해 디스크 사용량을 모니터링합니다.
- 공간이 충분한 파티션을 사용하도록 [데이터 디렉터리를 구성](../daemon/index.md#configure-the-data-directory-location)합니다.

## Docker Engine에서 containerd 이미지 저장소 활성화하기

이전 Docker Engine 버전에서 업그레이드한다면 containerd 이미지 저장소를 수동으로 활성화해야 합니다.

!!! important "Important"

    스토리지 백엔드를 전환하면 다른 백엔드로 만든 이미지와 컨테이너가 일시적으로 숨겨집니다. 데이터는 디스크에 남아 있습니다. 이전 이미지에 다시 접근하려면 이전 스토리지 구성으로 되돌리세요.

`/etc/docker/daemon.json` 파일에 다음 구성을 추가합니다.

```json
{
  "features": {
    "containerd-snapshotter": true
  }
}
```

파일을 저장하고 데몬을 다시 시작합니다.

```console
$ sudo systemctl restart docker
```

데몬을 다시 시작한 뒤 containerd 이미지 저장소를 사용하고 있는지 확인합니다.

```console
$ docker info -f '{{ .DriverStatus }}'
[[driver-type io.containerd.snapshotter.v1]]
```

Docker Engine은 기본적으로 `overlayfs` containerd 스냅숏터를 사용합니다.

!!! note "Note"

    containerd 이미지 저장소를 활성화하면 overlay2 드라이버의 기존 이미지와 컨테이너는 디스크에 남아 있지만 숨겨집니다. overlay2로 되돌리면 다시 나타납니다. 기존 이미지를 containerd 이미지 저장소에서 사용하려면 먼저 레지스트리에 푸시하거나 `docker save`를 사용해 내보내세요.

## 지연 풀링

지연 풀링을 사용하면 이미지를 완전히 다운로드하기 전에 컨테이너를 시작할 수 있습니다. 원격 스냅숏터는 컨테이너가 필요로 할 때 레지스트리에서 레이어 데이터를 가져옵니다.

Docker Engine은 `nydus`, `overlaybd`, `soci`, `stargz` 스냅숏터를 사용하도록 구성되면 기본적으로 지연 풀링을 활성화합니다. 기본값인 `overlayfs`를 포함한 다른 스냅숏터에서는 지연 풀링을 명시적으로 활성화하지 않는 한 Docker가 컨테이너를 시작하기 전에 모든 레이어 콘텐츠를 다운로드합니다.

지연 풀을 하는 동안 스냅숏터가 레이어를 원격으로 마운트할 수 있거나 이미 그 스냅숏을 가지고 있으면 Docker는 해당 레이어의 다운로드를 건너뜁니다. 다른 모든 레이어는 다운로드합니다. 예를 들어 stargz 스냅숏터는 eStargz 레이어를 원격으로 마운트할 수 있지만, 일반 gzip 레이어는 스냅숏이 이미 존재하지 않는 한 다운로드해야 합니다.

### 이미지 저장과 푸시

지연 풀링으로 가져온 이미지는 containerd 콘텐츠 저장소에 일부 레이어 콘텐츠가 없더라도 실행할 수 있습니다. 하지만 누락된 콘텐츠는 저장과 푸시에 영향을 줍니다.

- `docker save`가 실패하거나 오류를 보고하지 않고 불완전한 아카이브를 만들 수 있습니다.
- `docker push`는 누락된 레이어를 업로드할 수 없지만, 대상 레지스트리가 소스 저장소에서 마운트하는 것을 지원하면 재사용할 수 있습니다.

이미지를 실행한다고 해서 containerd 콘텐츠 저장소의 누락된 콘텐츠가 채워진다는 보장은 없습니다. 예를 들어 stargz 스냅숏터는 가져온 데이터를 자체 캐시에 보관합니다. 자세한 내용은 [moby#53878](https://github.com/moby/moby/issues/53878)을 참고하세요.

### 구성

지연 풀링을 비활성화하려면 `/etc/docker/daemon.json`에서 `lazy-pull` 기능을 `false`로 설정합니다.

```json
{
  "features": {
    "containerd-snapshotter": true,
    "lazy-pull": false
  }
}
```

이후의 풀에 설정을 적용하려면 데몬 구성을 다시 로드합니다. 이미 지연 풀링으로 가져온 이미지는 다시 가져와 누락된 콘텐츠를 다운로드하세요.

기본 목록에 없는 스냅숏터에서 지연 풀링을 활성화하려면 대신 `lazy-pull`을 `true`로 설정합니다.

## 실험적 자동 마이그레이션

Docker Engine에는 특정 조건에서 containerd 이미지 저장소로 자동 전환할 수 있는 실험적 기능이 있습니다. **이 기능은 실험적입니다**. 테스트하려는 사용자를 위해 제공되지만 권장하는 방법은 [새로 시작하는 것](#enable-containerd-image-store-on-docker-engine)입니다.

!!! caution "Caution"

    자동 마이그레이션 기능은 실험적이며 모든 시나리오에서 안정적으로 동작하지 않을 수 있습니다. 사용하기 전에 백업을 만드세요.

자동 마이그레이션을 활성화하려면 `/etc/docker/daemon.json`에 `containerd-migration` 기능을 추가합니다.

```json
{
  "features": {
    "containerd-migration": true
  }
}
```

컨테이너가 없고 모든 이미지 레이어의 전체 크기가 임계값 이하이면 데몬이 자동으로 전환하도록 `DOCKER_MIGRATE_SNAPSHOTTER_THRESHOLD` 환경 변수를 설정할 수도 있습니다. 값은 사람이 읽을 수 있는 크기입니다(예: `200M` 또는 `1G`). systemd의 경우 다음과 같이 합니다.

```console
$ sudo systemctl edit docker.service
```

다음을 추가합니다.

```ini
[Service]
Environment="DOCKER_MIGRATE_SNAPSHOTTER_THRESHOLD=200M"
```

실행 중이거나 중지된 컨테이너가 없고 모든 이미지 레이어의 전체 크기가 200M 이하이면 데몬은 다시 시작할 때 containerd 이미지 저장소로 전환합니다. overlay2 데이터는 디스크에 남아 있지만 숨겨집니다.

## 추가 자료

containerd 이미지 저장소와 Docker Desktop에서의 기능에 대해 자세히 알아보려면 [Docker Desktop의 containerd 이미지 저장소](https://docs.docker.com/desktop/features/containerd/)를 참고하세요.
