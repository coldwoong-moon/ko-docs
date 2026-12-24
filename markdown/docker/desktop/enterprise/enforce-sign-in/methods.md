<!-- 원문: https://docs.docker.com/desktop/enterprise/enforce-sign-in/methods/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 로그인 강제 구성하기

**구독:** Team, Business<br>
**대상:** 관리자

여러 방법으로 Docker Desktop 로그인을 강제할 수 있습니다. 조직의 인프라와 보안 요구 사항에 가장 적합한 방법을 선택하세요.

아래의 모든 방법은 조직 표시 이름이 아니라 하나 이상의 [조직 네임스페이스](../../../accounts/organization/setup/index.md#names-versus-namespaces)를 받습니다. 네임스페이스는 조직의 영구 식별자입니다(예: `namespace/image:tag`의 첫 부분). 소문자만 사용하고 공백은 넣지 마세요. 표시 이름을 대신 입력하면 사용자가 인증에 성공한 뒤 로그아웃되면서, 구성한 값을 언급하는 구성원 자격 오류가 표시될 수 있습니다.

## 방법 선택하기

| 방법 | 플랫폼 |
|:-------|:---------|
| 레지스트리 키 | Windows 전용 |
| 구성 프로필 | Mac 전용 |
| `plist` 파일 | Mac 전용 |
| `registry.json` | 모든 플랫폼 |

!!! tip "Tip"

    Mac에서는 구성 프로필이 Apple의 시스템 무결성 보호(System Integrity Protection, SIP)로 보호되므로 가장 높은 보안을 제공합니다.

## Windows: 레지스트리 키 방법

=== "Manual setup"

    레지스트리 키 방법을 수동으로 구성하려면 다음과 같이 합니다.

    1. 레지스트리 키를 만듭니다.

        ```console
        $ HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Docker\Docker Desktop
        ```

    1. 이름이 `allowedOrgs`인 다중 문자열 값을 만듭니다.
    1. 조직 네임스페이스를 문자열 데이터로 사용합니다. 여러 네임스페이스를 추가할 수 있습니다.

        - 소문자만 사용합니다.
        - 각 네임스페이스를 별도의 줄에 추가합니다.
        - 공백이나 쉼표를 구분자로 사용하지 않습니다.

    1. Docker Desktop을 다시 시작합니다.
    1. Docker Desktop에 **Sign in required!** 프롬프트가 나타나는지 확인합니다.

    설치할 때 MSI 설치 프로그램의 `ALLOWEDORG` 속성으로 이 키를 만들 수도 있습니다. 이 속성은 세미콜론으로 구분한 여러 조직 네임스페이스를 받습니다.

    ```powershell
    msiexec /i "DockerDesktop.msi" /quiet /norestart ALLOWEDORG="myorg1;myorg2"
    ```

    자세한 내용은 [MSI 설치 프로그램](../enterprise-deployment/msi-install-and-configure.md#configuration-options)을 참고하세요.

=== "Group Policy deployment"

    그룹 정책을 사용하여 조직 전체에 레지스트리 키를 배포합니다.

    1. 다음 구조로 레지스트리 스크립트를 만듭니다.

        - 경로: `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Docker\Docker Desktop`
        - 값 이름: `allowedOrgs`(다중 문자열)
        - 값 데이터: 조직 네임스페이스. 한 줄에 하나씩, 소문자만 사용

    1. 그룹 정책 관리에서 GPO를 만들거나 편집합니다.
    1. **Computer Configuration** > **Preferences** > **Windows Settings** > **Registry**로 이동합니다.
    1. **Registry**를 마우스 오른쪽 버튼으로 클릭하고 **New** > **Registry Item**을 선택합니다.
    1. 레지스트리 항목을 구성합니다.

        - 동작: **Update**
        - 경로: `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Docker\Docker Desktop`
        - 값 이름: `allowedOrgs`
        - 값 데이터: 조직 네임스페이스

    1. GPO를 대상 조직 단위(Organizational Unit)에 연결합니다.
    1. `gpupdate/force`를 사용하여 소규모 그룹에서 테스트합니다.
    1. 확인한 후 조직 전체에 배포합니다.

## Mac: 구성 프로필 방법(권장)

구성 프로필은 Apple의 시스템 무결성 보호로 보호되므로 Mac에서 가장 안전한 강제 방법입니다.

페이로드는 키-값 딕셔너리입니다. Docker Desktop은 다음 키를 지원합니다.

- `allowedOrgs`: 조직 네임스페이스 목록을 하나의 문자열로 설정합니다. 각 네임스페이스는 소문자만 사용하며 세미콜론으로 구분합니다.

- `overrideProxyHTTP`: 나가는 HTTP 요청에 사용해야 하는 HTTP 프록시의 URL을 설정합니다.
- `overrideProxyHTTPS`: 나가는 HTTPS 요청에 사용해야 하는 HTTP 프록시의 URL을 설정합니다.
- `overrideProxyExclude`: 지정한 호스트와 도메인에 대해 프록시 설정을 우회합니다. 쉼표로 구분한 목록을 사용합니다.
- `overrideProxyPAC`: PAC 파일이 있는 파일 경로를 설정합니다. 선택한 프록시의 원격 PAC 파일보다 우선합니다.
- `overrideProxyEmbeddedPAC`: 메모리 내 PAC 파일의 내용을 설정합니다. `overrideProxyPAC`보다 우선합니다.

!!! important "Important"

    `allowedOrgs`는 `<array>`가 아니라 `<string>`이어야 합니다. Docker Desktop은 구성 프로필에서 문자열 값만 읽으므로, 배열은 무시되고 로그인이 강제되지 않으며 Docker Desktop이 경고를 로그에 남깁니다. [Mac에서 `allowedOrgs` 확인하기](#check-allowedorgs-on-mac)를 참고하세요. 이는 배열을 사용하는 [`.plist` 방법](#mac-plist-file-method)과 다릅니다.

프록시 키를 하나 이상 설정하면 Docker Desktop의 프록시가 수동 모드로 전환되고 프록시 설정이 잠기므로 개발자가 변경할 수 없습니다.

1. `docker.mobileconfig`라는 파일을 만들고 다음 내용을 넣습니다.

    ```xml
    <?xml version="1.0" encoding="UTF-8"?>
    <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
    <plist version="1.0">
    <dict>
       <key>PayloadContent</key>
       <array>
          <dict>
             <key>PayloadType</key>
             <string>com.docker.config</string>
             <key>PayloadVersion</key>
             <integer>1</integer>
             <key>PayloadIdentifier</key>
             <string>com.docker.config</string>
             <key>PayloadUUID</key>
             <string>eed295b0-a650-40b0-9dda-90efb12be3c7</string>
             <key>PayloadDisplayName</key>
             <string>Docker Desktop Configuration</string>
             <key>PayloadDescription</key>
             <string>Configuration profile to manage Docker Desktop settings.</string>
             <key>PayloadOrganization</key>
             <string>Your company name</string>
             <key>allowedOrgs</key>
             <string>first_org;second_org</string>
             <key>overrideProxyHTTP</key>
             <string>http://company.proxy:port</string>
             <key>overrideProxyHTTPS</key>
             <string>https://company.proxy:port</string>
          </dict>
       </array>
       <key>PayloadType</key>
       <string>Configuration</string>
       <key>PayloadVersion</key>
       <integer>1</integer>
       <key>PayloadIdentifier</key>
       <string>com.yourcompany.docker.config</string>
       <key>PayloadUUID</key>
       <string>0deedb64-7dc9-46e5-b6bf-69d64a9561ce</string>
       <key>PayloadDisplayName</key>
       <string>Docker Desktop Config Profile</string>
       <key>PayloadDescription</key>
       <string>Config profile to enforce Docker Desktop settings for allowed organizations.</string>
       <key>PayloadOrganization</key>
       <string>Your company name</string>
    </dict>
    </plist>
    ```

1. 자리 표시자를 바꿉니다.

    - `com.yourcompany.docker.config`를 회사 식별자로 변경합니다.
    - `PayloadOrganization` 아래의 `Your company name`을 회사 또는 조직 표시 이름으로 바꿉니다.
    - `PayloadUUID`를 무작위로 생성한 UUID로 바꿉니다.
    - `allowedOrgs` 값을 조직 네임스페이스로 업데이트합니다(세미콜론으로 구분, 소문자만 사용).
    - `company.proxy:port`를 http/https 프록시 서버 호스트(또는 IP 주소)와 포트로 바꿉니다.

1. MDM 솔루션을 사용하여 프로필을 배포합니다.
1. **System Settings** > **General** > **Device Management**의 **Device (Managed)** 아래에 프로필이 나타나는지 확인합니다. 프로필이 올바른 이름과 설정으로 표시되는지 확인하세요.

일부 MDM 솔루션에서는 전체 `.mobileconfig` 래퍼 없이 키-값 설정으로 된 일반 딕셔너리로 페이로드를 지정할 수 있습니다.

```xml
<dict>
   <key>allowedOrgs</key>
   <string>first_org;second_org</string>
   <key>overrideProxyHTTP</key>
   <string>http://company.proxy:port</string>
   <key>overrideProxyHTTPS</key>
   <string>https://company.proxy:port</string>
</dict>
```

## Mac: plist 파일 방법

=== "Manual creation"

    1. `/Library/Application Support/com.docker.docker/desktop.plist` 파일을 만듭니다.
    1. 다음 내용을 추가합니다. `myorg1`과 `myorg2`를 조직 네임스페이스로 바꾸고 소문자만 사용했는지 확인하세요.

        ```xml
        <?xml version="1.0" encoding="UTF-8"?>
        <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
        <plist version="1.0">
          <dict>
              <key>allowedOrgs</key>
              <array>
                  <string>myorg1</string>
                  <string>myorg2</string>
              </array>
          </dict>
        </plist>
        ```

    1. 관리자가 아닌 사용자가 편집하지 못하도록 파일 권한을 설정합니다.
    1. Docker Desktop을 다시 시작합니다.
    1. Docker Desktop에 **Sign in using your work email address** 프롬프트가 나타나는지 확인합니다.

=== "Shell script deployment"

    조직 전체에 배포할 스크립트를 만들어 배포합니다.

    ```bash
    #!/bin/bash

    # Create directory if it doesn't exist
    sudo mkdir -p "/Library/Application Support/com.docker.docker"

    # Write the plist file
    sudo defaults write "/Library/Application Support/com.docker.docker/desktop.plist" allowedOrgs -array "myorg1" "myorg2"

    # Set appropriate permissions
    sudo chmod 644 "/Library/Application Support/com.docker.docker/desktop.plist"
    sudo chown root:admin "/Library/Application Support/com.docker.docker/desktop.plist"
    ```

    SSH, 원격 지원 도구 또는 선호하는 배포 방법을 사용하여 이 스크립트를 배포합니다.

## 모든 플랫폼: registry.json 방법

registry.json 방법은 모든 플랫폼에서 작동하며 유연한 배포 옵션을 제공합니다.

### 파일 위치

적절한 위치에 `registry.json` 파일(UTF-8)을 만듭니다.

| 플랫폼 | 위치 |
| --- | --- |
| Windows | `%ProgramData%\DockerDesktop\registry.json` |
| Mac | `/Library/Application Support/com.docker.docker/registry.json` |
| Linux | `/usr/share/docker-desktop/registry/registry.json` |

### 기본 설정

=== "Manual creation"

    1. 사용자가 Docker 조직의 구성원인지 확인합니다.
    1. 플랫폼에 맞는 위치에 `registry.json` 파일을 만듭니다.
    1. 다음 내용을 추가합니다. 예시 값을 조직 네임스페이스로 바꾸고 소문자만 사용했는지 확인하세요.

        ```json
        {
           "allowedOrgs": ["myorg1", "myorg2"]
        }
        ```

    1. 사용자가 편집하지 못하도록 파일 권한을 설정합니다.
    1. Docker Desktop을 다시 시작합니다.
    1. Docker Desktop에 **Sign in using your work email address** 프롬프트가 나타나는지 확인합니다.

    로그인을 강제한 후 사용자가 Docker Desktop을 시작하는 데 문제가 있다면 최신 버전으로 업데이트해야 할 수 있습니다.

=== "Command line setup"

    #### Windows(관리자 권한 PowerShell)

    ```shell
    Set-Content /ProgramData/DockerDesktop/registry.json '{"allowedOrgs":["myorg1","myorg2"]}'
    ```

    #### Mac

    ```console
    sudo mkdir -p "/Library/Application Support/com.docker.docker"
    echo '{"allowedOrgs":["myorg1","myorg2"]}' | sudo tee "/Library/Application Support/com.docker.docker/registry.json"
    ```

    #### Linux

    ```console
    sudo mkdir -p /usr/share/docker-desktop/registry
    echo '{"allowedOrgs":["myorg1","myorg2"]}' | sudo tee /usr/share/docker-desktop/registry/registry.json
    ```

=== "Installation-time setup"

    Docker Desktop을 설치하는 동안 registry.json 파일을 만듭니다.

    #### Windows

    `--allowed-org`는 EXE 설치 프로그램의 플래그입니다. MSI 설치 프로그램으로 배포하는 경우에는 [레지스트리 키](#windows-registry-key-method)를 만드는 `ALLOWEDORG` 속성을 대신 사용하세요.

    ```shell
    # PowerShell
    Start-Process '.\Docker Desktop Installer.exe' -Wait 'install --allowed-org=myorg'

    # Command Prompt
    "Docker Desktop Installer.exe" install --allowed-org=myorg1
    ```

    `--allowed-org` 플래그는 조직 네임스페이스를 하나만 받습니다. Mac에서 여러 네임스페이스에 대해 로그인을 강제하려면 설치 후 `registry.json` 파일을 구성하세요.

    !!! important "Important"

        Docker Desktop 4.83 이상 버전에서는 `--allowed-org`를 `--user`와 함께 사용할 수 없으며, Microsoft Store 설치에도 사용할 수 없습니다. 둘 다 사용자별 설치이며 설치 프로그램은 이 조합을 거부합니다. 4.83 버전부터 Windows 설치 프로그램이 기본적으로 사용자별 설치를 선택하므로 이 점이 중요합니다. 사용자별 설치의 경우 설치 후 `registry.json` 파일을 구성하세요.

    #### Mac

    ```console
    sudo hdiutil attach Docker.dmg
    sudo /Volumes/Docker/Docker.app/Contents/MacOS/install --allowed-org=myorg
    sudo hdiutil detach /Volumes/Docker
    ```

    `--allowed-org` 플래그는 조직 네임스페이스를 하나만 받습니다. Mac에서 여러 네임스페이스에 대해 로그인을 강제하려면 설치 후 `registry.json` 파일을 구성하세요.

## 방법의 우선순위

같은 머신에 둘 이상의 구성 방법이 있으면 Docker Desktop은 순서대로 평가하다가 구성된 첫 번째 방법에서 멈춥니다. 순서는 플랫폼에 따라 다릅니다.

| 플랫폼 | 우선순위 |
|:---------|:-----------------|
| Windows | 1. 레지스트리 키<br>2. `registry.json`<br>3. `admin-settings.json` |
| Mac | 1. 구성 프로필<br>2. `desktop.plist`<br>3. `registry.json`<br>4. `admin-settings.json` |
| Linux | 1. `registry.json`<br>2. `admin-settings.json` |

우선순위가 높은 방법이 적용되면 우선순위가 낮은 방법은 참조하지 않습니다. 예를 들어 구성 프로필과 `registry.json` 파일이 모두 있는 Mac에서는 구성 프로필의 조직 네임스페이스만 강제됩니다.

## Settings Management와 로그인 강제

`admin-settings.json` 파일을 배포하면 파일에 조직 목록이 없더라도 그 자체로 로그인이 강제됩니다. Docker Business 구독이 없는 사용자에게는 로그인 프롬프트가 표시되며, 로그인할 때까지 Docker Engine이 대기 상태로 유지됩니다.

이 방법은 위의 네 가지 방법과 다음 두 가지 점에서 다릅니다.

- 로그인을 특정 조직으로 제한하지 않으므로 어떤 Docker 계정으로 로그인해도 조건을 충족합니다. 조직 구성원 자격을 강제해야 한다면 위의 방법 중 하나와 함께 사용하세요.
- 우선순위가 가장 낮은 방법이므로 위의 어떤 방법이든 이 방법을 재정의합니다.

[Settings Management](../hardened-desktop/settings-management/index.md)를 사용한다면 배포를 계획할 때 이 점을 고려하세요. 로그아웃 상태인 개발자는 파일이 머신에 전달되고 Docker Desktop이 다시 시작되는 즉시 로그인하라는 메시지를 받습니다.

## 로그인 강제 문제 해결하기

로그인 강제가 작동하지 않는 경우 다음을 확인하세요.

- 파일 위치와 권한을 확인합니다.
- 각 값이 조직 표시 이름이 아니라 Docker Hub [조직 네임스페이스](../../../accounts/organization/setup/index.md#names-versus-namespaces)인지 확인합니다. 네임스페이스는 소문자만 사용하고 일치 여부를 판단할 때 대소문자를 구분하므로, 일치하지 않으면 모든 사용자가 로그아웃됩니다.
- 사용자가 인증에 성공한 후 표시 이름이나 대소문자가 섞인 문자열을 언급하는 구성원 자격 오류와 함께 로그아웃된다면, `allowedOrgs`, `ALLOWEDORG` 또는 `--allowed-org`를 조직 네임스페이스로 업데이트하고 Docker Desktop을 다시 시작합니다.
- 값에 불필요한 공백이 있는지 확인합니다. Windows 레지스트리 키에서는 조직을 공백이나 쉼표로 구분하지 말고 각각 별도의 줄에 입력합니다.
- Mac에서는 `allowedOrgs`의 타입이 해당 방법에서 요구하는 타입인지 확인합니다. [Mac에서 `allowedOrgs` 확인하기](#check-allowedorgs-on-mac)를 참고하세요.
- 우선순위가 더 높은 방법이 적용되고 있는지 확인합니다. [방법의 우선순위](#method-precedence)를 참고하세요.
- Docker Desktop을 다시 시작하거나 시스템을 재부팅합니다. Docker Desktop은 실행 중에 새 구성을 인식하지 않습니다.
- 사용자가 지정된 조직의 구성원인지 확인합니다.
- Docker Desktop을 최신 버전으로 업데이트합니다.

로그인 강제는 작동하지만 개발자가 Docker CLI가 작동하지 않는다고 보고한다면 이는 예상된 동작입니다. [Docker CLI에 미치는 영향](index.md#impact-on-the-docker-cli)을 참고하세요.

### Mac에서 `allowedOrgs` 확인하기

`defaults read-type`을 사용하여 `allowedOrgs`의 타입이 해당 방법에서 요구하는 타입인지 확인하고, `defaults read`를 사용하여 값을 확인합니다. `defaults read` 출력에서 배열은 괄호 안에 표시되고 문자열은 괄호 없이 표시됩니다.

[구성 프로필 방법](#mac-configuration-profiles-method-recommended)에서는 `allowedOrgs`가 문자열이어야 합니다.

```console
$ defaults read-type "/Library/Managed Preferences/com.docker.config" allowedOrgs
Type is string
$ defaults read "/Library/Managed Preferences/com.docker.config"
{
    allowedOrgs = "first_org;second_org";
}
```

출력에 `Type is array`가 표시되거나 값이 괄호 안에 있으면, 프로필이 `allowedOrgs`를 `<array>`로 감싸고 있어 Docker Desktop이 이를 무시하는 것입니다.

```console
{
    allowedOrgs =     (
        "first_org;second_org"
    );
}
```

Docker Desktop은 `~/Library/Containers/com.docker.docker/Data/log/host`의 `com.docker.backend.log`에도 경고를 기록합니다.

```text
ignoring allowedOrgs from configuration profile: value must be a string of organizations separated by ";"
```

[plist 파일 방법](#mac-plist-file-method)에서는 `allowedOrgs`가 배열이어야 합니다.

```console
$ defaults read-type "/Library/Application Support/com.docker.docker/desktop.plist" allowedOrgs
Type is array
$ defaults read "/Library/Application Support/com.docker.docker/desktop.plist"
{
    allowedOrgs =     (
        myorg1,
        myorg2
    );
}
```
