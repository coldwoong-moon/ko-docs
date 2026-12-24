<!-- 원문: https://docs.docker.com/desktop/setup/install/windows-install/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Windows에 Docker Desktop 설치하기

> **Docker Desktop 약관**
>
> 대규모 엔터프라이즈(직원 250명 초과 또는 연간 매출 미화 1,000만 달러 초과)에서
> Docker Desktop을 상업적으로 사용하려면 [유료
> 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsDesktopWindowsInstall)이 필요합니다.

이 페이지에서는 Windows용 Docker Desktop의 다운로드 링크, 시스템 요구 사항, 단계별 설치 안내를 제공합니다.

[Windows용 Docker Desktop - x86_64](https://desktop.docker.com/win/main/amd64/Docker%20Desktop%20Installer.exe?utm_source=docker&utm_medium=webreferral&utm_campaign=docs-driven-download-win-amd64)
[Microsoft Store의 Windows용 Docker Desktop - x86_64](https://apps.microsoft.com/detail/xp8cbj40xlbwkx?hl=en-GB&gl=GB)
[Windows용 Docker Desktop - Arm(얼리 액세스)](https://desktop.docker.com/win/main/arm64/Docker%20Desktop%20Installer.exe?utm_source=docker&utm_medium=webreferral&utm_campaign=docs-driven-download-win-arm64)

_체크섬은 [릴리스 노트](https://docs.docker.com/desktop/release-notes/)를 참고하세요._

## 시스템 요구 사항

!!! tip "Tip"

    **어떤 백엔드를 사용해야 하나요?**

    Windows용 Docker Desktop은 WSL 2, Hyper-V, Docker VMM의 세 가지 백엔드를 지원합니다. WSL 2는 기본값이며 대부분의 사용자에게 관리자 권한 없이 작동합니다. Hyper-V는 모든 사용자용 설치에서만 사용할 수 있습니다. Docker VMM은 유휴 메모리를 회수하고 파일 I/O를 개선하는, 컨테이너에 최적화된 하이퍼바이저입니다. 자세한 내용은 [Virtual Machine Manager](../../features/vmm/index.md)를 참고하세요.

=== "WSL 2 backend, x86_64"

    - WSL 버전 2.1.5 이상. 버전을 확인하려면 [WSL: 확인 및 설정](#wsl-verification-and-setup)을 참고하세요.
    - Enhanced Container Isolation을 사용하려면 WSL 버전 2.6 이상을 사용하는지 확인하세요. ECI는 최소 6.3.0 버전의 Linux 커널에 의존하고 WSL 2.6+는 Linux 커널 버전 6.6을 번들로 제공하기 때문에 이 버전이 필요합니다.
    - Windows 10 64비트: Enterprise, Pro 또는 Education 버전 22H2(빌드 19045).
    - Windows 11 64비트: Enterprise, Pro 또는 Education 버전 23H2(빌드 22631) 이상.
    - Windows Server 서비스(LanmanServer)가 활성화되어 있고 시작 모드가 **Automatic**으로 설정되어 있어야 합니다.
    - Windows에서 WSL 2 기능을 켜야 합니다. 자세한 안내는
        [Microsoft 문서](https://docs.microsoft.com/en-us/windows/wsl/install-win10)를 참고하세요.
    - Windows 10 또는 Windows 11에서 WSL 2를 성공적으로 실행하려면 다음 하드웨어 사전 요구
        사항이 필요합니다.

        - [SLAT(Second Level Address Translation)](https://en.wikipedia.org/wiki/Second_Level_Address_Translation)를 지원하는 64비트 프로세서
        - 8GB 시스템 RAM
        - BIOS/UEFI에서 하드웨어 가상화 활성화. 자세한 내용은
            [가상화](../../troubleshoot-and-support/troubleshoot/topics.md#docker-desktop-fails-due-to-virtualization-not-working)를 참고하세요.

    Docker Desktop에서 WSL 2를 설정하는 방법에 대한 자세한 내용은 [WSL](../../features/wsl/index.md)을 참고하세요.

    !!! note "Note"

        Docker는 아직 [Microsoft의 서비스 일정](https://support.microsoft.com/en-us/help/13853/windows-lifecycle-fact-sheet) 내에 있는 Windows 버전에 대해서만 Windows용 Docker Desktop을 지원합니다. Docker Desktop은 Windows Server 2019나 Windows Server 2022와 같은 Windows 서버 버전에서는 지원되지 않습니다. Windows Server에서 컨테이너를 실행하는 방법에 대한 자세한 내용은 [Microsoft의 공식 문서](https://learn.microsoft.com/virtualization/windowscontainers/quick-start/set-up-environment)를 참고하세요.

    !!! important "Important"

        [Windows 컨테이너](#windows-containers)를 실행하려면 Windows 10 또는 Windows 11 Professional 또는 Enterprise 에디션이 필요합니다.
        Windows Home 또는 Education 에디션에서는 Linux 컨테이너만 실행할 수 있습니다.

=== "Hyper-V backend, x86_64"

    - Windows 10 64비트: Enterprise, Pro 또는 Education 버전 22H2(빌드 19045).
    - Windows 11 64비트: Enterprise, Pro 또는 Education 버전 23H2(빌드 22631) 이상.
    - Windows Server 서비스(LanmanServer)가 활성화되어 있고 시작 모드가 **Automatic**으로 설정되어 있어야 합니다.
    - Hyper-V 및 Containers Windows 기능을 켜야 합니다.
    - Windows 10에서 클라이언트 Hyper-V를 성공적으로 실행하려면 다음 하드웨어 사전 요구
        사항이 필요합니다.

        - [SLAT(Second Level Address Translation)](https://en.wikipedia.org/wiki/Second_Level_Address_Translation)를 지원하는 64비트 프로세서
        - 8GB 시스템 RAM
        - BIOS/UEFI 설정에서 BIOS/UEFI 수준의 하드웨어 가상화
            지원 켜기. 자세한 내용은
            [가상화](../../troubleshoot-and-support/troubleshoot/topics.md#virtualization)를 참고하세요.

    !!! note "Note"

        Docker는 아직 [Microsoft의 서비스 일정](https://support.microsoft.com/en-us/help/13853/windows-lifecycle-fact-sheet) 내에 있는 Windows 버전에 대해서만 Windows용 Docker Desktop을 지원합니다. Docker Desktop은 Windows Server 2019나 Windows Server 2022와 같은 Windows 서버 버전에서는 지원되지 않습니다. Windows Server에서 컨테이너를 실행하는 방법에 대한 자세한 내용은 [Microsoft의 공식 문서](https://learn.microsoft.com/virtualization/windowscontainers/quick-start/set-up-environment)를 참고하세요.

    !!! important "Important"

        [Windows 컨테이너](#windows-containers)를 실행하려면 Windows 10 또는 Windows 11 Professional 또는 Enterprise 에디션이 필요합니다.
        Windows Home 또는 Education 에디션에서는 Linux 컨테이너만 실행할 수 있습니다.

=== "Docker VMM backend, x86_64"

    - WSL 2 백엔드와 같은 Windows 버전.
    - **Windows Hypervisor Platform**과 **Virtual Machine Platform** Windows
        기능이 켜져 있어야 합니다. 모든 사용자용 설치 프로그램은 이 기능들을 대신 켜며
        Windows를 다시 시작하라고 요청할 수 있습니다. 사용자별 설치는 Windows Hypervisor
        Platform을 켤 수 없으므로 관리자가 먼저 켜야 합니다.
    - BIOS/UEFI에서 하드웨어 가상화가 활성화되어 있어야 합니다. 가상 머신 안에서는
        호스트가 중첩 가상화를 제공해야 합니다.
    - Docker VMM은 Hyper-V 기능이 필요하지 않으며 Arm에서는 지원되지 않습니다. Arm에서는
        설치 프로그램이 대신 WSL 2를 사용합니다.

    자세한 내용은 [Virtual Machine Manager](../../features/vmm/index.md)를 참고하세요.

=== "WSL 2 backend, Arm (Early Access)"

    - WSL 버전 2.1.5 이상. 버전을 확인하려면 [WSL: 확인 및 설정](#wsl-verification-and-setup)을 참고하세요.
    - Windows 10 64비트: Enterprise, Pro 또는 Education 버전 22H2(빌드 19045).
    - Windows 11 64비트: Enterprise, Pro 또는 Education 버전 23H2(빌드 22631) 이상.
    - Windows Server 서비스(LanmanServer)가 활성화되어 있고 시작 모드가 **Automatic**으로 설정되어 있어야 합니다.
    - Windows에서 WSL 2 기능을 켜야 합니다. 자세한 안내는
        [Microsoft 문서](https://docs.microsoft.com/en-us/windows/wsl/install-win10)를 참고하세요.
    - Windows 10 또는 Windows 11에서 WSL 2를 성공적으로 실행하려면 다음 하드웨어 사전 요구
        사항이 필요합니다.

        - [SLAT(Second Level Address Translation)](https://en.wikipedia.org/wiki/Second_Level_Address_Translation)를 지원하는 64비트 프로세서
        - 8GB 시스템 RAM
        - BIOS/UEFI에서 하드웨어 가상화 활성화. 자세한 내용은
            [가상화](../../troubleshoot-and-support/troubleshoot/topics.md#virtualization)를 참고하세요.

    !!! important "Important"

        Windows 컨테이너는 지원되지 않습니다.

Docker Desktop으로 만든 컨테이너와 이미지는 Docker Desktop이 설치된 머신의 모든 사용자 계정 간에 공유됩니다. 모든 Windows 계정이 같은 VM을 사용하여 컨테이너를 빌드하고 실행하기 때문입니다. Docker Desktop WSL 2 백엔드를 사용할 때는 사용자 계정 간에 컨테이너와 이미지를 공유할 수 없습니다.

VMware ESXi 또는 Azure VM 안에서 Docker Desktop을 실행하는 것은 Docker Business 고객에게 지원됩니다.
먼저 하이퍼바이저에서 중첩 가상화를 활성화해야 합니다.
자세한 내용은 [VM 또는 VDI 환경에서 Docker Desktop 실행하기](../vm-vdi.md)를 참고하세요.

## Windows에 Docker Desktop 설치하기

## 설치 모드

Docker Desktop은 사용자별 설치와 모든 사용자용 설치의 두 가지 설치 모드를 지원합니다. 대부분의 사용자에게는 사용자별 설치가 권장되며 설치 프로그램에서 기본적으로 선택되어 있습니다. 설치하거나 업데이트하는 데 관리자 권한이 필요하지 않으며, 사용하는 WSL 2 백엔드는 대다수 Docker Desktop 사용자의 요구를 충족합니다.

| | 사용자별(권장) | 모든 사용자 |
|---|---|---|
| 설치 위치 | `%LOCALAPPDATA%\Programs\DockerDesktop` | `C:\Program Files\Docker\Docker` |
| 레지스트리 키 | Current User (HKCU) | Local Machine (HKLM) |
| 설치 시 관리자 권한 | 필요하지 않음 | 필요함 |
| 업데이트 시 관리자 권한 | 필요하지 않음 | 필요함 |
| Linux 컨테이너 백엔드 | WSL 2 또는 Docker VMM | WSL 2, Hyper-V 또는 Docker VMM |
| Windows 컨테이너 | 지원되지 않음 | 지원됨 |
| 보안 | 공격 표면이 더 작음. 특권 시스템 서비스가 설치되지 않음 | 특권 시스템 서비스가 필요함. 호스트 리소스에 더 폭넓게 접근함 |

자세한 내용은 [Windows의 권한 요구 사항 이해하기](windows-permission-requirements.md)를 참고하세요.

### 대화형으로 설치하기

1. 페이지 상단의 다운로드 버튼이나 [릴리스 노트](https://docs.docker.com/desktop/release-notes/)에서 설치 프로그램을 다운로드합니다.

1. `Docker Desktop Installer.exe`를 두 번 클릭하여 설치 프로그램을 실행합니다. 설치 프로그램이 원하는 설치 모드를 묻습니다. 사용자별을 선택하면 `%LOCALAPPDATA%\Programs\DockerDesktop`에 설치되며 관리자 권한이 필요하지 않습니다. 모든 사용자를 선택하면 권한 상승을 요청합니다.

    !!! note "Note"

        나중에 설치 모드를 전환하려면 Docker Desktop을 제거하고 재설치해야 합니다.

1. 메시지가 표시되면 **Configuration page**에서 백엔드를 선택합니다. WSL 2를 사용하려면 **Use WSL 2 instead of Hyper-V**를 선택하고, Hyper-V를 사용하려면 선택하지 않은 상태로 둡니다. 설치 후 **Settings** > **General**에서 Docker VMM으로 전환할 수 있습니다.

    버전 4.97 이상에서는 **Configuration** 페이지에 백엔드가 옵션으로 나열됩니다. 사용자별 설치에서는 WSL 2와 Docker VMM을 제공합니다. 모든 사용자용 설치에서는 WSL 2, Hyper-V, Docker VMM을 제공합니다.

    하나의 백엔드만 지원하는 시스템에서는 Docker Desktop이 사용 가능한 옵션을 자동으로 선택합니다.

1. 설치 마법사의 안내에 따라 설치 프로그램을 승인하고 설치를 진행합니다.

1. 설치가 성공하면 **Close**를 선택하여 설치 과정을 완료합니다.

1. [Docker Desktop을 시작합니다](#start-docker-desktop).

### 명령줄에서 설치하기

`Docker Desktop Installer.exe`를 다운로드한 후 터미널에서 다음 명령을 실행하여 Docker Desktop을 `%LOCALAPPDATA%\Programs\DockerDesktop`에 설치합니다.

사용자별 설치의 경우 다음을 실행합니다.

```console
$ "Docker Desktop Installer.exe" install --user
```

머신의 모든 사용자를 대상으로 설치하려면(관리자 권한 필요) 다음을 실행합니다.

```console
$ "Docker Desktop Installer.exe" install
```

PowerShell을 사용하는 경우 다음과 같이 실행해야 합니다.

```powershell
# Per-user installation (no admin required)
Start-Process 'Docker Desktop Installer.exe' -Wait -ArgumentList 'install', '--user'
 
# All-users installation (run as administrator)
Start-Process 'Docker Desktop Installer.exe' -Wait install
```

Windows Command Prompt를 사용하는 경우 다음과 같습니다.

```sh
# Per-user installation (no admin required)
start /w "" "Docker Desktop Installer.exe" install --user
 
# All-users installation (run as administrator)
start /w "" "Docker Desktop Installer.exe" install
```

모든 사용자용 설치를 사용하고 관리자 계정이 사용자 계정과 다른 경우, Hyper-V VM을 만들고 관리하거나 Windows 컨테이너를 사용하는 것처럼 더 높은 권한이 필요한 기능에 접근하려면 사용자를 **docker-users** 그룹에 추가해야 합니다.

```console
$ net localgroup docker-users <user> /add
```

!!! warning "Warning"

    `docker-users`의 멤버십은 Docker 데몬 소켓에 대한 접근 권한을 부여하며, 이는 호스트에 대한 관리자 권한을 부여하는 것과 같습니다. Windows 컨테이너 또는 Hyper-V VM 관리에 접근해야 하는 사용자만 추가하세요. WSL 2 백엔드를 사용하는 Linux 컨테이너에는 이 그룹 멤버십이 필요하지 않습니다. 자세한 내용은 [Docker 데몬 소켓 보호하기](../../../engine/security/protect-access.md)를 참고하세요.

MDM(예: Intune)을 통해 배포하는데 `docker-users` 그룹이 자동으로 채워지지 않는다면 [Intune이나 다른 MDM 솔루션으로 MSI를 설치할 때 `docker-users` 그룹이 채워지지 않는 이유는 무엇인가요?](../../enterprise/enterprise-deployment/faq.md#why-isnt-the-docker-users-group-populated-when-the-msi-is-installed-with-intune-or-another-mdm-solution)를 참고하세요.

`install` 명령이 받는 플래그를 확인하려면 [설치 프로그램 플래그](#installer-flags) 섹션을 참고하세요.

!!! note "Note"

    나중에 설치 모드를 전환하려면 Docker Desktop을 제거하고 재설치해야 합니다.

## Docker Desktop 시작하기

Docker Desktop은 설치 후 자동으로 시작되지 않습니다. Docker Desktop을 시작하려면 다음과 같이 합니다.

1. Docker를 검색하고 검색 결과에서 **Docker Desktop**을 선택합니다.

2. Docker 메뉴에 Docker Subscription Service Agreement가 표시됩니다.

    핵심 사항을 요약하면 다음과 같습니다.

    - Docker Desktop은 소규모 기업(직원 250명 미만이면서 연간 매출 1,000만 달러 미만), 개인 용도, 교육, 비상업적 오픈 소스 프로젝트에 무료로 제공됩니다.
    - 그 외의 경우 전문적인 용도로 사용하려면 유료 구독이 필요합니다.
    - 정부 기관에도 유료 구독이 필요합니다.
    - Docker Pro, Team, Business 구독에는 Docker Desktop의 상업적 사용이 포함됩니다.

3. 계속하려면 **Accept**를 선택합니다. 약관에 동의하면 Docker Desktop이 시작됩니다.

    약관에 동의하지 않으면 Docker Desktop이 실행되지 않습니다. 나중에 Docker Desktop을 열어 약관에 동의할 수도 있습니다.

    자세한 내용은 [Docker Desktop Subscription Service Agreement](https://www.docker.com/legal/docker-subscription-service-agreement/)를 참고하세요. [FAQ](https://www.docker.com/pricing/faq)를 읽어 보는 것이 좋습니다.

!!! tip "Tip"

    IT 관리자는 엔드포인트 관리(MDM) 소프트웨어를 사용하여 환경 내 Docker Desktop 인스턴스의 수와 버전을 파악할 수 있습니다. 이를 통해 정확한 라이선스 보고를 제공하고, 머신이 최신 버전의 Docker Desktop을 사용하도록 하고, [로그인을 강제](../../enterprise/enforce-sign-in/index.md)할 수 있습니다.

    - [Intune](https://learn.microsoft.com/en-us/mem/intune/apps/app-discovered-apps)
    - [Jamf](https://docs.jamf.com/10.25.0/jamf-pro/administrator-guide/Application_Usage.html)
    - [Kandji](https://support.kandji.io/support/solutions/articles/72000559793-view-a-device-application-list)
    - [Kolide](https://www.kolide.com/features/device-inventory/properties/mac-apps)
    - [Workspace One](https://blogs.vmware.com/euc/2022/11/how-to-use-workspace-one-intelligence-to-manage-app-licenses-and-reduce-costs.html)

## 고급 시스템 구성 및 설치 옵션

### WSL: 확인 및 설정

WSL을 사용하기로 선택했다면 먼저 터미널에서 다음 명령을 실행하여 설치된 버전이 시스템 요구 사항을 충족하는지 확인하세요.

```console
wsl --version
```

버전 세부 정보가 나타나지 않으면 Windows에 기본 포함된(inbox) 버전의 WSL을 사용하고 있을 가능성이 높습니다. 이 버전은 최신 기능을 지원하지 않으므로 업데이트해야 합니다.

다음 방법 중 하나를 사용하여 WSL을 업데이트하거나 설치할 수 있습니다.

#### 옵션 1: 터미널을 통해 WSL 설치 또는 업데이트하기

1. 관리자 모드로 PowerShell 또는 Windows Command Prompt를 엽니다.
2. 설치 또는 업데이트 명령을 실행합니다. 머신을 다시 시작하라는 메시지가 표시될 수 있습니다. 자세한 내용은 [WSL 설치](https://learn.microsoft.com/en-us/windows/wsl/install)를 참고하세요.

    ```console
    wsl --install
    ```

wsl --update

```text

#### Option 2: Install WSL via the MSI package

If Microsoft Store access is blocked due to security policies:
1. Go to the official [WSL GitHub Releases page](https://github.com/microsoft/WSL/releases).
2. Download the `.msi` installer from the latest stable release (under the Assets drop-down).
3. Run the downloaded installer and follow the setup instructions.

### Installer flags

> [!NOTE]
>
> If you're using PowerShell, you need to use the `ArgumentList` parameter before any flags. 
> For example:
> ```powershell
> Start-Process 'Docker Desktop Installer.exe' -Wait -ArgumentList 'install', '--accept-license'
> ```

#### Installation behavior

- `--user`: Installs Docker Desktop in per-user mode, to `%LOCALAPPDATA%\Programs\DockerDesktop`. No administrator privileges are required. This is the recommended mode for most users. See [Installation modes](#installation-modes).
- `--quiet`: Suppresses information output when running the installer 
- `--accept-license`: Accepts the [Docker Subscription Service Agreement](https://www.docker.com/legal/docker-subscription-service-agreement) now, rather than requiring it to be accepted when the application is first run
- `--installation-dir=<path>`: Changes the default installation location (`C:\Program Files\Docker\Docker`)
- `--backend=<backend name>`: Selects the default backend to use for Docker Desktop: `wsl-2` (default), `hyper-v`, `windows`, or `docker-vmm` (x86_64 only). With version 4.97 and later, `docker-vmm` can be combined with the `--user` flag. `hyper-v` and `windows` can't be combined with `--user`.
- `--always-run-service`: After installation completes, starts `com.docker.service` and sets the service startup type to Automatic. This circumvents the need for administrator privileges, which are otherwise necessary to start `com.docker.service`. `com.docker.service` is required by Windows containers and Hyper-V backend.
- `--disable-analytics`: Prevents the installer from sending anonymous usage data. Available with Docker Desktop 4.103 and later.

#### Security and access control

- `--allowed-org=<org namespace>`: Requires the user to sign in and be a member of the specified Docker Hub [organization namespace](/manuals/accounts/organization/setup/_index.md#names-versus-namespaces) when running the application. Use the namespace, not the organization display name. For configuration details, see [Configure sign-in enforcement](/manuals/desktop/enterprise/enforce-sign-in/methods.md).
- `--admin-settings`: Automatically creates an `admin-settings.json` file which is used by admins to control certain Docker Desktop settings on client machines within their organization. For more information, see [Settings Management](/manuals/desktop/enterprise/hardened-desktop/settings-management/_index.md).
  - It must be used together with the `--allowed-org=<org namespace>` flag.
  - For example: `--allowed-org=<org namespace> --admin-settings="{'configurationFileVersion': 2, 'enhancedContainerIsolation': {'value': true, 'locked': false}}"`
- `--no-windows-containers`: Disables the Windows containers integration. This can improve security.  Can't be combined with `--backend=windows`. For more information, see [Windows containers](/manuals/desktop/setup/install/windows-permission-requirements.md#windows-containers).

#### Proxy configuration

- `--proxy-http-mode=<mode>`: Sets the HTTP Proxy mode, `system` (default) or `manual`
- `--override-proxy-http=<URL>`: Sets the URL of the HTTP proxy that must be used for outgoing HTTP requests, requires `--proxy-http-mode` to be `manual`
- `--override-proxy-https=<URL>`: Sets the URL of the HTTP proxy that must be used for outgoing HTTPS requests, requires `--proxy-http-mode` to be `manual`
- `--override-proxy-exclude=<hosts/domains>`: Bypasses proxy settings for the hosts and domains. Uses a comma-separated list.
- `--proxy-enable-kerberosntlm`: Enables Kerberos and NTLM proxy authentication. If you are enabling this, ensure your proxy server is properly configured for Kerberos/NTLM authentication. Available with Docker Desktop 4.32 and later.
- `--override-proxy-pac=<PAC file URL>`: Sets the PAC file URL. This setting takes effect only when using `manual` proxy mode.
- `--override-proxy-embedded-pac=<PAC script>`: Specifies an embedded PAC (Proxy Auto-Config) script. This setting takes effect only when using `manual` proxy mode and has precedence over the `--override-proxy-pac` flag.

##### Example of specifying PAC file

```console
"Docker Desktop Installer.exe" install --proxy-http-mode="manual" --override-proxy-pac="http://localhost:8080/myproxy.pac"
```

##### PAC 스크립트 지정 예

```console
"Docker Desktop Installer.exe" install --proxy-http-mode="manual" --override-proxy-embedded-pac="function FindProxyForURL(url, host) { return \"DIRECT\"; }"
```

#### 데이터 루트와 디스크 위치

- `--hyper-v-default-data-root=<path>`: Hyper-V VM 디스크의 기본 위치를 지정합니다.
- `--windows-containers-default-data-root=<path>`: Windows 컨테이너의 기본 위치를 지정합니다.
- `--wsl-default-data-root=<path>`: WSL 배포판 디스크의 기본 위치를 지정합니다.

### 관리자 권한

사용자별 모드에서는 관리자 권한 없이 Docker Desktop을 설치하고 업데이트할 수 있습니다. 일부 설정은 여전히 권한 상승이 필요하며 Settings UI에 **Requires password**로 표시됩니다. WSL 2를 처음 활성화할 때도 관리자 권한이 필요하지만, 이는 머신당 한 번만 수행하는 작업입니다.

모든 사용자용 모드에서는 Docker Desktop을 설치하는 데 관리자 권한이 필요합니다. 하지만 설치한 후에는 관리자 접근 권한 없이 사용할 수 있습니다. 다만 일부 작업에는 여전히 상승된 권한이 필요합니다. 자세한 내용은 [Windows의 권한 요구 사항 이해하기](windows-permission-requirements.md)를 참고하세요.

관리자 권한 없이 Docker Desktop을 설치하고 실행하는 방법은 [FAQ](../../troubleshoot-and-support/faqs/general.md#how-do-i-run-docker-desktop-without-administrator-privileges)를 참고하세요.

IT 관리자이고 사용자에게 관리자 권한이 없으며 사용자가 상승된 권한이 필요한 작업을 수행할 계획이라면, `--always-run-service` 설치 프로그램 플래그를 사용하여 Docker Desktop을 설치하세요. 그러면 UAC(User Account Control) 권한 상승을 요청하지 않고도 해당 작업을 실행할 수 있습니다. 자세한 내용은 [설치 프로그램 플래그](#installer-flags)를 참고하세요.

### Windows 컨테이너

!!! note "Note"

    Windows 컨테이너는 모든 사용자용 설치 모드에서만 지원됩니다. Docker Desktop을 사용자별로 설치한 경우에는 사용할 수 없습니다.

Docker Desktop 메뉴에서 Docker CLI가 통신할 데몬(Linux 또는 Windows)을 전환할 수 있습니다. Windows 컨테이너를 사용하려면 **Switch to Windows containers**를 선택하고, Linux 컨테이너(기본값)를 사용하려면 **Switch to Linux containers**를 선택하세요.

Windows 컨테이너에 대한 자세한 내용은 다음 문서를 참고하세요.

- [Windows 컨테이너](https://docs.microsoft.com/en-us/virtualization/windowscontainers/about/index)에 대한 Microsoft 문서.

- [첫 번째 Windows Server 컨테이너 빌드 및 실행하기(블로그 게시물)](https://www.docker.com/blog/build-your-first-docker-windows-server-container/)에서는
    Windows 10 및 Windows Server 2016 평가판 릴리스에서 네이티브 Docker Windows 컨테이너를 빌드하고 실행하는 방법을 간략히 둘러봅니다.

- [Windows 컨테이너 시작하기(실습)](https://github.com/docker/labs/blob/master/windows/windows-containers/README.md)에서는
    Windows 컨테이너로 [MusicStore](https://github.com/aspnet/MusicStore/)
    애플리케이션을 사용하는 방법을 보여 줍니다. MusicStore는 표준 .NET 애플리케이션이며,
    [컨테이너를 사용하도록 포크한 버전](https://github.com/friism/MusicStore)은 다중 컨테이너 애플리케이션의 좋은 예입니다.

- 로컬 호스트에서 Windows 컨테이너에 연결하는 방법을 이해하려면
    [Windows에서 컨테이너에 연결하고 싶습니다](../../features/networking/index.md#i-want-to-connect-to-a-container-from-the-host)를 참고하세요.

!!! note "Note"

    Windows 컨테이너로 전환하면 **Settings**에는 활성 상태이고 Windows 컨테이너에 적용되는 탭만 표시됩니다.

Windows 컨테이너 모드에서 프록시나 데몬 구성을 설정하면 Windows 컨테이너에만 적용됩니다. Linux 컨테이너로 다시 전환하면 프록시와 데몬 구성이 Linux 컨테이너에 설정했던 값으로 돌아갑니다. Windows 컨테이너 설정은 유지되며 다시 전환하면 다시 사용할 수 있습니다.

## 다음에 볼 내용

- [Docker의 구독](https://www.docker.com/pricing?ref=Docs&refAction=DocsDesktopWindowsInstall)을 살펴보고 Docker가 무엇을 제공하는지 알아보세요.
- [컨테이너화된 애플리케이션을 빌드하고 공유하세요](https://docs.docker.com/learn/paths/get-started-with-docker-containers/).
- [Docker Desktop](../../use-desktop/index.md)과 모든 기능을 살펴보세요.
- [문제 해결](../../troubleshoot-and-support/troubleshoot/index.md)에서는 일반적인 문제, 해결 방법, 지원을 받는
    방법을 설명합니다.
- [FAQ](../../troubleshoot-and-support/faqs/general.md)에서는 자주 묻는 질문에 대한 답변을 제공합니다.
- [릴리스 노트](https://docs.docker.com/desktop/release-notes/)에는 Docker Desktop 릴리스와 관련된 구성 요소 업데이트, 새로운 기능, 개선 사항이 나열되어 있습니다.
- [데이터 백업 및 복원](../../settings-and-maintenance/backup-and-restore.md)에서는 Docker와 관련된 데이터를 백업하고 복원하는 방법을 안내합니다.
