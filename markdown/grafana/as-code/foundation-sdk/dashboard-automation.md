<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/foundation-sdk/dashboard-automation/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# CI/CD로 대시보드 프로비저닝 자동화하기

Grafana 대시보드를 수동으로 관리하는 것은 비효율적이고 오류가 발생하기 쉽습니다. Grafana Foundation SDK를 사용하면 강한 타입의 코드로 대시보드를 정의하고, 버전 관리 시스템에 커밋하고, GitHub Actions로 자동 배포할 수 있습니다.

## 자동화하는 이유

Grafana 대시보드 배포를 자동화하면 대시보드를 수동으로 생성하고 업데이트할 필요가 없어지고, 환경 전반에서 대시보드를 일관되게 유지할 수 있습니다.

대시보드를 코드로 정의하고 GitHub Actions 같은 CI/CD로 관리하면 완전한 버전 관리가 가능하므로 시간에 따른 변경 사항을 쉽게 추적하고 필요하면 롤백할 수 있습니다. 또한 워크플로가 대시보드를 생성할지 업데이트할지 결정하기 전에 대시보드가 존재하는지 지능적으로 확인하므로 중복도 방지됩니다.

이 완전히 자동화된 CI/CD 파이프라인을 사용하면 JSON 파일을 Grafana에 수동으로 업로드하는 대신 대시보드를 개선하는 데 집중할 수 있습니다.

