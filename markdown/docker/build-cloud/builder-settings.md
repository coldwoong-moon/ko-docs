<!-- 원문: https://docs.docker.com/build-cloud/builder-settings/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌더 설정 관리

Docker Build Cloud의 **Builder settings** 페이지에서는 조직의 클라우드 빌더에 대한 디스크 할당, 비공개 리소스 접근, 방화벽 설정을 구성할 수 있습니다. 이러한 구성은 스토리지를 최적화하고, 비공개 레지스트리에 대한 접근을 활성화하며, 아웃바운드 네트워크 트래픽을 보호하는 데 도움이 됩니다.

## 스토리지와 캐시 관리

### 디스크 할당

**Disk allocation** 설정에서는 사용 가능한 스토리지 중 얼마를 빌드 캐시 전용으로 사용할지 제어할 수 있습니다. 할당량을 낮추면 활성 빌드에 사용할 수 있는 스토리지가 늘어납니다.

디스크 할당을 변경하려면 Docker Build Cloud에서 **Builder settings**로 이동한 다음, **Disk allocation** 슬라이더를 조정하여 빌드 캐싱에 사용할 스토리지의 비율을 지정하세요.

변경 사항은 즉시 적용됩니다.

### 빌드 캐시 공간

구독에는 다음과 같은 빌드 캐시 공간이 포함됩니다.

| 구독 | 빌드 캐시 공간 |
| ------------ | ----------------- |
| Personal     | 해당 없음         |
| Pro          | 50GB              |
| Team         | 100GB             |
| Business     | 200GB             |

### 멀티 아키텍처 스토리지 할당

Docker Build Cloud는 amd64와 arm64 아키텍처용 빌더를 모두 자동으로 프로비저닝합니다. 전체 빌드 캐시 공간은 이 두 빌더에 똑같이 나뉩니다.

- Pro(총 50GB): amd64 빌더 25GB + arm64 빌더 25GB
- Team(총 100GB): amd64 빌더 50GB + arm64 빌더 50GB
- Business(총 200GB): amd64 빌더 100GB + arm64 빌더 100GB

!!! important "Important"

    한 아키텍처용으로만 빌드한다면 실제로 사용할 수 있는 캐시 공간은 구독의 전체 할당량의 절반이라는 점에 유의하세요.

### 빌드 캐시 공간 늘리기

빌드 캐시 공간을 늘리려면 [구독을 업그레이드](../subscription-billing/manage/plans.md#upgrade-plans)하세요.

!!! tip "Tip"

    큰 이미지를 빌드한다면 캐싱에 할당하는 스토리지를 줄여 활성 빌드를 위한 공간을 더 확보하는 것을 고려하세요.

## 비공개 리소스 접근

!!! important "Important"

    비공개 리소스 접근에는 비공개 Buildx 클라이언트가 필요합니다. 표준 Buildx의 `cloud` 드라이버는 이 기능을 지원하지 않습니다. 클라우드 빌더가 비공개 리소스 접근을 사용한다면, 표준 Buildx에서 이 기능이 지원될 때까지 [최신 비공개 Buildx 릴리스](https://github.com/docker/buildx-desktop/releases/latest)를 계속 사용하세요.

비공개 리소스 접근을 사용하면 클라우드 빌더가 비공개 리소스에서 이미지와 패키지를 풀할 수 있습니다. 이 기능은 빌드가 자체 호스팅 아티팩트 저장소나 비공개 OCI 레지스트리에 의존할 때 유용합니다.

예를 들어 조직이 비공개 네트워크에서 비공개 [PyPI](https://pypi.org/) 저장소를 호스팅하는 경우, 클라우드 빌더가 비공개 네트워크에 연결되어 있지 않으므로 Docker Build Cloud는 기본적으로 이 저장소에 접근할 수 없습니다.

클라우드 빌더가 비공개 리소스에 접근할 수 있게 하려면 비공개 리소스의 호스트 이름과 포트를 입력한 다음 **Add**를 선택하세요.

### 인증

내부 아티팩트에 인증이 필요하면 빌드 전이나 빌드 중에 저장소에 인증해야 합니다. npm이나 PyPI용 내부 패키지 저장소의 경우 [빌드 시크릿](../build/building/secrets.md)을 사용하여 빌드 중에 인증하세요. 내부 OCI 레지스트리의 경우 빌드하기 전에 `docker
login`을 사용하여 인증하세요.

인증이 필요한 비공개 레지스트리를 사용한다면 빌드하기 전에 두 번 인증해야 합니다. 한 번은 Docker Build Cloud에 접근하기 위해 Docker Hub에, 또 한 번은 이미지를 푸시하고 풀하기 위해 비공개 레지스트리에 인증합니다.

```console
$ echo $DOCKER_PAT | docker login docker.io -u <username> --password-stdin
$ echo $REGISTRY_PASSWORD | docker login registry.example.com -u <username> --password-stdin
$ docker build --builder <cloud-builder> --tag registry.example.com/<image> --push .
```

## 방화벽

방화벽 설정을 사용하면 클라우드 빌더의 이그레스 트래픽을 특정 IP 주소로 제한할 수 있습니다. 이렇게 하면 빌더에서 외부로 나가는 네트워크 이그레스를 제한하여 보안을 강화할 수 있습니다.

1. **Enable firewall: Restrict cloud builder egress to specific public IP address** 체크박스를 선택합니다.
2. 허용할 IP 주소를 입력합니다.
3. **Add**를 선택하여 제한을 적용합니다.
