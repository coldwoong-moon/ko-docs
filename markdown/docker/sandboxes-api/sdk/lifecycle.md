<!-- 원문: https://docs.docker.com/sandboxes-api/sdk/lifecycle/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 샌드박스 수명 주기

샌드박스는 자신을 만든 프로그램보다 오래 유지될 수 있습니다. 다른 프로그램이 작업을 이어받거나, 샌드박스의 상태를 확인하거나, 샌드박스를 삭제할 수 있도록 ID를 저장하세요.

## 샌드박스 만들고 찾기

[로컬 또는 Cloud 클라이언트](../connect.md)를 사용해 샌드박스를 만듭니다. 이 예제는 `build-worker`라는 이름의 샌드박스를 만들고 ID와 상태를 출력합니다.

=== "Go"

    ```go
    box, err := client.Sandboxes.Create(ctx,
        sandbox.WithCreateDisplayName("build-worker"),
    )
    if err != nil {
        return err
    }
    fmt.Println(box.ID(), box.Status())
    ```

=== "TypeScript"

    ```typescript
    const sandbox = await client.sandboxes.create({
      displayName: "build-worker",
    });
    console.log(sandbox.id, sandbox.status);
    ```

    이 예제는 ID로 다시 연결할 수 있도록 샌드박스를 실행 중인 상태로 둡니다. 임시 샌드박스에는 [빠른 시작](get-started.md#run-a-command-locally)에서처럼 `await using`을 사용하세요. `create()`가 반환한 핸들은 샌드박스를 소유하며 핸들이 해제될 때 샌드박스를 삭제합니다. `get()`이 반환한 핸들은 해제될 때 샌드박스를 실행 중인 상태로 둡니다.

SDK는 샌드박스가 실행될 때까지 기다립니다. 샌드박스 안에서 서비스를 시작한다면 요청을 보내기 전에 서비스가 준비되었는지 확인하세요.

### ID, 이름, 레이블

누군가 샌드박스의 이름을 바꾸더라도 ID는 그대로 유지됩니다.

Cloud에서는 샌드박스를 만들 때 레이블도 추가할 수 있습니다. 예를 들어 CI 작업의 ID를 기록할 수 있습니다. `sbx` v0.57.0의 로컬 데몬은 레이블이 포함된 생성 요청을 HTTP `400 Bad Request`로 거부합니다.

=== "Go"

    `client.Sandboxes.Get(ctx, id)`를 사용해 ID로 샌드박스를 찾습니다. 이름만 안다면 `client.Sandboxes.GetByDisplayName(ctx, "build-worker")`를 사용하세요. 정확히 일치하는 항목이 없으면 `sandbox.ErrNotFound`를, 둘 이상의 샌드박스가 일치하면 `sandbox.ErrDisplayNameNotUnique`를 반환합니다.

    Cloud에서는 `sandbox.WithSpecLabels(map[string]string{"job-id": "ci-4821"})`를 `client.Sandboxes.Create`에 전달합니다. 작업 ID는 `box.Info().Labels["job-id"]`로 읽습니다.

=== "TypeScript"

    `await client.sandboxes.get(sandboxId)`를 사용해 ID로 샌드박스를 찾습니다. 이름만 안다면 `await client.sandboxes.getByDisplayName("build-worker")`를 사용하세요. 정확히 일치하는 항목이 없으면 SDK에서 코드가 `not_found`인 `SandboxError`가 발생하고, 둘 이상의 샌드박스가 일치하면 `DisplayNameNotUniqueError`가 발생합니다.

    Cloud에서는 `labels: { "job-id": "ci-4821" }`를 `client.sandboxes.create`에 전달하는 옵션에 추가합니다. 작업 ID는 `sandbox.info().labels?.["job-id"]`로 읽습니다.

Cloud는 샌드박스당 최대 32개의 레이블을 지원합니다. 외부 ID로 샌드박스를 찾으려면 애플리케이션에서 외부 ID와 함께 샌드박스 ID를 저장하세요. 목록 API는 표시 이름, 키트 이름, 상태로 필터링할 수 있지만 레이블로는 필터링할 수 없습니다.

샌드박스 *안에서* 실행 중인 작업을 식별하려면 [프로세스 태그](processes.md#find-and-stop-a-background-job)를 사용하세요.

## 샌드박스 목록 표시하기

실행 중인 샌드박스 목록을 표시하려면 상태로 필터링합니다. 결과를 반복하는 동안 SDK가 각 페이지를 가져옵니다. 자체적으로 페이지를 표시하는 애플리케이션에서는 Go의 `client.Sandboxes.ListPage` 또는 TypeScript의 `client.sandboxes.listPage`를 사용하세요.

=== "Go"

    ```go
    for box, err := range client.Sandboxes.List(ctx, sandbox.ListSandboxesOptions{
        Status: sandbox.SandboxStatusRunning,
    }) {
        if err != nil {
            return err
        }
        fmt.Println(box.ID(), box.DisplayName())
    }
    ```

=== "TypeScript"

    ```typescript
    for await (const sandbox of client.sandboxes.list({ status: "running" })) {
      console.log(sandbox.id, sandbox.displayName);
    }
    ```

목록 결과에는 요약이 들어 있습니다. 레이블이나 기타 세부 정보를 읽기 전에 샌드박스를 새로 고치세요.

## 샌드박스 상태 확인하기

SDK는 마지막으로 받은 상태를 캐시합니다. 다른 클라이언트가 샌드박스를 변경했을 수 있다면 먼저 핸들을 새로 고치세요.

=== "Go"

    ```go
    if err := box.Refresh(ctx); err != nil {
        return err
    }
    fmt.Println(box.Status(), box.Info().Failure)
    ```

=== "TypeScript"

    ```typescript
    await sandbox.refresh();
    console.log(sandbox.status, sandbox.info().failure);
    ```

| 상태 | 의미 |
| --- | --- |
| `creating` | Docker가 샌드박스를 프로비저닝하고 있습니다. |
| `starting` | 중지된 샌드박스가 시작 또는 재개되고 있습니다. |
| `running` | 샌드박스에서 명령을 실행할 수 있습니다. |
| `stopping` | 샌드박스가 로컬에서 중지되고 있거나 Cloud에서 최대 절전 모드로 전환되고 있습니다. |
| `stopped` | 샌드박스를 다시 시작할 수 있습니다. |
| `deleting` | Docker가 삭제 요청을 수락했습니다. 제거가 끝날 때까지 샌드박스를 계속 읽을 수 있습니다. |
| `degraded` | Docker와 런타임의 연결이 끊겼습니다. 샌드박스가 복구되거나 `failed` 상태가 될 수 있습니다. |
| `failed` | 샌드박스를 복구할 수 없습니다. 자세한 내용은 실패 정보를 확인하세요. |
| `unspecified` | API가 알려진 상태를 보고하지 않았습니다. |

샌드박스 시작 요청 같은 특정 변경을 추적하려면 [작업이 끝나기를 기다리세요](operations.md#wait-for-a-mutation).

## 타임아웃 설정하기

로컬 샌드박스에는 기한이 없습니다. 기본적으로 Cloud 샌드박스는 생성 시점부터 1시간 동안 실행됩니다. 명령을 실행해도 타이머가 초기화되지 않습니다. 기한이 되면 Cloud는 재개할 수 있는 샌드박스는 중지하고 나머지는 삭제합니다.

타임아웃만 설정하면 Cloud는 기한이 되었을 때 샌드박스를 삭제합니다. 작업을 유지하려면 동작을 명시적으로 설정하세요. 이 예제는 [Cloud 클라이언트](../authentication.md#sdk)를 사용해 2시간 후에 샌드박스를 중지합니다.

=== "Go"

    ```go
    box, err := client.Sandboxes.Create(ctx,
        sandbox.WithSpecTimeout(2*time.Hour),
        sandbox.WithSpecOnTimeout(sandbox.OnTimeoutStop),
    )
    if err != nil {
        return err
    }
    fmt.Println(box.ID(), box.Info().OnTimeout)
    ```

=== "TypeScript"

    ```typescript
    const sandbox = await client.sandboxes.create({
      timeoutSeconds: 2 * 60 * 60,
      onTimeout: "stop",
    });
    console.log(sandbox.id, sandbox.info().onTimeout);
    ```

동작은 샌드박스를 만들 때 선택합니다.

| Go | TypeScript | 기한이 되면 일어나는 일 |
| --- | --- | --- |
| `sandbox.OnTimeoutStop` | `"stop"` | Cloud가 나중에 재개할 수 있도록 샌드박스를 최대 절전 모드로 전환합니다. 샌드박스가 최대 절전 모드를 지원해야 합니다. |
| `sandbox.OnTimeoutDelete` | `"delete"` | Cloud가 샌드박스와 그 파일을 삭제합니다. 필요한 데이터는 [관리형 볼륨](volumes.md)에 보관하세요. |
| `sandbox.OnTimeoutRestart` | `"restart"` | Cloud가 샌드박스를 다시 시작합니다. 이 동작에는 계정 권한이 필요합니다. |

### Cloud 기한 연장하기

실행 중인 샌드박스에 10분이 남아 있을 때 타임아웃을 갱신하면 요청 시점부터 30분을 줄 수 있습니다.

=== "Go"

    `box.RenewTimeout(ctx, 30*time.Minute)`를 사용합니다.

=== "TypeScript"

    `await sandbox.renewTimeout(30 * 60)`를 사용합니다. SDK는 초 단위 기간을 받습니다.

Cloud는 남은 시간을 줄이는 요청을 거부합니다. 타임아웃을 갱신해도 동작은 그대로 유지됩니다. 로컬 데몬은 요청을 수락하지만 샌드박스를 변경하지 않습니다.

## 중지, 다시 시작, 삭제하기

- **로컬**: 샌드박스를 중지하면 실행 중인 모든 프로세스가 종료되고 파일은 유지됩니다. 빌드를 중단했다면 샌드박스를 다시 시작할 때 빌드를 다시 실행하세요.
- **Cloud**: 샌드박스를 중지하면 최대 절전 모드로 전환됩니다. 다시 시작하면 메모리와 파일이 그대로 유지된 상태로 프로세스가 재개됩니다.

작업이 끝나면 샌드박스를 삭제하세요. 선택한 파일을 독립적으로 보관하려면 [볼륨](volumes.md)에 저장하세요. Cloud에서는 [스냅샷을 만들어](https://docs.docker.com/reference/api/sandboxes/latest/operations/createSnapshot/) 그 상태에서 다른 샌드박스를 만들 수도 있습니다.

| 동작 | Go | TypeScript |
| --- | --- | --- |
| 중지 | `box.Stop(ctx)` | `await sandbox.stop()` |
| 시작 | `box.Start(ctx)` | `await sandbox.start()` |
| 삭제 | `box.Delete(ctx)` | `await sandbox.delete()` |

요청을 취소한다면 정리 작업에는 별도의 컨텍스트나 중단 신호(abort signal)를 사용하세요.

## 중지된 샌드박스 확인하기

샌드박스를 시작하지 않고 상태를 확인하려면 [ID로 샌드박스를 가져온](#ids-names-and-labels) 다음 [상태를 확인](#check-sandbox-status)하세요.

프로세스 요청과 파일 요청은 프로세스 목록을 표시하거나 파일을 읽기만 하더라도 샌드박스를 시작할 수 있습니다. 로컬 데몬은 샌드박스를 자동으로 시작합니다. Cloud에서는 자동 재개가 활성화된 경우에만 샌드박스가 재개됩니다. 이 설정은 `/v0`를 통해 변경할 수 없습니다. 꺼져 있다면 먼저 샌드박스를 시작하세요.
