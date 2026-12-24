<!-- 원문: https://grafana.com/docs/grafana/latest/administration/plugin-management/plugin-install/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 플러그인 설치하기

!!! note

    Grafana Cloud 사용자라면 [Grafana UI를 통해 플러그인 설치하기](#install-a-plugin-through-the-grafana-ui)를 따르세요.

## Grafana UI를 통해 플러그인 설치하기

플러그인을 설치하는 기본 방법은 Grafana UI를 사용하는 것입니다.

1. Grafana의 사이드 탐색 메뉴에서 **Administration > Plugins and data > Plugins**로 이동하여 모든 플러그인을 봅니다.
1. 설치할 플러그인을 둘러보고 찾습니다.
1. 플러그인의 로고를 클릭합니다.
1. **Install**을 클릭합니다.

환경이나 설정에 따라 다음과 같은 대체 방법을 사용하여 플러그인을 설치할 수 있습니다.

## Grafana CLI를 사용하여 플러그인 설치하기

Grafana CLI를 사용하면 명령줄 도구로 Grafana 플러그인을 설치, 업그레이드, 관리할 수 있습니다. Grafana CLI 플러그인 명령에 대한 자세한 내용은 [플러그인 명령](../cli.md#plugins-commands)을 참고하세요.

## ZIP 파일로 플러그인 설치하기

이 방법은 일반적으로 플러그인 카탈로그에 없는 플러그인이나 인터넷에 접근할 수 없는 환경에서 사용됩니다.

플러그인 자산이 포함된 아카이브를 다운로드하고 플러그인 디렉터리에 압축을 풀어 설치합니다. 예를 들면 다음과 같습니다.

```bash
unzip my-plugin-0.2.0.zip -d YOUR_PLUGIN_DIR/my-plugin
```

플러그인 디렉터리의 경로는 설정 파일에 정의되어 있습니다. 자세한 내용은 [설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#plugins)을 참고하세요.

## Grafana 설정을 사용하여 플러그인 설치하기

!!! note

    이 기능에는 Grafana 11.5.0 이상이 필요합니다.

Grafana 설정 파일의 `plugins.preinstall` 섹션에 플러그인 ID를 추가하여 플러그인을 설치할 수 있습니다. 이렇게 하면 플러그인이 실수로 제거되지 않으며 자동으로 업데이트될 수 있습니다. 자세한 내용은 [설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#preinstall)을 참고하세요.

## 에어 갭 환경에서 플러그인 설치하기

플러그인 설치에는 보통 인터넷 연결이 필요합니다. 인스턴스에서 설치 중에 사용되는 엔드포인트를 확인하여 인스턴스의 허용 목록에 추가할 수 있습니다.

이것이 불가능하면 [Grafana CLI](#install-a-plugin-using-grafana-cli)를 사용하거나 [ZIP 파일](#install-a-plugin-from-a-zip-file)로 플러그인을 설치해 보세요.

API에서 참조하는 다운로드 링크를 따라 Grafana.com API에서 모든 플러그인을 가져올 수 있습니다. 다음은 `grafana-lokiexplore-app` 플러그인을 기준으로 한 예제입니다.

1. `https://grafana.com/api/plugins/grafana-lokiexplore-app`을 열고 `links` 섹션을 찾습니다
1. `https://grafana.com/api/plugins/grafana-lokiexplore-app/versions/1.0.2/download`와 비슷한 `download` URL을 찾습니다
1. 이 URL을 사용하여 플러그인 ZIP 파일을 다운로드한 다음 위에 설명된 대로 설치합니다.

## Grafana Helm 차트를 사용하여 플러그인 설치하기

Grafana Helm 차트를 사용하면 이 섹션에 설명된 방법 중 하나로 플러그인을 설치할 수 있습니다. 모든 YAML 스니펫은 Grafana OnCall App 플러그인 v1.9.0과 Redis 데이터 소스 플러그인을 설치합니다. 설치가 완료되면 플러그인이 성공적으로 설치되었음을 나타내는 확인 메시지가 표시됩니다.

### 방법 1: `plugins` 필드 사용하기

설치할 플러그인을 values 파일에 목록으로 추가합니다. 설정에 대한 자세한 내용은 [Helm 차트 설정 참조](https://github.com/grafana/helm-charts/tree/main/charts/grafana#configuration)를 참고하세요.

```yaml
plugins:
  - https://grafana.com/api/plugins/grafana-oncall-app/versions/v1.9.0/download;grafana-oncall-app
  - redis-datasource
```

### 방법 2: `GF_PLUGINS_PREINSTALL_SYNC` 사용하기

`values.yaml` 파일에 다음을 추가합니다.

```yaml
env:
  # Format: <plugin ID>@[<plugin version>]@<url to plugin zip>
  GF_PLUGINS_PREINSTALL_SYNC: grafana-oncall-app@1.9.0@https://grafana.com/api/plugins/grafana-oncall-app/versions/v1.9.0/download

  # Or without version and URL (latest version will be used)
  # GF_PLUGINS_PREINSTALL_SYNC: grafana-oncall-app

  # Multiple plugins (comma-separated)
  # GF_PLUGINS_PREINSTALL_SYNC: grafana-oncall-app,redis-datasource
```

### 방법 3: `GF_PLUGINS_INSTALL` 사용하기(v12.1.0부터 사용 중단)

`values.yaml` 파일에 다음을 추가합니다.

```yaml
env:
  # Comma-separated list of plugin IDs
  GF_PLUGINS_INSTALL: grafana-oncall-app,redis-datasource
```
