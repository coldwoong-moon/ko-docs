<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/resources/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana의 리소스

Git Sync부터 Terraform까지 모든 코드형 도구는 같은 구성 요소인 Grafana 리소스를 다룹니다.
이 섹션에서는 Grafana 플랫폼의 구성, 리소스의 정의, 코드형 도구가 리소스를 프로비저닝하고 관리하는 방법, Grafana가 각 리소스를 담당하는 도구를 추적하는 방법을 설명합니다.

## Grafana 플랫폼의 구성

Grafana는 대부분의 텔레메트리를 저장하지 않습니다. 대신 텔레메트리를 생성하고 저장하는 시스템에 연결하여 해당 데이터를 쿼리하고, 시각화하고, 그에 따라 조치할 수 있는 하나의 장소를 제공합니다.

- **인스턴스:** Grafana 서버입니다. Grafana OSS 또는 Grafana Enterprise로 직접 실행하는 서버이거나 Grafana Cloud 스택의 Grafana 인스턴스입니다.
- **네임스페이스:** 인스턴스 안에서 리소스를 격리하는 경계입니다. Grafana OSS와 Grafana Enterprise에서는 각 조직이 네임스페이스입니다. Grafana Cloud에서는 각 스택이 네임스페이스입니다.
- **데이터 소스:** Prometheus, Loki, Tempo, 클라우드 제공업체처럼 메트릭, 로그, 트레이스, 프로파일을 저장하는 시스템에 대한 연결입니다.
- **플러그인:** 인스턴스에 데이터 소스, 시각화, 앱을 추가하는 확장입니다.
- **리소스:** 대시보드, 폴더, 알림 규칙처럼 데이터를 다루기 위해 인스턴스에 생성하는 객체입니다.

Grafana는 `/apis`의 공통 API로 리소스를 노출하므로 모든 리소스 유형을 같은 방식으로 읽고, 쓰고, 버전을 관리합니다.
API 자체에 대해서는 [Grafana의 API 구조](../../developer-resources/api-reference/http-api/apis.md)를 참고하세요.

## Grafana의 리소스란

