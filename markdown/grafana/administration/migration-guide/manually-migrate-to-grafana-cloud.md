<!-- 원문: https://grafana.com/docs/grafana/latest/administration/migration-guide/manually-migrate-to-grafana-cloud/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana OSS/Enterprise에서 Grafana Cloud로 수동 마이그레이션하기

이 마이그레이션 안내서는 Grafana OSS/Enterprise 사용자가 Grafana Cloud로 원활하게 수동 전환할 수 있도록 돕기 위해 작성되었습니다.

!!! note

    자체 관리형 데이터베이스의 기존 데이터를 Grafana Cloud로 가져오는 표준 방법은 아직 없습니다.

!!! tip

    Grafana v12에서 정식 제공되는 [Grafana Cloud Migration Assistant](cloud-migration-assistant.md)를 사용하여 리소스를 Grafana Cloud로 자동 마이그레이션할 수 있습니다.

## 수동 마이그레이션 계획 및 수행하기

Grafana Cloud Migration Assistant가 지원하는 범위를 넘어서는 리소스를 마이그레이션해야 하는 경우 이 안내서를 사용하여 수동으로 마이그레이션할 수 있습니다. 팀을 Grafana OSS/Enterprise에서 Grafana Cloud로 수동으로 이전하려면 다음 문서의 기술적 마이그레이션 외에도 어느 정도의 조율과 소통이 필요합니다.

기존 Grafana OSS/Enterprise 고객인 경우 Grafana Labs의 계정 팀에 문의하여 전환 기간을 계획하고, 라이선스를 준비하고, Grafana OSS/Enterprise와 비교하여 Grafana Cloud 구독 비용이 얼마인지 알아보세요. 필요하면 계정 팀이 구체적인 안내를 제공하고 마이그레이션을 지원하는 전문 서비스를 주선할 수도 있습니다.

