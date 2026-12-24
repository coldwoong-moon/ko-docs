<!-- 원문: https://docs.docker.com/ai-governance/organization/sign-in-enforcement/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Sandboxes에 로그인 강제하기

**구독:** AI Governance<br>
**대상:** 관리자

조직 정책은 개발자가 조직의 구성원으로 Docker Sandboxes에 로그인할 때만 적용됩니다. 로그인을 강제하지 않으면 개발자가 개인 계정으로 로그인해 정책을 우회할 수 있습니다. 로그인 강제는 사용자가 재정의할 수 없는 컴퓨터 자체에서 이 허점을 막습니다.

설정하려면 조직을 나열한 강제 구성을 작성하고, 컴퓨터 한 대에서 테스트한 다음, 엔드포인트 관리 도구로 개발자의 컴퓨터에 배포합니다.

## 로그인 강제의 작동 방식

1. 관리자가 MDM, 그룹 정책 또는 구성 관리를 통해 하나 이상의 허용된 Docker 조직 슬러그(slug)를 지정한 강제 구성을 관리 대상 엔드포인트에 배포합니다.
2. 사용자가 `sbx login`을 실행하면 Docker로 인증합니다. 자격 증명이 임시로 저장된 다음, Docker Sandboxes가 Docker API를 호출해 조직 구성원 자격을 확인합니다.
3. 사용자가 허용된 조직 중 하나 이상에 속하면 로그인에 성공하고 자격 증명이 유지됩니다.
4. 그렇지 않으면 Docker Sandboxes가 저장된 자격 증명을 즉시 폐기하고, 사용자는 필요한 조직이 나열된 [거부 메시지](#check-what-denied-developers-see)를 받습니다.

`sbx login`과 `sbx logout`은 조직 구성원 자격과 관계없이 항상 실행됩니다. 다른 명령에는 유효한 로그인 세션이 필요하므로, 로그인이 거부된 후에는 사용자가 허용된 계정으로 로그인할 때까지 실패합니다.

## 강제 구성 작성하기

구성에는 개발자가 속해야 하는 조직과, 선택적으로 접근 권한을 문의할 담당자를 나열합니다. 모든 플랫폼에서 같은 필드를 사용합니다. 표준 JSON 표현은 다음과 같습니다.

```json
{
  "allowedOrgs": ["docker", "acme-corp"],
  "adminEmail": "it-security@acme-corp.com",
  "adminURL": "https://acme-corp.atlassian.net/servicedesk/it",
  "adminName": "ACME IT Security Team"
}
```

| 필드          | 유형            | 필수     | 설명                                                                                         |
| ------------- | --------------- | -------- | --------------------------------------------------------------------------------------------------- |
| `allowedOrgs` | 문자열 목록 | 예      | Docker 조직 슬러그. 사용자는 이 중 하나 이상의 구성원이어야 합니다. 대소문자를 구분하지 않고 일치시킵니다. |
| `adminName`   | 문자열          | 아니요       | 거부 메시지에 표시되는 관리자 또는 팀의 표시 이름.                                     |
| `adminEmail`  | 문자열          | 아니요       | 거부 메시지에 표시되는 연락처 이메일.                                                          |
| `adminURL`    | 문자열          | 아니요       | 거부 메시지에 표시되는 헬프 데스크 또는 접근 요청 URL.                                        |

`allowedOrgs`가 비어 있거나 없으면 강제가 비활성 상태가 되며, 인증된 사용자는 누구나 Docker Sandboxes를 사용할 수 있습니다.

선택적 필드인 `adminName`, `adminEmail`, `adminURL`은 거부된 사용자에게 해결 방법을 제공합니다. 조직에서 접근 요청에 사용하는 연락처 정보를 포함하세요.

## 컴퓨터 한 대에서 구성 테스트하기

모든 컴퓨터에 배포하기 전에 컴퓨터 한 대에 구성을 작성하고 `sbx login`이 예상대로 동작하는지 확인하세요.

=== "macOS"

    사용자 환경설정 도메인에 구성을 씁니다.

    ```console
    $ defaults write com.docker.sbx allowedOrgs -array "acme-corp"
    $ defaults write com.docker.sbx adminEmail "it@acme.com"
    ```

    테스트 구성을 제거하려면 다음과 같이 합니다.

    ```console
    $ defaults delete com.docker.sbx
    ```

    `defaults write`는 관리형 환경설정 도메인이 아니라 사용자 환경설정 도메인을 사용합니다. 관리 대상 기기에서는 MDM 프로필이 우선하며, 같은 도메인의 사용자 수준 설정은 무시됩니다.

=== "Windows"

    관리자 권한 PowerShell 세션에서 다음을 실행합니다. 명시적인 유형의 값을 만들려면 `New-ItemProperty`를 사용하세요. `Set-ItemProperty`는 새 값을 만들지 않습니다.

    ```powershell
    New-Item -Path "HKLM:\SOFTWARE\Policies\Docker\SBX" -Force

    New-ItemProperty -Path "HKLM:\SOFTWARE\Policies\Docker\SBX" `
      -Name "allowedOrgs" -Value @("acme-corp") -PropertyType MultiString -Force
    New-ItemProperty -Path "HKLM:\SOFTWARE\Policies\Docker\SBX" `
      -Name "adminEmail" -Value "it@acme.com" -PropertyType String -Force
    ```

    테스트 구성을 제거하려면 다음과 같이 합니다.

    ```powershell
    Remove-Item -Path "HKLM:\SOFTWARE\Policies\Docker\SBX" -Recurse -Force
    ```

=== "Linux"

    구성 파일을 작성하고 소유권을 설정합니다.

    ```console
    $ sudo mkdir -p /etc/docker-sbx
    $ sudo tee /etc/docker-sbx/config.json <<'EOF'
    {"allowedOrgs": ["acme-corp"], "adminEmail": "it@acme.com"}
    EOF
    $ sudo chown root:root /etc/docker-sbx/config.json
    $ sudo chmod 644 /etc/docker-sbx/config.json
    ```

    테스트 구성을 제거하려면 다음과 같이 합니다.

    ```console
    $ sudo rm -f /etc/docker-sbx/config.json
    ```

그런 다음 허용된 조직에 속한 계정으로 `sbx login`을 실행하고, 속하지 않은 계정으로 다시 실행합니다. 두 번째 로그인은 [거부된 개발자에게 표시되는 내용 확인하기](#check-what-denied-developers-see)에 설명된 메시지와 함께 거부됩니다.

## 관리 대상 컴퓨터에 구성 배포하기

기존 엔드포인트 관리 도구를 사용해 구성을 배포합니다. 각 플랫폼은 일반 사용자가 수정할 수 없는 기본 위치에서 구성을 읽습니다.

=== "macOS"

    macOS에서 구성은 관리형 환경설정 도메인인 `com.docker.sbx`입니다.

    Jamf나 Intune 같은 MDM 솔루션을 통해 사용자 지정 구성 프로필로 배포합니다. MDM으로 배포한 프로필은 사용자 수준 환경설정보다 우선하며, MDM 관리에서 기기를 제거해야만 제거할 수 있으므로 사용자가 재정의할 수 없습니다.

    다음 `.mobileconfig` 페이로드는 허용된 조직과 관리자 연락처 정보를 설정합니다.

    ```xml
    <?xml version="1.0" encoding="UTF-8"?>
    <!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN"
      "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
    <plist version="1.0">
    <dict>
      <key>PayloadContent</key>
      <array>
        <dict>
          <key>PayloadType</key>
          <string>com.apple.ManagedClient.preferences</string>
          <key>PayloadVersion</key>
          <integer>1</integer>
          <key>PayloadIdentifier</key>
          <string>com.docker.sbx.policy</string>
          <key>PayloadUUID</key>
          <string><!-- generate a UUID --></string>
          <key>PayloadEnabled</key>
          <true/>
          <key>PayloadDisplayName</key>
          <string>Docker Sandboxes Policy</string>
          <key>PayloadContent</key>
          <dict>
            <key>com.docker.sbx</key>
            <dict>
              <key>Forced</key>
              <array>
                <dict>
                  <key>mcx_preference_settings</key>
                  <dict>
                    <key>allowedOrgs</key>
                    <array>
                      <string>acme-corp</string>
                    </array>
                    <key>adminEmail</key>
                    <string>it-security@acme-corp.com</string>
                    <key>adminURL</key>
                    <string>https://acme-corp.atlassian.net/servicedesk/it</string>
                    <key>adminName</key>
                    <string>ACME IT Security</string>
                  </dict>
                </dict>
              </array>
            </dict>
          </dict>
        </dict>
      </array>
    </dict>
    </plist>
    ```

=== "Windows"

    Windows에서 구성은 `HKLM\SOFTWARE\Policies\Docker\SBX` 아래의 레지스트리 값 집합입니다. 그룹 정책, Intune 또는 레지스트리 값을 쓸 수 있는 엔드포인트 관리 도구를 통해 배포하세요.

    | 값 이름       | 유형           | 설명                                         |
    | ------------- | -------------- | --------------------------------------------------- |
    | `allowedOrgs` | `REG_MULTI_SZ` | 다중 문자열 목록, 문자열마다 조직 슬러그 하나 |
    | `adminName`   | `REG_SZ`       | 관리자 또는 팀 이름(선택 사항)               |
    | `adminEmail`  | `REG_SZ`       | 연락처 이메일(선택 사항)                            |
    | `adminURL`    | `REG_SZ`       | 헬프 데스크 URL(선택 사항)                            |

=== "Linux"

    Linux에서 구성은 root가 소유한 JSON 파일인 `/etc/docker-sbx/config.json`입니다.

    Ansible, Puppet, Chef, Salt 같은 구성 관리 도구를 통해 배포합니다. 파일은 root가 소유하고 권한이 `644`여야 합니다.

    ```json
    {
      "allowedOrgs": ["acme-corp"],
      "adminEmail": "it-security@acme-corp.com",
      "adminURL": "https://acme-corp.atlassian.net/servicedesk/it",
      "adminName": "ACME IT Security"
    }
    ```

    Linux 로더는 파일이 심볼릭 링크이거나, 일반 파일이 아니거나, root가 소유하지 않거나, 그룹 또는 다른 사용자가 쓸 수 있으면 안전하게 거부합니다(fail closed). 어긋나는 점이 있으면 모두 구성 오류로 처리되며 `sbx login`은 설명 메시지와 함께 거부됩니다. [컴퓨터 한 대에서 구성 테스트하기](#test-the-configuration-on-one-machine)의 명령으로 배포하면 이러한 검사를 통과합니다.

## 거부된 개발자에게 표시되는 내용 확인하기

사용자가 허용된 조직의 구성원이 아닌 계정으로 로그인하면 로그아웃되고 거부 메시지가 표시됩니다. 구성한 연락처 필드만 표시됩니다. 예를 들어 `adminEmail`만 설정하면 URL 줄은 생략됩니다.

관리자 연락처 정보를 구성하지 않은 경우는 다음과 같습니다.

```text
Access denied: Your administrator requires you to be logged into an account
that is a member of one of the following Docker organizations:
  - acme-corp

Sign in with an account that belongs to one of these organizations, or
contact your administrator for access.
```

관리자 연락처 정보를 구성한 경우는 다음과 같습니다.

```text
Access denied: Your administrator requires you to be logged into an account
that is a member of one of the following Docker organizations:
  - acme-corp

For access, contact ACME IT Security:
  Email: it-security@acme-corp.com
  URL:   https://acme-corp.atlassian.net/servicedesk/it
```

## 강제 끄기

컴퓨터에서 로그인 강제를 끄려면 배포할 때 사용한 것과 같은 도구로 구성을 제거합니다. `allowedOrgs`를 비워 둘 수도 있습니다. 이 경우 강제가 비활성 상태가 되어 인증된 사용자는 누구나 Docker Sandboxes를 사용할 수 있습니다.
