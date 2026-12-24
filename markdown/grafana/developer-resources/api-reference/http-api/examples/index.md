<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/examples/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# HTTP API 예제

이 절에서는 Grafana Cloud, Grafana Enterprise, Grafana OSS에서 Grafana HTTP API를 호출하기 위해 복사하여 붙여넣을 수 있는 `curl` 예제와 전 과정을 다루는 워크플로를 제공합니다.

Grafana는 두 세대의 HTTP 엔드포인트를 제공합니다.

- **리소스 API(`/apis`):** 폴더, 대시보드, 경보 규칙, 재생 목록, 짧은 URL 같은 리소스를 위한, 버전이 관리되는 Kubernetes 방식의 엔드포인트입니다. 관리하려는 리소스에 사용할 수 있는 엔드포인트가 있으면 언제나 `/apis`를 사용하세요. [Grafana의 API 구조](../apis.md)를 참고하세요.
- **레거시 API(`/api`):** 조직, 서비스 계정, 역할 기반 접근 제어(RBAC), 데이터 소스처럼 아직 대응하는 `/apis` 엔드포인트가 없는 기능을 위한 엔드포인트입니다. [사용 가능한 HTTP API 목록](../index.md#list-of-available-http-apis)을 참고하세요.

## 환경 설정하기

이 절의 모든 예제는 Grafana URL, 서비스 계정 토큰, 리소스 네임스페이스를 환경 변수에서 읽으므로, URL을 편집하거나 비밀 값을 명령에 직접 붙여넣지 않고 명령을 실행할 수 있습니다.

시작하기 전에 다음을 갖추었는지 확인하세요.

- **Grafana 인스턴스:** Grafana 12 이상을 실행하는 Grafana Cloud 스택, Grafana Enterprise 인스턴스 또는 Grafana OSS 인스턴스에 대한 접근 권한.
- **서비스 계정 토큰:** 호출하는 엔드포인트에 필요한 권한이 부여된 토큰. [HTTP API의 인증 옵션](../authentication.md)을 참고하세요.
- **명령줄 도구:** 터미널에 설치된 `curl`. 선택적으로 JSON 응답의 형식을 정리하는 `jq`.

셸 세션에서 다음 환경 변수를 내보냅니다.

```sh
export GRAFANA_URL="<GRAFANA_URL>"
export GRAFANA_TOKEN="<SERVICE_ACCOUNT_TOKEN>"
export GRAFANA_NAMESPACE="<NAMESPACE>"
```

자리표시자를 다음과 같이 바꿉니다.

- **`<GRAFANA_URL>`:** 끝에 슬래시가 없는 Grafana 인스턴스의 기본 URL입니다. 예를 들어 Grafana Cloud에서는 `https://my-stack.grafana.net`, 로컬 인스턴스에서는 `http://localhost:3000`입니다.
- **`<SERVICE_ACCOUNT_TOKEN>`:** 서비스 계정의 Bearer 토큰입니다.
- **`<NAMESPACE>`:** `/apis` 요청 경로에 사용되는 리소스 네임스페이스입니다.
    - **Grafana Cloud:** `stacks-<STACK_ID>`를 사용합니다(예: `stacks-12345`). 스택 ID를 찾으려면 Grafana Cloud 인스턴스에서 `/swagger` 페이지를 열거나(엔드포인트에 네임스페이스가 자동으로 채워집니다) Grafana Cloud 포털에서 인스턴스 세부 정보를 확인하세요.
    - **Grafana OSS 및 Grafana Enterprise:** 조직 `1`(Main Org.)에는 `default`를 사용하고, 다른 조직에는 `org-<ORG_ID>`(예: `org-2`)를 사용합니다.

## 작업별로 엔드포인트 찾기

이 예제를 넘어 더 나아갈 준비가 되면 다음 참조 안내서를 사용하세요.

- **폴더와 대시보드 구성하기:** [폴더 HTTP API](../folder.md), [대시보드 HTTP API](../dashboard.md), [리소스 기록 HTTP API](../resource-history.md), [재생 목록 HTTP API](../playlist.md)로 폴더와 대시보드를 만들고, 업데이트하고, 나열하고, 삭제합니다.
- **경보 설정하기:** [경보 규칙 HTTP API](../alert-rules.md)와 [경보 알림 HTTP API](../alert-notifications.md)로 경보 규칙, 기록 규칙, 수신 지점, 알림 정책을 관리합니다.
- **운영 이벤트를 기록하고 링크 공유하기:** [어노테이션 HTTP API](../annotations.md)와 [짧은 URL HTTP API](../short_url.md)로 그래프에 배포나 인시던트를 표시하고 간결한 링크를 생성합니다.
- **데이터 소스, 접근, 조직 관리하기:** [데이터 소스 HTTP API](../api-legacy/data_source.md), [서비스 계정 HTTP API](../api-legacy/serviceaccount.md), [RBAC HTTP API](../api-legacy/access_control.md), [조직 HTTP API](../api-legacy/org.md)로 연결, 자격 증명, 권한을 설정합니다.
