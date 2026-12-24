<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/opentsdb/annotations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# OpenTSDB 어노테이션

어노테이션을 사용하면 그래프 위에 이벤트 정보를 겹쳐 표시하여 메트릭 변화의 맥락을 제공할 수 있습니다. OpenTSDB 데이터 소스는 OpenTSDB에 저장된 메트릭별 어노테이션과 전역 어노테이션을 모두 지원합니다.

Grafana의 어노테이션에 대한 일반적인 정보는 [시각화에 어노테이션 달기](../../../visualizations/dashboards/build-dashboards/annotate-visualizations/index.md)를 참고하세요.

## 어노테이션 유형

OpenTSDB는 두 가지 유형의 어노테이션을 지원합니다.

| 유형 | 설명 | 사용 사례 |
| ---------------------- | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **메트릭 어노테이션** | 특정 시계열(TSUID)에 연결된 어노테이션입니다. 연관된 메트릭을 쿼리하여 가져옵니다. | 특정 호스트나 서비스에 영향을 주는 이벤트를 추적합니다. |
| **전역 어노테이션** | 어떤 시계열에도 연결되지 않은 어노테이션입니다. 시스템 전체에 적용됩니다. | 배포, 유지 관리 기간, 인프라 전체 이벤트를 추적합니다. |

## Grafana가 어노테이션을 가져오는 방식

어노테이션 쿼리를 설정하면 Grafana는 지정한 메트릭을 OpenTSDB에 쿼리하고 해당 메트릭의 시계열과 연관된 모든 어노테이션을 가져옵니다. 쿼리에는 `globalAnnotations=true` 매개변수가 포함되며, 이를 통해 활성화된 경우 Grafana가 전역 어노테이션도 가져올 수 있습니다.

Grafana는 각 어노테이션의 `description` 필드를 어노테이션 텍스트로 표시합니다.

## 어노테이션 쿼리 설정하기

대시보드에 OpenTSDB 어노테이션을 추가하려면 다음을 수행합니다.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Annotation query**를 클릭합니다.
1. 어노테이션 쿼리의 이름을 입력합니다.
1. 어노테이션 쿼리를 바로 사용하지 않으려면 **Enabled** 확인란의 선택을 해제합니다.
1. 어노테이션 이벤트 마커의 색을 선택합니다.
1. **Show annotation controls in** 드롭다운 목록에서 옵션을 선택하여 어노테이션이 대시보드의 어디에 표시될지 제어합니다.
1. **Show in** 드롭다운 목록에서 옵션을 선택하여 어노테이션이 표시되는 패널을 제어합니다.
1. **Open query editor**를 클릭하여 **Annotation Query** 대화 상자를 엽니다.
1. **Data source** 드롭다운 목록에서 **OpenTSDB** 데이터 소스를 선택합니다.
1. 어노테이션 쿼리와 필드 매핑을 설정합니다.
1. (선택 사항) **Test annotation query**를 클릭하여 쿼리가 제대로 동작하는지 확인합니다.
1. 쿼리 설정을 완료했으면 **Close**를 클릭합니다.
1. **Save**를 클릭합니다.
1. (선택 사항) 변경한 내용에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

## 어노테이션 쿼리 필드

| 필드 | 설명 |
| --------------------------- | -------------------------------------------------------------------------------- |
| **Name** | 이 어노테이션 쿼리를 설명하는 이름입니다. 어노테이션 범례에 나타납니다. |
| **Data source** | OpenTSDB 데이터 소스를 선택합니다. |
| **Enabled** | 이 어노테이션 쿼리를 활성화하거나 비활성화하는 토글입니다. |
| **OpenTSDB metrics query** | 어노테이션을 쿼리할 메트릭 이름입니다(예: `events.deployment`). |
| **Show Global Annotations** | 특정 시계열에 연결되지 않은 전역 어노테이션을 포함하는 토글입니다. |

## 어노테이션 쿼리 예제

다음 예제는 일반적인 어노테이션 사용 사례를 보여 줍니다.

