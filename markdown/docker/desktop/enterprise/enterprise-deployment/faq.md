<!-- 원문: https://docs.docker.com/desktop/enterprise/enterprise-deployment/faq/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 엔터프라이즈 배포 FAQ

## MSI

MSI 설치 프로그램을 사용한 Docker Desktop 설치에 관해 자주 묻는 질문입니다.

### 이전 Docker Desktop 설치(예: `.exe`)가 있는 경우 사용자 데이터는 어떻게 되나요?

새 MSI 버전을 사용하기 전에 이전 `.exe` 설치를 [제거](../../uninstall.md)해야 합니다. `.exe` 설치 프로그램에는 컨테이너 VM과 같은 기반 리소스를 보존하면서 Docker Desktop을 제거하는 `--keep-data` 플래그가 있습니다.

```powershell
# For all-user installations
& 'C:\Program Files\Docker\Docker\Docker Desktop Installer.exe' uninstall --keep-data

# For per-user installations
& '%LOCALAPPDATA%\Programs\DockerDesktop\Docker Desktop Installer.exe' uninstall --keep-data

```

모든 사용자용 설치의 경우, 다음 답변에서 설명하는 `REMOVEEXISTINGINSTALL` 속성을 사용하여 MSI가 이 작업을 대신 수행하게 할 수 있습니다.

<span id="what-happens-if-the-users-machine-has-an-older-exe-installation-1"></span>

### 사용자의 머신에 이전 `.exe` 설치가 있으면 어떻게 되나요?

MSI 설치 프로그램은 기존 `.exe` 설치를 감지하고 기본적으로 설치를 차단합니다. 해결 방법은 `.exe`가 모든 사용자용으로 설치되었는지 단일 사용자용으로 설치되었는지에 따라 다릅니다.

#### 모든 사용자용 `.exe` 설치

설치가 다음 메시지와 함께 중단됩니다.

```text
You need to uninstall the previous Docker Desktop version in order to use the MSI installer.
```

이전 답변에서 설명한 대로 `--keep-data`를 사용하여 먼저 제거하거나, `REMOVEEXISTINGINSTALL=1`을 설정하여 MSI가 제거하도록 하세요.

```powershell
msiexec /i "DockerDesktop.msi" /L*V ".\msi.log" /quiet /norestart REMOVEEXISTINGINSTALL=1
```

이렇게 하면 `--keep-data`와 함께 기존 제거 프로그램이 실행되므로 설정과 컨테이너 데이터가 보존됩니다.

#### 사용자별 `.exe` 설치

Docker Desktop 4.84 이상 버전에서는 설치가 다음 메시지와 함께 중단됩니다.

```text
Docker Desktop is installed per-user for one or more accounts on this machine: <usernames>.
Please have each affected user uninstall Docker Desktop first before running the MSI installer.
```

이 경우에는 `REMOVEEXISTINGINSTALL`이 도움이 되지 않습니다. MSI는 머신 전체 권한으로 실행되며 다른 사용자의 프로필에 설치된 소프트웨어를 안정적으로 제거할 수 없습니다. 따라서 MSI 설치를 진행하려면 먼저 목록에 있는 각 사용자가 직접 Docker Desktop을 제거해야 합니다.

Docker Desktop 4.83 이하 버전에서는 MSI가 사용자별 설치를 감지하지 못합니다.

!!! note "Note"

    EXE 설치 프로그램이 기본적으로 사용자별 설치를 선택하기 시작한 Docker Desktop 4.83 버전부터 사용자별 설치가 더 흔해졌습니다. 개발자가 직접 Docker Desktop을 설치한 머신에서는 사용자별 설치를 만날 수 있습니다.

### MSI를 사용자별로 설치할 수 있나요?

아니요. MSI 설치 프로그램은 모든 사용자용 설치만 지원합니다.

Docker Desktop 4.92 이상 버전에서는 `MSIINSTALLPERUSER`를 전달하면 다음과 같이 실패합니다.

```text
Docker Desktop does not support per-user installation with the MSI installer.
```

Docker Desktop 4.91 이하 버전에서는 MSI가 `MSIINSTALLPERUSER`를 받아들이지만, 이후 업데이트로 업그레이드할 수 없는 설치가 만들어집니다.

사용자별 설치가 필요하다면 `--user` 플래그와 함께 EXE 설치 프로그램을 사용하세요.

### 설치에 실패했습니다. 원인을 어떻게 알 수 있나요?

