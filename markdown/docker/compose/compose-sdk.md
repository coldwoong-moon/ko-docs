<!-- 원문: https://docs.docker.com/compose/compose-sdk/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose SDK 사용하기

**요구 사항:** Docker Compose [5.0.0](https://github.com/docker/compose/releases/tag/v5.0.0) 이상

`docker/compose` 패키지는 서드파티 애플리케이션이 Compose 파일에 정의된 컨테이너화된 애플리케이션을 프로그래밍 방식으로 관리하기 위한 Go 라이브러리로 사용할 수 있습니다. 이 SDK는 Compose 기능을 애플리케이션에 직접 통합할 수 있는 포괄적인 API를 제공하므로, Compose CLI에 의존하지 않고 다중 컨테이너 환경을 로드하고, 검증하고, 관리할 수 있습니다.

배포 파이프라인의 일부로 컨테이너를 오케스트레이션하든, 사용자 지정 관리 도구를 만들든, 애플리케이션에 컨테이너 오케스트레이션을 내장하든, Compose SDK는 Docker Compose 명령줄 도구를 움직이는 것과 같은 강력한 기능을 제공합니다.

## SDK 설정하기

시작하려면 `NewComposeService()` 함수로 SDK 인스턴스를 만듭니다. 이 함수는 Docker 데몬과 상호 작용하고 Compose 프로젝트를 관리하는 데 필요한 구성으로 서비스를 초기화합니다. 이 서비스 인스턴스는 컨테이너 생성, 시작, 중지, 제거와 Compose 파일 로드와 검증을 포함한 모든 핵심 Compose 작업을 위한 메서드를 제공합니다. 서비스가 하위 Docker API 상호 작용과 자원 관리를 처리하므로 애플리케이션 로직에 집중할 수 있습니다.

### 요구 사항

SDK를 사용하기 전에 호환되는 버전의 Docker CLI를 사용하고 있는지 확인하세요.

```go
require (
    github.com/docker/cli v28.5.2+incompatible
)
```

Docker CLI 버전 29.0.0 이상은 새로운 `github.com/moby/moby` 모듈에 의존하지만, Docker Compose v5는 현재 `github.com/docker/docker`에 의존합니다. 따라서 호환성을 보장하고 빌드 오류를 피하려면 `docker/cli v28.5.2+incompatible`로 고정해야 합니다.

### 사용 예

다음은 Compose 프로젝트를 로드하고 서비스를 시작하는 방법을 보여 주는 기본적인 예입니다.

```go
package main

import (
    "context"
    "log"

	"github.com/docker/cli/cli/command"
	"github.com/docker/cli/cli/flags"
    "github.com/docker/compose/v5/pkg/api"
    "github.com/docker/compose/v5/pkg/compose"
)

func main() {
    ctx := context.Background()

	dockerCLI, err := command.NewDockerCli()
	if err != nil {
		log.Fatalf("Failed to create docker CLI: %v", err)
	}
	err = dockerCLI.Initialize(&flags.ClientOptions{})
	if err != nil {
		log.Fatalf("Failed to initialize docker CLI: %v", err)
	}
	
    // Create a new Compose service instance
    service, err := compose.NewComposeService(dockerCLI)
    if err != nil {
        log.Fatalf("Failed to create compose service: %v", err)
    }

    // Load the Compose project from a compose file
    project, err := service.LoadProject(ctx, api.ProjectLoadOptions{
        ConfigPaths: []string{"compose.yaml"},
        ProjectName: "my-app",
    })
    if err != nil {
        log.Fatalf("Failed to load project: %v", err)
    }

    // Start the services defined in the Compose file
    err = service.Up(ctx, project, api.UpOptions{
        Create: api.CreateOptions{},
        Start:  api.StartOptions{},
    })
    if err != nil {
        log.Fatalf("Failed to start services: %v", err)
    }

    log.Printf("Successfully started project: %s", project.Name)
}
```

이 예는 서비스 인스턴스를 만들고, Compose 파일에서 프로젝트를 로드하고, 서비스를 시작하는 핵심 워크플로를 보여 줍니다. SDK는 컨테이너화된 애플리케이션의 수명 주기를 관리하는 많은 추가 작업을 제공합니다.

## SDK 사용자 지정하기

`NewComposeService()` 함수는 SDK 동작을 사용자 지정하기 위한 선택적 `compose.Option` 매개변수를 받습니다. 이 옵션으로 I/O 스트림, 동시성 제한, 드라이 런 모드, 그 밖의 고급 기능을 구성할 수 있습니다.

```go
    // Create a custom output buffer to capture logs
    var outputBuffer bytes.Buffer

    // Create a compose service with custom options
    service, err := compose.NewComposeService(dockerCLI,
        compose.WithOutputStream(&outputBuffer),          // Redirect output to custom writer
        compose.WithErrorStream(os.Stderr),               // Use stderr for errors
        compose.WithMaxConcurrency(4),                    // Limit concurrent operations
        compose.WithPrompt(compose.AlwaysOkPrompt()),     // Auto-confirm all prompts
    )
```

### 사용할 수 있는 옵션

- `WithOutputStream(io.Writer)`: 표준 출력을 사용자 지정 writer로 리디렉션합니다.
- `WithErrorStream(io.Writer)`: 오류 출력을 사용자 지정 writer로 리디렉션합니다.
- `WithInputStream(io.Reader)`: 대화형 프롬프트를 위한 사용자 지정 입력 스트림을 제공합니다.
- `WithStreams(out, err, in)`: 모든 I/O 스트림을 한 번에 설정합니다.
- `WithMaxConcurrency(int)`: Docker API에 대한 동시 작업 수를 제한합니다.
- `WithPrompt(Prompt)`: 사용자 확인 동작을 사용자 지정합니다(비대화형 모드에는 `AlwaysOkPrompt()`를 사용하세요).
- `WithDryRun`: 실제로 변경 사항을 적용하지 않고 드라이 런 모드로 작업을 실행합니다.
- `WithContextInfo(api.ContextInfo)`: 사용자 지정 Docker 컨텍스트 정보를 설정합니다.
- `WithProxyConfig(map[string]string)`: 빌드를 위한 HTTP 프록시 설정을 구성합니다.
- `WithEventProcessor(progress.EventProcessor)`: 진행 이벤트와 작업 알림을 받습니다.

이 옵션은 SDK의 동작을 세밀하게 제어할 수 있게 하므로 CLI 도구, 웹 서비스, 자동화 스크립트, 테스트 환경을 포함한 다양한 통합 시나리오에 적합합니다.

## `EventProcessor`로 작업 추적하기

`EventProcessor` 인터페이스를 사용하면 이미지, 컨테이너, 볼륨, 네트워크 같은 Docker 자원에 적용된 변경에 대한 이벤트를 받아 Compose 작업을 실시간으로 모니터링할 수 있습니다. Compose 작업의 진행 상황을 추적해야 하는 사용자 인터페이스, 로깅 시스템, 모니터링 도구를 만들 때 특히 유용합니다.

### `EventProcessor` 이해하기

`up`, `down`, `build` 같은 Compose 작업은 Docker 자원에 일련의 변경을 수행합니다. `EventProcessor`는 세 가지 핵심 메서드를 통해 이런 변경에 대한 알림을 받습니다.

- `Start(ctx, operation)`: `up` 같은 Compose 작업이 시작될 때 호출됩니다.
- `On(events...)`: 컨테이너 시작이나 이미지 풀처럼 개별 자원 변경에 대한 진행 이벤트와 함께 호출됩니다.
- `Done(operation, success)`: 작업이 완료될 때 호출되며 성공 또는 실패를 나타냅니다.

각 이벤트에는 변경되는 자원에 대한 정보, 현재 상태, 해당하는 경우 진행 표시(이미지 풀의 다운로드 진행률 등)가 들어 있습니다.

### 이벤트 상태 유형

이벤트는 다음 상태 유형으로 자원 변경을 보고합니다.

- Working: 작업이 진행 중입니다(예: 생성, 시작, 풀).
- Done: 작업이 성공적으로 완료되었습니다.
- Warning: 작업이 경고와 함께 완료되었습니다.
- Error: 작업이 실패했습니다.

일반적인 상태 텍스트 값에는 `Creating`, `Created`, `Starting`, `Started`, `Running`, `Stopping`, `Stopped`, `Removing`, `Removed`, `Building`, `Built`, `Pulling`, `Pulled` 등이 있습니다.

### 내장 `EventProcessor` 구현

SDK는 바로 사용할 수 있는 세 가지 `EventProcessor` 구현을 제공합니다.

- `progress.NewTTYWriter(io.Writer)`: 진행 표시줄과 작업 목록이 있는 대화형 터미널 UI를 렌더링합니다(Docker Compose CLI 출력과 비슷합니다).
- `progress.NewPlainWriter(io.Writer)`: 비대화형 환경이나 로그 파일에 적합한 간단한 텍스트 기반 진행 메시지를 출력합니다.
- `progress.NewJSONWriter()`: 이벤트를 JSON 객체로 렌더링합니다.
- `progress.NewQuietWriter()`: (기본값) 출력을 만들지 않고 이벤트를 조용히 처리합니다.

`EventProcessor`를 사용하면 사용자 지정 UI를 `docker/compose`에 연결할 수 있습니다.
