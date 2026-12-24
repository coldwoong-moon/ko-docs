<!-- 원문: https://docs.docker.com/reference/cli/docker/system/info/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker system info

| 설명 | 시스템 전체 정보 표시 |
| - | - |
| **사용법** | `docker system info [OPTIONS]` |
| **별칭** | `docker info` |

## 설명

이 명령은 Docker 설치에 관한 시스템 전체 정보를 표시합니다. 표시되는 정보에는 커널 버전, 컨테이너 수와 이미지 수가 포함됩니다. 표시되는 이미지 수는 고유한 이미지의 수입니다. 같은 이미지에 서로 다른 이름으로 태그가 지정되어 있어도 한 번만 계산됩니다.

형식을 지정하면 기본 형식 대신 지정한 템플릿이 실행됩니다. 형식에 대한 모든 세부 사항은 Go의 [text/template](https://pkg.go.dev/text/template) 패키지에 설명되어 있습니다.

사용 중인 스토리지 드라이버에 따라 풀 이름, 데이터 파일, 메타데이터 파일, 사용된 데이터 공간, 총 데이터 공간, 사용된 메타데이터 공간, 총 메타데이터 공간 같은 추가 정보가 표시될 수 있습니다.

데이터 파일은 이미지가 저장되는 곳이고, 메타데이터 파일은 해당 이미지에 대한 메타데이터가 저장되는 곳입니다. Docker는 처음 실행될 때 `/var/lib/docker`가 마운트된 볼륨의 사용 가능한 공간에서 일정량의 데이터 공간과 메타데이터 공간을 할당합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| [`-f, --format`](#format) |  | 사용자 지정 템플릿으로 출력 형식 지정:<br>'json':             JSON 형식으로 출력<br>'TEMPLATE':         지정한 Go 템플릿으로 출력<br>템플릿으로 출력 형식을 지정하는 방법은 <https://docs.docker.com/go/formatting/> 참고 |

## 예제

### 출력 표시하기

아래 예시는 `overlay2` 스토리지 드라이버를 사용하여 Ubuntu Linux에서 실행 중인 데몬의 출력을 보여 줍니다. 출력에서 볼 수 있듯이 `overlay2` 스토리지 드라이버에 대한 추가 정보가 표시됩니다.

```console
$ docker info

Client:
 Version:    25.0.0
 Context:    default
 Debug Mode: false
 Plugins:
  buildx: Docker Buildx (Docker Inc.)
    Version:  v0.12.1
    Path:     /usr/local/libexec/docker/cli-plugins/docker-buildx
  compose: Docker Compose (Docker Inc.)
    Version:  v2.24.1
    Path:     /usr/local/libexec/docker/cli-plugins/docker-compose

Server:
 Containers: 14
  Running: 3
  Paused: 1
  Stopped: 10
 Images: 52
 Server Version: 25.0.0
 Storage Driver: overlayfs
  driver-type: io.containerd.snapshotter.v1
 Logging Driver: json-file
 Cgroup Driver: cgroupfs
 Cgroup Version: 2
 Plugins:
  Volume: local
  Network: bridge host ipvlan macvlan null overlay
  Log: awslogs fluentd gcplogs gelf journald json-file local splunk syslog
 CDI spec directories:
  /etc/cdi
  /var/run/cdi
 Swarm: inactive
 Runtimes: runc io.containerd.runc.v2
 Default Runtime: runc
 Init Binary: docker-init
 containerd version: 71909c1814c544ac47ab91d2e8b84718e517bb99
 runc version: v1.1.11-0-g4bccb38
 init version: de40ad0
 Security Options:
  seccomp
   Profile: builtin
  cgroupns
 Kernel Version: 6.5.11-linuxkit
 Operating System: Alpine Linux v3.19
 OSType: linux
 Architecture: aarch64
 CPUs: 10
 Total Memory: 7.663GiB
 Name: 4a7ed206a70d
 ID: c20f7230-59a2-4824-a2f4-fda71c982ee6
 Docker Root Dir: /var/lib/docker
 Debug Mode: false
 Experimental: false
 Insecure Registries:
  127.0.0.0/8
 Live Restore Enabled: false
 Product License: Community Engine
```

### 출력 형식 지정(--format) {#format}

출력 형식을 지정할 수도 있습니다.

```console
$ docker info --format '{{json .}}'

{"ID":"4cee4408-10d2-4e17-891c-a41736ac4536","Containers":14, ...}
```

### Windows에서 `docker info` 실행하기

다음은 Windows Server에서 실행 중인 데몬의 샘플 출력입니다.

```console
C:\> docker info

Client: Docker Engine - Community
 Version:    24.0.0
 Context:    default
 Debug Mode: false
 Plugins:
  buildx: Docker Buildx (Docker Inc.)
    Version:  v0.10.4
    Path:     C:\Program Files\Docker\cli-plugins\docker-buildx.exe
  compose: Docker Compose (Docker Inc.)
    Version:  v2.17.2
    Path:     C:\Program Files\Docker\cli-plugins\docker-compose.exe

Server:
 Containers: 1
  Running: 0
  Paused: 0
  Stopped: 1
 Images: 17
 Server Version: 23.0.3
 Storage Driver: windowsfilter
 Logging Driver: json-file
 Plugins:
  Volume: local
  Network: ics internal l2bridge l2tunnel nat null overlay private transparent
  Log: awslogs etwlogs fluentd gcplogs gelf json-file local splunk syslog
 Swarm: inactive
 Default Isolation: process
 Kernel Version: 10.0 20348 (20348.1.amd64fre.fe_release.210507-1500)
 Operating System: Microsoft Windows Server Version 21H2 (OS Build 20348.707)
 OSType: windows
 Architecture: x86_64
 CPUs: 8
 Total Memory: 3.999 GiB
 Name: WIN-V0V70C0LU5P
 ID: 2880d38d-464e-4d01-91bd-c76f33ba3981
 Docker Root Dir: C:\ProgramData\docker
 Debug Mode: false
 Experimental: true
 Insecure Registries:
  myregistry:5000
  127.0.0.0/8
 Registry Mirrors:
   http://192.168.1.2/
   http://registry-mirror.example.com:5000/
 Live Restore Enabled: false
```
