<!-- 원문: https://docs.docker.com/build/builders/manage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 빌더 관리하기

`docker buildx` 명령이나 [Docker Desktop을 사용](#manage-builders-with-docker-desktop)해 빌더를 만들고 검사하고 관리할 수 있습니다.

## 새 빌더 만들기

기본 빌더는 [`docker` 드라이버](drivers/docker.md)를 사용합니다. 새 `docker` 빌더를 수동으로 만들 수는 없지만, 컨테이너에서 BuildKit 데몬을 실행하는 [`docker-container` 드라이버](drivers/docker-container.md) 같은 다른 드라이버를 사용하는 빌더는 만들 수 있습니다.

빌더를 만들려면 [`docker buildx create`](https://docs.docker.com/reference/cli/docker/buildx/create/) 명령을 사용합니다.

```console
$ docker buildx create --name=<builder-name>
```

`--driver` 플래그를 생략하면 Buildx는 기본적으로 `docker-container` 드라이버를 사용합니다. 사용할 수 있는 드라이버에 대한 자세한 내용은 [빌드 드라이버](drivers/index.md)를 참고하세요.

## 사용할 수 있는 빌더 나열하기

시스템에서 사용할 수 있는 빌더 인스턴스와 각각이 사용하는 드라이버를 보려면 `docker buildx ls`를 사용합니다.

```console
$ docker buildx ls
NAME/NODE       DRIVER/ENDPOINT      STATUS   BUILDKIT PLATFORMS
default *       docker
  default       default              running  v0.11.6  linux/amd64, linux/amd64/v2, linux/amd64/v3, linux/386
my_builder      docker-container
  my_builder0   default              running  v0.11.6  linux/amd64, linux/amd64/v2, linux/amd64/v3, linux/386
```

빌더 이름 옆의 별표(`*`)는 [선택된 빌더](index.md#selected-builder)를 나타냅니다.

## 빌더 검사하기

CLI로 빌더를 검사하려면 `docker buildx inspect <name>`을 사용합니다. 빌더가 활성 상태일 때만 검사할 수 있습니다. 명령에 `--bootstrap` 플래그를 추가하면 빌더를 시작할 수 있습니다.

```console
$ docker buildx inspect --bootstrap my_builder
[+] Building 1.7s (1/1) FINISHED                                                                  
 => [internal] booting buildkit                                                              1.7s
 => => pulling image moby/buildkit:buildx-stable-1                                           1.3s
 => => creating container buildx_buildkit_my_builder0                                        0.4s
Name:          my_builder
Driver:        docker-container
Last Activity: 2023-06-21 18:28:37 +0000 UTC

Nodes:
Name:      my_builder0
Endpoint:  unix:///var/run/docker.sock
Status:    running
Buildkit:  v0.11.6
Platforms: linux/arm64, linux/amd64, linux/amd64/v2, linux/riscv64, linux/ppc64le, linux/s390x, linux/386, linux/mips64le, linux/mips64, linux/arm/v7, linux/arm/v6
```

빌더가 사용하는 디스크 공간을 확인하려면 `docker buildx du` 명령을 사용합니다. 기본적으로 이 명령은 사용할 수 있는 모든 빌더의 전체 디스크 사용량을 보여 줍니다. 특정 빌더의 사용량을 보려면 `--builder` 플래그를 사용합니다.

```console
$ docker buildx du --builder my_builder
ID                                        RECLAIMABLE SIZE        LAST ACCESSED
olkri5gq6zsh8q2819i69aq6l                 true        797.2MB     37 seconds ago
6km4kasxgsywxkm6cxybdumbb*                true        438.5MB     36 seconds ago
qh3wwwda7gx2s5u4hsk0kp4w7                 true        213.8MB     37 seconds ago
54qq1egqem8max3lxq6180cj8                 true        200.2MB     37 seconds ago
ndlp969ku0950bmrw9muolw0c*                true        116.7MB     37 seconds ago
u52rcsnfd1brwc0chwsesb3io*                true        116.7MB     37 seconds ago
rzoeay0s4nmss8ub59z6lwj7d                 true        46.25MB     4 minutes ago
itk1iibhmv7awmidiwbef633q                 true        33.33MB     37 seconds ago
4p78yqnbmgt6xhcxqitdieeln                 true        19.46MB     4 minutes ago
dgkjvv4ay0szmr9bl7ynla7fy*                true        19.24MB     36 seconds ago
tuep198kmcw299qc9e4d1a8q2                 true        8.663MB     4 minutes ago
n1wzhauk9rpmt6ib1es7dktvj                 true        20.7kB      4 minutes ago
0a2xfhinvndki99y69157udlm                 true        16.56kB     37 seconds ago
gf0z1ypz54npfererqfeyhinn                 true        16.38kB     37 seconds ago
nz505f12cnsu739dw2pw0q78c                 true        8.192kB     37 seconds ago
hwpcyq5hdfvioltmkxu7fzwhb*                true        8.192kB     37 seconds ago
acekq89snc7j6im1rjdizvsg1*                true        8.192kB     37 seconds ago
Reclaimable:  2.01GB
Total:        2.01GB
```

## 빌더 제거하기

빌더를 제거하려면 [`docker buildx rm`](https://docs.docker.com/reference/cli/docker/buildx/rm/) 명령을 사용합니다.

```console
$ docker buildx rm <builder-name>
```

현재 선택된 빌더를 제거하면 기본 `docker` 빌더가 자동으로 선택됩니다. 기본 빌더는 제거할 수 없습니다.

빌더의 로컬 빌드 캐시도 제거됩니다.

### 원격 빌더 제거하기

원격 빌더를 제거해도 원격 빌드 캐시에는 영향을 주지 않습니다. 원격 BuildKit 데몬도 중지되지 않습니다. 빌더에 대한 연결만 제거됩니다.

## Docker Desktop으로 빌더 관리하기

[Docker Desktop Builds 뷰](https://docs.docker.com/desktop/use-desktop/builds/)를 켰다면 [Docker Desktop 설정](https://docs.docker.com/desktop/settings-and-maintenance/settings/#builders)에서 빌더를 검사할 수 있습니다.
