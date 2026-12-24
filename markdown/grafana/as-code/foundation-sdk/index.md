<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/foundation-sdk/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Foundation SDK 시작하기

Grafana Foundation SDK는 강한 타입의 코드로 Grafana 대시보드와 리소스를 정의할 수 있는 도구, 타입, 라이브러리의 모음입니다. 대시보드를 코드로 작성하면 다음을 수행할 수 있습니다.

- **강한 타입 활용:** 컴파일 시점에 오류를 잡아 더 안정적인 설정을 보장합니다.
- **버전 관리 강화:** Git 같은 표준 버전 관리 시스템을 사용하여 변경 사항을 원활하게 추적합니다.
- **배포 자동화:** 대시보드 프로비저닝을 CI/CD 파이프라인에 통합하여 일관되고 반복 가능한 구성을 만듭니다.

SDK는 Go, TypeScript, Python, PHP, Java를 포함한 여러 프로그래밍 언어를 지원하므로 개발 환경에 가장 적합한 언어를 선택할 수 있습니다. 자세한 내용은 [Grafana Foundation SDK](https://github.com/grafana/grafana-foundation-sdk) GitHub 저장소를 참고하세요.

[동영상](https://www.youtube.com/watch?v=_OKQoABmg0Q)

## Grafana Foundation SDK 개요

Grafana Foundation SDK의 작동 방식을 간략히 살펴보면 다음과 같습니다.

- **조합 가능한 빌더 패턴:** 여러 빌더 블록을 연쇄하여 대시보드를 유창하게 정의할 수 있습니다. `DashboardBuilder`로 시작한 다음 패널, 쿼리, 기타 구성 요소를 단계별로 추가합니다.
- **안전한 강한 타입:** SDK의 모든 것은 강한 타입을 가집니다. 이를 통해 IDE에서 자동 완성을 제공하고, 실수를 일찍 잡으며, 항상 유효한 설정 값을 사용하도록 돕습니다.
- **구조화된 옵션을 사용한 설정:** 설정이 복잡해지면(데이터 축소나 표시 설정 등) SDK는 타입이 있는 옵션 빌더를 사용하여 읽기 쉽고, 예측 가능하고, 제어하기 쉽게 유지합니다.

더 고급 대시보드를 만들 때는 더 풍부한 기능을 지원하는 추가 빌더와 타입을 사용하게 됩니다.
SDK는 패널과 쿼리뿐만 아니라 변수, 임곗값, 필드 재정의, 변환 등도 지원합니다.
가능한 기능을 살펴보려면 [전체 API 레퍼런스](https://grafana.github.io/grafana-foundation-sdk/)를 참고하세요.

더 자세한 설명은 [Foundation SDK 핵심 개념](foundation-sdk-key-concepts.md)을 참고하고, 계속 읽으면서 이러한 개념이 실제로 작동하는 모습을 살펴보세요.

## 시작하기 전에

다음 사전 요구 사항을 갖추었는지 확인하세요.

- **프로그래밍 환경:** 선택한 언어에 맞게 설정된 환경입니다. 예: Go, TypeScript용 Node.js, Python용 Python 3.x
- **Grafana 인스턴스:** SDK와 호환되는 실행 중인 Grafana 인스턴스입니다(Grafana v10.0 이상).
- **패키지 관리자:** 언어에 적합한 패키지 관리자입니다. 예: TypeScript용 `npm` 또는 `yarn`, Python용 `pip`

## Grafana Foundation SDK 설치하기

Foundation SDK를 설치하는 방법은 다음과 같습니다.

1. [intro-to-foundation-sdk 저장소](https://github.com/grafana/intro-to-foundation-sdk)를 복제하여 예제와 `docker-compose` 스택을 사용합니다.
1. `go` 또는 `typescript` 탭을 선택하여 SDK 설치 지침을 확인합니다. 다른 언어의 설치 지침은 [Grafana Foundation SDK 문서](https://grafana.github.io/grafana-foundation-sdk/)를 참고하세요.

```go
go get github.com/grafana/grafana-foundation-sdk/go@latest
```

```typescript
npm install @grafana/grafana-foundation-sdk
```

## 대시보드 만들기

간단한 대시보드를 생성하는 다음 Go 및 TypeScript 예제를 살펴보세요.

이 코드는 다음 두 개의 패널이 있는 “My Dashboard”라는 제목의 대시보드를 정의합니다.

- 버전 번호를 표시하는 간단한 통계 패널
- `testdata` 데이터 소스의 `random_walk` 시나리오에서 가져온 무작위 데이터를 표시하는 시계열 패널

```go
package main

// Import the appropriate Grafana Foundation SDK packages
import (
  "encoding/json"
  "log"

  "github.com/grafana/grafana-foundation-sdk/go/cog"
  "github.com/grafana/grafana-foundation-sdk/go/common"
  "github.com/grafana/grafana-foundation-sdk/go/dashboard"
  "github.com/grafana/grafana-foundation-sdk/go/stat"
  "github.com/grafana/grafana-foundation-sdk/go/testdata"
  "github.com/grafana/grafana-foundation-sdk/go/timeseries"
)

func main() {
  // Define a data source reference for our testdata data source
  testdataRef := dashboard.DataSourceRef{
    Type: cog.ToPtr("grafana-testdata-datasource"),
    Uid:  cog.ToPtr("testdata"),
  }

  // Define our dashboard as strongly typed code
  builder := dashboard.NewDashboardBuilder("My Dashboard").
    WithPanel(
      stat.NewPanelBuilder().
        Title("Version").
        Datasource(testdataRef).
        ReduceOptions(common.NewReduceDataOptionsBuilder().
          Calcs([]string{"lastNotNull"}).
          Fields("/.*/")).
        WithTarget(
          testdata.NewDataqueryBuilder().
            ScenarioId("csv_content").
            CsvContent("version\nv1.2.3"),
        ),
    ).
    WithPanel(
      timeseries.NewPanelBuilder().
        Title("Random Time Series").
        Datasource(testdataRef).
        WithTarget(
          testdata.NewDataqueryBuilder().
            ScenarioId("random_walk"),
        ),
    )

  // Build the dashboard - errors in configuration will be thrown here
  dashboard, err := builder.Build()
  if err != nil {
    log.Fatalf("failed to build dashboard: %v", err)
  }

  // Output the generated dashboard as JSON
  dashboardJson, err := json.MarshalIndent(dashboard, "", "  ")
  if err != nil {
    log.Fatalf("failed to marshal dashboard: %v", err)
  }

  log.Printf("Dashboard JSON:\n%s", dashboardJson)
}
```

```typescript
// Import the appropriate Grafana Foundation SDK packages
import * as common from '@grafana/grafana-foundation-sdk/common';
import * as dashboard from '@grafana/grafana-foundation-sdk/dashboard';
import * as stat from '@grafana/grafana-foundation-sdk/stat';
import * as testdata from '@grafana/grafana-foundation-sdk/testdata';
import * as timeseries from '@grafana/grafana-foundation-sdk/timeseries';

// Define a data source reference for our testdata data source
const testDataRef: dashboard.DataSourceRef = {
  type: 'grafana-testdata-datasource',
  uid: 'testdata',
};

// Define our dashboard as strongly typed code
const builder = new dashboard.DashboardBuilder('My Dashboard')
  .withPanel(
    new stat.PanelBuilder()
      .title('Version')
      .reduceOptions(new common.ReduceDataOptionsBuilder().calcs(['lastNotNull']).fields('/.*/'))
      .datasource(testdataRef)
      .withTarget(new testdata.DataqueryBuilder().scenarioId('csv_content').csvContent('version\nv1.2.3'))
  )
  .withPanel(
    new timeseries.PanelBuilder()
      .title('Random Time Series')
      .datasource(testdataRef)
      .withTarget(new testdata.DataqueryBuilder().scenarioId('random_walk'))
  );

// Build the dashboard - errors in configuration will be thrown here
const dashboard = builder.build();

// Output the generated dashboard as JSON
console.log(JSON.stringify(dashboard, null, 2));
```

## JSON 내보내기 및 사용하기

대시보드를 코드로 정의한 후 대시보드 빌더를 사용하여 최종 대시보드 표현을 빌드하고 결과를 JSON으로 출력합니다. 선택한 언어에 따라 다르지만 일반적으로 `build()` 함수를 사용합니다.

JSON 페이로드로 다음을 수행할 수 있습니다.

- **수동으로 가져오기:** Grafana의 대시보드 가져오기 기능에 붙여 넣습니다.
- **자동화:** [Grafana API](../../developer-resources/api-reference/http-api/index.md), [Grafana CLI](../../ai-tools/grafana-cli/index.md) 또는 [Git Sync](../git-sync/index.md)를 사용하여 프로그래밍 방식으로 대시보드 JSON을 업로드합니다.

## 실제 예제 살펴보기

더 살펴보고 Grafana Foundation SDK를 사용하는 보다 실제적인 예제를 보려면 다음 안내 동영상을 시청하세요.

[동영상](https://www.youtube.com/watch?v=ZjWdGVsrCiQ)

이 동영상에서는 코드로 대시보드를 생성하고 Grafana API로 배포하면서 프로덕션 환경에서 사용할 패턴과 관행을 다룹니다. 또한 메트릭과 로그를 내보내는 웹 서비스의 작동하는 예제가 포함되어 있으며, Docker Compose를 사용하여 대시보드를 함께 배포하는 방법을 보여 줍니다.

이 예제의 전체 소스 코드는 [intro-to-foundation-sdk 저장소](https://github.com/grafana/intro-to-foundation-sdk/tree/main/generate-and-deploy-example)에서 확인할 수 있습니다.

## 다음 단계

이제 Grafana Foundation SDK 사용의 기본 사항을 이해했으므로 다음 단계를 진행해 보세요.

- **더 많은 기능 살펴보기:** [전체 API 레퍼런스](https://grafana.github.io/grafana-foundation-sdk/)를 확인하여 고급 대시보드 설정에 대해 알아봅니다.
- **대시보드 버전 관리하기:** 대시보드 코드를 Git 저장소에 저장하여 시간에 따른 변경 사항을 추적합니다.
- **CI/CD로 대시보드 프로비저닝 자동화하기:** [SDK를 CI/CD 파이프라인에 통합](dashboard-automation.md)하여 대시보드를 자동으로 배포합니다.
- **[Grafana Git Sync](../git-sync/index.md) 알아보기**: 리소스를 동기화하여 대시보드를 GitHub에 JSON 파일로 저장하고 코드로 관리할 수 있습니다.