### 애플리케이션 배포 추적하기

특정 애플리케이션의 배포가 발생하는 시점을 모니터링합니다.

| 필드 | 값 |
| ----------------------- | --------------- |
| Name | App Deployments |
| OpenTSDB metrics query | `deploy.myapp` |
| Show Global Annotations | 비활성화 |

이 쿼리는 `deploy.myapp` 메트릭에 연결된 어노테이션을 가져와 해당 애플리케이션의 배포 이벤트를 보여 줍니다.

### 인프라 전체 이벤트 모니터링하기

네트워크 변경이나 데이터 센터 유지 관리 같은 시스템 전체 이벤트를 캡처합니다.

| 필드 | 값 |
| ----------------------- | ----------------------- |
| Name | Infrastructure Events |
| OpenTSDB metrics query | `events.infrastructure` |
| Show Global Annotations | 활성화 |

이 쿼리는 메트릭별 어노테이션과 전역 어노테이션을 모두 가져와 인프라 이벤트의 전체 상황을 제공합니다.

### 인시던트와 중단 추적하기

인시던트의 시작 시간과 해결 시간을 표시합니다.

| 필드 | 값 |
| ----------------------- | ----------------- |
| Name | Incidents |
| OpenTSDB metrics query | `events.incident` |
| Show Global Annotations | 활성화 |

### 설정 변경 모니터링하기

설정 변경이 적용되는 시점을 추적합니다.

| 필드 | 값 |
| ----------------------- | --------------------- |
| Name | Configuration changes |
| OpenTSDB metrics query | `events.config` |
| Show Global Annotations | 비활성화 |

### 여러 이벤트 유형의 상관관계 파악하기

단일 대시보드에 여러 어노테이션 쿼리를 추가하여 서로 다른 이벤트 유형의 상관관계를 파악할 수 있습니다. 예를 들면 다음과 같습니다.

1. `deploy.*` 메트릭에 대한 "Deployments" 어노테이션 쿼리를 추가합니다.
1. `events.incident`에 대한 "Incidents" 어노테이션 쿼리를 추가합니다.
1. 전역 어노테이션이 활성화된 "Maintenance" 어노테이션 쿼리를 추가합니다.

이를 통해 배포, 인시던트, 유지 관리 기간이 메트릭 데이터와 어떻게 관련되는지 볼 수 있습니다.

## 어노테이션이 표시되는 방식

어노테이션은 시계열 패널에서 이벤트가 발생한 타임스탬프에 세로선으로 나타납니다. 어노테이션 마커 위에 마우스를 올리면 다음을 볼 수 있습니다.

- 어노테이션 이름(쿼리 설정에서 가져옴)
- 이벤트 설명(OpenTSDB 어노테이션의 `description` 필드에서 가져옴)
- 타임스탬프

이벤트 유형을 구분하기 위해 어노테이션 설정에서 어노테이션 쿼리마다 다른 색상을 지정할 수 있습니다.

## OpenTSDB에서 어노테이션 만들기

Grafana에 어노테이션을 표시하려면 먼저 OpenTSDB에서 어노테이션을 만들어야 합니다. OpenTSDB는 어노테이션을 관리하는 HTTP API를 제공합니다.

### 어노테이션 데이터 구조

OpenTSDB 어노테이션에는 다음 필드가 있습니다.

| 필드 | 필수 | 설명 |
| ------------- | -------- | ------------------------------------------------------------------------------------------ |
| `startTime` | 예 | 이벤트가 시작된 시점의 Unix 에포크 타임스탬프(초)입니다. |
| `endTime` | 아니요 | 이벤트가 끝난 시점의 Unix 에포크 타임스탬프(초)입니다. 지속 시간이 있는 이벤트에 유용합니다. |
| `tsuid` | 아니요 | 이 어노테이션과 연관시킬 시계열 UID입니다. 비어 있으면 전역 어노테이션입니다. |
| `description` | 아니요 | 이벤트에 대한 간단한 설명입니다. 이 텍스트가 Grafana에 표시됩니다. |
| `notes` | 아니요 | 이벤트에 대한 자세한 메모입니다. |
| `custom` | 아니요 | 추가 메타데이터를 위한 사용자 지정 키-값 쌍의 맵입니다. |