[Grafana Labs Trust Center](https://trust.grafana.com/)에서 Grafana Cloud의 보안 및 규정 준수 정책을 평가하세요.

전체 조직을 마이그레이션하기 전에 일정 기간 Grafana Cloud를 테스트할 수도 있습니다. 그러려면 Cloud에 "test" 스택을 설정하고 먼저 그곳으로 리소스를 마이그레이션하세요. Grafana Alerting을 사용하는 경우 경보가 두 번 발생하지 않도록 반드시 다른 수신 지점을 설정하세요.

마이그레이션하기로 결정하면 사용자가 새 대시보드나 경보를 만들지 않는 전환일을 하루 정하세요. 새로 만들어진 리소스를 마이그레이션하고, Cloud에서 프로덕션 Alerting 수신 지점과 알림 정책을 켜고 Grafana OSS/Enterprise에서는 끈 다음, 사용자에게 알리세요. Grafana OSS/Enterprise URL을 Grafana Cloud URL로 리디렉션할 수도 있습니다.

| 구성 요소 | 마이그레이션 노력 | 참고 사항 |
| ------------ | ---------------- | ------------------------------------------------------------------------- |
| 폴더 | 낮음 | |
| 대시보드 | 낮음 | 데이터 소스 참조의 이름을 변경해야 할 수 있음 |
| 경보 | 중간 | 데이터 소스 기반 경보를 조정해야 할 수 있음 |
| 플러그인 | 중간 | 플러그인의 기능 집합에 따라 다름 |
| 데이터 소스 | 높음 | 데이터 소스가 비밀 값을 참조하는 경우 다시 제공해야 함 |

## 시작하기 전에

다음을 갖추고 있는지 확인하세요.

- [Grafana Cloud 스택](https://grafana.com/docs/grafana-cloud/get-started/)과 이 안내서의 코드 조각을 실행할 Linux 머신(또는 작동하는 WSL2 설치)에 대한 접근 권한
- Grafana Cloud 스택에 대한 관리자 접근 권한. 접근 수준을 확인하려면 `https://grafana.com/orgs/<your-org-name>/members`로 이동하세요.
- 기존 Grafana OSS/Enterprise 인스턴스에 대한 관리자 접근 권한. 접근 수준을 확인하려면 `https://<grafana-onprem-url>/admin/users`로 이동하세요.
- 데이터 소스에 연결하는 데 사용하는 자격 증명에 대한 접근 권한. 예를 들면 API 키나 사용자 이름과 비밀번호입니다. 이 정보는 암호화되어 있으므로 한 인스턴스에서 다른 인스턴스로 복사할 수 없습니다.
- 일부 데이터 소스를 네트워크 내부에서만 사용할 수 있는 경우 [Private Data Source Connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)의 요구 사항을 참고하세요.
- 플러그인, 보고서, 재생 목록에만 해당: [curl](https://github.com/curl/curl) 및 [jq](https://jqlang.github.io/jq/download/) 명령줄 도구

## Grafana OSS/Enterprise를 최신 버전으로 업그레이드하기

Grafana Cloud 스택은 일반적으로 최신 버전의 Grafana를 실행합니다. 마이그레이션 중에 문제가 발생하지 않도록 [여기](../../upgrade-guide/index.md)의 안내서에 따라 Grafana를 업그레이드하세요.

## Grafana 리소스 마이그레이션하기

이 안내서에서 **"리소스"**라는 용어는 대시보드, 폴더, 경보, 데이터 소스, 권한처럼 Grafana에서 만드는 항목을 가리킵니다.

마이그레이션 과정은 이전 Grafana 인스턴스에서 기존 리소스(대시보드와 폴더 등)를 가져와 필요하면 수정한 다음 새 Grafana Cloud 인스턴스로 푸시하는 방식으로 진행됩니다.

이 마이그레이션 안내서 전체에서 제공하는 코드 조각에서 특정 자리 표시자를 실제 자격 증명과 인스턴스 URL로 바꿔야 합니다. 스크립트를 실행하기 전에 다음과 같이 바꾸세요.

- `$GRAFANA_SOURCE_TOKEN`을 Grafana OSS/Enterprise 인스턴스의 접근 토큰으로 바꿉니다.
- `$GRAFANA_DEST_TOKEN`을 Grafana Cloud 인스턴스의 접근 토큰으로 바꿉니다.
- `$GRAFANA_ONPREM_INSTANCE_URL`을 Grafana OSS/Enterprise 인스턴스의 URL로 바꿉니다. 예: `https://grafana.mydomain.com`
- `$GRAFANA_CLOUD_INSTANCE_URL`을 Grafana Cloud 인스턴스의 URL로 바꿉니다. 예: `https://myorganization.grafana.net`

### Grafana 플러그인 마이그레이션하기

플러그인은 대시보드 같은 다른 Grafana 리소스의 기능과 표시에 영향을 주는 필수 구성 요소이므로, 플러그인 마이그레이션은 Grafana OSS/Enterprise에서 Grafana Cloud로 전환할 때의 첫 번째 단계입니다.

1. Grafana OSS/Enterprise 인스턴스에 설치된 플러그인을 가져오려면 `/api/plugins` 엔드포인트에 HTTP GET 요청을 보냅니다. 다음 셸 명령을 사용하세요.

    ```shell
    response=$(curl -s -H "Accept: application/json" -H "Authorization: Bearer $GRAFANA_SOURCE_TOKEN" "${GRAFANA_ONPREM_INSTANCE_URL}/api/plugins")

    plugins=$(echo $response | jq '[.[] | select(.signatureType == "community" or (.signatureType != "internal" and .signatureType != "")) | {name: .id, version: .info.version}]')

    echo "$plugins" > plugins.json
    ```

    위에 제공된 명령은 이 엔드포인트에 HTTP 요청을 수행하고 여러 작업을 처리합니다.

    - 설치된 플러그인 목록을 가져오기 위해 Grafana OSS/Enterprise 인스턴스의 `/api/plugins` 엔드포인트에 GET 요청을 보냅니다.
    - 커뮤니티 플러그인과 외부 당사자가 서명한 플러그인만 포함하도록 목록을 필터링합니다.
    - 플러그인 ID와 버전을 추출하여 `plugins.json` 파일에 저장합니다.

1. Grafana Cloud 인스턴스로 플러그인을 가져오려면 다음 명령을 실행합니다. 이 명령은 `https://grafana.com/api/instances/<stack_slug>/plugins`에 대한 HTTP POST 요청을 구성합니다.

    ```shell
    CLOUD_INSTANCE=$GRAFANA_CLOUD_INSTANCE_URL

    stack_slug="${CLOUD_INSTANCE#*//}"
    stack_slug="${stack_slug%%.*}"
    jq -c '.[]' plugins.json | while IFS= read -r plugin; do
      name=$(echo "$plugin" | jq -r '.name')
      version=$(echo "$plugin" | jq -r '.version')
      echo "Adding plugin $name with version $version to stack $stack_slug"
      response=$(curl -s -X POST "https://grafana.com/api/instances/$stack_slug/plugins" \
                -H "Authorization: Bearer <GRAFANA_CLOUD_ACCESS_TOKEN>" \
                -H "Content-Type: application/json" \
                -d "{\"plugin\": \"$name\", \"version\": \"$version\"}")
      echo "POST response for plugin $name version $version: $response"
    done
    ```

    `<GRAFANA_CLOUD_ACCESS_TOKEN>`을 Grafana Cloud Access Policy 토큰으로 바꾸세요. 새로 만들려면 Grafana Cloud [접근 정책 문서](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/)를 참고하세요.

    이 스크립트는 `plugins.json` 파일에 나열된 각 플러그인을 반복 처리합니다.

    - 지정한 Grafana Cloud 인스턴스에 각 플러그인을 추가하는 POST 요청을 구성합니다.
    - 각 POST 요청에 대한 응답을 보고하여 성공을 확인하거나 발생한 문제에 대한 정보를 제공합니다.

### 이미 코드로 프로비저닝된 리소스 마이그레이션하기

[Terraform](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/terraform/), [Ansible](https://grafana.com/docs/grafana-cloud/developer-resources/infrastructure-as-code/ansible/) 또는 [Grafana의 HTTP API](https://grafana.com/docs/grafana-cloud/developer-resources/api-reference/http-api/) 같은 도구를 이미 사용하여 Grafana에 리소스를 프로비저닝하고 있다면 Grafana URL과 자격 증명을 바꾸어 새 Grafana Cloud 인스턴스로 방향을 전환하세요.

### Grizzly를 사용하여 대시보드, 폴더, 데이터 소스, 라이브러리 패널, 경보 규칙 마이그레이션하기

Grizzly는 Grafana 리소스 작업을 간소화하는 명령줄 도구입니다. Grizzly를 사용하여 Grafana 인스턴스의 콘텐츠 대부분을 마이그레이션하세요. 터미널에서 다음 단계에 따라 Grizzly를 설치합니다. 운영 체제나 아키텍처를 변경해야 하는 경우 Grizzly [릴리스](https://github.com/grafana/grizzly/releases)를 참고하여 필요에 맞는 바이너리를 사용하세요.

```shell
# download the binary (adapt os and arch as needed)
$ curl -fSL -o "/usr/local/bin/grr" "https://github.com/grafana/grizzly/releases/download/v0.3.1/grr-linux-amd64"

# make it executable
$ chmod a+x "/usr/local/bin/grr"

# have fun :)
$ grr --help
```

먼저 작업을 정리해 둘 수 있도록 컴퓨터에 새 폴더를 만들고 해당 폴더로 이동합니다.

```shell
mkdir grafana-migration
cd grafana-migration
```

grizzly에 Grafana OSS/Enterprise 인스턴스와 Grafana Cloud 인스턴스에 대한 접근 권한을 부여하려면 각 인스턴스에 [서비스 계정](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/service-accounts/)과 해당 [접근 토큰](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/service-accounts/#service-account-tokens)을 만들어야 합니다. 이러한 토큰을 사용하여 리소스를 가져오고 푸시하는 요청을 인증할 수 있습니다. Grafana OSS/Enterprise 인스턴스에서 다음 단계를 따르세요.

- Grafana OSS/Enterprise 인스턴스에서 **Administration -> Users and access -> Service Accounts** 페이지로 이동합니다.
- **Add Service Account**를 클릭합니다.
- 서비스 계정에 "grizzly-migration" 같은 설명적인 이름을 지정하고 **Admin** 역할을 적용합니다.
- 계정을 만든 뒤 **Add Service Account Token**을 클릭합니다.
- 토큰의 이름을 입력합니다.
- **Set expiration date**를 선택하고 토큰의 만료 날짜를 입력합니다.
- **Generate Token**을 클릭하고 이 토큰을 비밀번호 관리자나 다른 안전한 곳에 저장합니다.

Grafana OSS/Enterprise 인스턴스에 대해 위에서 설명한 것과 같은 단계에 따라 Grafana Cloud 인스턴스에서도 서비스 계정 만들기와 토큰 생성 과정을 완료하세요. 이렇게 하면 Grizzly가 두 플랫폼 모두에 필요한 접근 토큰을 갖게 됩니다.

다음으로 작업할 인스턴스를 grizzly에 알려 주려면 다음 명령을 사용합니다.

```shell
grr config create-context grafana-onprem
grr config use-context grafana-onprem
grr config set output-format json
grr config set grafana.url $GRAFANA_ENT_INSTANCE_URL
grr config set grafana.token $GRAFANA_SOURCE_TOKEN

grr config create-context grafana-cloud
grr config use-context grafana-cloud
grr config set output-format json
grr config set grafana.url $GRAFANA_CLOUD_INSTANCE_URL
grr config set grafana.token $GRAFANA_DEST_TOKEN
```

그러면 컨텍스트가 두 개 설정됩니다. 하나는 로컬 Grafana OSS/Enterprise 설치용이고 다른 하나는 Grafana Cloud용입니다. `grr config use-context` 명령을 사용하면 Grizzly를 사용하는 동안 두 인스턴스 간에 전환할 수 있습니다.

#### 기존 리소스 내보내기

`grafana-onprem` 컨텍스트로 전환하고 pull 명령을 사용하여 마이그레이션할 리소스를 가져옵니다.

```shell
grr config use-context grafana-onprem
grr pull . \
  -t 'Dashboard/*' \
  -t 'Datasource/*' \
  -t 'DashboardFolder/*' \
  -t 'LibraryElement/*' \
  -t 'AlertRuleGroup/*' \
  -t 'AlertContactPoint/*' \
  -t 'AlertNotificationPolicy/*'
```

이 명령은 Grafana에서 지정한 리소스를 가져와 현재 디렉터리에 저장합니다.

#### Grafana Cloud 스택에 리소스 푸시하기

모든 준비가 끝나면 Grafana cloud 컨텍스트로 전환하고 다음 명령을 사용하여 설정된 인스턴스에 리소스를 적용합니다.

```shell
grr config use-context grafana-cloud

grr apply . -t 'DashboardFolder/*'
grr apply . -t 'LibraryElement/*'
grr apply . -t 'Datasource/*'
grr apply . -t 'Dashboard/*'
grr apply . -t 'AlertRuleGroup/*'
grr apply . -t 'AlertContactPoint/*'
grr apply . -t 'AlertNotificationPolicy/*'
```

#### 데이터 소스 자격 증명 입력하기

데이터 소스를 마이그레이션한 뒤에는 토큰, 사용자 이름, 비밀번호 같은 자격 증명을 입력해야 합니다. 보안상의 이유로 grizzly는 기존 Grafana 인스턴스에서 암호화된 데이터 소스 자격 증명을 읽을 수 없습니다.

누락된 인증 정보를 입력하려면 새 Grafana Cloud 인스턴스의 **Connections -> Datasources** 페이지로 이동하여 모든 데이터 소스의 자격 증명이 설정되어 있는지 확인하세요. `grafanacloud`로 시작하는 데이터 소스는 건너뛰어도 됩니다. 이러한 데이터 소스는 Grafana Cloud에서 직접 관리하며 Grafana Cloud 데이터베이스에 대한 접근을 제공합니다.

데이터 소스 중 하나를 내부 네트워크에서만 접근할 수 있는 경우 [Private Data Source Connect 문서](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 살펴보세요.

데이터 소스를 설정하고 나면 모든 대시보드를 이전과 같이 사용할 수 있습니다.

##### (선택 사항) Private Data Source Connect(PDC) 설정하기

이 단계는 Grafana OSS/Enterprise를 사용하여 네트워크로 보호되는 데이터 소스에 접근하는 경우에만 해당합니다.

Prometheus나 SQL 데이터베이스 같은 일부 데이터 소스는 Grafana Cloud에서 접근할 수 없는 사설 네트워크나 방화벽 규칙 뒤에 있습니다. Grafana OSS/Enterprise 인스턴스가 데이터 소스와 같은 네트워크에서 호스팅되었다면, Grafana OSS/Enterprise가 접근할 수 있었던 데이터 소스 중 일부에 Grafana Cloud가 연결하지 못할 수 있습니다.

Grafana Cloud에서 이러한 데이터 소스에 접근하려면 [네트워크에 PDC를 설정하는](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/) 안내서를 따른 다음, 해당 Grafana 데이터 소스가 [PDC를 사용하여 연결하도록](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/configure-pdc/#configure-a-data-source-to-use-private-data-source-connect-pdc) 설정하세요. PDC는 네트워크로 보호되는 데이터 소스에만 필요하며, 공용 인터넷을 통해 접근할 수 있는 Splunk나 CloudWatch 같은 데이터 소스에는 필요하지 않습니다.

PDC의 작동 방식에 대한 자세한 내용은 [개요 문서](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)를 참고하세요.

### Grafana의 HTTP API를 사용하여 보고서와 재생 목록 마이그레이션하기

Grizzly는 현재 보고서와 재생 목록을 리소스로 지원하지 않으므로 `curl` 명령으로 Grafana의 HTTP API를 사용하여 마이그레이션할 수 있습니다.

#### 보고서(Grafana Enterprise 전용)

1. 보고서를 내보내려면 Grafana OSS/Enterprise 인스턴스의 `api/reports` 엔드포인트를 호출해야 합니다. 아래 셸 명령은 `curl`을 사용하여 엔드포인트에 요청을 보낸 다음 가져온 보고서 설정을 `reports.json`이라는 파일에 저장합니다.

    ```shell
    curl ${GRAFANA_ONPREM_INSTANCE_URL}/api/reports -H "Authorization: Bearer $GRAFANA_SOURCE_TOKEN" > reports.json
    ```

2. `reports.json` 파일에 저장한 설정 데이터를 새 Grafana Cloud 인스턴스에 업로드하려면 아래 명령을 실행합니다. 이 명령은 로컬 파일 `reports.json`을 가져와 그 내용을 Grafana Cloud 인스턴스의 `api/reports` 엔드포인트로 푸시합니다.

    ```shell
    jq -M -r -c '.[]' < reports.json | while read -r json; do curl -XPOST ${GRAFANA_CLOUD_INSTANCE_URL}/api/reports -H"Authorization: Bearer $GRAFANA_DEST_TOKEN" -d"$json" -H 'Content-Type: application/json'; done
    ```

#### 재생 목록

1. Grafana OSS/Enterprise 인스턴스에서 재생 목록을 가져오려면 `/api/playlists` 엔드포인트에 HTTP GET 요청을 보냅니다. 다음 셸 명령을 사용하세요.

    ```shell
    mkdir playlists
    curl "${GRAFANA_ONPREM_INSTANCE_URL}/api/playlists" \
    -H "Authorization: Bearer $GRAFANA_SOURCE_TOKEN" \
    | jq -M -r -c '.[] | .uid' \
    | while read -r uid; do \
    curl "${GRAFANA_ONPREM_INSTANCE_URL}/api/playlists/$uid" \
        -H "Authorization: Bearer $GRAFANA_SOURCE_TOKEN" \
        > playlists/$uid.json; \
    done
    ```

    위에 제공된 명령은 이 엔드포인트에 HTTP 요청을 수행하고 여러 작업을 처리합니다.

    - Grafana OSS/Enterprise 인스턴스에서 사용할 수 있는 모든 재생 목록의 배열을 가져옵니다.
    - 그런 다음 각 재생 목록을 반복 처리하여 전체 세부 정보를 얻습니다.
    - 마지막으로 각 재생 목록의 사양을 `playlists`라는 디렉터리 안에 별도의 JSON 파일로 저장합니다.

2. 재생 목록을 가져오려면 다음 명령을 실행합니다. 이 명령은 Grafana Cloud 인스턴스의 `/api/playlists` 엔드포인트를 대상으로 하는 HTTP POST 요청을 구성합니다.

    ```shell
    for playlist in playlists/*; do
      curl -XPOST "${GRAFANA_CLOUD_INSTANCE_URL}/api/playlists" \
        -H "Authorization: Bearer $GRAFANA_DEST_TOKEN" \
        -H "Content-Type: application/json" \
        -d $playlist > /dev/null;
    done
    ```

### Single Sign-On 설정 마이그레이션하기

Grafana Cloud 스택은 [익명 인증](../../setup-grafana/configure-access/configure-authentication/anonymous-auth/index.md)과 [Auth 프록시](../../setup-grafana/configure-access/configure-authentication/auth-proxy/index.md) 사용을 제외하고 Grafana OSS/Enterprise와 같은 인증 및 권한 부여 옵션을 모두 지원합니다. 하지만 Single Sign-On 설정은 대시보드, 경보, 기타 리소스처럼 내보내고 가져올 수 없습니다.

Grafana의 UI 또는 API를 사용하여 처음부터 SAML 인증을 설정하려면 [이 지침](../../setup-grafana/configure-access/configure-authentication/saml/saml-ui/index.md)에 따라 Grafana에서 SAML 인증을 설정하세요.

Grafana Cloud에서 LDAP와 OIDC/OAuth2는 Grafana Labs 지원팀만 설정할 수 있습니다. [이 지침](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/)에 따라 지원팀에 SSO 설정을 요청하세요.

### 사용자 지정 Grafana 설정 마이그레이션하기

기능 토글, 사용자 지정 인증, 임베딩 옵션 등으로 Grafana OSS/Enterprise 인스턴스의 [설정](../../setup-grafana/configure-grafana/index.md)을 맞춤 설정했을 수 있습니다. Grafana 설정은 환경 변수나 Grafana가 실행되는 파일 시스템에 저장되므로 Grafana Cloud 사용자는 접근할 수 없습니다. 하지만 지원 티켓을 열어 Grafana Labs 지원 엔지니어에게 맞춤 설정을 요청할 수 있습니다.

다음 맞춤 설정은 지원팀을 통해 사용할 수 있습니다.

- [기능 토글](../../setup-grafana/configure-grafana/feature-toggles/index.md) 활성화
- [SAML, LDAP 또는 OAuth를 사용하는 Single Sign-On과 팀 동기화](../../setup-grafana/configure-access/configure-authentication/index.md)
- Grafana Cloud 계약 고객을 위한 [다른 애플리케이션에 Grafana 대시보드 임베딩](../../setup-grafana/configure-grafana/index.md#allow_embedding) 활성화
- [감사 로깅](../../setup-grafana/configure-security/audit-grafana.md)([사용 현황 인사이트 로그와 대시보드](https://grafana.com/docs/grafana-cloud/account-management/usage-insights/)는 일부 Grafana Cloud 유료 계정에서 사용할 수 있습니다)

다음 사용자 지정 설정은 Grafana Cloud에서 지원되지 않습니다.

- [익명 사용자 접근](../../setup-grafana/configure-access/configure-authentication/anonymous-auth/index.md).
- [Auth 프록시](../../setup-grafana/configure-access/configure-authentication/auth-proxy/index.md).
- [서드파티 데이터베이스 암호화](../../setup-grafana/configure-security/configure-database-encryption/index.md)와 [Hashicorp Vault](../../setup-grafana/configure-security/configure-database-encryption/encrypt-secrets-using-hashicorp-key-vault/index.md) 통합.
- 직접 만든 데이터 소스나 시각화 같은 자체 서명된 플러그인 실행. 플러그인 서명에 대한 자세한 내용은 [개발자 문서](https://grafana.com/developers/plugin-tools/publish-a-plugin/sign-a-plugin)를 참고하세요.

Grafana OSS/Enterprise에 여기에 나열되지 않은 사용자 지정 설정이 있으면 지원팀에 연락하여 설정을 도와줄 수 있는지 확인하세요.

## 다음 단계

Grafana OSS/Enterprise에서 리소스와 설정을 성공적으로 마이그레이션한 뒤에는 모니터링 환경을 개선하기 위해 다음 단계를 고려하세요.

- **Grafana Cloud 시작하기**: 오픈 소스 또는 Enterprise 에디션에서는 사용할 수 없고 Grafana Cloud에서 사용할 수 있는 기능에 대해 자세히 알아보세요. 자세한 내용은 [Grafana Cloud 시작하기](https://grafana.com/docs/grafana-cloud/get-started/)에서 확인하세요.
- **Grafana Cloud용 AWS PrivateLink**: AWS Virtual Private Cloud(VPC)에서 Grafana Cloud로 원격 측정 데이터를 전적으로 AWS 네트워크 안에서 안전하게 전송합니다.
    설정 방법은 [AWS PrivateLink 통합](https://grafana.com/docs/grafana-cloud/send-data/aws-privatelink/)에서 알아보세요.
- **Grafana Cloud용 Azure PrivateLink**: Azure 네트워크 안에 머무르면서 Azure Virtual Network에서 Grafana Cloud로 원격 측정 데이터를 안전하게 전송하고, 트래픽이 공용 인터넷에 노출되지 않게 합니다.
    설정 방법은 [AWS PrivateLink 통합](https://grafana.com/docs/grafana-cloud/send-data/azure-privatelink/)에서 알아보세요.
- **[Grafana 통합](https://grafana.com/docs/grafana-cloud/monitor-infrastructure/integrations/)**: 인프라와 애플리케이션을 더 간단하게 모니터링할 수 있도록 미리 만들어진 통합입니다.
