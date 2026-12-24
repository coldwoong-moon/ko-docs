<!-- 원문: https://docs.docker.com/desktop/troubleshoot-and-support/troubleshoot/topics/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Desktop 문제 해결 주제

!!! tip "Tip"

    문제 해결에서 해결책을 찾지 못했다면 GitHub 저장소를 살펴보거나 [새 이슈를 만드세요](https://github.com/docker/desktop-feedback).

## 모든 플랫폼에 해당하는 주제

### 인증서가 올바르게 설정되지 않음

#### 오류 메시지

`docker run`을 사용하여 레지스트리에서 풀하려고 할 때 다음과 같은 오류가 발생할 수 있습니다.

```console
Error response from daemon: Get http://192.168.203.139:5858/v2/: malformed HTTP response "\x15\x03\x01\x00\x02\x02"
```

또한 레지스트리의 로그에 다음이 표시될 수 있습니다.

```console
2017/06/20 18:15:30 http: TLS handshake error from 192.168.203.139:52882: tls: client didn't provide a certificate
2017/06/20 18:15:30 http: TLS handshake error from 192.168.203.139:52883: tls: first record does not look like a TLS handshake
```

#### 가능한 원인

- Docker Desktop은 안전하지 않은 레지스트리에 등록된 인증서를 무시합니다.
- 클라이언트 인증서가 안전하지 않은 레지스트리로 전송되지 않아 핸드셰이크가 실패합니다.

#### 해결책

- 레지스트리가 유효한 SSL 인증서로 올바르게 구성되어 있는지 확인하세요.
- 레지스트리가 자체 서명된 경우, 인증서를 Docker의 인증서 디렉터리(Linux에서는 /etc/docker/certs.d/)에 추가하여 Docker가 인증서를 신뢰하도록 구성하세요.
- 문제가 계속되면 Docker 데몬 구성을 확인하고 TLS 인증을 활성화하세요.

### Docker Desktop의 UI가 녹색으로 보이거나 왜곡되거나 시각적 결함이 있음

#### 원인

Docker Desktop은 기본적으로 하드웨어 가속 그래픽을 사용하며, 이는 일부 GPU에서 문제를 일으킬 수 있습니다.

#### 해결책

하드웨어 가속을 비활성화합니다.

1. Docker Desktop의 `settings-store.json` 파일을 편집합니다. 이 파일은 다음 위치에 있습니다.

    - Mac: `~/Library/Group Containers/group.com.docker/settings-store.json`
    - Windows: `C:\Users\[USERNAME]\AppData\Roaming\Docker\settings-store.json`
    - Linux: `~/.docker/desktop/settings-store.json.`

1. 다음 항목을 추가합니다.

    ```JSON
    "disableHardwareAcceleration": "always"
    ```

1. 파일을 저장하고 Docker Desktop을 다시 시작합니다.

### 마운트된 볼륨을 사용할 때 애플리케이션 파일을 찾을 수 없거나, 볼륨 마운트에 대한 접근이 거부되거나, 서비스를 시작할 수 없다는 런타임 오류가 발생함

#### 원인

프로젝트 디렉터리가 홈 디렉터리(`/home/<user>`) 밖에 있으면 Docker Desktop이 접근하는 데 파일 공유 권한이 필요합니다.

#### 해결책

Mac용 및 Linux용 Docker Desktop에서 파일 공유를 활성화합니다.

1. **Settings**로 이동하여 **Resources**를 선택한 다음 **File sharing**을 선택합니다.
1. Dockerfile과 볼륨 마운트 경로가 포함된 드라이브나 폴더를 추가합니다.

Windows용 Docker Desktop에서 파일 공유를 활성화합니다.

1. **Settings**에서 **Shared Folders**를 선택합니다.
1. Dockerfile과 볼륨 마운트 경로가 포함된 폴더를 공유합니다.

### `port already allocated` 오류

#### 오류 메시지

컨테이너를 시작할 때 다음과 같은 오류가 표시될 수 있습니다.

```text
Bind for 0.0.0.0:8080 failed: port is already allocated
```

또는

```text
listen tcp:0.0.0.0:8080: bind: address is already in use
```

#### 원인

- 시스템의 다른 애플리케이션이 지정된 포트를 이미 사용하고 있습니다.
- 이전에 실행하던 컨테이너가 제대로 중지되지 않아 여전히 포트에 바인딩되어 있습니다.

#### 해결책

이 소프트웨어가 무엇인지 알아내려면 다음 중 하나를 수행합니다.

- `resmon.exe` GUI를 사용하여 **Network**를 선택한 다음 **Listening Ports**를 선택합니다.
- PowerShell에서 `netstat -aon | find /i "listening "`을 사용하여 현재 포트를 사용하는
    프로세스의 PID를 알아냅니다(PID는 가장 오른쪽 열의 숫자입니다).

그런 다음 다른 프로세스를 종료할지, 아니면 Docker 앱에서 다른 포트를 사용할지 결정합니다.

## Mac 관련 주제

### 업그레이드에 관리자 권한이 필요함

#### 원인

Mac에서 관리자 권한이 없는 사용자는 Docker Desktop Dashboard에서 앱 내 업그레이드를 수행할 수 없습니다.

#### 해결책

!!! important "Important"

    업그레이드하기 전에 현재 버전을 제거하지 마세요. 제거하면 모든 로컬 Docker 컨테이너, 이미지, 볼륨이 삭제됩니다.

Docker Desktop을 업그레이드하려면 다음과 같이 합니다.

- 관리자에게 기존 버전 위에 새 버전을 설치해 달라고 요청하세요.
- 설정에 적합하다면 [`--user` 설치 플래그](../../setup/install/mac-install.md#security-and-access)를 사용하세요.

### 애플리케이션이 Desktop 구성을 변경했다는 알림이 계속 표시됨

#### 원인

구성 무결성 검사 기능이 타사 애플리케이션이 Docker Desktop 구성을 변경한 것을 감지했기 때문에 이 알림이 표시됩니다. 이는 보통 잘못되었거나 누락된 심볼릭 링크 때문에 발생합니다. 이 알림은 시스템 안정성을 유지하기 위해 잠재적인 문제를 검토하고 복구할 수 있도록 이러한 변경 사항을 알려 줍니다.

알림을 열면 감지된 무결성 문제에 대한 자세한 정보를 제공하는 팝업 창이 표시됩니다.

#### 해결책

알림을 무시하기로 선택하면 다음에 Docker Desktop을 시작할 때만 다시 표시됩니다. 구성을 복구하기로 선택하면 다시 표시되지 않습니다.

구성 무결성 검사 알림을 끄려면 Docker Desktop의 설정으로 이동하여 **General** 탭에서 **Automatically check configuration** 설정을 선택 해제하세요.

### 앱을 종료한 후에도 `com.docker.vmnetd`가 계속 실행됨

특권 헬퍼 프로세스 `com.docker.vmnetd`는 `launchd`에 의해 시작되며 백그라운드에서 실행됩니다. 이 프로세스는 `Docker.app`이 연결하지 않는 한 리소스를 소비하지 않으므로 무시해도 안전합니다.

### 호환되지 않는 CPU가 감지됨

#### 원인

Docker Desktop에는 가상화, 더 구체적으로는 [Apple Hypervisor framework](https://developer.apple.com/library/mac/documentation/DriversKernelHardware/Reference/Hypervisor/)를 지원하는 프로세서(CPU)가 필요합니다.

#### 해결책

다음을 확인하세요.

- 아키텍처에 맞는 Docker Desktop을 설치했는지 확인하세요.
- Mac이 Apple의 Hypervisor framework를 지원하는지 확인하세요. Mac이 Hypervisor framework를 지원하는지 확인하려면 터미널 창에서 다음 명령을 실행하세요.

    ```console
    $ sysctl kern.hv_support
    ```

    Mac이 Hypervisor Framework를 지원하면 명령이 `kern.hv_support: 1`을 출력합니다.

    지원하지 않으면 명령이 `kern.hv_support: 0`을 출력합니다.

Apple 문서의 [Hypervisor Framework 레퍼런스](https://developer.apple.com/library/mac/documentation/DriversKernelHardware/Reference/Hypervisor/)와 Docker Desktop [Mac 시스템 요구 사항](../../setup/install/mac-install.md#system-requirements)도 참고하세요.

### Docker.app이 손상되어 열 수 없음

#### 원인

이 문제는 드래그 앤 드롭 설치 중의 비원자적 복사 때문에 발생합니다. VS Code와 같은 다른 애플리케이션이 심볼릭 링크를 통해 Docker CLI를 호출하는 동안 DMG 파일에서 `Docker.app`을 드래그 앤 드롭하면 복사 작업이 중단될 수 있으며, 앱이 부분적으로 복사된 상태로 남아 Gatekeeper가 이를 "손상됨"으로 표시합니다.

#### 해결책

1. 타사 소프트웨어 종료하기

    백그라운드에서 Docker를 호출할 수 있는 애플리케이션을 모두 닫습니다.

    - Visual Studio Code 및 기타 IDE
    - 터미널 애플리케이션
    - 에이전트 앱 또는 개발 도구
    - Docker CLI를 사용하는 모든 스크립트나 프로세스

1. 부분적으로 설치된 항목 제거하기

    1. `/Applications/Docker.app`을 휴지통으로 이동하고 휴지통을 비웁니다.
    2. DMG 설치 프로그램을 사용했다면 Docker DMG를 꺼냈다가 다시 마운트합니다.

1. Docker Desktop 재설치하기

    [Mac 설치 가이드](../../setup/install/mac-install.md)의 안내에 따라 Docker Desktop을 재설치합니다.

복구 단계를 수행한 후에도 "손상됨" 대화 상자가 계속 표시되면 다음과 같이 합니다.

1. 터미널을 사용하여 진단 정보를 수집합니다. [터미널에서 진단하기](index.md#diagnose-from-the-terminal)의 안내를 따르세요.

- 진단을 실행한 후 터미널에 표시되는 진단 ID를 적어 두세요.

1. 도움을 받습니다.

    - 유료 Docker 구독이 있다면 [지원팀에 문의](../../../support/index.md)하고 진단 ID를 포함하세요.
    - 커뮤니티 사용자는 [GitHub에 이슈를 열고](https://github.com/docker/desktop-feedback) 진단 ID를 포함하세요.

앞으로 이 문제를 방지하려면 다음과 같이 하세요.

- 조직에서 허용한다면 앱 내 업데이트 절차를 통해 Docker Desktop을 업데이트하세요.
- DMG 설치 프로그램의 드래그 앤 드롭 방식으로 Docker Desktop을 설치하기 전에 항상 Docker를 사용하는 애플리케이션을 종료하세요.
- 관리형 환경에서는 DMG 드래그 앤 드롭 대신 PKG 설치를 사용하세요.
- 설치가 완료될 때까지 설치 프로그램 볼륨을 마운트된 상태로 유지하세요.

### 컨테이너가 로컬 네트워크의 장치에 도달할 수 없음

컨테이너가 인터넷에는 도달할 수 있지만 NAS, 프린터 또는 `192.168.x.x` 주소의 다른 컴퓨터와 같은 로컬 네트워크(LAN)의 다른 장치에는 도달할 수 없습니다. 기기 자체는 해당 장치에 도달할 수 있습니다.

#### 원인

Docker Desktop에 Mac의 **Local Network** 권한이 없습니다. 이 경우 Mac은 인터넷 트래픽은 계속 작동하게 두면서, 라우터를 포함한 로컬 네트워크의 장치로 향하는 컨테이너 트래픽을 차단합니다.

#### 해결책

Docker Desktop에 Local Network 권한을 부여하려면 다음과 같이 합니다.

1. 기기에서 **System Settings** > **Privacy & Security** > **Local Network**를 엽니다.
2. **Docker**를 켭니다.

변경 사항은 Docker Desktop을 다시 시작할 필요 없이 즉시 적용됩니다.

## Windows 관련 주제

### 바이러스 백신 소프트웨어가 설치되어 있으면 Docker Desktop이 시작되지 않음

#### 원인

일부 바이러스 백신 소프트웨어는 Hyper-V 및 Microsoft Windows 빌드와 호환되지 않을 수 있습니다. 충돌은 일반적으로 Windows 업데이트 후에 발생하며, Docker 데몬의 오류 응답과 Docker Desktop 시작 실패로 나타납니다.

#### 해결책

임시 해결 방법으로 바이러스 백신 소프트웨어를 제거하거나, 바이러스 백신 소프트웨어의 제외/예외 항목에 Docker를 추가하세요.

Avast와 같은 일부 바이러스 백신 소프트웨어에는 Hyper-V에 대한 독점적 접근을 요구하는 자체 하드웨어 지원 가상화 또는 강화 모드가 있어 Docker Desktop과 WSL이 Hyper-V를 사용하지 못하게 합니다. Docker Desktop 시작 실패에 `Wsl/Service/RegisterDistro/CreateVm/HCS/ERROR_NOT_SUPPORTED`와 같은 오류가 포함되어 있다면 바이러스 백신 소프트웨어에서 이 기능을 비활성화하세요. 예를 들어 Avast에서는 **Menu** > **Settings** > **Troubleshooting**으로 이동하여 **Enable hardware-assisted virtualization**을 선택 해제하세요.

### 공유 볼륨의 데이터 디렉터리에서 권한 오류가 발생함

#### 원인

Windows에서 파일을 공유할 때 Docker Desktop은 [공유 볼륨](../../settings-and-maintenance/settings.md#file-sharing)의 권한을 기본값인 [0777](https://chmodcommand.com/chmod-0777/)(`user`와 `group`에 대한 `read`, `write`, `execute` 권한)로 설정합니다.

공유 볼륨의 기본 권한은 구성할 수 없습니다.

#### 해결책

다른 권한이 필요한 애플리케이션을 사용한다면 다음 중 하나를 수행하세요.

- 호스트에 마운트되지 않은 볼륨을 사용합니다.
- 애플리케이션이 기본 파일 권한으로 작동하게 하는 방법을 찾습니다.

### 예기치 않은 구문 오류, 컨테이너의 파일에는 Unix 스타일 줄 끝 사용하기

#### 원인

Docker 컨테이너는 Windows 스타일인 `\r\n`이 아니라 Unix 스타일 줄 끝 `\n`을 기대합니다. 여기에는 빌드를 위해 명령줄에서 참조하는 파일과 Docker 파일의 RUN 명령에서 참조하는 파일이 포함됩니다.

기본값이 Windows 스타일 줄 끝일 가능성이 높은 Windows 도구를 사용하여 셸 스크립트와 같은 파일을 작성할 때는 이 점을 염두에 두세요. 이러한 명령은 결국 Unix 기반 컨테이너 안의 Unix 명령으로 전달됩니다(예: `/bin/sh`에 전달되는 셸 스크립트). Windows 스타일 줄 끝을 사용하면 `docker run`이 구문 오류로 실패합니다.

#### 해결책

- 다음을 사용하여 파일을 Unix 스타일 줄 끝으로 변환합니다.

    ```console
    $ dos2unix script.sh
    ```

- VS Code에서 줄 끝을 `CRLF`(Windows) 대신 `LF`(Unix)로 설정합니다.

### Windows에서의 경로 변환 오류

#### 원인

Linux와 달리 Windows에서는 볼륨을 마운트하려면 명시적인 경로 변환이 필요합니다.

Linux에서는 시스템이 한 경로를 다른 경로에 마운트하는 작업을 처리합니다. 예를 들어 Linux에서 다음 명령을 실행하면 다음과 같습니다.

```console
$ docker run --rm -ti -v /home/user/work:/work alpine
```

지정한 경로를 미러링하는 `/work` 디렉터리가 대상 컨테이너에 추가됩니다.

#### 해결책

소스 경로를 업데이트하세요. 예를 들어 레거시 Windows 셸(`cmd.exe`)을 사용한다면 다음 명령을 사용할 수 있습니다.

```console
$ docker run --rm -ti -v C:\Users\user\work:/work alpine
```

이 명령은 컨테이너를 시작하고 볼륨을 사용할 수 있게 합니다. Docker Desktop이 Windows 스타일 경로를 감지하고 디렉터리를 마운트하는 데 적절한 변환을 제공하기 때문에 가능합니다.

Docker Desktop에서는 Unix 스타일 경로를 적절한 형식으로 사용할 수도 있습니다. 예를 들면 다음과 같습니다.

```console
$ docker run --rm -ti -v /c/Users/user/work:/work alpine ls /work
```

### Git Bash에서 Docker 명령이 실패함

#### 오류 메시지

```console
$ docker run --rm -ti -v C:\Users\user\work:/work alpine
docker: Error response from daemon: mkdir C:UsersUserwork: Access is denied.
```

```console
$ docker run --rm -ti -v $(pwd):/work alpine
docker: Error response from daemon: OCI runtime create failed: invalid mount {Destination:\Program Files\Git\work Type:bind Source:/run/desktop/mnt/host/c/Users/user/work;C Options:[rbind rprivate]}: mount destination \Program Files\Git\work not absolute: unknown.
```

#### 원인

Git Bash(또는 MSYS)는 Windows에서 Unix와 유사한 환경을 제공합니다. 이러한 도구는 명령줄에 자체 전처리를 적용합니다.

이는 `$(pwd)`, 콜론으로 구분된 경로, 물결표(`~`)에 영향을 줍니다.

또한 `\` 문자는 Git Bash에서 특별한 의미를 갖습니다.

#### 해결책

- Git Bash 경로 변환을 일시적으로 비활성화합니다. 예를 들어 MSYS 경로 변환을 비활성화한 상태로 명령을 실행합니다.

    ```console
    $ MSYS_NO_PATHCONV=1 docker run --rm -ti -v $(pwd):/work alpine
    ```

- 올바른 경로 형식을 사용합니다.

    - 단일 슬래시와 백슬래시(`\` `/`) 대신 이중 슬래시와 백슬래시(`\\` `//`)를 사용합니다.
    - `$(pwd)`를 참조하는 경우 `/`를 하나 더 추가합니다.

Linux는 여러 개의 `/`를 하나의 항목으로 처리하므로 스크립트의 이식성에는 영향이 없습니다.

### 가상화가 작동하지 않아 Docker Desktop이 실패함

#### 오류 메시지

일반적인 오류 메시지는 "Docker Desktop - Unexpected WSL error"이며, 오류 코드 `Wsl/Service/RegisterDistro/CreateVm/HCS/HCS_E_HYPERV_NOT_INSTALLED` 또는 `Wsl/Service/RegisterDistro/CreateVm/HCS/ERROR_NOT_SUPPORTED`가 언급됩니다. `wsl` 명령을 수동으로 실행해도 같은 오류 코드로 실패합니다.

#### 원인

- BIOS에서 가상화 설정이 비활성화되어 있습니다.
- Windows Hyper-V 또는 WSL 2 구성 요소가 없습니다.

Android 에뮬레이터와 같은 일부 타사 소프트웨어는 설치 시 Hyper-V를 비활성화합니다.

#### 해결책

Docker Desktop이 올바르게 작동하려면 머신에 다음 기능이 있어야 합니다.

##### WSL 2 및 Windows Home

1. Virtual Machine Platform
1. [Windows Subsystem for Linux](https://docs.microsoft.com/en-us/windows/wsl/install-win10)
1. [BIOS에서 활성화된 가상화](https://support.microsoft.com/en-gb/windows/enable-virtualization-on-windows-c5578302-6e43-4b4b-a449-8ced115f58e1)
    많은 Windows 기기에는 이미 가상화가 활성화되어 있으므로 해당하지 않을 수 있습니다.
1. Windows 시작 시 활성화된 하이퍼바이저

![WSL 2 활성화됨](../../../../../docker/desktop/images/wsl2-enabled.png)

다음 예와 같이 WSL 2 명령을 오류 없이 실행할 수 있어야 합니다.

```console
PS C:\users\> wsl -l -v
  NAME              STATE           VERSION
* Ubuntu            Running         2
  docker-desktop    Stopped         2
PS C:\users\> wsl -d docker-desktop echo WSL 2 is working
WSL 2 is working
```

기능이 활성화되어 있는데도 명령이 작동하지 않으면 먼저 [가상화가 켜져 있는지](#virtualization-must-be-turned-on) 확인한 다음 필요하면 [Windows 시작 시 하이퍼바이저를 활성화](#hypervisor-enabled-at-windows-startup)하세요. 가상 머신에서 Docker Desktop을 실행한다면 [하이퍼바이저에 중첩 가상화가 활성화되어 있는지](#turn-on-nested-virtualization) 확인하세요.

##### Hyper-V

Windows 10 Pro 또는 Enterprise에서는 다음 기능을 활성화하여 Hyper-V를 사용할 수도 있습니다.

1. 설치되어 작동하는
    [Hyper-V](https://docs.microsoft.com/en-us/windows-server/virtualization/hyper-v/hyper-v-technology-overview)
1. [BIOS에서 활성화된 가상화](https://support.microsoft.com/en-gb/windows/enable-virtualization-on-windows-c5578302-6e43-4b4b-a449-8ced115f58e1)
    많은 Windows 기기에는 이미 가상화가 활성화되어 있으므로 해당하지 않을 수 있습니다.
1. Windows 시작 시 활성화된 하이퍼바이저

![Windows 기능의 Hyper-V](../../../../../docker/desktop/images/hyperv-enabled.png)

Docker Desktop을 사용하려면 Hyper-V와 Windows PowerShell용 Hyper-V 모듈이 설치되고 활성화되어 있어야 합니다. Docker Desktop 설치 프로그램이 이를 자동으로 활성화합니다.

또한 Docker Desktop이 Hyper-V를 사용하려면 두 가지 CPU 하드웨어 기능, 즉 가상화와 RVI(Rapid Virtualization Indexing)라고도 하는 SLAT(Second Level Address Translation)가 필요합니다. 일부 시스템에서는 BIOS에서 가상화를 활성화해야 합니다. 필요한 단계는 공급업체마다 다르지만, 일반적으로 BIOS 옵션의 이름은 `Virtualization Technology (VTx)` 또는 이와 유사합니다. `systeminfo` 명령을 실행하여 필요한 모든 Hyper-V 기능을 확인하세요. 자세한 내용은 [Windows 10의 Hyper-V 사전 요구 사항](https://docs.microsoft.com/en-us/virtualization/hyper-v-on-windows/reference/hyper-v-requirements)을 참고하세요.

Hyper-V를 수동으로 설치하려면 [Windows 10에 Hyper-V 설치하기](https://msdn.microsoft.com/en-us/virtualization/hyperv_on_windows/quick_start/walkthrough_install)를 참고하세요. 설치 후 *반드시* 재부팅해야 합니다. 재부팅하지 않고 Hyper-V를 설치하면 Docker Desktop이 올바르게 작동하지 않습니다.

시작 메뉴에서 **Turn Windows features on or off**를 입력하고 Enter 키를 누르세요.
이어지는 화면에서 Hyper-V가 활성화되어 있는지 확인하세요.

##### 가상화가 켜져 있어야 함

[Hyper-V](#hyper-v) 또는 [WSL 2](../../features/wsl/index.md) 외에도 가상화가 켜져 있어야 합니다. 작업 관리자의 성능 탭을 확인하세요. 또는 터미널에 `systeminfo`를 입력할 수 있습니다. `Hyper-V Requirements: A hypervisor has been detected. Features required for Hyper-V will not be displayed`가 표시되면 가상화가 활성화된 것입니다.

![작업 관리자](../../../../../docker/desktop/images/virtualization-enabled.png.webp)

Hyper-V나 WSL 2를 수동으로 제거하거나 가상화를 끄면 Docker Desktop을 시작할 수 없습니다.

중첩 가상화를 켜려면 [VM 또는 VDI 환경에서 Windows용 Docker Desktop 실행하기](../../setup/vm-vdi.md#turn-on-nested-virtualization)를 참고하세요.

##### Windows 시작 시 활성화된 하이퍼바이저

이전 단계를 완료했는데도 Docker Desktop 시작 문제가 계속된다면, 하이퍼바이저가 설치되어 있지만 Windows 시작 중에 실행되지 않기 때문일 수 있습니다. 일부 도구(이전 버전의 Virtual Box 등)와 비디오 게임 설치 프로그램은 부팅 시 하이퍼바이저를 끕니다. 다시 켜려면 다음과 같이 합니다.

1. 관리자 콘솔 프롬프트를 엽니다.
1. `bcdedit /set hypervisorlaunchtype auto`를 실행합니다.
1. Windows를 다시 시작합니다.

CFG(Code flow guard) 설정에 대한 [Microsoft TechNet 문서](https://social.technet.microsoft.com/Forums/en-US/ee5b1d6b-09e2-49f3-a52c-820aafc316f9/hyperv-doesnt-work-after-upgrade-to-windows-10-1809?forum=win10itprovirt)도 참고할 수 있습니다.

##### 중첩 가상화 켜기

Hyper-V를 사용하고 있고 VDI 환경에서 Docker Desktop을 실행할 때 다음 오류 메시지가 표시되는 경우:

```console
The Virtual Machine Management Service failed to start the virtual machine 'DockerDesktopVM' because one of the Hyper-V components is not running
```

[중첩 가상화를 활성화](../../setup/vm-vdi.md#turn-on-nested-virtualization)해 보세요.

### Windows 컨테이너를 사용하는 Docker Desktop이 "The media is write protected" 오류로 실패함

#### 오류 메시지

`FSCTL_EXTEND_VOLUME \\?\Volume{GUID}: The media is write protected`

#### 원인

Windows 컨테이너로 Docker Desktop을 실행할 때 실패가 발생한다면, 특정 Windows 구성 정책인 FDVDenyWriteAccess 때문일 수 있습니다.

이 정책을 활성화하면 Windows는 BitLocker로 암호화되지 않은 모든 고정 드라이브를 읽기 전용으로 마운트합니다.
이는 가상 머신 볼륨에도 영향을 미치며, 그 결과 Docker Desktop은 이러한 볼륨에 대한 읽기-쓰기 접근이 필요하므로 컨테이너를 올바르게 시작하거나 실행하지 못할 수 있습니다.

FDVDenyWriteAccess는 활성화하면 BitLocker로 보호되지 않는 고정 데이터 드라이브에 대한 쓰기 접근을 막는 Windows 그룹 정책 설정입니다. 보안을 중시하는 환경에서 자주 사용되지만 Docker와 같은 개발 도구를 방해할 수 있습니다.
Windows 레지스트리에서는 `HKEY_LOCAL_MACHINE\SYSTEM\CurrentControlSet\Policies\Microsoft\FVE\FDVDenyWriteAccess`에서 찾을 수 있습니다.

#### 해결책

Docker Desktop은 FDVDenyWriteAccess가 활성화된 시스템에서 Windows 컨테이너를 실행하는 것을 지원하지 않습니다. 이 설정은 컨테이너 기능에 매우 중요한, 볼륨을 올바르게 마운트하는 Docker의 기능을 방해합니다.

Windows 컨테이너와 함께 Docker Desktop을 사용하려면 FDVDenyWriteAccess가 비활성화되어 있어야 합니다. 이 설정은 레지스트리 또는 그룹 정책 편집기(`gpedit.msc`)의 다음 위치에서 확인하고 변경할 수 있습니다.

**Computer Configuration** > **Administrative Templates** > **Windows Components** > **BitLocker Drive Encryption** > **Fixed Data Drives** > **Deny write access to fixed drives not protected by BitLocker**

!!! note "Note"

    그룹 정책 설정을 수정하려면 관리자 권한이 필요할 수 있으며, 조직의 IT 정책을 준수해야 합니다. 시간이 지난 뒤 설정이 초기화된다면 대개 IT 부서의 중앙 집중식 구성이 설정을 재정의한 것입니다. 변경하기 전에 IT 부서와 상의하세요.

### Docker Desktop을 시작할 때 `Docker Desktop Access Denied` 오류 메시지가 표시되는 경우

#### 오류 메시지

Docker Desktop을 시작할 때 다음 오류가 나타납니다.

```text
Docker Desktop - Access Denied
```

#### 원인

사용자가 권한에 필요한 `docker-users` 그룹에 속해 있지 않습니다.

#### 해결책

관리자 계정이 사용자 계정과 다르다면 다음과 같이 추가합니다.

1. **Computer Management**를 관리자 권한으로 실행합니다.
1. **Local Users and Groups** > **Groups** > **docker-users**로 이동합니다.
1. 마우스 오른쪽 버튼을 클릭하여 사용자를 그룹에 추가합니다.
1. 변경 사항을 적용하려면 로그아웃했다가 다시 로그인합니다.