MSI 설치는 진단 정보를 거의 제공하지 않고 조용히 실패할 수 있습니다.

실패한 설치를 디버깅하려면 상세 로깅을 활성화하고 설치를 다시 실행하세요.

```powershell
msiexec /i "DockerDesktop.msi" /L*V ".\msi.log"
```

설치가 실패하면 로그 파일을 열고 `value 3`이 나오는 부분을 검색하세요. 이는 Windows Installer가 실패했을 때 출력하는 종료 코드입니다. 해당 줄 바로 위에서 실패 원인을 확인할 수 있습니다.

### 새로 설치할 때마다 설치 프로그램이 마지막에 재부팅을 요청하는 이유는 무엇인가요?

설치 프로그램은 구성을 마치기 위해 재부팅이 필요한 변경 사항이 시스템에 적용되었다고 가정하기 때문에 재부팅을 요청합니다.

예를 들어 WSL 엔진을 선택하면 설치 프로그램이 필요한 Windows 기능을 추가합니다. 이러한 기능이 설치된 후 시스템이 재부팅되어 구성을 완료해야 WSL 엔진이 작동합니다.

명령줄에서 설치 프로그램을 실행할 때 `/norestart` 옵션을 사용하면 재부팅을 억제할 수 있습니다.

```powershell
msiexec /i "DockerDesktop.msi" /L*V ".\msi.log" /norestart
```

### Intune이나 다른 MDM 솔루션으로 MSI를 설치할 때 `docker-users` 그룹에 사용자가 추가되지 않는 이유는 무엇인가요?

MDM 솔루션은 일반적으로 시스템 계정의 컨텍스트에서 애플리케이션을 설치합니다. 시스템 계정은 사용자의 컨텍스트에 접근할 수 없으므로 `docker-users` 그룹에 사용자 계정이 추가되지 않습니다.

예를 들어 관리자 권한 명령 프롬프트에서 `psexec`로 설치 프로그램을 실행하면 이 현상을 재현할 수 있습니다.

```powershell
psexec -i -s msiexec /i "DockerDesktop.msi"
```

설치는 성공적으로 완료되지만 `docker-users` 그룹에는 사용자가 추가되지 않습니다.

해결 방법으로, 사용자 계정의 컨텍스트에서 실행되는 스크립트를 만들 수 있습니다.

이 스크립트는 `docker-users` 그룹이 존재하는지 확인하고 올바른 사용자를 그룹에 추가하는 역할을 합니다.

!!! warning "Warning"

    `docker-users`의 구성원은 Docker 데몬 소켓에 접근할 수 있으며, 이는 호스트에 대한 관리자 권한을 부여하는 것과 같습니다. Windows 컨테이너나 Hyper-V VM 관리에 접근해야 하는 사용자만 추가하세요. WSL 2 백엔드를 사용하는 Linux 컨테이너에는 이 그룹의 구성원 자격이 필요하지 않습니다. 자세한 내용은 [Docker 데몬 소켓 보호하기](../../../engine/security/protect-access.md)를 참고하세요.

다음은 필요한 경우 `docker-users` 그룹을 만들고 현재 사용자를 추가하는 예제 스크립트입니다(요구 사항은 환경에 따라 다를 수 있음).

```powershell
$Group = "docker-users"
$CurrentUser = [System.Security.Principal.WindowsIdentity]::GetCurrent().Name

# Create the group if it doesn't exist
if (-not (Get-LocalGroup -Name $Group -ErrorAction SilentlyContinue)) {
    New-LocalGroup -Name $Group
}

# Add the user to the group
Add-LocalGroupMember -Group $Group -Member $CurrentUser
```

!!! note "Note"

    `docker-users` 그룹에 새 사용자를 추가한 후 변경 사항을 적용하려면 해당 사용자가 로그아웃했다가 다시 로그인해야 합니다.

## MDM

Jamf, Intune, Workspace ONE과 같은 모바일 디바이스 관리(MDM) 도구를 사용한 Docker Desktop 배포에 관해 자주 묻는 질문입니다.

### MDM 도구가 모든 Docker Desktop 구성 설정을 한 번에 적용하지 않는 이유는 무엇인가요?

Workspace ONE과 같은 일부 MDM 도구는 단일 XML 파일로 여러 구성 설정을 적용하는 기능을 지원하지 않을 수 있습니다. 이 경우 각 설정을 별도의 XML 파일로 배포해야 할 수 있습니다.

구체적인 배포 요구 사항이나 제한 사항은 MDM 제공업체의 문서를 참고하세요.