관측 가능성 플랫폼은 일반적으로 모니터링 대상을 *엔터티*로 모델링합니다. 엔터티는 데이터를 제공하는 서비스, 호스트, 컨테이너, 데이터베이스, 클라우드 계정 등입니다. 각 엔터티에는 고유한 식별자, 유형, 이를 설명하는 메타데이터, 다른 엔터티와의 관계가 있으므로 엔터티를 찾고, 그룹화하고, 종속성을 따라갈 수 있습니다. Grafana Cloud에서 [Knowledge Graph](https://grafana.com/docs/grafana-cloud/platform/knowledge-graph/)는 텔레메트리를 보내는 서비스와 인프라에 이 모델을 사용합니다.

Grafana 리소스는 데이터를 다룰 수 있게 해 주는 객체에 같은 모델을 적용합니다. 모든 리소스가 같은 데이터 구조를 공유하므로 코드형 도구는 리소스를 파일로 저장하고, Grafana에서 실행 중인 내용과 비교하고, 모든 리소스 유형에 같은 방식으로 변경 사항을 적용할 수 있습니다.

### 리소스 정의

리소스의 *정의*는 JSON 또는 YAML로 된 리소스의 전체 설명입니다. 예를 들어 대시보드의 정의는 제목, 패널, 쿼리, 변수를 포함한 대시보드 JSON입니다.

다음 예제는 YAML로 된 대시보드 정의를 보여 줍니다.

```yaml
apiVersion: dashboard.grafana.app/v1
kind: Dashboard
metadata:
  name: production-overview
  namespace: default
  annotations:
    grafana.app/folder: platform-team
spec:
  title: Production overview
  panels: []
```

모든 정의에는 같은 필드가 있습니다.

- **`apiVersion`:** 리소스 유형의 API 그룹과 버전입니다(예: `dashboard.grafana.app/v1`).
- **`kind`:** `Dashboard`나 `Folder` 같은 리소스 유형입니다.
- **`metadata`:** `name`과 `namespace`처럼 리소스를 식별하는 정보와 Grafana 및 코드형 도구가 추가하는 어노테이션입니다.
- **`spec`:** 리소스의 내용입니다. 필드는 리소스 유형에 따라 다릅니다.

각 필드의 전체 설명은 HTTP API 문서의 [구성 요소 이해하기](../../developer-resources/api-reference/http-api/apis.md#understand-the-components)를 참고하세요.

같은 정의가 두 곳에 존재할 수 있습니다.

- **Grafana 내부:** Grafana가 저장하고 UI에 표시하는 사본입니다.
- **Grafana 외부:** Git 저장소의 대시보드 JSON 파일이나 Terraform 설정처럼 직접 작성하거나 내보낸 파일입니다.

Grafana 외부의 정의는 [프로비저닝된 리소스와 관리형 리소스](#provisioned-and-managed-resources)에 설명된 것처럼 코드형 도구가 리소스를 프로비저닝하거나 관리하는 데 사용하는 소스가 될 수 있습니다.
일부 코드형 도구는 Grafana를 파일과 동기화된 상태로 유지하며, Grafana는 리소스가 어떤 파일에서 왔는지 기록합니다. 어떤 도구가 이렇게 하는지 알아보려면 [리소스 정의 파일 사용하기](manage-resources.md#use-the-resource-definition-file)를 참고하세요.

### 프로비저닝된 리소스와 관리형 리소스

Grafana UI에서 리소스를 생성하거나, 코드형 도구를 사용하여 Git 저장소의 리소스 정의 파일, Terraform 설정, Kubernetes 매니페스트 같은 *소스*에서 리소스를 생성할 수 있습니다.
도구가 리소스를 생성한 후 수행하는 작업에 따라 리소스는 프로비저닝된 리소스이거나 관리형 리소스입니다.

- **프로비저닝됨:** 도구가 소스를 기반으로 Grafana에 리소스를 생성하며, 리소스는 해당 도구에 *의해 프로비저닝*됩니다. 프로비저닝은 리소스의 출처를 알려 주지만, 도구가 이후에도 리소스를 동기화된 상태로 유지하는지는 알려 주지 않습니다.
- **관리됨:** 도구가 Grafana의 리소스를 소스와 동기화된 상태로 유지하며, 리소스는 해당 도구에 *의해 관리*됩니다. 소스가 변경되면 도구가 Grafana의 리소스를 업데이트하고, Grafana에서 리소스의 변경 사항을 저장하면 도구가 그에 맞게 소스를 변경합니다.

예를 들어 `gcx` 같은 CLI를 한 번 실행하여 대시보드를 생성할 수도 있고, Git 저장소의 파일이 변경될 때마다 이를 적용하는 CI 파이프라인에서 실행할 수도 있습니다.
Grafana는 둘 중 어느 것인지 알 수 없으므로 두 경우 모두 대시보드는 `gcx`에 의해 프로비저닝된 것입니다.
반면 Git Sync는 리소스를 관리합니다. 저장소가 변경되면 Git Sync가 Grafana의 리소스를 업데이트하고, Grafana에서 대시보드를 저장하면 Git Sync가 변경 사항을 저장소에 커밋합니다.

Grafana는 각 리소스를 담당하는 도구를 기록하고, 이 정보를 사용하여 UI에서 리소스를 변경할 수 있는지 결정합니다.
각 도구가 기록하고 허용하는 내용은 [관리형 리소스 다루기](manage-resources.md)를 참고하세요.

## 다음 단계

이제 리소스가 무엇인지 알았으므로 코드형 도구로 리소스를 관리하는 방법을 알아보세요.

- [관리형 리소스 다루기](manage-resources.md)
- [Git Sync 소개](../git-sync/index.md)
- [Terraform으로 Grafana 리소스 프로비저닝하기](../terraform/index.md)
- [온프레미스에서 리소스 프로비저닝하기](../provision-resources/index.md)
- [Grafana의 API 구조](../../developer-resources/api-reference/http-api/apis.md)
