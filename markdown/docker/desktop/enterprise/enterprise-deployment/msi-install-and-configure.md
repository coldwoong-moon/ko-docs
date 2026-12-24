<!-- 원문: https://docs.docker.com/desktop/enterprise/enterprise-deployment/msi-install-and-configure/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MSI 설치 프로그램

**구독:** Business<br>
**대상:** 관리자

MSI 패키지는 다양한 MDM(모바일 디바이스 관리) 솔루션을 지원하므로 대량 설치에 이상적이며, 개별 사용자가 수동으로 설정할 필요가 없습니다. IT 관리자는 이 패키지를 사용하여 표준화된 정책 기반의 Docker Desktop 설치를 보장하고, 조직 전체의 효율성과 소프트웨어 관리를 개선할 수 있습니다.

## 대화형으로 설치하기

1. [Docker Home](http://app.docker.com)에서 조직을 선택합니다.
1. **Docker Desktop**을 선택한 다음 **Deploy**를 선택합니다.
1. **Windows OS** 탭에서 **Download MSI installer** 버튼을 선택합니다.
1. 다운로드가 완료되면 `DockerDesktop.msi`를 두 번 클릭하여 설치 프로그램을 실행합니다.
1. 라이선스 계약에 동의한 후 설치 위치를 선택합니다. 기본적으로 Docker Desktop은 `C:\Program Files\Docker\Docker`에 설치됩니다. MSI 설치 프로그램은 모든 사용자용 설치만 지원합니다. 사용자별 설치가 필요하다면 EXE 설치 프로그램을 사용하세요.
1. Docker Desktop 설치를 구성합니다. 다음을 수행할 수 있습니다.

    - 바탕 화면 바로 가기를 만듭니다.

    - Docker Desktop 서비스 시작 유형을 자동으로 설정합니다.

    - 이 설치에서 Windows 컨테이너를 사용하도록 허용합니다. 설치 마법사에서 기본적으로 선택이 해제되어 있으므로, 선택하지 않으면 Windows 컨테이너가 비활성화됩니다.

    - Docker Desktop 백엔드로 WSL 또는 Hyper-V를 선택합니다.

1. 설치 마법사의 안내에 따라 설치 프로그램에 권한을 부여하고 설치를 진행합니다.
1. 설치가 성공하면 **Finish**를 선택하여 설치 프로세스를 완료합니다.

관리자 계정이 사용자 계정과 다른 경우, Hyper-V VM 생성 및 관리나 Windows 컨테이너 사용처럼 더 높은 권한이 필요한 기능에 접근하려면 사용자를 **docker-users** 그룹에 추가해야 합니다.

1. **관리자**로 **Computer Management**를 실행합니다.
1. **Local Users and Groups** > **Groups** > **docker-users**로 이동합니다.
1. 마우스 오른쪽 버튼을 클릭하여 사용자를 그룹에 추가합니다.
1. 변경 사항을 적용하려면 로그아웃했다가 다시 로그인합니다.

!!! note "Note"

    MSI로 Docker Desktop을 설치하면 앱 내 업데이트가 기본적으로 자동 비활성화됩니다. 이를 통해 조직은 버전 일관성을 유지하고 승인되지 않은 업데이트를 방지할 수 있습니다. [Settings Management](../hardened-desktop/settings-management/index.md)에서 `disableUpdate` 설정을 `false`로 변경하면 MSI 설치의 앱 내 업데이트를 활성화할 수 있습니다.

    업데이트를 사용할 수 있으면 Docker Desktop이 알려 줍니다. Docker Desktop을 업데이트하려면 Docker Home에서 최신 설치 프로그램을 다운로드하세요. **Deploy** 페이지로 이동하면 됩니다.

    새 릴리스에 대한 최신 정보는 [릴리스 노트](https://docs.docker.com/desktop/release-notes/) 페이지를 확인하세요.

## 명령줄에서 설치하기

이 섹션에서는 PowerShell을 사용하여 명령줄에서 Docker Desktop을 설치하는 방법을 다룹니다. 실행할 수 있는 일반적인 설치 명령을 제공합니다. [구성 옵션](#configuration-options)에 설명된 추가 인수를 넣을 수도 있습니다.

Docker Desktop을 설치할 때 대화형 설치와 비대화형 설치 중에서 선택할 수 있습니다.

`/quiet` 또는 `/qn`을 지정하지 않은 대화형 설치는 사용자 인터페이스를 표시하고 속성을 직접 선택할 수 있게 합니다.

사용자 인터페이스로 설치할 때는 다음을 수행할 수 있습니다.

- 대상 폴더 선택
- 바탕 화면 바로 가기 생성
- Docker Desktop 서비스 시작 유형 구성
- Windows 컨테이너 비활성화
- WSL 엔진과 Hyper-V 엔진 중에서 선택

비대화형 설치는 자동으로 진행되며, 추가 구성은 모두 인수로 전달해야 합니다.

### 일반적인 설치 명령

다음 명령을 실행하려면 관리자 권한이 필요합니다.

#### 상세 로깅을 사용하여 대화형으로 설치하기

```powershell
msiexec /i "DockerDesktop.msi" /L*V ".\msi.log"
```

#### 상세 로깅 없이 대화형으로 설치하기

```powershell
msiexec /i "DockerDesktop.msi"
```

#### 상세 로깅을 사용하여 비대화형으로 설치하기

```powershell
msiexec /i "DockerDesktop.msi" /L*V ".\msi.log" /quiet
```

#### 비대화형으로 설치하고 재부팅 억제하기

```powershell
msiexec /i "DockerDesktop.msi" /L*V ".\msi.log" /quiet /norestart
```

#### 관리자 설정을 사용하여 비대화형으로 설치하기

```powershell
msiexec /i "DockerDesktop.msi" /L*V ".\msi.log" /quiet /norestart ADMINSETTINGS="{""configurationFileVersion"":2,""enhancedContainerIsolation"":{""value"":true,""locked"":false}}" ALLOWEDORG="your-organization"
```

#### 비대화형으로 설치하고 사용자가 관리자 권한 없이 Windows 컨테이너로 전환하도록 허용하기

```powershell
msiexec /i "DockerDesktop.msi" /L*V ".\msi.log" /quiet /norestart ALLOWEDORG="your-organization" ALWAYSRUNSERVICE=1
```

#### PAC 파일을 지정하여 대화형으로 설치하기

```powershell
PowerShell
 msiexec --% /i "DockerDesktop.msi" /L*V ".\msi.log"  PROXYHTTPMODE="manual" OVERRIDEPROXYPAC="http://localhost:8080/myproxy.pac"
```

#### PAC 스크립트를 지정하여 대화형으로 설치하기

```powershell
PowerShell
 msiexec --% /i "DockerDesktop.msi" /L*V ".\msi.log"  PROXYHTTPMODE="manual" OVERRIDEPROXYEMBEDDEDPAC="function FindProxyForURL(url,host) {return ""DIRECT"" ;; }"
```

#### passive 표시 옵션으로 설치하기

비대화형으로 설치하되 진행률 대화 상자를 표시하려면 `/quiet` 대신 `/passive` 표시 옵션을 사용할 수 있습니다.

passive 모드에서는 설치 프로그램이 사용자에게 프롬프트나 오류 메시지를 표시하지 않으며 설치를 취소할 수 없습니다.

예를 들면 다음과 같습니다.

```powershell
msiexec /i "DockerDesktop.msi" /L*V ".\msi.log" /passive /norestart
```

!!! tip "Tip"

    JSON 문자열을 요구하는 값을 만들 때는 다음 사항을 지키세요.

    - 속성은 JSON 형식의 문자열을 요구합니다.
    - 문자열을 큰따옴표로 감싸야 합니다.
    - 문자열에 공백이 없어야 합니다.
    - 속성 이름은 큰따옴표로 감싸야 합니다.

### 일반적인 제거 명령

Docker Desktop을 제거할 때는 애플리케이션을 처음 설치할 때 사용한 것과 동일한 `.msi` 파일을 사용해야 합니다.

원래 `.msi` 파일이 더 이상 없다면 설치와 연결된 제품 코드를 사용해야 합니다. 제품 코드를 찾으려면 다음을 실행합니다.

```powershell
Get-WmiObject Win32_Product | Select-Object IdentifyingNumber, Name | Where-Object {$_.Name -eq "Docker Desktop"}
```

다음과 비슷한 출력이 반환됩니다.

```text
IdentifyingNumber                      Name
-----------------                      ----
{10FC87E2-9145-4D7D-B493-2E99E8D8E103} Docker Desktop
```

!!! note "Note"

    설치된 애플리케이션 수에 따라 이 명령은 다소 시간이 걸릴 수 있습니다.

`IdentifyingNumber`는 애플리케이션의 제품 코드이며 Docker Desktop을 제거하는 데 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```powershell
msiexec /x {10FC87E2-9145-4D7D-B493-2E99E8D8E103} /L*V ".\msi.log" /quiet
```

#### 상세 로깅을 사용하여 대화형으로 제거하기

```powershell
msiexec /x "DockerDesktop.msi" /L*V ".\msi.log"
```

#### 상세 로깅 없이 대화형으로 제거하기

```powershell
msiexec /x "DockerDesktop.msi"
```

#### 상세 로깅을 사용하여 비대화형으로 제거하기

```powershell
msiexec /x "DockerDesktop.msi" /L*V ".\msi.log" /quiet
```

#### 상세 로깅 없이 비대화형으로 제거하기

```powershell
msiexec /x "DockerDesktop.msi" /quiet
```

### 구성 옵션

Docker Desktop MSI 설치 프로그램은 다음 사용자 지정 속성 외에도 표준 [Windows Installer 명령줄 옵션](https://learn.microsoft.com/en-us/windows/win32/msi/standard-installer-command-line-options)을 지원합니다.

| 속성 | 설명 | 기본값 |
| :--- | :--- | :--- |
| `ENABLEDESKTOPSHORTCUT` | 바탕 화면 바로 가기를 만듭니다. | 1 |
| `INSTALLFOLDER` | Docker Desktop을 설치할 사용자 지정 위치를 지정합니다. | C:\Program Files\Docker |
| `ADMINSETTINGS` | 조직 내 클라이언트 머신에서 [특정 Docker Desktop 설정을 제어](../hardened-desktop/settings-management/index.md)하는 데 사용되는 `admin-settings.json` 파일을 자동으로 만듭니다. 반드시 `ALLOWEDORG` 속성과 함께 사용해야 합니다. `ADMINSETTINGS`만 전달하면 설치는 성공하지만 `admin-settings.json` 파일이 작성되지 않으며 오류도 보고되지 않습니다. | 없음 |
| `ALLOWEDORG` | 애플리케이션을 실행할 때 사용자가 로그인해야 하며 지정된 Docker Hub [조직 네임스페이스](../../../accounts/organization/setup/index.md#names-versus-namespaces)의 구성원이어야 하도록 요구합니다. 조직 표시 이름이 아니라 네임스페이스를 사용하세요. `HKLM\Software\Policies\Docker\Docker Desktop`에 `allowedOrgs`라는 레지스트리 키를 만듭니다. 구성에 대한 자세한 내용은 [로그인 강제 구성하기](../enforce-sign-in/methods.md)를 참고하세요. | 없음 |
| `ALWAYSRUNSERVICE` | 사용자가 관리자 권한 없이 Windows 컨테이너로 전환할 수 있게 합니다. | 0 |
| `DISABLEWINDOWSCONTAINERS` | Windows 컨테이너 통합을 비활성화합니다. | 1 |
| `ENGINE` | 컨테이너를 실행하는 데 사용할 Docker Engine을 설정합니다. `wsl`, `hyperv`, `windows` 또는 `docker-vmm`을 사용할 수 있습니다. 설치 마법사에서는 `wsl`과 `hyperv`만 제공합니다. 나머지는 명령줄에서만 사용할 수 있습니다. `docker-vmm`(베타, x86_64 전용)은 Docker Desktop 4.90 이상 버전에서 사용할 수 있습니다. | `wsl` |
| `PROXYENABLEKERBEROSNTLM` | 1로 설정하면 Kerberos 및 NTLM 프록시 인증 지원을 활성화합니다. | 0 |
| `PROXYHTTPMODE` | HTTP 프록시 모드를 설정합니다. `system` 또는 `manual`을 사용할 수 있습니다. | `system` |
| `OVERRIDEPROXYHTTP` | 나가는 HTTP 요청에 사용해야 하는 HTTP 프록시의 URL을 설정합니다. | 없음 |
| `OVERRIDEPROXYHTTPS` | 나가는 HTTPS 요청에 사용해야 하는 HTTP 프록시의 URL을 설정합니다. | 없음 |
| `OVERRIDEPROXYEXCLUDE` | 호스트와 도메인에 대해 프록시 설정을 우회합니다. 쉼표로 구분한 목록을 사용합니다. | 없음 |
| `OVERRIDEPROXYPAC` | PAC 파일 URL을 설정합니다. 이 설정은 `manual` 프록시 모드를 사용할 때만 적용됩니다. | 없음 |
| `OVERRIDEPROXYEMBEDDEDPAC` | 내장 PAC(프록시 자동 구성, Proxy Auto-config) 스크립트를 지정합니다. 이 설정은 `manual` 프록시 모드를 사용할 때만 적용되며 `OVERRIDEPROXYPAC` 플래그보다 우선합니다. | 없음 |
| `HYPERVDEFAULTDATAROOT` | Hyper-V VM 디스크의 기본 위치를 지정합니다. | 없음 |
| `WINDOWSCONTAINERSDEFAULTDATAROOT` | Windows 컨테이너의 기본 위치를 지정합니다. | 없음 |
| `WSLDEFAULTDATAROOT` | WSL 배포판 디스크의 기본 위치를 지정합니다. | 없음 |
| `DISABLEANALYTICS` | 1로 설정하면 MSI의 분석 데이터 수집이 비활성화됩니다. 자세한 내용은 [분석](#analytics)을 참고하세요. | 0 |
| `REMOVEEXISTINGINSTALL` | 1로 설정하면 MSI를 설치하기 전에 기존의 모든 사용자용 EXE 설치를 제거하며, 설정과 콘텐츠는 보존됩니다. 사용자별 EXE 설치에는 효과가 없으며, 이러한 설치는 소유한 사용자가 직접 제거해야 합니다. | 1 |

또한 `/norestart` 또는 `/forcerestart`를 사용하여 재부팅 동작을 제어할 수 있습니다.

기본적으로 설치 프로그램은 설치가 성공한 후 머신을 재부팅합니다. 자동으로 실행하면 사용자에게 묻지 않고 자동으로 재부팅됩니다.

## 분석

MSI 설치 프로그램은 설치에만 관련된 익명 사용 통계를 수집합니다. 이는 사용자 행동을 더 잘 이해하고, 문제를 파악하여 해결하거나 많이 쓰이는 기능을 최적화하여 사용자 경험을 개선하기 위한 것입니다.

### 수집 거부 방법

=== "From the GUI"

    기본 설치 프로그램 GUI로 Docker Desktop을 설치할 때는 **Welcome** 대화 상자의 왼쪽 아래 모서리에 있는 **Disable analytics** 체크박스를 선택합니다.

=== "From the command line"

    명령줄에서 Docker Desktop을 설치할 때는 `DISABLEANALYTICS` 속성을 사용합니다.

    ```powershell
    msiexec /i "DockerDesktop.msi" /L*V ".\msi.log" DISABLEANALYTICS=1
    ```

### 지속성

설치에서 분석을 비활성화하기로 하면 선택 사항이 레지스트리에 유지되며 이후 업그레이드와 제거 시에도 적용됩니다.

그러나 Docker Desktop을 제거하면 이 키도 제거되므로, 이전 방법 중 하나로 다시 구성해야 합니다.

레지스트리 키는 다음과 같습니다.

```powershell
SOFTWARE\Docker Inc.\Docker Desktop\DisableMsiAnalytics
```

분석이 비활성화되면 이 키는 `1`로 설정됩니다.

## 추가 자료

- [FAQ 살펴보기](faq.md)
