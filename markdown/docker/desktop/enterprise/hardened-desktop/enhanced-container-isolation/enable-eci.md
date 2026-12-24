<!-- 원문: https://docs.docker.com/desktop/enterprise/hardened-desktop/enhanced-container-isolation/enable-eci/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Enhanced Container Isolation 활성화하기

**구독:** Business<br>
**대상:** 관리자

ECI는 개발자의 생산성을 온전히 유지하면서 악성 컨테이너가 Docker Desktop을 침해하는 것을 방지합니다.

이 페이지에서는 Enhanced Container Isolation(ECI)을 켜고 올바르게 작동하는지 확인하는 방법을 설명합니다.

## 사전 요구 사항

시작하기 전에 다음이 필요합니다.

- Docker Business 구독
- [로그인 강제](../../enforce-sign-in/index.md)(조직 전체 설정을 관리하는 관리자만 해당)

## Enhanced Container Isolation 활성화하기

### 개발자의 경우

Docker Desktop 설정에서 ECI를 켭니다.

1. Docker Desktop에서 조직에 로그인합니다. 조직에 Docker Business 구독이 있어야 합니다.
1. 기존 컨테이너를 모두 중지하고 제거합니다.

    ```console
    $ docker stop $(docker ps -q)
    $ docker rm $(docker ps -aq)
    ```

1. Docker Desktop에서 **Settings** > **General**로 이동합니다.
1. **Use Enhanced Container Isolation** 체크박스를 선택합니다.
1. **Apply and restart**를 선택합니다.

!!! important "Important"

    ECI는 이 기능을 켜기 전에 생성된 컨테이너를 보호하지 않습니다. ECI를 켜기 전에 기존 컨테이너를 제거하세요.

### 관리자의 경우

Settings Management를 사용하여 조직 전체에 Enhanced Container Isolation을 구성합니다.

=== "Docker Home"

    1. [Docker Home](https://app.docker.com)에 로그인하고 왼쪽 위의 계정 드롭다운에서 조직을 선택합니다.
    1. **Docker Desktop**을 선택한 다음 **Settings Management**를 선택합니다.
    1. [설정 정책을 만들거나 편집합니다](../settings-management/configure-admin-console.md).
    1. **Enhanced Container Isolation**을 **Always enabled**로 설정합니다.

=== "JSON file"

    1. [`admin-settings.json` 파일](../settings-management/configure-json-file.md)을 만들고 다음을 추가합니다.

        ```json
        {
          "configurationFileVersion": 2,
          "enhancedContainerIsolation": {
            "value": true,
            "locked": true
          }
        }
        ```

    1. 필요에 따라 다음을 구성합니다.

        - `"value": true`: 기본적으로 ECI를 켭니다(필수).
        - `"locked": true`: 개발자가 ECI를 끄지 못하게 합니다.
        - `"locked": false`: 개발자가 설정을 제어할 수 있게 합니다.

### 구성 적용하기

ECI 설정을 적용하려면 다음과 같이 합니다.

- 신규 설치: 사용자가 Docker Desktop을 실행하고 로그인합니다.
- 기존 설치: 사용자가 Docker Desktop을 완전히 종료하고 다시 실행해야 합니다.

!!! important "Important"

    Docker Desktop 메뉴에서 다시 시작하는 것만으로는 충분하지 않습니다. 사용자는 Docker Desktop을 완전히 종료하고 다시 열어야 합니다.

Docker API 접근이 필요한 신뢰할 수 있는 이미지에 대해 [Docker 소켓 마운트 권한](config.md)을 구성할 수도 있습니다.

## Enhanced Container Isolation이 활성화되었는지 확인하기

ECI를 켠 후 다음 방법으로 올바르게 작동하는지 확인합니다.

### 사용자 네임스페이스 매핑 확인하기

컨테이너를 실행하고 사용자 네임스페이스 매핑을 살펴봅니다.

```console
$ docker run --rm alpine cat /proc/self/uid_map
```

ECI가 켜진 경우:

```text
0     100000      65536
```

이는 컨테이너의 루트 사용자(0)가 Docker Desktop VM에서 권한이 없는 사용자(100000)에 매핑되며, 64K 범위의 사용자 ID를 가진다는 것을 보여 줍니다. 격리를 위해 각 컨테이너는 전용 사용자 ID 범위를 받습니다.

ECI가 꺼진 경우:

```text
0          0 4294967295
```

이는 컨테이너 루트 사용자(0)가 VM 루트 사용자(0)에 직접 매핑되어 격리 수준이 더 낮다는 것을 보여 줍니다.

### 컨테이너 런타임 확인하기

사용 중인 컨테이너 런타임을 확인합니다.

```console
$ docker inspect --format='{{.HostConfig.Runtime}}' <container_name>
```

ECI가 켜져 있으면 `sysbox-runc`를 반환합니다. ECI가 꺼져 있으면 `runc`를 반환합니다.

### 보안 제한 테스트하기

ECI 보안 제한이 활성화되어 있는지 확인합니다.

네임스페이스 공유를 테스트합니다.

```console
$ docker run -it --rm --pid=host alpine
```

ECI가 켜져 있으면 이 명령은 Sysbox 컨테이너가 호스트와 네임스페이스를 공유할 수 없다는 오류와 함께 실패합니다.

Docker 소켓 접근을 테스트합니다.

```console
$ docker run -it --rm -v /var/run/docker.sock:/var/run/docker.sock alpine
```

ECI가 켜져 있으면 신뢰할 수 있는 이미지에 대해 Docker 소켓 예외를 구성하지 않은 한 이 명령은 실패합니다.

## ECI가 강제될 때 사용자에게 표시되는 내용

관리자가 Settings Management를 통해 Enhanced Container Isolation을 강제하면 다음과 같이 됩니다.

- Docker Desktop 설정에서 **Use Enhanced Container Isolation** 설정이 켜진 상태로 표시됩니다.
- `"locked": true`로 설정하면 설정이 잠기고 회색으로 표시됩니다.
- 모든 새 컨테이너가 자동으로 Linux 사용자 네임스페이스를 사용합니다.
- 기존 개발 워크플로는 수정 없이 계속 작동합니다.
- `docker inspect` 출력에서 컨테이너 런타임이 `sysbox-runc`로 표시됩니다.

## 다음 단계

- [Docker 소켓 예외 및 고급 설정 구성하기](config.md)를 검토하세요.
- [Enhanced Container Isolation 제한 사항](limitations.md)을 검토하세요.
