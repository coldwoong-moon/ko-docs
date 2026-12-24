<!-- 원문: https://docs.docker.com/desktop/setup/install/linux/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Linux에 Docker Desktop 설치하기

> **Docker Desktop 약관**
>
> 대규모 엔터프라이즈(직원 250명 초과 또는 연간 매출 미화 1,000만 달러 초과)에서
> Docker Desktop을 상업적으로 사용하려면 [유료
> 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsDesktopLinuxInstall)이 필요합니다.

이 페이지에는 Linux용 Docker Desktop의 일반 시스템 요구 사항, 지원되는 플랫폼, 설치 방법에 대한 정보가 있습니다.

!!! important "Important"

    Linux의 Docker Desktop은 시작 시 사용자 지정 docker 컨텍스트인 `desktop-linux`를 만들어 사용하는 가상 머신(VM)을 실행합니다.

    따라서 (설치 전에) Linux Docker Engine에 배포된 이미지와 컨테이너는 Linux용 Docker Desktop에서 사용할 수 없습니다.

??? note "Docker Desktop과 Docker Engine의 차이점은 무엇인가요?"

    !!! important "Important"

        대규모 엔터프라이즈(직원 250명 초과 또는 연간 매출 미화 1,000만 달러 초과)에서 Docker Desktop을 통해 얻은 Docker Engine을 상업적으로 사용하려면 [유료 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsDesktopLinuxInstall)이 필요합니다.

    Linux용 Docker Desktop은 컨테이너와 서비스의 관리를 단순화하는 사용자 친화적인 그래픽 인터페이스를 제공합니다. Docker 컨테이너를 구동하는 핵심 기술인 Docker Engine이 포함되어 있습니다. Linux용 Docker Desktop에는 Docker Scout, Docker Extensions와 같은 추가 기능도 함께 제공됩니다.

    ### Docker Desktop과 Docker Engine 함께 설치하기

    Linux용 Docker Desktop과 Docker Engine은 같은 머신에 나란히 설치할 수 있습니다. Linux용 Docker Desktop은 컨테이너와 이미지를 VM 내의 격리된 스토리지 위치에 저장하며, [리소스](../../../settings-and-maintenance/settings.md#resources)를 제한하는 제어 기능을 제공합니다. Docker Desktop이 전용 스토리지 위치를 사용하므로 같은 머신에 설치된 Docker Engine을 방해하지 않습니다.

    Docker Desktop과 Docker Engine을 동시에 실행할 수는 있지만, 둘을 동시에 실행하면 문제가 발생하는 상황이 있을 수 있습니다.
    예를 들어 컨테이너의 네트워크 포트를 매핑할 때(`-p` / `--publish`) Docker Desktop과 Docker Engine이 모두 머신에서 같은 포트를 예약하려고 할 수 있으며, 이로 인해 충돌("port already in use")이 발생할 수 있습니다.

    Docker Engine이 리소스를 소비하는 것을 막고 위에서 설명한 충돌을 방지하기 위해, 일반적으로 Docker Desktop을 사용하는 동안에는 Docker Engine을 중지하는 것이 좋습니다.

    다음 명령을 사용하여 Docker Engine 서비스를 중지합니다.

    ```console
    $ sudo systemctl stop docker docker.socket containerd
    ```

    설치 방식에 따라 Docker Engine이 머신이 시작될 때 시스템 서비스로 자동 시작되도록 구성되어 있을 수 있습니다. 다음 명령을 사용하여 Docker Engine 서비스를 비활성화하고 자동으로 시작되지 않게 합니다.

    ```console
    $ sudo systemctl disable docker docker.socket containerd
    ```

    ### Docker Desktop과 Docker Engine 사이 전환하기

    Docker CLI를 사용하여 여러 Docker Engine과 상호 작용할 수 있습니다. 예를 들어 같은 Docker CLI로 로컬 Docker Engine을 제어하고 클라우드에서 실행 중인 원격 Docker Engine 인스턴스도 제어할 수 있습니다. [Docker 컨텍스트](../../../../engine/manage-resources/contexts.md)를 사용하면 Docker Engine 인스턴스 사이를 전환할 수 있습니다.

    Docker Desktop을 설치하면 Docker Desktop과 상호 작용하기 위한 전용 "desktop-linux" 컨텍스트가 만들어집니다. 시작 시 Docker Desktop은 자동으로 자체 컨텍스트(`desktop-linux`)를 현재 컨텍스트로 설정합니다. 즉, 이후의 Docker CLI 명령은 Docker Desktop을 대상으로 합니다. 종료 시 Docker Desktop은 현재 컨텍스트를 `default` 컨텍스트로 재설정합니다.

    `docker context ls` 명령을 사용하여 머신에서 사용할 수 있는 컨텍스트를 확인합니다. 현재 컨텍스트는 별표(`*`)로 표시됩니다.

    ```console
    $ docker context ls
    NAME            DESCRIPTION                               DOCKER ENDPOINT                                  ...
    default *       Current DOCKER_HOST based configuration   unix:///var/run/docker.sock                      ...
    desktop-linux                                             unix:///home/<user>/.docker/desktop/docker.sock  ...
    ```

    같은 머신에 Docker Desktop과 Docker Engine이 모두 설치되어 있다면 `docker context use` 명령을 실행하여 Docker Desktop 컨텍스트와 Docker Engine 컨텍스트 사이를 전환할 수 있습니다. 예를 들어 "default" 컨텍스트를 사용하여 Docker Engine과 상호 작용합니다.

    ```console
    $ docker context use default
    default
    Current context is now "default"
    ```

    그리고 `desktop-linux` 컨텍스트를 사용하여 Docker Desktop과 상호 작용합니다.

    ```console
    $ docker context use desktop-linux
    desktop-linux
    Current context is now "desktop-linux"
    ```

    자세한 내용은 [Docker 컨텍스트 문서](../../../../engine/manage-resources/contexts.md)를 참고하세요.

## 지원되는 플랫폼

Docker는 다음 Linux 배포판과 아키텍처에 대해 `.deb` 및 `.rpm` 패키지를 제공합니다.

| 플랫폼                                     | x86_64 / amd64 |
| :----------------------------------------- | :------------: |
| [Ubuntu](ubuntu.md)                        |       ✅       |
| [Debian](debian.md)                        |       ✅       |
| [Red Hat Enterprise Linux (RHEL)](rhel.md) |       ✅       |
| [Fedora](fedora.md)                        |       ✅       |

[Arch](archlinux.md) 기반 배포판에는 실험적 패키지를 사용할 수 있습니다. Docker는 이 설치를 테스트하거나 검증하지 않았습니다.

Docker는 앞서 언급한 배포판의 현재 및 이전 LTS 릴리스와 최신 버전에서 Docker Desktop을 지원합니다.

## 일반 시스템 요구 사항

Docker Desktop을 성공적으로 설치하려면 Linux 호스트가 다음 일반 요구 사항을 충족해야 합니다.

- 64비트 커널과 가상화를 위한 CPU 지원.
- KVM 가상화 지원. [KVM 가상화 지원 안내](#kvm-virtualization-support)를 따라 KVM 커널 모듈이 활성화되어 있는지 확인하고 KVM 장치에 대한 접근 권한을 제공하는 방법을 알아보세요.
- QEMU 버전 5.2 이상. 최신 버전으로 업그레이드하는 것이 좋습니다.
- systemd init 시스템.
- GNOME, KDE, MATE 데스크톱 환경이 지원되지만 다른 환경에서도 작동할 수 있습니다.

    - 많은 Linux 배포판에서 GNOME 환경은 트레이 아이콘을 지원하지 않습니다. 트레이 아이콘 지원을 추가하려면 GNOME 확장을 설치해야 합니다. 예를 들면 [AppIndicator](https://extensions.gnome.org/extension/615/appindicator-support/)가 있습니다.

- 최소 4 GB의 RAM.
- 사용자 네임스페이스에서 ID 매핑 구성 활성화. [파일 공유](../../../troubleshoot-and-support/faqs/linuxfaqs.md#how-do-i-enable-file-sharing)를 참고하세요. Docker Desktop 버전 4.35 이상에서는 더 이상 필요하지 않습니다.
- 자격 증명 관리를 위한 [`pass` 초기화](#signing-in-with-docker-desktop-for-linux).

Linux용 Docker Desktop은 가상 머신(VM)을 실행합니다. 그 이유에 대한 자세한 내용은 [Linux용 Docker Desktop이 VM을 실행하는 이유](../../../troubleshoot-and-support/faqs/linuxfaqs.md#why-does-docker-desktop-for-linux-run-a-vm)를 참고하세요.

!!! note "Note"

    Docker는 중첩 가상화 시나리오에서 Linux용 Docker Desktop을 실행하는 것을 지원하지 않습니다. 지원되는 배포판에서 Linux용 Docker Desktop을 네이티브로 실행하는 것이 좋습니다.

!!! note "Note"

    Docker Desktop 4.98 이상에서는 QEMU 대신 Docker VMM을 사용할 수 있습니다. 전환하려면 **Settings** > **General** > **Virtual Machine Manager**에서 **Docker VMM**을 선택하세요. Docker VMM의 KVM 요구 사항은 QEMU와 같습니다.
    자세한 내용은 [Virtual Machine Manager](../../../features/vmm/index.md)를 참고하세요.

### KVM 가상화 지원

Docker Desktop은 [KVM 지원](https://www.linux-kvm.org)이 필요한 VM을 실행합니다.

호스트가 가상화를 지원하면 `kvm` 모듈이 자동으로 로드되어야 합니다. 모듈을 수동으로 로드하려면 다음을 실행합니다.

```console
$ modprobe kvm
```

호스트 머신의 프로세서에 따라 해당하는 모듈을 로드해야 합니다.

```console
$ modprobe kvm_intel  # Intel processors

$ modprobe kvm_amd    # AMD processors
```

위 명령이 실패하면 다음을 실행하여 진단 정보를 볼 수 있습니다.

```console
$ kvm-ok
```

KVM 모듈이 활성화되어 있는지 확인하려면 다음을 실행합니다.

```console
$ lsmod | grep kvm
kvm_amd               167936  0
ccp                   126976  1 kvm_amd
kvm                  1089536  1 kvm_amd
irqbypass              16384  1 kvm
```

#### KVM 장치 사용자 권한 설정하기

`/dev/kvm`의 소유권을 확인하려면 다음을 실행합니다.

```console
$ ls -al /dev/kvm
```

kvm 장치에 접근하려면 사용자를 kvm 그룹에 추가합니다.

```console
$ sudo usermod -aG kvm $USER
```

그룹 멤버십이 다시 평가되도록 로그아웃했다가 다시 로그인합니다.

## Linux용 Docker Desktop에서 로그인하기

Linux용 Docker Desktop은 [`pass`](https://www.passwordstore.org/)를 사용하여 자격 증명을 GPG로 암호화된 파일에 저장합니다.
[Docker ID](../../../../accounts/individual/create-account.md)로 Docker Desktop에 로그인하기 전에 `pass`를 초기화해야 합니다.
`pass`가 구성되어 있지 않으면 Docker Desktop이 경고를 표시합니다.

1. GPG 키를 생성합니다. gpg 키를 사용하여 pass를 초기화할 수 있습니다. gpg 키를 생성하려면 다음을 실행합니다.

    ```console
    $ gpg --generate-key
    ```

2. 메시지가 표시되면 이름과 이메일을 입력합니다.

    확인하면 GPG가 키 쌍을 만듭니다. GPG ID가 포함된 `pub` 줄을 찾습니다. 예를 들면 다음과 같습니다.

    ```text
    ...
    pubrsa3072 2022-03-31 [SC] [expires: 2024-03-30]
     3ABCD1234EF56G78
    uid          Molly <molly@example.com>
    ```

3. GPG ID를 복사하고 이를 사용하여 `pass`를 초기화합니다. 예를 들면 다음과 같습니다.

    ```console
    $ pass init 3ABCD1234EF56G78
    ```

    다음과 유사한 출력이 표시됩니다.

    ```text
    mkdir: created directory '/home/molly/.password-store/'
    Password store initialized for <generated_gpg-id_public_key>
    ```

`pass`를 초기화하고 나면 로그인하여 비공개 이미지를 풀할 수 있습니다.
Docker CLI나 Docker Desktop이 자격 증명을 사용할 때, GPG 키 생성 중에 설정한 비밀번호를 묻는 사용자 프롬프트가 나타날 수 있습니다.

```console
$ docker pull molly/privateimage
Using default tag: latest
latest: Pulling from molly/privateimage
3b9cc81c3203: Pull complete 
Digest: sha256:3c6b73ce467f04d4897d7a7439782721fd28ec9bf62ea2ad9e81a5fb7fb3ff96
Status: Downloaded newer image for molly/privateimage:latest
docker.io/molly/privateimage:latest
```

## Docker Desktop에서 Docker SDK 사용하기

Linux용 Docker Desktop은 시스템 전역의 `/var/run/docker.sock` 대신 사용자별 소켓을 사용합니다. Docker 데몬에 직접 연결하는 Docker SDK와 도구가 Docker Desktop에 연결하려면 `DOCKER_HOST` 환경 변수를 설정해야 합니다. 구성에 대한 자세한 내용은 [Linux용 Docker Desktop에서 Docker SDK를 사용하려면 어떻게 하나요?](../../../troubleshoot-and-support/faqs/linuxfaqs.md#how-do-i-use-docker-sdks-with-docker-desktop-for-linux)를 참고하세요.

## 다음에 볼 내용

- 사용하는 Linux 배포판에 맞게 Linux용 Docker Desktop을 설치하세요.

    - [Ubuntu에 설치하기](ubuntu.md)
    - [Debian에 설치하기](debian.md)
    - [Red Hat Enterprise Linux(RHEL)에 설치하기](rhel.md)
    - [Fedora에 설치하기](fedora.md)
    - [Arch에 설치하기](archlinux.md)