### 전역 어노테이션 만들기

OpenTSDB API를 사용하여 전역 어노테이션을 만듭니다.

```sh
curl -X POST http://<OPENTSDB_HOST>:4242/api/annotation \
  -H "Content-Type: application/json" \
  -d '{
    "startTime": 1609459200,
    "description": "Production deployment v2.5.0",
    "notes": "Deployed new feature flags and performance improvements",
    "custom": {
      "version": "2.5.0",
      "environment": "production",
      "deployer": "jenkins"
    }
  }'
```

### 메트릭별 어노테이션 만들기

특정 시계열에 어노테이션을 연결하려면 `tsuid`를 포함합니다.

```sh
curl -X POST http://<OPENTSDB_HOST>:4242/api/annotation \
  -H "Content-Type: application/json" \
  -d '{
    "startTime": 1609459200,
    "endTime": 1609462800,
    "tsuid": "000001000001000001",
    "description": "Server maintenance",
    "notes": "Scheduled maintenance window for hardware upgrade"
  }'
```

메트릭의 TSUID를 찾으려면 OpenTSDB `/api/uid/tsmeta` 엔드포인트를 사용합니다.

### 프로그래밍 방식으로 어노테이션 만들기

배포 파이프라인이나 모니터링 시스템에 어노테이션 생성을 통합합니다.

**배포 스크립트 예제:**

```sh
#!/bin/bash
VERSION=$1
TIMESTAMP=$(date +%s)

curl -X POST http://opentsdb.example.com:4242/api/annotation \
  -H "Content-Type: application/json" \
  -d "{
    \"startTime\": $TIMESTAMP,
    \"description\": \"Deployed version $VERSION\",
    \"custom\": {
      \"version\": \"$VERSION\",
      \"environment\": \"production\"
    }
  }"
```

어노테이션 API에 대한 자세한 내용은 [OpenTSDB 어노테이션 API 문서](http://opentsdb.net/docs/build/html/api_http/annotation/index.html)를 참고하세요.

## 어노테이션 문제 해결

다음 섹션에서는 OpenTSDB 어노테이션을 사용할 때 발생할 수 있는 일반적인 문제를 다룹니다.

### 어노테이션이 나타나지 않음

**가능한 원인과 해결 방법:**

| 원인 | 해결 방법 |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 시간 범위에 어노테이션이 포함되지 않음 | 어노테이션 타임스탬프가 포함되도록 대시보드 시간 범위를 넓힙니다. |
| 잘못된 메트릭 이름 | 어노테이션 쿼리의 메트릭 이름이 OpenTSDB에서 어노테이션과 연관된 메트릭과 일치하는지 확인합니다. |
| 어노테이션이 전역인데 토글이 꺼져 있음 | 어노테이션에 TSUID가 없으면 **Show Global Annotations**를 활성화합니다. |
| 어노테이션이 존재하지 않음 | API를 사용하여 OpenTSDB에 어노테이션이 존재하는지 확인합니다: `curl http://<OPENTSDB_HOST>:4242/api/annotation?startTime=<START>&endTime=<END>` |

### 어노테이션 텍스트가 비어 있음

어노테이션이 표시되지만 설명 텍스트가 없습니다.

**해결 방법:** OpenTSDB에서 어노테이션을 만들 때 `description` 필드가 채워져 있는지 확인합니다. Grafana는 `description` 필드를 어노테이션 텍스트로 표시합니다.

## 다음 단계

- [쿼리를 작성](../query-editor/index.md)하여 어노테이션과 함께 메트릭을 시각화합니다.
- [템플릿 변수를 사용](../template-variables/index.md)하여 동적 대시보드를 만듭니다.
- [경보를 설정](../alerting/index.md)하여 메트릭이 임계값을 넘을 때 알림을 받습니다.
