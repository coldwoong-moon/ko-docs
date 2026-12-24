<!-- 원문: https://docs.docker.com/faqs/platform/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 플랫폼 FAQ

## 일반

### 취약점은 어떻게 신고하나요?

Docker에서 보안 취약점을 발견했다면 Docker가 신속하게 해결할 수 있도록 security@docker.com으로 책임감 있게 신고해 주세요.

### 로그인에 실패하면 Docker가 사용자를 잠그나요?

Docker Hub는 5분 이내에 로그인 시도가 10번 실패하면 사용자를 잠급니다. 잠금은 5분 동안 지속됩니다. 이는 Docker Hub, Docker Desktop, Docker Scout 로그인에 적용됩니다.

### Docker 계정의 비밀번호 요구 사항은 무엇인가요?

비밀번호는 9자에서 128자 사이여야 하며 사용자 이름과 같을 수 없습니다. Docker는 특정 문자 유형을 요구하거나 이전 비밀번호의 재사용을 제한하지 않지만, 보안 모범 사례로서 비밀번호를 재사용하지 마세요. 자세한 내용은 [비밀번호 요구 사항](../accounts/individual/create-account.md#password-requirements)을 참고하세요.

### 비밀번호 요구 사항이 SSO 사용자에게도 적용되나요?

아니요. SSO 로그인의 비밀번호 정책은 ID 공급자가 제어합니다.

### YubiKey를 사용한 물리적 다단계 인증(MFA)을 지원하나요?

ID 공급자(IdP)를 사용해 SSO를 통한 물리적 다단계 인증(MFA)을 구성할 수 있습니다. IdP가 YubiKey 같은 물리적 MFA 기기를 지원하는지 확인하세요.

### 세션은 어떻게 관리되며 만료되나요?

Docker는 만료 기간이 서로 다른 토큰을 사용해 사용자 세션을 관리합니다.

- Docker Desktop: 90일 후 또는 30일 동안 활동이 없으면 로그아웃됩니다.
- Docker Hub 및 Docker Home: 24시간 후 로그아웃됩니다.

Docker는 SAML 속성을 통해 IdP의 기본 세션 타임아웃도 지원합니다. 자세한 내용은 [SSO 속성](../security/authentication/single-sign-on/connect.md#sso-attributes)을 참고하세요.

### Docker는 직원 사용자와 계약직 사용자를 어떻게 구분하나요?

조직은 확인된 도메인을 사용해 사용자 유형을 구분합니다. 확인된 도메인이 아닌 이메일 도메인을 가진 팀 구성원은 조직에서 "Guest" 사용자로 표시됩니다.

### 활동 로그는 얼마나 오래 볼 수 있나요?

Docker 활동 로그는 90일 동안 볼 수 있습니다. 더 오래 보관하려면 직접 로그를 내보내거나 내부 시스템으로 로그를 보내는 드라이버를 설정해야 합니다.

### 역할과 권한이 포함된 사용자 목록을 내보낼 수 있나요?

예, [구성원 내보내기](../accounts/organization/manage/members.md#export-members-csv-file) 기능을 사용해 조직 사용자의 역할과 팀 정보가 포함된 CSV 파일을 내보낼 수 있습니다.

### SCIM 없이 SSO를 사용할 때 IdP에 속하지 않은 사용자는 어떻게 제거하나요?

SCIM이 켜져 있지 않으면 조직에서 사용자를 수동으로 제거해야 합니다. SCIM은 사용자 제거를 자동화할 수 있지만 SCIM을 켠 뒤에 추가된 사용자에 대해서만 가능합니다. SCIM을 켜기 전에 추가된 사용자는 수동으로 제거해야 합니다.

자세한 내용은 [조직 구성원 관리](../accounts/organization/manage/members.md)를 참고하세요.

### Scout는 컨테이너 이미지에서 어떤 메타데이터를 수집하나요?

Docker Scout가 저장하는 메타데이터에 대한 정보는 [데이터 처리](../scout/deep-dive/data-handling.md)를 참고하세요.

### Marketplace 확장은 보안을 어떻게 심사하나요?

확장에 대한 보안 심사는 구현되어 있지 않습니다. 확장은 Docker의 서드 파티 위험 관리 프로그램에 포함되지 않습니다.

### 사용자가 Docker Hub 비공개 저장소에 이미지를 푸시하지 못하게 할 수 있나요?

비공개 저장소를 비활성화하는 직접적인 설정은 없습니다. 하지만 관리자는 [Registry Access Management](../desktop/enterprise/hardened-desktop/registry-access-management.md)를 사용해 개발자가 Docker Desktop에서 접근할 수 있는 레지스트리를 Docker Home을 통해 제어할 수 있습니다.

## Docker Desktop

### Docker Desktop은 인증 정보를 어떻게 처리하나요?

Docker Desktop은 호스트 운영 체제의 보안 키 관리를 사용해 인증 토큰을 저장합니다.

- macOS: [키체인](https://support.apple.com/guide/security/keychain-data-protection-secb0694df1a/web)
- Windows: [Wincred를 통한 보안 및 ID API](https://learn.microsoft.com/en-us/windows/win32/api/wincred/)
- Linux: [Pass](https://www.passwordstore.org/).

### 컨테이너

#### Docker Desktop에서 컨테이너는 호스트와 어떻게 격리되나요?

Docker Desktop은 모든 컨테이너를 맞춤 구성된 Linux 가상 머신 안에서 실행합니다(네이티브 Windows 컨테이너 제외). 이로써 컨테이너가 root로 실행되더라도 컨테이너와 호스트 머신 사이에 강력한 격리가 추가됩니다.

중요한 고려 사항은 다음과 같습니다.

- 컨테이너는 Docker Desktop 설정에서 파일 공유로 구성된 호스트 파일에 접근할 수 있습니다.
- 컨테이너는 기본적으로 Docker Desktop VM 안에서 제한된 capability를 가진 root로 실행됩니다.
- 특권 컨테이너(`--privileged`, `--pid=host`, `--cap-add`)는 VM 안에서 상승된 권한으로 실행되어 VM 내부와 Docker Engine에 접근할 수 있습니다.

Enhanced Container Isolation을 켜면 각 컨테이너가 Docker Desktop VM 안의 전용 Linux 사용자 네임스페이스에서 실행됩니다. 특권 컨테이너라도 VM이 아니라 자신의 컨테이너 경계 안에서만 권한을 가집니다. ECI는 고급 기법을 사용해 컨테이너가 Docker Desktop VM과 Docker Engine을 침해하지 못하게 합니다.

#### 컨테이너는 호스트 파일 시스템의 어느 부분에 접근할 수 있나요?

컨테이너는 다음과 같은 호스트 파일에만 접근할 수 있습니다.

1. Docker Desktop 설정으로 공유된 파일
1. 컨테이너에 명시적으로 바인드 마운트된 파일(예: `docker run -v /path/to/host/file:/mnt`)

#### root로 실행되는 컨테이너가 호스트의 관리자 소유 파일에 접근할 수 있나요?

아니요. 호스트 파일 공유는 사용자 공간 파일 서버(`com.docker.backend`에서 Docker Desktop 사용자로 실행됨)를 사용하므로, 컨테이너는 Docker Desktop 사용자가 이미 접근 권한을 가진 파일에만 접근할 수 있습니다.

### 네트워킹과 VM

#### 컨테이너의 인터넷 접근을 어떻게 제한하나요?

Docker Desktop에는 이를 위한 내장 메커니즘이 없지만 호스트에서 프로세스 수준 방화벽을 사용할 수 있습니다. `com.docker.vpnkit` 사용자 공간 프로세스에 규칙을 적용해 연결할 수 있는 위치(DNS 허용 목록, 패킷 필터)와 사용할 수 있는 포트/프로토콜을 제어하세요.

엔터프라이즈 환경에서는 컨테이너에 대한 네트워크 접근 제어를 제공하는 [에어갭 컨테이너](../desktop/enterprise/hardened-desktop/air-gapped-containers.md)를 고려하세요.

#### 컨테이너 네트워크 트래픽에 방화벽 규칙을 적용할 수 있나요?

예. Docker Desktop은 네트워크 연결에 사용자 공간 프로세스(`com.docker.vpnkit`)를 사용하며, 이 프로세스는 자신을 실행한 사용자로부터 방화벽 규칙, VPN 설정, HTTP 프록시 속성 같은 제약을 상속합니다.

#### Hyper-V를 사용하는 Docker Desktop for Windows에서 사용자가 다른 VM을 만들 수 있나요?

아니요. `DockerDesktopVM` 이름이 서비스에 하드코딩되어 있으므로 Docker Desktop을 사용해 다른 가상 머신을 만들거나 조작할 수 없습니다.

#### Docker Desktop은 Hyper-V와 WSL 2에서 네트워크 격리를 어떻게 구현하나요?

Docker Desktop은 WSL 2(`docker-desktop` 배포판)와 Hyper-V(`DockerDesktopVM`)에서 동일한 VM 프로세스를 사용합니다. 호스트/VM 통신은 네트워크 스위치나 인터페이스가 아니라 `AF_VSOCK` 하이퍼바이저 소켓(공유 메모리)을 사용합니다. 모든 호스트 네트워킹은 `com.docker.vpnkit.exe`와 `com.docker.backend.exe` 프로세스의 표준 TCP/IP 소켓을 사용해 수행됩니다.

자세한 내용은 [Docker Desktop 네트워킹의 내부 동작 방식](https://www.docker.com/blog/how-docker-desktop-networking-works-under-the-hood/)을 참고하세요.