[동영상](https://www.youtube.com/watch?v=cFnO8kVOaAI)

전체 예제 소스 코드는 [Foundation SDK 소개](https://github.com/grafana/intro-to-foundation-sdk/tree/main/github-actions-example) GitHub 저장소에서 확인할 수 있습니다.

## 개요

이 가이드는 다음 방법을 보여 줍니다.

1. Grafana 대시보드를 코드로 생성하고 Kubernetes 스타일 배포에 맞는 형식으로 지정하기
2. GitHub Actions를 사용하여 대시보드를 배포, 확인, 업데이트하기

가이드를 마치면 대시보드를 코드로 프로비저닝할 수 있으며, 대시보드의 모든 변경 사항이 수동 개입 없이 Grafana 인스턴스에 자동으로 생성되거나 업데이트됩니다.

## 1. 대시보드 JSON 생성하기

대시보드를 배포하기 전에 [Grafana Foundation SDK를 사용하여 코드로 정의합니다](index.md#create-a-dashboard/).

Grafana는 Kubernetes 리소스와 호환되는 API를 노출하므로, 대시보드 JSON을 적절한 형식으로 출력하려면 코드를 일부 변경해야 합니다.

이 스크립트는 다음을 수행합니다.

- Grafana 대시보드 JSON 파일을 생성합니다.
- Kubernetes 스타일 API 형식(`apiVersion`, `kind`, `metadata`, `spec`)으로 감쌉니다.
- 배포를 위해 `dashboard.json`으로 저장합니다.

```go
package main

import (
	"encoding/json"
	"log"
	"os"

	"github.com/grafana/grafana-foundation-sdk/go/cog"
	"github.com/grafana/grafana-foundation-sdk/go/common"
	"github.com/grafana/grafana-foundation-sdk/go/dashboard"
)

type DashboardWrapper struct {
	APIVersion string              `json:"apiVersion"`
	Kind       string              `json:"kind"`
	Metadata   Metadata            `json:"metadata"`
	Spec       dashboard.Dashboard `json:"spec"`
}

type Metadata struct {
	Name string `json:"name"`
}

func main() {
	builder := dashboard.NewDashboardBuilder("My Dashboard").
		Uid("my-dashboard").
		Tags([]string{"generated", "foundation-sdk", "go"}).
		Refresh("5m").
		Time("now-1h", "now").
		Timezone(common.TimeZoneBrowser).
		WithRow(dashboard.NewRowBuilder("Overview"))

	dashboard, err := builder.Build()
	if err != nil {
		log.Fatalf("failed to build dashboard: %v", err)
	}

	dashboardWrapper := DashboardWrapper{
		APIVersion: "dashboard.grafana.app/v1",
		Kind:       "Dashboard",
		Metadata: Metadata{
			Name: *dashboard.Uid,
		},
		Spec: dashboard,
	}

	dashboardJson, err := json.MarshalIndent(dashboardWrapper, "", "  ")
	if err != nil {
		log.Fatalf("failed to marshal dashboard: %v", err)
	}

	err = os.WriteFile("dashboard.json", dashboardJson, 0644)
	if err != nil {
		log.Fatalf("failed to write dashboard to file: %v", err)
	}

	log.Printf("Dashboard JSON:\n%s", dashboardJson)
}
```

```typescript
import { DashboardBuilder, RowBuilder } from '@grafana/grafana-foundation-sdk/dashboard';
import * as fs from 'fs';

// Generate the dashboard JSON
const dashboard = new DashboardBuilder('My Dashboard')
  .uid('my-dashboard')
  .tags(['generated', 'foundation-sdk', 'typescript'])
  .refresh('5m')
  .time({ from: 'now-1h', to: 'now' })
  .timezone('browser')
  .withRow(new RowBuilder('Overview'))
  .build();

// Convert to Kubernetes-style format
const dashboardWrapper = {
  apiVersion: "dashboard.grafana.app/v1",
  kind: "Dashboard",
  metadata: {
    name: dashboard.uid!
  },
  spec: dashboard
};

// Save the formatted JSON to a file
const dashboardJSON = JSON.stringify(dashboardWrapper, null, 2);
fs.writeFileSync('dashboard.json', dashboardJSON, 'utf8');

console.log(`Dashboard JSON:\n${}`);
```

## 2. GitHub Actions로 배포 자동화하기

다음으로 Foundation SDK와 [`gcx` CLI 도구](../../ai-tools/grafana-cli/index.md)를 사용하여 Grafana 대시보드 배포를 자동화하도록 GitHub Actions를 설정하여 다음을 수행합니다.

- `dashboard.json`에서 대시보드 이름 추출하기
- Grafana 인스턴스에 대시보드가 이미 있는지 확인하기
- 있으면 업데이트하고 없으면 생성하기

!!! note

    다음 GitHub Action 설정은 Go 기반 대시보드 생성기를 사용한다고 가정합니다. Foundation SDK가 지원하는 다른 언어를 사용하는 경우 **Generate Dashboard JSON** 단계를 그에 맞게 수정하세요.

`.github/workflows/deploy-dashboard.yml` 배포 워크플로는 다음과 같습니다.

```yaml
name: Deploy Grafana Dashboard

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Set up Go
        uses: actions/setup-go@v5
        with:
          go-version: 1.24.6

      - name: Verify Go version
        run: go version

      - name: Download and Extract gcx
        run: |
          curl -L -o gcx-x86_64.tar.gz "https://github.com/grafana/gcx/releases/download/${{ vars.GCX_VERSION }}/gcx_Linux_x86_64.tar.gz"
          tar -xzf gcx-x86_64.tar.gz
          chmod +x gcx
          sudo mv gcx /usr/local/bin/gcx

      - name: Generate Dashboard JSON
        working-directory: ./github-actions-example
        run: go run main.go

      - name: Deploy Dashboard with gcx
        env:
          GRAFANA_SERVER: ${{ vars.GRAFANA_SERVER }}
          GRAFANA_STACK_ID: ${{ vars.GRAFANA_STACK_ID }}
          GRAFANA_TOKEN: ${{ secrets.GRAFANA_TOKEN }}
        run: |
          if [ -f dashboard.json ]; then
            echo "dashboard.json exists, deploying dashboard."
            gcx resources push dashboards --path ./dashboard.json
          else
            echo "dashboard.json does not exist."
            exit 1
          fi
        working-directory: ./github-actions-example
```

### 1. 체크아웃 및 Go 설정

Go를 설정하는 방법은 다음과 같습니다.

- 프로젝트 코드에 접근하기 위해 저장소를 체크아웃합니다.
- `actions/setup-go` 액션을 사용하여 Go 1.24.6을 설치합니다.
- Go가 올바르게 설치되었는지 확인합니다.

### 2. `gcx` 다운로드 및 설치

다음으로 `vars.GCX_VERSION`에 정의된 버전을 사용하여 GitHub에서 `gcx` CLI를 다운로드합니다. tarball의 압축을 풀고, 실행 가능하게 만들고, 시스템 `PATH`에 있는 위치로 옮깁니다.

### 3. 대시보드 JSON 생성

다음으로 `./github-actions-example` 디렉터리에서 대시보드 생성기(`main.go`)를 실행하여 Grafana 대시보드 정의가 들어 있는 `dashboard.json` 파일을 생성합니다.

### 4. `gcx`로 대시보드 배포

`dashboard.json`이 이미 존재하면 다음을 사용하여 Grafana 인스턴스에 배포합니다.

```bash
gcx resources push dashboards --path ./dashboard.json
```

이 명령은 다음 환경 변수를 사용하여 Grafana에 인증합니다.

- `GRAFANA_SERVER`: Grafana 인스턴스 URL
- `GRAFANA_STACK_ID`: Grafana 스택 ID
- `GRAFANA_TOKEN`: 충분한 권한이 있는 Grafana 서비스 계정 토큰

### 사용되는 GitHub 변수와 시크릿

저장소의 **Settings > Security > Secrets and variables > Actions**에서 다음 변수가 설정되어 있는지 확인합니다.

- `vars.GCX_VERSION`: 설치할 `gcx`의 버전
- `vars.GRAFANA_SERVER`: Grafana 인스턴스의 URL
- `vars.GRAFANA_STACK_ID`: Grafana의 스택 ID
- `secrets.GRAFANA_TOKEN`: Grafana API 토큰

이 액션은 `main`에 푸시할 때마다 최신 대시보드 정의를 다시 생성하여 Grafana에 배포하도록 보장합니다.
