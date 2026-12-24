<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/parca/configure/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Parca 데이터 소스 설정하기

!!! warning

    이 플러그인은 사용 중단되었으며 중요한 보안 업데이트만 받습니다. 지원은 2027년 1월 2일에 종료됩니다.

이 문서에서는 Grafana에서 Parca 데이터 소스를 설치하고 설정하는 방법을 설명합니다.

Parca 데이터 소스를 사용하려면 소스에서 빌드하여 로컬 Grafana 플러그인 디렉터리에 설치해야 합니다. 설치한 후에는 Grafana UI, YAML 프로비저닝 파일, Terraform을 사용하여 데이터 소스를 설정할 수 있습니다.
UI에서 변경한 경우 **Save & test**를 선택하여 변경 사항을 저장합니다.

## 시작하기 전에

Parca 데이터 소스를 설치하기 전에 다음이 있는지 확인합니다.

- **Grafana:** 버전 12.3 이상의 자체 관리형 Grafana 인스턴스. Parca 데이터 소스는 Grafana Cloud에서 사용할 수 없습니다.
- **서버 접근:** 플러그인 디렉터리에 쓰고 Grafana를 다시 시작할 권한이 있는, Grafana를 실행하는 호스트에 대한 셸 접근.
- **Grafana 권한:** 데이터 소스를 추가하고 설정하기 위한 `Organization administrator` 역할.
- **Parca 인스턴스:** Grafana 서버에서 접근할 수 있는 실행 중인 Parca 인스턴스(v0.19 이상).
- **빌드 도구:** Node.js, npm, Go. 필요한 버전은 데이터 소스 저장소에 있는 [`package.json`](https://github.com/grafana/grafana-parca-datasource/blob/main/package.json)의 `engines` 필드와 [`go.mod`](https://github.com/grafana/grafana-parca-datasource/blob/main/go.mod)의 `go` 지시문을 참고하세요.

## 데이터 소스 설치하기

Parca 데이터 소스에는 프런트엔드와 Go 백엔드가 모두 있으므로, 둘 다 빌드한 다음 결과를 Grafana 플러그인 디렉터리에 복사해야 합니다.

### 소스에서 데이터 소스 빌드하기

저장소를 복제하고 프런트엔드와 백엔드를 빌드합니다.

```sh
git clone https://github.com/grafana/grafana-parca-datasource.git
cd grafana-parca-datasource
npm ci
npm run build
go run github.com/magefile/mage -v buildAll
```

두 빌드 명령이 모두 필요합니다. `npm run build`는 프런트엔드 에셋을 생성하고, `mage buildAll` 타깃은 지원되는 각 플랫폼용 백엔드 실행 파일을 컴파일합니다. `npm run build`만 실행하면 백엔드 실행 파일이 없으므로 Grafana가 로드는 하지만 쿼리할 수 없는 데이터 소스가 만들어집니다.

두 명령 모두 출력을 `dist/` 디렉터리에 씁니다.

### Grafana에 데이터 소스 배포하기

`dist/`의 내용을 Grafana 플러그인 디렉터리 안의 `parca` 디렉터리에 복사합니다. 패키지 기반 Linux 설치에서 플러그인 디렉터리는 `/var/lib/grafana/plugins`입니다.

```sh
sudo mkdir -p /var/lib/grafana/plugins/parca
sudo cp -a dist/. /var/lib/grafana/plugins/parca/
sudo chown -R grafana:grafana /var/lib/grafana/plugins/parca
```

Grafana 프로세스는 디렉터리의 모든 파일을 읽고 백엔드 바이너리를 실행할 수 있어야 합니다.

Docker에서 Grafana를 실행하는 경우 대신 `/var/lib/grafana/plugins/parca`에 `dist/` 디렉터리를 마운트합니다.

```sh
docker run -d \
  -v "$(pwd)/dist:/var/lib/grafana/plugins/parca" \
  -e GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS=parca \
  -p 3000:3000 \
  grafana/grafana:latest
```

플러그인 디렉터리 경로는 `plugins` 설정 옵션으로 설정됩니다. 이 옵션을 변경했다면 대신 설정한 경로를 사용하세요. 자세한 내용은 [Grafana 설정하기](../../../setup-grafana/configure-grafana/index.md#plugins)를 참고하세요.

### 서명되지 않은 플러그인 허용하기

직접 빌드한 데이터 소스는 서명되어 있지 않으며, Grafana는 기본적으로 서명되지 않은 플러그인의 로드를 거부합니다. Grafana 설정 파일(일반적으로 `/etc/grafana/grafana.ini`)의 `allow_loading_unsigned_plugins` 옵션에 `parca` 플러그인 ID를 추가합니다.

```ini
[plugins]
allow_loading_unsigned_plugins = parca
```

Grafana를 다시 시작하여 데이터 소스를 로드합니다.

```sh
sudo systemctl restart grafana-server
```

Grafana가 서명되지 않은 플러그인을 로드하면 서버 로그에 경고를 기록합니다.

```text
WARN[...] Permitting unsigned plugin. This is not recommended   pluginId=parca
```

자세한 내용은 [플러그인 서명](../../../administration/plugin-management/plugin-sign.md)과 [`allow_loading_unsigned_plugins` 옵션](../../../setup-grafana/configure-grafana/index.md#allow_loading_unsigned_plugins)을 참고하세요.

### 데이터 소스가 로드되었는지 확인하기

Grafana가 Parca 데이터 소스를 로드했는지 확인하려면 다음을 수행합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색창에 `Parca`를 입력합니다.

**Parca**가 나타나지 않으면 Grafana 서버 로그에서 플러그인 로드 오류를 확인합니다. [Parca 데이터 소스 문제 해결하기](../troubleshooting/index.md#installation-issues)를 참고하세요.

### 번들 데이터 소스에서 마이그레이션하기

Grafana 13.1 이하에는 번들 Parca 데이터 소스가 포함되어 있습니다. Grafana 13.2 이상에는 포함되어 있지 않으므로 [grafana/grafana-parca-datasource](https://github.com/grafana/grafana-parca-datasource) 저장소에서 빌드하는 외부 Parca 데이터 소스를 설치해야 합니다. 둘 다 플러그인 ID `parca`를 사용하므로 기존 Parca 데이터 소스는 변경 없이 외부 Parca 데이터 소스와 함께 작동합니다.

외부 Parca 데이터 소스는 Grafana 12.3 이상에서 사용할 수 있습니다. 이미 Parca 데이터 소스를 설정했다면 Grafana 13.2로 업그레이드하기 전에 외부 Parca 데이터 소스로 전환하세요.

1. 외부 Parca 데이터 소스를 빌드하고, 배포하고, 허용합니다. [소스에서 데이터 소스 빌드하기](#build-the-data-source-from-source), [Grafana에 데이터 소스 배포하기](#deploy-the-data-source-to-grafana), [서명되지 않은 플러그인 허용하기](#allow-the-unsigned-plugin)를 참고하세요.
1. Grafana 설정 파일에 다음을 추가합니다. 이 설정이 없으면 Grafana 12.3부터 13.1까지는 번들 Parca 데이터 소스를 로드하고 외부 데이터 소스를 무시합니다.

    ```ini
    [plugin.parca]
    as_external = true
    ```

1. Grafana를 재시작합니다.

!!! caution

    기존 Parca 데이터 소스를 삭제하고 다시 만들지 마세요. 대시보드와 경보 규칙은 UID로 데이터 소스를 참조하므로 새 UID는 이러한 참조를 깨뜨립니다. 기존 데이터 소스와 UID를 유지하세요.

외부 Parca 데이터 소스를 설치하기 전에 Grafana 13.2 이상으로 업그레이드하면 기존 Parca 데이터 소스와 이를 쿼리하는 모든 패널에서 `parca` 플러그인을 찾을 수 없다고 보고합니다. 이를 해결하려면 외부 Parca 데이터 소스를 설치하고 Grafana를 다시 시작하세요. 데이터 소스를 변경할 필요는 없습니다.

## 데이터 소스 추가하기

데이터 소스를 설치한 후 Grafana에 추가합니다.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. **Add new connection**을 클릭합니다.
1. 검색창에 `Parca`를 입력합니다.
1. **Parca**를 선택합니다.
1. **Add new data source**를 클릭합니다.

## 설정 구성하기

**Settings** 탭에는 다음 설정 섹션이 있습니다.

### 기본 설정

| 설정 | 설명 |
| ----------- | -------------------------------------------------------------------- |
| **Name** | 패널, 쿼리, Explore에서 이 데이터 소스를 식별하는 이름입니다. |
| **Default** | 켜면 이 데이터 소스가 새 패널의 기본 데이터 소스가 됩니다. |

### 연결

| 설정 | 설명 |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **URL** | Parca 인스턴스의 URL입니다(예: `http://localhost:7070`). Grafana는 gRPC-Web을 사용하여 Parca에 연결하므로 URL은 Parca HTTP 엔드포인트를 가리켜야 합니다. |

### 인증

이 섹션을 사용하여 데이터 소스에 접근할 인증 방법을 선택합니다. 사용 가능한 방법은 다음과 같습니다.

| 방법 | 설명 |
| -------------------------- | ------------------------------------------------------------------------------------------------ |
| **Basic authentication** | 사용자 이름과 비밀번호로 인증합니다. **User**와 **Password** 필드에 값을 입력합니다. |
| **Forward OAuth Identity** | 로그인한 사용자의 OAuth 토큰을 데이터 소스로 전달합니다. |
| **No Authentication** | 자격 증명 없이 연결합니다. Parca 인스턴스에 인증이 필요하지 않을 때 사용합니다. |

### TLS 설정

Parca 인스턴스와의 안전한 통신을 위해 TLS를 설정합니다.

| 설정 | 설명 |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Add self-signed certificate** | 켜면 CA 인증서를 제공할 수 있습니다. 활성화한 경우 **CA Certificate** 필드에 CA 인증서를 붙여넣습니다. |
| **TLS Client Authentication** | 켜면 상호 TLS가 활성화됩니다. 활성화한 경우 **Server Name**, **Client Certificate**, **Client Key**를 제공합니다. |
| **Skip TLS certificate validation** | 켜면 서버 인증서 검증을 건너뜁니다. 테스트에만 사용하세요. |

!!! note

    Parca를 사용할 때 추가 보안 계층으로 전송 계층 보안(TLS)을 사용합니다.

### 사용자 지정 HTTP 헤더

Parca 인스턴스로 보내는 요청에 사용자 지정 HTTP 헤더를 추가합니다. **Add header**를 클릭하여 **Header**(이름)와 **Value**(비밀 값) 필드가 있는 새 행을 추가합니다.

사용자 지정 헤더는 Grafana와 Parca 사이의 프록시에 필요한 인증 토큰이나 라우팅 정보를 전달하는 데 유용합니다.

## 추가 설정

아래쪽 화살표를 클릭하여 **Additional settings** 섹션을 펼칩니다. 이러한 설정은 선택 사항입니다.

### 고급 HTTP 설정

| 설정 | 설명 |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| **Allowed cookies** | 데이터 소스로 전달해야 하는 쿠키입니다. Grafana 프록시는 기본적으로 모든 쿠키를 제거합니다. |
| **Timeout** | 초 단위의 HTTP 요청 타임아웃입니다. |

### 보안 SOCKS 프록시

!!! note

    이 섹션은 Grafana 서버에 보안 SOCKS 프록시 기능이 활성화된 경우에만 표시됩니다.

| 설정 | 설명 |
| ----------- | ---------------------------------------------------------------------------- |
| **Enabled** | 켜면 보안 SOCKS 프록시를 통해 Parca 인스턴스로 요청을 라우팅합니다. |

## 연결 확인하기

**Save & test**를 클릭하여 Grafana가 Parca 인스턴스에 연결할 수 있는지 확인합니다. 상태 확인은 Parca 서버에서 사용 가능한 프로파일 유형을 쿼리합니다. 연결에 성공하면 다음 메시지가 표시됩니다.

**Data source is working**.

테스트가 실패하면 URL이 올바른지, Parca 인스턴스가 실행 중이고 Grafana 서버에서 접근할 수 있는지 확인합니다. 추가 도움말은 [Parca 데이터 소스 문제 해결하기](../troubleshooting/index.md)를 참고하세요.

## 데이터 소스 프로비저닝하기

Grafana 프로비저닝 시스템의 일부로 YAML 파일에 데이터 소스를 정의할 수 있습니다.
자세한 내용은 [Grafana 프로비저닝](../../../administration/provisioning/index.md#data-sources)을 참고하세요.

프로비저닝은 데이터 소스를 설치하지 않습니다. [데이터 소스 설치하기](#install-the-data-source)에 설명된 대로 먼저 설치하세요. 그렇지 않으면 `parca` 플러그인 ID가 등록되어 있지 않으므로 Grafana가 프로비저닝에 실패합니다.

### YAML 프로비저닝 예제

`/etc/grafana/provisioning/datasources/parca.yaml` 같은 파일을 만들고 Grafana를 다시 시작합니다.

```yaml
apiVersion: 1

datasources:
  - name: Parca
    type: parca
    uid: parca
    access: proxy
    url: http://localhost:7070
```

`url`을 Grafana 서버가 도달할 수 있는 주소로 설정합니다. Grafana와 Parca가 별도의 컨테이너에서 실행되면 `localhost`는 Grafana 컨테이너로 해석되므로 대신 Parca 서비스 이름을 사용합니다(예: `http://parca:7070`).

대시보드가 안정적인 UID로 데이터 소스를 참조할 수 있도록 `uid`를 명시적으로 설정합니다. 기존 Parca 데이터 소스를 교체하는 경우 현재 UID를 사용하세요.

기본 인증으로 프로비저닝하려면 다음을 사용합니다.

```yaml
apiVersion: 1

datasources:
  - name: Parca
    type: parca
    uid: parca
    access: proxy
    url: http://localhost:7070
    basicAuth: true
    basicAuthUser: <USERNAME>
    secureJsonData:
      basicAuthPassword: <PASSWORD>
```

다음을 바꾸세요.

- `<USERNAME>`: Parca 사용자 이름.
- `<PASSWORD>`: Parca 비밀번호.

### Terraform 예제

Terraform으로 데이터 소스를 프로비저닝하려면 [`grafana_data_source` 리소스](https://registry.terraform.io/providers/grafana/grafana/latest/docs/resources/data_source)를 사용합니다.

```hcl
resource "grafana_data_source" "parca" {
  type = "parca"
  name = "Parca"
  uid  = "parca"
  url  = "http://localhost:7070"
}
```

기본 인증으로 프로비저닝하려면 다음을 사용합니다.

```hcl
resource "grafana_data_source" "parca" {
  type                = "parca"
  name                = "Parca"
  uid                 = "parca"
  url                 = "http://localhost:7070"
  basic_auth_enabled  = true
  basic_auth_username = "<USERNAME>"

  secure_json_data_encoded = jsonencode({
    basicAuthPassword = "<PASSWORD>"
  })
}
```

다음을 바꾸세요.

- `<USERNAME>`: Parca 사용자 이름.
- `<PASSWORD>`: Parca 비밀번호.

## 다음 단계

- [Parca 쿼리 편집기로 프로파일링 데이터 쿼리하기](../query-editor/index.md)
